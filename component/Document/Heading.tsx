import classNames from 'classnames';
import {
    type ComponentProps,
    type FC,
    isValidElement,
    type PropsWithChildren,
    type ReactElement,
    type ReactNode
} from 'react';

import styles from './Heading.module.less';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

type HeadingProps = ComponentProps<'h1'> & {
    as: HeadingTag;
    nextId: (children: ReactNode) => string;
};

const textOf = (node: ReactNode): string => {
    if (Array.isArray(node)) return node.map(textOf).join('');
    if (isValidElement<PropsWithChildren>(node)) return textOf(node.props.children);

    return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
};

export function createHeadingIds() {
    const ids = new Set<string>();

    return (children: ReactNode) => {
        const base =
            textOf(children)
                .toLocaleLowerCase()
                .normalize('NFKD')
                .replace(/\p{M}/gu, '')
                .replace(/[^\p{L}\p{N}]+/gu, '-')
                .replace(/^-+|-+$/g, '') || 'section';
        let id = base;
        let suffix = 1;

        while (ids.has(id)) id = `${base}-${suffix++}`;

        ids.add(id);

        return id;
    };
}

export const documentTitle = Symbol('documentTitle');

export const isDocumentTitle = (child: ReactNode): child is ReactElement<ComponentProps<'h1'>> =>
    isValidElement(child) &&
    typeof child.type === 'function' &&
    documentTitle in child.type &&
    child.type[documentTitle] === true;

export const Heading: FC<HeadingProps> = ({
    as: Tag,
    nextId,
    id,
    className,
    children,
    ...props
}) => {
    const headingId = id ?? nextId(children);

    return (
        <Tag
            {...props}
            id={headingId}
            className={classNames(Tag !== 'h1' && styles.heading, className)}
        >
            {children}
            {Tag !== 'h1' && headingId && (
                <a
                    className={`${styles.anchor} ms-2 fw-normal text-decoration-none opacity-0`}
                    href={`#${headingId}`}
                    aria-label={`链接到本节：${headingId.replace(/-/g, ' ')}`}
                />
            )}
        </Tag>
    );
};
