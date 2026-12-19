export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface PpapCheckPayload {
  partNumber?: string;
  submissionLevel?: 1 | 2 | 3 | 4 | 5;
  hasSignedPsw?: boolean;
  hasPfmea?: boolean;
  hasControlPlan?: boolean;
  hasMsaReport?: boolean;
  cpkValue?: number;
  minRequiredCpk?: number;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-ppap-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const PPAP_CHECK_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'PPAP-001',
    title: 'PPAP 提交等级与 PSW/核心质量文件完备性校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
  {
    ruleId: 'PPAP-002',
    title: '初始过程能力指数 Cpk 达标校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluatePpapSubmission(
  payload: PpapCheckPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];
  const level = payload.submissionLevel ?? 3;
  const minCpk = payload.minRequiredCpk ?? 1.67;

  if (!payload.partNumber || !payload.hasSignedPsw) {
    findings.push({
      ruleId: 'PPAP-001',
      title: 'PPAP 提交等级与 PSW/核心质量文件完备性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'hasSignedPsw',
      message: '缺少零件号或已签字的零件提交保证书（PSW）。',
    });
  }

  if (level === 3 && (!payload.hasPfmea || !payload.hasControlPlan || !payload.hasMsaReport)) {
    findings.push({
      ruleId: 'PPAP-001',
      title: 'PPAP 提交等级与 PSW/核心质量文件完备性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'level3Docs',
      message: 'Level 3 提交必须包含 PFMEA、控制计划（Control Plan）及 MSA 测量系统分析报告。',
    });
  }

  if (payload.cpkValue !== undefined && payload.cpkValue < minCpk) {
    findings.push({
      ruleId: 'PPAP-002',
      title: '初始过程能力指数 Cpk 达标校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'cpkValue',
      message: `初始过程能力 Cpk=${payload.cpkValue} 低于要求阈值 ${minCpk}，需制定遏制与改进措施。`,
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-ppap-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(PPAP_CHECK_RULES, now),
    findings,
    disclaimer: '本结果仅为 PPAP 提交资料预审参考，不替代主机厂 SQE 正式批准结论。',
  };
}
