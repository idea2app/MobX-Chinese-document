import { type FC, type ReactNode } from 'react';

import { site } from '../../app/site';
import { DropdownMenu } from './DropdownMenu';
import { Icon, MenuItem, Navbar, NavbarBrand, NavbarNav } from './Navbar';
import { PWAInstall } from './PWAInstall';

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
  <header className="position-sticky top-0 z-fixed bg-primary" style={{ minHeight: '4rem' }}>
    <a
      className="visually-hidden-focusable position-absolute top-0 start-0 bg-body p-4 z-fixed"
      href="#content"
    >
      跳转到正文
    </a>
    <Navbar
      expand="md"
      theme="dark"
      className="bg-primary d-flex flex-wrap md:flex-nowrap align-items-center justify-content-between gap-5 px-5 py-4 md:px-7"
      aria-label="主导航"
    >
      <div className="d-flex align-items-center gap-5 flex-shrink-0">
        <NavbarBrand
          className="d-inline-flex align-items-center gap-2 fg-white fw-bold text-decoration-none"
          href={homeHref}
          aria-label={`${brand}首页`}
        >
          <img src="https://mobx.js.org/assets/mobx.png" alt="" width="28" height="28" />
          {brand}
        </NavbarBrand>
        <NavbarNav as="div" className="d-none md:d-flex flex-row align-items-center gap-5">
          {links.map(({ href, label }) => (
            <a key={label} className="nav-link" href={href}>
              {label}
            </a>
          ))}
        </NavbarNav>
        <div className="md:d-none">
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
        <a
          className="d-inline-flex"
          href="https://standwithukraine.com.ua/"
          aria-label="声援乌克兰"
        >
          <svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true">
            <path fill="#0057b7" d="M0 0h24v8H0z" />
            <path fill="#ffdd00" d="M0 8h24v8H0z" />
          </svg>
        </a>
        <a className="d-inline-flex fg-white" href={repositoryHref} aria-label="GitHub">
          <Icon name="github" />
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
        <PWAInstall />
        <span id="documentation-navigation-toggle" className="md:d-none" />
      </div>
    </Navbar>
  </header>
);
