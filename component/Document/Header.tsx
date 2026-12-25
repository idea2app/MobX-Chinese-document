import { navigation, site } from '../../app/site';

export function DocumentHeader() {
    return (
        <header className="document-header">
            <a className="document-brand" href="/">
                {site.title}
            </a>
            <nav className="document-links" aria-label="Main navigation">
                {navigation.map(({ href, label }) => (
                    <a key={href} href={href}>
                        {label}
                    </a>
                ))}
                <a className="document-language" href={site.english}>
                    English
                </a>
            </nav>
        </header>
    );
}
