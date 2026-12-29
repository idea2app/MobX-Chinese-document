import { createHash } from 'node:crypto';
import { loadEnvFile } from 'node:process';
import { createInterface } from 'node:readline';

import { $, fs, os, path, usePowerShell } from 'zx';

if (process.platform === 'win32') {
  usePowerShell();
  $.prefix = 'Remove-Item Alias:wget -ErrorAction SilentlyContinue; ';
}
if (await fs.pathExists('.env')) loadEnvFile('.env');

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`请配置 ${name}`);
  return value;
};

const baseURL = new URL(required('VITE_LLM_ASSET_BASE_URL'));
if (
  baseURL.protocol !== 'https:' ||
  baseURL.username ||
  baseURL.password ||
  baseURL.search ||
  baseURL.hash
)
  throw new Error('VITE_LLM_ASSET_BASE_URL 必须是无凭证、查询和片段的 HTTPS 地址');

const prefix = decodeURIComponent(baseURL.pathname).replace(/^\/+|\/+$/g, '');
const bucket = required('R2_BUCKET');
const account = required('R2_ACCOUNT_ID');
required('AWS_ACCESS_KEY_ID');
required('AWS_SECRET_ACCESS_KEY');
const directory = process.env.LLM_DOWNLOAD_DIR || path.join(os.tmpdir(), 'mobx-LLM-downloads');
await fs.ensureDir(directory);

const names = new Set<string>();

async function syncAsset(url: string) {
  const [, name] = /^https:\/\/[^\s?#]+\/([a-zA-Z0-9._-]+)$/.exec(url) || [];
  if (!name) throw new Error(`无效的下载地址：${url}`);
  if (names.has(name)) throw new Error(`下载文件名重复：${name}`);
  names.add(name);

  const assetDirectory = path.join(directory, createHash('sha256').update(url).digest('hex'));
  await fs.ensureDir(assetDirectory);
  const file = path.join(assetDirectory, name).replaceAll('\\', '/');
  const complete = `${file}.complete`;

  if (!(await fs.pathExists(complete))) {
    await $`wget --continue --tries=5 --timeout=120 --output-document ${file} ${url}`;

    if (!(await fs.stat(file)).size) throw new Error(`下载文件为空：${file}`);

    await fs.writeFile(`${file}.complete`, '');
  }
  const key = [prefix, name].filter(Boolean).join('/');

  await $`aws s3 cp ${file} ${`s3://${bucket}/${key}`} --endpoint-url ${`https://${account}.r2.cloudflarestorage.com`} --region auto --only-show-errors`;
  await fs.rm(file);
  await fs.rm(complete);
  await fs.rmdir(assetDirectory);
}

const lines = createInterface({ input: fs.createReadStream('LLM-links.txt'), crlfDelay: Infinity });

for await (const url of lines) if (url) await syncAsset(url);
