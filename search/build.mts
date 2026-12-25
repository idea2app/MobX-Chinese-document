import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { searchIndex, searchResources } from './index.tsx';
import { site } from '../app/site.ts';

const directory = fileURLToPath(new URL('../dist/client/', import.meta.url));
const appDirectory = fileURLToPath(new URL('../app/', import.meta.url));
const entries = await Array.fromAsync(searchIndex(appDirectory));
const resources = searchResources(entries, site.chinese);

await Promise.all(
    Object.entries(resources).map(([name, { body }]) =>
        writeFile(join(directory, name), body, 'utf8')
    )
);

console.info(`已为 ${entries.length} 个页面生成 RSS、站点地图和 robots.txt。`);
