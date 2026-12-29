'use client';

import dynamic from 'next/dynamic';

export const DocumentSearch = dynamic(() => import('./index'), { ssr: false });
