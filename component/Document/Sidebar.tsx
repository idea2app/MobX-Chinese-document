import localizedLabels from '../../app/navigation-labels.json';
import styles from './Sidebar.module.less';

const groups = [
    {
        label: '入门',
        pages: [
            'about-this-documentation',
            'installation',
            'the-gist-of-mobx',
            'intro/concepts',
            'intro/how-to-read',
            'intro/installation'
        ]
    },
    {
        label: 'MobX 核心',
        pages: [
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
        ]
    },
    {
        label: 'MobX 与 React',
        pages: [
            'react-compiler',
            'react-integration',
            'react-optimizations',
            'react/react-integration',
            'react/react-performance'
        ]
    },
    {
        label: 'API 参考',
        pages: [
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
        ]
    },
    {
        label: '更多',
        pages: [
            'backers-sponsors',
            'best/debugging-mobx',
            'best/decorators',
            'best/store',
            'best/what-does-mobx-react-to',
            'faq/migrate-to-6',
            'LINKS'
        ]
    }
];

const labelFor = (path: string) =>
    localizedLabels[path as keyof typeof localizedLabels] ??
    path
        .split('/')
        .at(-1)!
        .replace(/-/g, ' ')
        .replace(/\b\w/g, letter => letter.toUpperCase())
        .replace(/\bMobx\b/g, 'MobX')
        .replace(/\bApi\b/g, 'API');

export function Sidebar() {
    return (
        <aside
            className={styles.documentSidebar}
            aria-label="Documentation navigation"
        >
            <section>
                <h2>MobX</h2>
                <ul>
                    <li>
                        <a href="/">Overview</a>
                    </li>
                </ul>
            </section>
            {groups.map(({ label, pages }) => (
                <section key={label}>
                    <h2>{label}</h2>
                    <ul>
                        {pages.map(path => (
                            <li key={path}>
                                <a href={`/${path}/`}>{labelFor(path)}</a>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </aside>
    );
}
