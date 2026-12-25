const groups = [
    {
        label: 'MobX',
        links: [{ label: 'Overview', href: '/' }]
    }
];

export function Sidebar() {
    return (
        <aside className="document-sidebar" aria-label="Documentation navigation">
            {groups.map(({ label, links }) => (
                <section key={label}>
                    <h2>{label}</h2>
                    <ul>
                        {links.map(({ href, label: linkLabel }) => (
                            <li key={href}>
                                <a href={href}>{linkLabel}</a>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </aside>
    );
}
