import type { PropsWithChildren } from 'react';

export function DocumentFooter({ children }: PropsWithChildren) {
    return <footer className="document-footer">{children}</footer>;
}
