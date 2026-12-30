// ポートフォリオのビルドスクリプト（依存パッケージなし・Node 20+）
//
//  1. src/ を dist/ にコピー
//  2. works/ 配下のフォルダを読み取り、トップページとビューアに作品データを埋め込む
//  3. 競馬ノート（Google スプレッドシート）の内容を取得し、取得先とあわせて競馬ページに埋め込む
//  4. HTML をすべて AES-256-GCM で暗号化し、パスワード入力画面に置き換える
//
//  パスワードは環境変数で渡す：SITE_PASSWORD（サイト全体）/ SECRET_PASSWORD（隠しページ）
//  競馬ノートの取得先（Apps Script の URL＋読み取り用の鍵）は KEIBA_SHEET_URL（任意）

import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createCipheriv, createHash, pbkdf2Sync, randomBytes } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const LOCK_TEMPLATE = path.join(ROOT, 'scripts', 'lock.html');

const PBKDF2_ITERATIONS = 600_000;
const DATA_PLACEHOLDER = '<!--WORKS_DATA-->';
const KEIBA_PLACEHOLDER = '<!--KEIBA_DATA-->';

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

// 競馬ノートを取得する。失敗してもビルドは止めない（ページは開くたびに最新を取りに行くため）
async function fetchKeibaSheet() {
  const url = process.env.KEIBA_SHEET_URL || '';
  if (!url) {
    console.warn('⚠ KEIBA_SHEET_URL 未設定のため、競馬ページはスプレッドシートの埋め込みなしでビルドします');
    return { source: '', snapshot: null };
  }
  try {
    const res = await fetch(url, { redirect: 'follow' });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || '取得に失敗');
    const counts = Object.entries(json.sheets || {}).map(([k, v]) => `${k} ${Math.max(0, v.length - 1)}行`).join(' / ');
    console.log(`✔ 競馬ノートを取得：${counts}`);
    return { source: url, snapshot: json };
  } catch (error) {
    console.warn(`⚠ 競馬ノートを取得できませんでした（${error.message}）。取得先だけ埋め込みます`);
    return { source: url, snapshot: null };
  }
}

function injectKeiba(html, keiba) {
  if (!html.includes(KEIBA_PLACEHOLDER)) return html;
  return html.replace(KEIBA_PLACEHOLDER, () => `<script>window.__KEIBA__=${toScriptJson(keiba ?? {})};</script>`);
}

// GitHub Pages の CSS / JS はブラウザに10分ほど残るため、更新直後に古い動きのまま見えてしまう。
// 中身から作った番号を URL に付け、変わったときは必ず新しいファイルを読ませる
async function stampAssets(html, file) {
  const refs = [...new Set([...html.matchAll(/(?:src|href)="([^":?#]+\.(?:css|js))"/g)].map((m) => m[1]))];
  let out = html;
  for (const ref of refs) {
    const target = path.resolve(path.dirname(file), ref);
    if (!target.startsWith(DIST + path.sep) || !existsSync(target)) continue;
    const version = createHash('sha256').update(await readFile(target)).digest('hex').slice(0, 10);
    out = out.replaceAll(`="${ref}"`, `="${ref}?v=${version}"`);
  }
  return out;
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
      const source = await stampAssets(await readFile(file, 'utf8'), file);
      const html = injectKeiba(injectWorks(source, works), keiba);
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
  const keiba = await fetchKeibaSheet();
  for (const realm of REALMS) {
    await buildRealm(realm, lockTemplate, keiba);
  }
  console.log('✔ ビルド完了 → dist/');
}

main().catch((error) => {
  console.error(`✖ ビルド失敗：${error.message}`);
  process.exit(1);
});
