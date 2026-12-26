'use client';

import '@khmyznikov/pwa-install';

import { Component } from 'react';

export class PWAInstall extends Component {
  componentDidMount() {
    if (import.meta.env.PROD && 'serviceWorker' in navigator)
      void navigator.serviceWorker.register('/sw.js');
  }

  render() {
    return <pwa-install manifest-url="/manifest.json" />;
  }
}
