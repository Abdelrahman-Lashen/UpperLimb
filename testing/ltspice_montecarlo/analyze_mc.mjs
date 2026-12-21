#!/usr/bin/env node
/**
 * Parses LTspice .step Monte Carlo .log file and prints min / mean / max / sigma summary.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logPath = path.join(__dirname, 'MC01_Brake_Chopper_Tolerance.log');
const text = fs.readFileSync(logPath, 'utf8');

function extractMetric(name) {
  const re = new RegExp(`Measurement:\\s+${name}\\r?\\n\\s*step\\s+.*\\r?\\n([\\s\\S]*?)(?=\\r?\\n\\r?\\n|Measurement:|$)`, 'i');
  const m = text.match(re);
  if (!m) return [];
  const vals = [];
  for (const line of m[1].split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/);
    if (parts.length >= 2 && /^\d+$/.test(parts[0])) {
      const v = Number(parts[1]);
      if (!Number.isNaN(v)) vals.push(v);
    }
  }
  return vals;
}

function stats(arr) {
  const n = arr.length;
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const mean = arr.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(arr.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  return { n, min, mean, max, sd };
}

for (const metric of ['tp_vsense_48v', 'v_chop_on', 'v_chop_off', 'v_hyst', 'i_dump_pk']) {
  const vals = extractMetric(metric);
  if (!vals.length) {
    console.log(`${metric}: NO DATA`);
    continue;
  }
  const s = stats(vals);
  console.log(
    `${metric.padEnd(15)} | n=${String(s.n).padStart(3)} | min=${s.min.toFixed(3)} | mean=${s.mean.toFixed(3)} | max=${s.max.toFixed(3)} | sd=${s.sd.toFixed(3)}`
  );
}
