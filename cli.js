import {analyze, summary} from './app/engine.js';
import {readFileSync} from 'node:fs';
try {
  const result = analyze(readFileSync(0, 'utf8'));
  console.log(JSON.stringify(process.argv.includes('--summary') ? summary(result) : result, null, 2));
} catch (err) {
  console.error(err.message);
  process.exitCode = 2;
}
