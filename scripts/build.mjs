// ポートフォリオのビルドスクリプト（依存パッケージなし・Node 20+）
//
//  1. src/ を dist/ にコピー
//  2. works/ 配下のフォルダを読み取り、トップページとビューアに作品データを埋め込む
//  3. 競馬データ（secret/keiba/data/*.csv）を JSON にして競馬ページに埋め込む（CSV 自体は公開しない）
//  4. HTML をすべて AES-256-GCM で暗号化し、パスワード入力画面に置き換える
//
//  パスワードは環境変数で渡す：SITE_PASSWORD（サイト全体）/ SECRET_PASSWORD（隠しページ）

import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const LOCK_TEMPLATE = path.join(ROOT, 'scripts', 'lock.html');

const PBKDF2_ITERATIONS = 600_000;
const DATA_PLACEHOLDER = '<!--WORKS_DATA-->';
const KEIBA_PLACEHOLDER = '<!--KEIBA_DATA-->';
const KEIBA_DATA_DIR = path.join(SRC, 'secret', 'keiba', 'data');
const THUMB_NAMES = ['thumb.webp', 'thumb.png', 'thumb.jpg', 'thumb.jpeg'];

const IS_CI = Boolean(process.env.CI);
const LOCAL_DEFAULTS = { SITE_PASSWORD: 'demo', SECRET_PASSWORD: 'secret-demo' };

function readPassword(name) {
  const value = process.env[name];
  if (value) return value;
  if (IS_CI) {
    console.error(`✖ ${name} が設定されていません（GitHub の Settings → Secrets and variables → Actions で登録してください）`);
    process.exit(1);
  }
  console.warn(`⚠ ${name} 未設定のため、ローカル確認用パスワード「${LOCAL_DEFAULTS[name]}」を使います`);
  return LOCAL_DEFAULTS[name];
}

// パスワードで守る「エリア」の定義。secret は main から除外される
const REALMS = [
  { id: 'main', dir: '', worksDir: 'works', password: readPassword('SITE_PASSWORD'), exclude: ['secret'] },
  { id: 'secret', dir: 'secret', worksDir: 'secret/works', password: readPassword('SECRET_PASSWORD'), exclude: [] },
];

function shouldPublish(srcPath) {
  // 競馬データは平文のまま置くと誰でも読めてしまうので、HTML に埋め込むだけで配らない
  if (srcPath === KEIBA_DATA_DIR || srcPath.startsWith(KEIBA_DATA_DIR + path.sep)) return false;
  const name = path.basename(srcPath);
  return name !== 'meta.json' && !name.startsWith('_') && name !== '.DS_Store';
}

async function listHtmlFiles(dir, excludeAbs) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const full = path.join(dir, entry.name);
      if (excludeAbs.includes(full)) return [];
      if (entry.isDirectory()) return listHtmlFiles(full, excludeAbs);
      return entry.name.endsWith('.html') ? [full] : [];
    }),
  );
  return nested.flat();
}

async function readMeta(workDir, slug) {
  const metaPath = path.join(workDir, 'meta.json');
  if (!existsSync(metaPath)) return { title: slug };
  try {
    return JSON.parse(await readFile(metaPath, 'utf8'));
  } catch (error) {
    throw new Error(`${path.relative(ROOT, metaPath)} の JSON が壊れています：${error.message}`);
  }
}

