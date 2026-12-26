'use client';

import classNames from 'classnames';
import { Icon, Nav, NavItem, NavLink, Stack } from 'idea-react';
import { type FC } from 'react';

import localizedLabels from '../../app/navigation-labels.json';
import nextConfig from '../../next.config.ts';
import styles from './Sidebar.module.less';

type NavLinkData = Record<'label' | 'slug', string> & {
  href?: string;
  children?: readonly NavLinkData[];
};

type NavGroup = Record<'label' | 'icon', string> & {
  items: readonly NavLinkData[];
};

const labelFor = (slug: string) =>
  !slug
    ? localizedLabels.README
    : (localizedLabels[slug as keyof typeof localizedLabels] ??
      slug
        .split('/')
        .at(-1)!
        .replace(/-/g, ' ')
        .replace(/\b\w/g, letter => letter.toUpperCase())
        .replace(/\bMobx\b/g, 'MobX')
        .replace(/\bApi\b/g, 'API'));

const pages = (paths: string[]): NavLinkData[] =>
  paths.map(slug => ({ label: labelFor(slug), slug }));

export const documentGroups: NavGroup[] = [
  {
    label: '简介',
    icon: 'rocket-takeoff',
    items: pages(['', 'about-this-documentation', 'installation', 'the-gist-of-mobx'])
  },
  {
    label: 'MobX 核心',
    icon: 'gear',
    items: pages(['observable-state', 'actions', 'computeds', 'reactions', 'api'])
  },
  {
    label: 'MobX 与 React',
    icon: 'code-slash',
    items: pages(['react-integration', 'react-optimizations', 'react-compiler'])
  },
  {
    label: '技巧与窍门',
    icon: 'lightbulb',
    items: pages([
      'defining-data-stores',
      'understanding-reactivity',
      'subclassing',
      'analyzing-reactivity',
      'errors',
      'computeds-with-args',
      'mobx-utils',
      'custom-observables',
      'lazy-observables',
      'collection-utilities',
      'intercept-and-observe'
    ])
  },
  {
    label: '进阶配置',
    icon: 'sliders',
    items: pages([
      'configuration',
      'enabling-decorators',
      'migrating-from-6-to-7',
      'migrating-from-4-or-5'
    ])
  },
  {
    label: '生态扩展',
    icon: 'boxes',
    items: [
      {
        ...pages(['extensions/mobx-restful'])[0],
        children: pages([
          'extensions/mobx-restful/strapi',
          'extensions/mobx-restful/supabase',
          'extensions/mobx-restful/mobx-github',
          'extensions/mobx-restful/mobx-lark',
          'extensions/mobx-restful/mobx-usa-congress'
        ])
      },
      ...pages([
        'extensions/mobx-restful-migrator',
        'extensions/mobx-downloader',
        'extensions/mobx-react-helper',
        'extensions/mobx-vue-helper',
        'extensions/mobx-i18n',
        'extensions/ui-and-templates'
      ])
    ]
  }
];

const basePath = nextConfig.basePath || '';

export interface SidebarProps {
  active?: string;
}

function renderItem(
  active: string | undefined,
  { label, slug, href, children }: NavLinkData,
  depth = 0
) {
  const current = active === slug;

  return (
    <NavItem key={slug || 'overview'} className={children?.length ? 'flex-column' : undefined}>
      <NavLink
        className={classNames(
          'border-0 text-wrap py-1 justify-content-start',
          depth === 0 ? 'ms-4' : 'ms-2',
          { active: current, 'fw-semibold': current }
        )}
        href={href ?? `${basePath}/${slug}${slug ? '/' : ''}`}
        aria-current={current ? 'page' : undefined}
      >
        {label}
      </NavLink>
      {children?.length ? (
        <Nav as="ul" className="mt-1 ms-6 border-start" vertical>
          {children.map(item => renderItem(active, item, depth + 1))}
        </Nav>
      ) : null}
    </NavItem>
  );
}

const renderGroup = (
  active: string | undefined,
  { label, icon, items }: NavGroup,
  index: number
) => (
  <Stack key={label} className={classNames('py-2', index === 0 && 'md:pt-0 lg:pt-2')}>
    <strong className="d-flex align-items-center gap-1 fw-semibold">
      <Icon name={icon} className="fg-primary" />
      {label}
    </strong>
    <Nav as="ul" className="mt-1" vertical>
      {items.map(item => renderItem(active, item))}
    </Nav>
  </Stack>
);

export const Sidebar: FC<SidebarProps> = ({ active }) => (
  <nav
    className={`d-flex flex-column pb-3 text-sm position-sticky overflow-y-auto ${styles.sidebar}`}
    aria-label="文档导航"
  >
    {documentGroups.map(renderGroup.bind(null, active))}
  </nav>
);
