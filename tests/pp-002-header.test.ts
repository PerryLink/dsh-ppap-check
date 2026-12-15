import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const root = new URL('../', import.meta.url)
const ruleset = loadRuleset(readFileSync(new URL('rules/ppap-check.yaml', root), 'utf8'))
const options = { plugin: 'dsh-ppap-check', checkedAt: '2026-12-14T00:00:00.000Z', disabledRules: [], onlyRules: ['PP-002'] }

describe('PP-002 per-row submission date', () => {
  it('does not let a header submittedAt satisfy a row with a blank date', () => {
    const material = {
      partNo: 'P-1',
      level: '3',
      submittedAt: '2026-01-01',
      rows: [{ 序号: '1', 提交要素: '设计记录', 是否要求: '是', 是否提交: '是', 提交日期: '' }],
    }
    const report = runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, options)
    expect(report.issues.filter((issue) => issue.ruleId === 'PP-002')).toHaveLength(1)
  })
})