// works/<slug>/index.html があるフォルダを作品として集める（"_" 始まりは下書き扱いで除外）
async function collectWorks(worksAbs) {
  if (!existsSync(worksAbs)) return [];
  const entries = await readdir(worksAbs, { withFileTypes: true });
  const slugs = entries.filter((e) => e.isDirectory() && !e.name.startsWith('_')).map((e) => e.name);

  const works = await Promise.all(
    slugs.map(async (slug) => {
      const workDir = path.join(worksAbs, slug);
      if (!existsSync(path.join(workDir, 'index.html'))) {
        console.warn(`⚠ works/${slug} に index.html がないのでスキップしました`);
        return null;
      }
      const meta = await readMeta(workDir, slug);
      const thumb = meta.thumbnail ?? THUMB_NAMES.find((name) => existsSync(path.join(workDir, name)));
      return {
        slug,
        title: String(meta.title ?? slug),
        description: String(meta.description ?? ''),
        tags: Array.isArray(meta.tags) ? meta.tags.map(String) : [],
        date: String(meta.date ?? ''),
        role: String(meta.role ?? ''),
        client: String(meta.client ?? ''),
        order: Number.isFinite(meta.order) ? meta.order : 0,
        thumbnail: thumb ? `works/${slug}/${thumb}` : '',
      };
    }),
  );

  return works
    .filter(Boolean)
    .sort((a, b) => b.order - a.order || b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

// JSON 内の "<" をエスケープして </script> での途中終了を防ぐ
const toScriptJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

function injectWorks(html, works) {
  return html.replace(DATA_PLACEHOLDER, () => `<script>window.__WORKS__=${toScriptJson(works)};</script>`);
}

// RFC 4180 形式の CSV を行の配列にする（"..." 内のカンマ・改行・"" に対応）
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i += 1; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i += 1;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

// data/<table>.csv をすべて読み、{ table: [{列名: 値}, ...] } にまとめる
async function collectKeibaData() {
  if (!existsSync(KEIBA_DATA_DIR)) return null;
  const files = (await readdir(KEIBA_DATA_DIR)).filter((f) => f.endsWith('.csv')).sort();
  const data = {};
  for (const file of files) {
    const [header = [], ...body] = parseCsv(await readFile(path.join(KEIBA_DATA_DIR, file), 'utf8'));
    const keys = header.map((h) => h.trim());
    data[file.replace(/\.csv$/, '')] = body.map((cells, line) => {
      if (cells.length > keys.length) {
        console.warn(`⚠ keiba/data/${file} ${line + 2}行目：列が多すぎます（値にカンマが入っていませんか）`);
      }
      return Object.fromEntries(keys.map((k, i) => [k, (cells[i] ?? '').trim()]));
    });
  }
  return data;
}

function injectKeiba(html, keiba) {
  if (!html.includes(KEIBA_PLACEHOLDER)) return html;
  return html.replace(KEIBA_PLACEHOLDER, () => `<script>window.__KEIBA__=${toScriptJson(keiba ?? {})};</script>`);
}

function encrypt(plaintext, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final(), cipher.getAuthTag()]);
  return { iv: iv.toString('base64'), data: body.toString('base64') };
}

async function buildRealm(realm, lockTemplate, keiba) {
  const realmAbs = path.join(DIST, realm.dir);
  const excludeAbs = realm.exclude.map((d) => path.join(DIST, d));
  const works = await collectWorks(path.join(SRC, realm.worksDir));

  const salt = randomBytes(16);
  const key = pbkdf2Sync(realm.password, salt, PBKDF2_ITERATIONS, 32, 'sha256');
  const files = await listHtmlFiles(realmAbs, excludeAbs);

  await Promise.all(
    files.map(async (file) => {
      const html = injectKeiba(injectWorks(await readFile(file, 'utf8'), works), keiba);
      const payload = {
        realm: realm.id,
        salt: salt.toString('base64'),
        iter: PBKDF2_ITERATIONS,
        ...encrypt(html, key),
      };
      const locked = lockTemplate.replace('/*PAYLOAD*/null', () => JSON.stringify(payload));
      await writeFile(file, locked);
    }),
  );

  console.log(`✔ [${realm.id}] 作品 ${works.length} 件 / HTML ${files.length} ファイルを暗号化`);
}

async function main() {
  if (!(await stat(SRC).catch(() => null))) throw new Error('src/ フォルダが見つかりません');

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  // meta.json（作品情報が平文のまま）と "_" 始まりの下書きフォルダは公開しない
  await cp(SRC, DIST, { recursive: true, filter: shouldPublish });
  await writeFile(path.join(DIST, '.nojekyll'), '');
  await writeFile(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

  const lockTemplate = await readFile(LOCK_TEMPLATE, 'utf8');
  const keiba = await collectKeibaData();
  if (keiba) {
    const counts = Object.entries(keiba).map(([k, v]) => `${k} ${v.length}`).join(' / ');
    console.log(`✔ 競馬データ：${counts}`);
  }
  for (const realm of REALMS) {
    await buildRealm(realm, lockTemplate, keiba);
  }
  console.log('✔ ビルド完了 → dist/');
}

main().catch((error) => {
  console.error(`✖ ビルド失敗：${error.message}`);
  process.exit(1);
});
