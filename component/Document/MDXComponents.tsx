import type { ComponentProps } from 'react';

const defaultComponents = {
    h1: ({ className, ...props }: ComponentProps<'h1'>) => (
        <h1
            className={[
                'd-flex',
                'w-100',
                'justify-content-start',
                className
            ]
                .filter(Boolean)
                .join(' ')}
            {...props}
        />
    ),
    a: ({ href, className, ...props }: ComponentProps<'a'>) => (
        <a
            href={href}
            className={['fg-primary', className].filter(Boolean).join(' ')}
            target={href?.startsWith('http') ? '_blank' : undefined}
            rel={href?.startsWith('http') ? 'noreferrer' : undefined}
            {...props}
        />
    ),
    blockquote: ({ className, ...props }: ComponentProps<'blockquote'>) => (
        <blockquote
            className={['fg-3', className].filter(Boolean).join(' ')}
            {...props}
        />
    )
};

export function useMDXComponents(components: Record<string, unknown> = {}) {
    return { ...defaultComponents, ...components };
}
