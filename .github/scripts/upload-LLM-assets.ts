import { loadEnvFile } from 'node:process';
import { createInterface } from 'node:readline';

import { $, fs, os, path, sleep, usePowerShell } from 'zx';

if (process.platform === 'win32') {
  usePowerShell();
  $.prefix = 'Remove-Item Alias:curl -ErrorAction SilentlyContinue; ';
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

async function downloadAsset(url: string, file: string) {
  const headers = `${file}.headers`;
  let response: string;
  let headerText: string;
  try {
    response =
      (await $`curl --fail --location --silent --show-error --retry 5 --retry-all-errors --connect-timeout 30 --max-time 120 --range 0-0 --dump-header ${headers} --output ${os.devNull} --write-out %{http_code} ${url}`) +
      '';
    headerText = await fs.readFile(headers, 'utf8');
  } finally {
    await fs.rm(headers, { force: true });
  }
  const sizes = [...headerText.matchAll(/^content-range:\s*bytes\s+\d+-\d+\/(\d+)\s*$/gim)];
  const size = Number(sizes.at(-1)?.[1]);

  if (response !== '206' || !Number.isSafeInteger(size) || size <= 0)
    throw new Error(`下载源不支持字节范围或未返回文件大小：${url}`);

  for (let attempt = 1; attempt <= 5; attempt++) {
    let current = (await fs.pathExists(file)) ? (await fs.stat(file)).size : 0;
    if (current > size) throw new Error(`已下载文件大于源文件：${file}`);

    const result =
      current === size
        ? undefined
        : await $({
            nothrow: true
          })`curl --fail --location --show-error --connect-timeout 30 --speed-limit 1024 --speed-time 120 --continue-at - --output ${file} ${url}`;

    if (!result || result.exitCode === 0) {
      current = (await fs.stat(file)).size;
      if (current !== size) throw new Error(`下载文件大小不符：${file}（${current}/${size}）`);
      await fs.writeFile(`${file}.complete`, '');
      break;
    }
    if (attempt === 5) throw new Error(`下载失败：${url}\n${result.stderr}`);

    await sleep(5000);
  }
}

async function syncAsset(url: string) {
  const [, name] = /^https:\/\/[^\s?#]+\/([a-zA-Z0-9._-]+)$/.exec(url) || [];
  if (!name) throw new Error(`无效的下载地址：${url}`);
  if (names.has(name)) throw new Error(`下载文件名重复：${name}`);
  names.add(name);

  const file = path.join(directory, name).replaceAll('\\', '/');
  const complete = `${file}.complete`;

  if (!(await fs.pathExists(complete))) await downloadAsset(url, file);
  const key = [prefix, name].filter(Boolean).join('/');

  await $`aws s3 cp ${file} ${`s3://${bucket}/${key}`} --endpoint-url ${`https://${account}.r2.cloudflarestorage.com`} --region auto --only-show-errors`;
  await fs.rm(file);
  await fs.rm(complete);
}

const lines = createInterface({ input: fs.createReadStream('LLM-links.txt'), crlfDelay: Infinity });

for await (const url of lines) if (url) await syncAsset(url);
