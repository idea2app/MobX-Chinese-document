'use client';

import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { Button, Drawer, Icon } from 'idea-react';
import { Component, type MouseEvent, type PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';

import { Toc } from './Toc';

@observer
export class Navigation extends Component<PropsWithChildren> {
    static displayName = 'Navigation';

    @observable accessor headerTarget: HTMLElement | null = null;
    @observable accessor navigationOpen = false;
    @observable accessor tocOpen = false;

    desktop?: MediaQueryList;

    @action
    componentDidMount() {
        this.headerTarget = document.getElementById('documentation-navigation-toggle');
        this.desktop = window.matchMedia('(min-width: 1024px)');
        this.desktop.addEventListener('change', this.handleBreakpoint);
    }

    componentWillUnmount() {
        this.desktop?.removeEventListener('change', this.handleBreakpoint);
    }

    showNavigation = action(() => (this.navigationOpen = true));
    hideNavigation = action(() => (this.navigationOpen = false));
    showToc = action(() => (this.tocOpen = true));
    hideToc = action(() => (this.tocOpen = false));

    handleBreakpoint = action(({ matches }: MediaQueryListEvent) => {
        if (matches) {
            this.navigationOpen = false;
            this.tocOpen = false;
        }
    });

    handleNavigationClick = ({ target, defaultPrevented }: MouseEvent<HTMLDialogElement>) => {
        if (!defaultPrevented && target instanceof Element && target.closest('a[href]'))
            this.hideNavigation();
    };

    handleTocClick = ({ target, defaultPrevented }: MouseEvent<HTMLDialogElement>) => {
        if (!defaultPrevented && target instanceof Element && target.closest('a[href^="#"]'))
            this.hideToc();
    };

    render() {
        const { headerTarget, navigationOpen, tocOpen } = this;
        const navigationToggle = (
            <Button
                size="sm"
                variant="solid"
                theme="inverse"
                aria-label="打开文档导航"
                aria-controls="documentation-navigation-drawer"
                aria-expanded={navigationOpen}
                icon
                onClick={this.showNavigation}
            >
                <Icon name="list" aria-hidden="true" />
            </Button>
        );

        return (
            <>
                {headerTarget && createPortal(navigationToggle, headerTarget)}

                <div className="position-fixed bottom-0 start-50 translate-middle-x d-flex justify-content-center mb-5 pe-none lg:d-none z-fixed">
                    <Button
                        variant="solid"
                        theme="inverse"
                        className="rounded-pill px-5 fs-sm shadow-lg pe-auto"
                        aria-controls="documentation-toc-drawer"
                        aria-expanded={tocOpen}
                        onClick={this.showToc}
                    >
                        <Icon name="list" aria-hidden="true" />
                        本页目录…
                    </Button>
                </div>

                <Drawer
                    id="documentation-navigation-drawer"
                    title="文档导航"
                    placement="start"
                    open={navigationOpen}
                    onDismiss={this.hideNavigation}
                    onClick={this.handleNavigationClick}
                >
                    {this.props.children}
                </Drawer>

                <Drawer
                    id="documentation-toc-drawer"
                    title="本页目录"
                    placement="end"
                    open={tocOpen}
                    onDismiss={this.hideToc}
                    onClick={this.handleTocClick}
                >
                    <Toc onItemClick={this.hideToc} />
                </Drawer>
            </>
        );
    }
}
