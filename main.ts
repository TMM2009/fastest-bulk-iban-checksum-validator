import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ibanPattern = /^[A-Z]{2}\d{2}[A-Z0-9]+$/;
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

for (const name of readdirSync(inputDir)) {
  if (!name.endsWith('.in')) continue;
  const lines = readFileSync(join(inputDir, name), 'utf8').split('\n');
  if (lines.at(-1) === '') lines.pop();
  const output = new Array(lines.length);

  for (let i = 0; i < lines.length; i++) {
    const iban = lines[i].replaceAll(' ', '').toUpperCase();
    const country = /^[A-Z]{2}/.test(iban) ? iban.slice(0, 2) : 'XX';
    let remainder = 0;
    let valid = country !== 'XX' && iban.length >= 15 && iban.length <= 34 && ibanPattern.test(iban);

    if (valid) {
      for (let j = 4; j < iban.length + 4; j++) {
        const code = iban.charCodeAt(j < iban.length ? j : j - iban.length);
        if (code >= 65 && code <= 90) remainder = (remainder * 100 + code - 55) % 97;
        else remainder = (remainder * 10 + code - 48) % 97;
      }
      valid = remainder === 1;
    }
    output[i] = country + (valid ? ' VALID' : ' INVALID');
  }

  writeFileSync(join(outputDir, name.slice(0, -3) + '.out'), output.join('\n') + (output.length ? '\n' : ''));
}
