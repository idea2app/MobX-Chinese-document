const groups = [
    {
        label: 'Introduction',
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
        label: 'MobX core',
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
        label: 'MobX and React',
        pages: [
            'react-compiler',
            'react-integration',
            'react-optimizations',
            'react/react-integration',
            'react/react-performance'
        ]
    },
    {
        label: 'API reference',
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
        label: 'More',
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
    path
        .split('/')
        .at(-1)!
        .replace(/-/g, ' ')
        .replace(/\b\w/g, letter => letter.toUpperCase())
        .replace(/\bMobx\b/g, 'MobX')
        .replace(/\bApi\b/g, 'API');

export function Sidebar() {
    return (
        <aside className="document-sidebar" aria-label="Documentation navigation">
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
