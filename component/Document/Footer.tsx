import type { PropsWithChildren } from 'react';

export function DocumentFooter({ children }: PropsWithChildren) {
    return (
        <footer className="py-6 px-7 border-top fg-3 fs-sm text-center">
            {children}
        </footer>
    );
}
