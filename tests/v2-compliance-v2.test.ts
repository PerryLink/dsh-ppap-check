import { describe, it, expect } from 'vitest';
import {
  evaluatePpapSubmission,
  checkRuleFreshness,
  PPAP_CHECK_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-ppap-check v2 compliance module', () => {
  it('passes complete Level 3 PPAP package with sufficient Cpk', () => {
    const res = evaluatePpapSubmission(
      {
        partNumber: 'PN-88420-A',
        submissionLevel: 3,
        hasSignedPsw: true,
        hasPfmea: true,
        hasControlPlan: true,
        hasMsaReport: true,
        cpkValue: 1.82,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags missing Level 3 artifacts and low Cpk', () => {
    const res = evaluatePpapSubmission(
      {
        partNumber: 'PN-88420-B',
        submissionLevel: 3,
        hasSignedPsw: false,
        hasPfmea: true,
        hasControlPlan: false,
        hasMsaReport: false,
        cpkValue: 1.25,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.some((f) => f.ruleId === 'PPAP-001')).toBe(true);
    expect(res.findings.some((f) => f.ruleId === 'PPAP-002')).toBe(true);
  });

  it('emits freshness warning after 180 days', () => {
    const warnings = checkRuleFreshness(PPAP_CHECK_RULES, new Date('2027-07-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('180');
  });
});
