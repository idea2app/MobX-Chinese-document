'use client';

import { Icon, MenuItem, Navbar } from 'idea-react';
import { type FC, type ReactNode } from 'react';

import { site } from '../../app/site';
import styles from './Header.module.less';
import { DropdownMenu } from './DropdownMenu';

export type DocumentLink = Record<'label' | 'href', string>;

export interface DocumentHeaderProps {
    links: readonly DocumentLink[];
    versions?: readonly DocumentLink[];
    version?: string;
    homeHref?: string;
    brand?: string;
    repositoryHref?: string;
    search?: ReactNode;
    colorMode?: ReactNode;
}

export const DocumentHeader: FC<DocumentHeaderProps> = ({
    links,
    versions = [],
    version,
    homeHref = '/',
    search,
    colorMode,
    brand = site.title,
    repositoryHref = site.repository
}) => (
    <header className={`${styles.documentHeader} position-sticky top-0 z-fixed bg-primary`}>
        <a
            className="visually-hidden-focusable position-absolute top-0 start-0 bg-body p-4 z-fixed"
            href="#content"
        >
            跳转到正文
        </a>
        <Navbar
            expand="lg"
            theme="dark"
            className="bg-primary d-flex flex-wrap lg:flex-nowrap align-items-center justify-content-between gap-5 px-5 py-4 md:px-7"
            aria-label="主导航"
        >
            <div className="d-flex align-items-center gap-5 flex-shrink-0">
                <a
                    className="navbar-brand d-inline-flex fg-white fw-bold text-decoration-none"
                    href={homeHref}
                    aria-label={`${brand}首页`}
                >
                    {brand}
                </a>
                <div className="navbar-nav d-none lg:d-flex flex-row align-items-center gap-5">
                    {links.map(({ href, label }) => (
                        <a key={label} className="nav-link" href={href}>
                            {label}
                        </a>
                    ))}
                </div>
                <div className="lg:d-none">
                    <DropdownMenu label="导航" toggleProps={{ className: 'fg-white' }}>
                        {links.map(({ href, label }) => (
                            <MenuItem key={label} href={href}>
                                {label}
                            </MenuItem>
                        ))}
                    </DropdownMenu>
                </div>
            </div>
            {search}
            <div className="d-flex align-items-center gap-5 ms-auto flex-shrink-0">
                <a className="d-inline-flex fg-white" href={repositoryHref} aria-label="GitHub">
                    <Icon name="github" aria-hidden="true" />
                </a>
                {version && versions.length > 0 && (
                    <DropdownMenu
                        label={`v${version.split('.').slice(0, 2).join('.')}`}
                        toggleProps={{
                            variant: 'link',
                            className: 'nav-link px-1 gap-1 fg-white'
                        }}
                    >
                        {versions.map(({ href, label }) => (
                            <MenuItem key={label} href={href}>
                                {label}
                            </MenuItem>
                        ))}
                    </DropdownMenu>
                )}
                {colorMode}
                <span id="documentation-navigation-toggle" className="lg:d-none" />
            </div>
        </Navbar>
    </header>
);
