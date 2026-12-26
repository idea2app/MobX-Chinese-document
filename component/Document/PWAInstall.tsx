'use client';

import '@khmyznikov/pwa-install';

import { observable } from 'mobx';
import { observer } from 'mobx-react';
import { Component, type ComponentRef, createRef } from 'react';

@observer
export class PWAInstall extends Component {
  private readonly installer = createRef<ComponentRef<'pwa-install'>>();

  @observable accessor installAvailable = false;

  private readonly handleInstallAvailable = () => {
    this.installAvailable = true;
  };

  componentDidMount() {
    const installer = this.installer.current;
    installer?.addEventListener('pwa-install-available-event', this.handleInstallAvailable);
    this.installAvailable = Boolean(installer?.isInstallAvailable);

    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

    void import('virtual:serwist')
      .then(({ getSerwist }) => getSerwist())
      .then(worker => worker?.register())
      .catch(error => console.error('Service worker registration failed', error));
  }

  componentWillUnmount() {
    this.installer.current?.removeEventListener(
      'pwa-install-available-event',
      this.handleInstallAvailable
    );
  }

  render() {
    return (
      <>
        <pwa-install ref={this.installer} manifest-url="/manifest.json" />
        {this.installAvailable && (
          <button
            className="btn btn-light btn-sm text-nowrap"
            type="button"
            onClick={() => this.installer.current?.showDialog(true)}
          >
            安装应用
          </button>
        )}
      </>
    );
  }
}
