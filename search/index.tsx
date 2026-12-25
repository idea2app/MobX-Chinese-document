/** @jsxImportSource preact */
/** @jsxRuntime automatic */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { createProcessor } from '@mdx-js/mdx';
import { parseSync } from '@swc/core';
import type { RenderableProps } from 'preact';
import renderToString from 'preact-render-to-string';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import type { Plugin } from 'vite';

import type { DocumentSearchEntry } from '../component/Document/Search/model.ts';
import nextConfig from '../next.config.ts';

declare module 'preact' {
    // eslint-disable-next-line @typescript-eslint/no-namespace -- XML tags extend the JSX namespace.
    namespace JSX {
        interface IntrinsicElements extends Record<
            'channel' | 'description' | 'language' | 'item' | 'url' | 'loc',
            RenderableProps<{ key?: string }>
        > {
            rss: RenderableProps<{ version: string }>;
            guid: RenderableProps<{ isPermaLink: string }>;
            urlset: RenderableProps<{ xmlns: string }>;
        }
    }
}

interface SearchNode {
    type: string;
    value?: string;
    depth?: number;
    // eslint-disable-next-line no-restricted-syntax -- AST children are not component props.
    children?: SearchNode[];
}

const textContent = (node: SearchNode): string =>
    ['text', 'inlineCode', 'code'].includes(node.type)
        ? node.value || ''
        : (node.children || []).map(textContent).join(' ');

const headingText = (node: SearchNode): string =>
    node.type === 'heading' && node.depth === 1
        ? textContent(node).trim()
        : (node.children || []).map(headingText).find(Boolean) || '';

const processor = createProcessor({ remarkPlugins: [remarkFrontmatter, remarkGfm] });

const tsxText = (node: unknown): string => {
    if (Array.isArray(node)) return node.map(tsxText).join(' ');
    if (!node || typeof node !== 'object') return '';

    if ('type' in node) {
        if (node.type === 'ImportDeclaration' || node.type === 'JSXAttribute') return '';
        if (
            (node.type === 'JSXText' || node.type === 'StringLiteral') &&
            'value' in node &&
            typeof node.value === 'string'
        )
            return node.value;
    }

    return Object.entries(node)
        .filter(([key]) => !['span', 'ctxt', 'typeAnnotation', 'typeArguments'].includes(key))
        .map(([, value]) => tsxText(value))
        .join(' ');
};

export async function* searchIndex(directory: string): AsyncGenerator<DocumentSearchEntry> {
    for (const { name, parentPath } of await readdir(directory, {
        recursive: true,
        withFileTypes: true
    })) {
        if (name !== 'page.mdx' && name !== 'page.tsx') continue;

        const source = await readFile(join(parentPath, name), 'utf8');
        const tree = name === 'page.mdx' ? processor.parse(source) : undefined;
        const path = relative(directory, parentPath);
        const text = tree
            ? textContent(tree)
            : tsxText(parseSync(source, { syntax: 'typescript', tsx: true }));

        yield {
            title: (tree && headingText(tree)) || path || 'MobX',
            href: './' + path.split(sep).map(encodeURIComponent).join('/') + (path ? '/' : ''),
            description: text.replace(/\s+/g, ' ').trim()
        };
    }
}

export const searchResources = (entries: readonly DocumentSearchEntry[], origin: string) => {
    const url = new URL(origin);
    const { protocol, username, password, pathname, search, hash } = url;
    if (
        !['http:', 'https:'].includes(protocol) ||
        username ||
        password ||
        pathname !== '/' ||
        search ||
        hash
    )
        throw new Error('SITE_URL must be an HTTP(S) origin without a path, query or fragment.');

    const base = new URL(`${nextConfig.basePath || ''}/`, url);
    const rss = (
        <rss version="2.0">
            <channel>
                <title>MobX 文档</title>
                <link>{base.href}</link>
                <description>MobX 官方文档中文翻译，包含完整页面文本。</description>
                <language>zh-CN</language>
                {entries.map(({ title, href, description }) => {
                    const link = new URL(href, base).href;

                    return (
                        <item key={link}>
                            <title>{title}</title>
                            <link>{link}</link>
                            <guid isPermaLink="true">{link}</guid>
                            <description>{description}</description>
                        </item>
                    );
                })}
            </channel>
        </rss>
    );
    const sitemap = (
        <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
            {entries.map(({ href }) => (
                <url key={href}>
                    <loc>{new URL(href, base).href}</loc>
                </url>
            ))}
        </urlset>
    );
    const declaration = '<?xml version="1.0" encoding="UTF-8"?>\n';

    return {
        'rss.xml': {
            type: 'application/rss+xml',
            body: declaration + renderToString(rss)
        },
        'sitemap.xml': {
            type: 'application/xml',
            body: declaration + renderToString(sitemap)
        },
        'robots.txt': {
            type: 'text/plain',
            body: `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', base).href}\n`
        }
    };
};

export const documentationSearch = (directory: string): Plugin => ({
    name: 'documentation-search',
    apply: 'serve',
    configureServer(server) {
        server.middlewares.use(async (request, response, next) => {
            const pathname = request.url?.split('?')[0];
            const filename = (['rss.xml', 'sitemap.xml', 'robots.txt'] as const).find(
                name => pathname === `${nextConfig.basePath || ''}/${name}`
            );
            if (!filename) return next();

            try {
                const entries = await Array.fromAsync(searchIndex(directory));
                const protocol = server.config.server.https ? 'https' : 'http';
                const origin = `${protocol}://${request.headers.host}`;
                const resources = searchResources(entries, origin);
                const resource = resources[filename];

                response.setHeader('Content-Type', `${resource.type}; charset=utf-8`);
                response.setHeader('Cache-Control', 'no-store');
                response.end(resource.body);
            } catch (error) {
                next(error);
            }
        });
    }
});
