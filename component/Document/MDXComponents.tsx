import type { ComponentProps } from 'react';

const defaultComponents = {
    a: ({ href, ...props }: ComponentProps<'a'>) => (
        <a
            href={href}
            target={href?.startsWith('http') ? '_blank' : undefined}
            rel={href?.startsWith('http') ? 'noreferrer' : undefined}
            {...props}
        />
    )
};

export function useMDXComponents(components: Record<string, unknown> = {}) {
    return { ...defaultComponents, ...components };
}
