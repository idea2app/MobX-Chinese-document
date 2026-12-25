'use client';

import classNames from 'classnames';
import { Icon, Nav, NavItem, NavLink, Stack } from 'idea-react';
import { type FC } from 'react';

import localizedLabels from '../../app/navigation-labels.json';
import nextConfig from '../../next.config.ts';
import styles from './Sidebar.module.less';

type NavLinkData = Record<'label' | 'slug', string> & { href?: string };

type NavGroup = Record<'label' | 'icon', string> & {
    items: readonly NavLinkData[];
};

const labelFor = (slug: string) =>
    !slug
        ? '概览'
        : localizedLabels[slug as keyof typeof localizedLabels] ??
          slug
              .split('/')
              .at(-1)!
              .replace(/-/g, ' ')
              .replace(/\b\w/g, letter => letter.toUpperCase())
              .replace(/\bMobx\b/g, 'MobX')
              .replace(/\bApi\b/g, 'API');

const pages = (paths: string[]): NavLinkData[] =>
    paths.map(slug => ({ label: labelFor(slug), slug }));

export const documentGroups: NavGroup[] = [
    {
        label: 'MobX',
        icon: 'diagram-3',
        items: pages([''])
    },
    {
        label: '入门',
        icon: 'rocket-takeoff',
        items: pages([
            'about-this-documentation',
            'installation',
            'the-gist-of-mobx',
            'intro/concepts',
            'intro/how-to-read',
            'intro/installation'
        ])
    },
    {
        label: 'MobX 核心',
        icon: 'gear',
        items: pages([
            'actions',
            'analyzing-reactivity',
            'collection-utilities',
            'computeds',
            'computeds-with-args',
            'configuration',
            'custom-observables',
            'defining-data-stores',
            'enabling-decorators',
            'intercept-and-observe',
            'lazy-observables',
            'migrating-from-4-or-5',
            'migrating-from-6-to-7',
            'mobx-utils',
            'observable-state',
            'reactions',
            'subclassing',
            'understanding-reactivity'
        ])
    },
    {
        label: 'MobX 与 React',
        icon: 'code-slash',
        items: pages([
            'react-compiler',
            'react-integration',
            'react-optimizations',
            'react/react-integration',
            'react/react-performance'
        ])
    },
    {
        label: 'API 参考',
        icon: 'braces',
        items: pages([
            'api',
            'refguide/action',
            'refguide/api',
            'refguide/autorun',
            'refguide/computed',
            'refguide/computed-with-args',
            'refguide/configure',
            'refguide/extending',
            'refguide/mobx-utils',
            'refguide/modifiers',
            'refguide/object',
            'refguide/object-api',
            'refguide/observable',
            'refguide/observe',
            'refguide/on-become-observed',
            'refguide/set'
        ])
    },
    {
        label: '更多',
        icon: 'three-dots',
        items: pages([
            'backers-sponsors',
            'best/debugging-mobx',
            'best/decorators',
            'best/store',
            'best/what-does-mobx-react-to',
            'faq/migrate-to-6',
            'LINKS'
        ])
    }
];

const basePath = nextConfig.basePath || '';

export interface SidebarProps {
    active?: string;
}

function renderItem(active: string | undefined, { label, slug, href }: NavLinkData) {
    const current = active === slug;

    return (
        <NavItem key={slug || 'overview'}>
            <NavLink
                className={classNames('border-0 text-wrap ms-4 py-1 justify-content-start', {
                    active: current,
                    'fw-semibold': current
                })}
                href={href ?? `${basePath}/${slug}${slug ? '/' : ''}`}
                aria-current={current ? 'page' : undefined}
            >
                {label}
            </NavLink>
        </NavItem>
    );
}

function renderGroup(active: string | undefined, { label, icon, items }: NavGroup, index: number) {
    return (
        <Stack
            key={label}
            className={classNames('py-2', index === 0 && 'md:pt-0 lg:pt-2')}
        >
            <strong className="d-flex align-items-center gap-1 fw-semibold">
                <Icon name={icon} className="fg-primary" aria-hidden="true" />
                {label}
            </strong>
            <Nav as="ul" className="mt-1" vertical>
                {items.map(renderItem.bind(null, active))}
            </Nav>
        </Stack>
    );
}

export const Sidebar: FC<SidebarProps> = ({ active }) => (
    <nav
        className={`d-flex flex-column pb-3 text-sm position-sticky overflow-y-auto ${styles.sidebar}`}
        aria-label="文档导航"
    >
        {documentGroups.map(renderGroup.bind(null, active))}
    </nav>
);
