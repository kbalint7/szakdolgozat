#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const ID = /\b(?:AUTH|CAT|ORD|COMP|EMP|RULE|SEAT|CHK|KEY|AUD|ADM|SIM|BR|NFR-[A-Z]+)-\d+\b/g;
const CODE_ROOTS = /^(?:app|lib|components|db|drizzle|worker|tools|tests|e2e|docs|hooks|scripts)\//;
const TEST_DIRS = { unit: 'tests/unit', int: 'tests/integration', e2e: 'e2e' };

const spec = readFileSync('docs/SPEC.md', 'utf8');
const matrix = readFileSync('docs/traceability.md', 'utf8');
const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean);

const errors = [];
const warnings = [];

const specIds = new Set(spec.match(ID));
const rowIds = new Set();
for (const line of matrix.split('\n')) {
  const first = /^\|\s*([A-Z][A-Z-]*-\d+)\b/.exec(line);
  if (first) rowIds.add(first[1]);
}
for (const id of specIds) if (!rowIds.has(id)) errors.push(`${id}: in SPEC.md but has no row in traceability.md`);
for (const id of rowIds) if (!specIds.has(id)) errors.push(`${id}: row in traceability.md but not in SPEC.md`);

const isFileLike = s => /\.(?:tsx?|mjs|mts|md|sql|json|ya?ml)$/.test(s) || CODE_ROOTS.test(s);
for (const [, raw] of matrix.matchAll(/`([^`\s]+)`/g)) {
  if (!isFileLike(raw) || /[*…]/.test(raw)) continue;
  const ref = raw.replace(/\/$/, '');
  if (existsSync(ref)) continue;
  const hits = tracked.filter(
    f => f === ref || f.endsWith(`/${ref}`) || f.startsWith(`${ref}/`) || f.includes(`/${ref}/`),
  );
  if (hits.length === 0) errors.push(`\`${raw}\`: no such file or directory`);
  else if (hits.length > 1 && ref.includes('/') && !existsSync(ref))
    warnings.push(`\`${raw}\`: matches ${hits.length} files (${hits.slice(0, 3).join(', ')}…)`);
}

for (const [, dir, name] of matrix.matchAll(/\b(unit|int|e2e)\/([\w.-]+)/g)) {
  const base = name.replace(/\.(?:test|spec)\.ts$/, '').replace(/\.$/, '');
  const prefix = `${TEST_DIRS[dir]}/${base}`;
  if (!tracked.some(f => f.startsWith(prefix))) errors.push(`${dir}/${name}: no test file ${prefix}*`);
}

for (const w of [...new Set(warnings)]) console.log(`warn  ${w}`);
for (const e of [...new Set(errors)]) console.log(`error ${e}`);
console.log(
  `\n${specIds.size} SPEC IDs, ${rowIds.size} matrix rows, ${new Set(errors).size} errors, ${new Set(warnings).size} warnings`,
);
process.exit(errors.length ? 1 : 0);
