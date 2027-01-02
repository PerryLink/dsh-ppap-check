import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
];
const CANONICAL_SWITCHER = '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)';
const INSTALL_COMMAND = 'dsh plugin --profile <name> add dsh-ppap-check';
const EXPECTED_CONFIG_KEYS = ['rulesFile', 'disabledRules', 'onlyRules', 'skipNotes', 'timeoutMs'];

function extractHeadings(markdown) {
  return markdown
    .split(/\r?\n/u)
    .filter((line) => /^##\s+/u.test(line))
    .map((line) => line.replace(/^##\s+/u, '').trim());
}

const baselinePath = join(root, FILES[0]);
if (!existsSync(baselinePath)) {
  console.error(`[FAIL] ${FILES[0]} is missing`);
  process.exit(1);
}
const baseline = readFileSync(baselinePath, 'utf8');
const baselineHeadings = extractHeadings(baseline);

let failed = false;

for (const file of FILES) {
  const filePath = join(root, file);
  if (!existsSync(filePath)) {
    console.error(`[FAIL] ${file}: file is missing`);
    failed = true;
    continue;
  }
  const content = readFileSync(filePath, 'utf8');
  if (content.trim() === '') {
    console.error(`[FAIL] ${file}: file is empty`);
    failed = true;
    continue;
  }
  const headings = extractHeadings(content);
  if (headings.length !== baselineHeadings.length) {
    console.error(`[FAIL] ${file}: expected ${baselineHeadings.length} h2 sections, got ${headings.length}`);
    failed = true;
  }
  if (!content.includes(CANONICAL_SWITCHER)) {
    console.error(`[FAIL] ${file}: missing canonical 11-language switcher`);
    failed = true;
  }
  if (!content.includes(INSTALL_COMMAND)) {
    console.error(`[FAIL] ${file}: missing install command "${INSTALL_COMMAND}"`);
    failed = true;
  }
  for (const key of EXPECTED_CONFIG_KEYS) {
    if (!content.includes(`\`${key}\``)) {
      console.error(`[FAIL] ${file}: missing config key \`${key}\``);
      failed = true;
    }
  }
}

if (failed) {
  process.exit(1);
}

console.log(`README sync OK across ${FILES.length} files (${baselineHeadings.length} sections, canonical 11-language switcher, 1 install command, ${EXPECTED_CONFIG_KEYS.length} config keys).`);
