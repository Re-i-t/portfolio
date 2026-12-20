// 競馬ノート（Google スプレッドシート）を読み書きするコマンド（Claude 用・依存パッケージなし）
//
//   node scripts/keiba-sheet.mjs read [シート名]     … 中身を表示（シート名を省くと全シートの行数）
//   node scripts/keiba-sheet.mjs write payload.json  … 書き込み（- を指定すると標準入力から読む）
//
// 接続先と鍵はリポジトリ直下の .env（git には入らない）に置く：
//   KEIBA_SHEET_EXEC=https://script.google.com/macros/s/……/exec
//   KEIBA_READ_KEY=……
//   KEIBA_WRITE_KEY=……
//
// payload の形式は docs/keiba-sheet.md を参照

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function loadEnv() {
  const env = { ...process.env };
  try {
    const text = await readFile(path.join(ROOT, '.env'), 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  } catch (_) { /* .env がなければ環境変数だけを使う */ }
  for (const k of ['KEIBA_SHEET_EXEC', 'KEIBA_READ_KEY', 'KEIBA_WRITE_KEY']) {
    if (!env[k]) throw new Error(`${k} が未設定です（リポジトリ直下の .env に書いてください）`);
  }
  return env;
}

async function readStdin() {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  const [cmd, arg] = process.argv.slice(2);
  const env = await loadEnv();

  if (cmd === 'read') {
    const url = `${env.KEIBA_SHEET_EXEC}?key=${encodeURIComponent(env.KEIBA_READ_KEY)}`;
    const json = await (await fetch(url, { redirect: 'follow' })).json();
    if (!json.ok) throw new Error(json.error);
    if (arg) {
      const grid = json.sheets[arg];
      if (!grid) throw new Error(`シート「${arg}」がありません（${Object.keys(json.sheets).join(' / ')}）`);
      grid.forEach((row, i) => { if (row.some((c) => c !== '')) console.log(`${i + 1}\t${row.join('\t').replace(/\t+$/, '')}`); });
    } else {
      for (const [name, grid] of Object.entries(json.sheets)) console.log(`${name}\t${grid.length}行`);
    }
    return;
  }

  if (cmd === 'write') {
    if (!arg) throw new Error('payload の JSON ファイルを指定してください（標準入力なら -）');
    const payload = JSON.parse(arg === '-' ? await readStdin() : await readFile(arg, 'utf8'));
    const list = Array.isArray(payload) ? payload : [payload];
    for (const p of list) {
      // Apps Script のウェブアプリは POST → 302 → GET で結果を返す（fetch が自動で追う）
      const res = await fetch(env.KEIBA_SHEET_EXEC, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...p, key: env.KEIBA_WRITE_KEY }),
        redirect: 'follow',
      });
      const json = await res.json();
      console.log(JSON.stringify(json));
      if (!json.ok) process.exitCode = 1;
    }
    return;
  }

  console.log('使い方: node scripts/keiba-sheet.mjs read [シート名] | write <payload.json|->');
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(`✖ ${error.message}`);
  process.exit(1);
});
