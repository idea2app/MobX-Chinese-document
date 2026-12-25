'use client';

import {
    type ComponentProps,
    type FC,
    isValidElement,
    type PropsWithChildren,
    type ReactNode
} from 'react';
import reactElementToJSXString from 'react-element-to-jsx-string';

import { Card, CodeBlock } from 'idea-react';

import styles from './Example.module.less';

const CLIENT_REFERENCE_TAG = Symbol.for('react.client.reference');
const WRAPPED_TAGS = new Set([Symbol.for('react.memo'), Symbol.for('react.forward_ref')]);
const REPOSITORY_SOURCE_BASE = 'https://github.com/mobxjs/mobx/blob/main/';

const getTypeName = (type: unknown): string | undefined => {
    if (!type || (typeof type !== 'object' && typeof type !== 'function')) return;

    if ('displayName' in type && typeof type.displayName === 'string' && type.displayName)
        return type.displayName;

    if ('$$typeof' in type && type.$$typeof === CLIENT_REFERENCE_TAG)
        return '$$id' in type && typeof type.$$id === 'string' ? type.$$id.split('#').pop() : undefined;

    if ('$$typeof' in type && typeof type.$$typeof === 'symbol' && WRAPPED_TAGS.has(type.$$typeof))
        return getTypeName(('type' in type && type.type) || ('render' in type && type.render));

    if ('name' in type && typeof type.name === 'string' && type.name !== '_default')
        return type.name;
};

const getDisplayName = (node: ReactNode): string => {
    if (!isValidElement(node)) return 'UnknownElementType';

    const { type } = node;

    return typeof type === 'string'
        ? type
        : (getTypeName(type) ?? 'UnknownElementType');
};

const toSourceCode = (children: ReactNode) => {
    const element = isValidElement(children) ? children : <>{children}</>;

    return reactElementToJSXString(element, {
        displayName: getDisplayName,
        filterProps: (value: unknown) => value !== undefined
    });
};

export type CodeExampleProps = PropsWithChildren<{
    code?: string;
    source?: string;
}>;

export type CodeCardProps = CodeExampleProps & {
    language?: string;
};

const getSourceURL = (source: string) => new URL(source, REPOSITORY_SOURCE_BASE).href;

export const CodeCard: FC<CodeCardProps> = ({ children, code, language = 'tsx', source }) => (
    <Card className="my-6" body>
        <CodeBlock
            className={styles.code}
            language={language}
            header={
                source && (
                    <a href={getSourceURL(source)} target="_blank" rel="noreferrer">
                        {source}
                    </a>
                )
            }
        >
            {code ?? (typeof children === 'string' ? children : toSourceCode(children))}
        </CodeBlock>
    </Card>
);

export const DocumentCodeFence: FC<ComponentProps<'pre'>> = ({ children, ...props }) => {
    if (!isValidElement<ComponentProps<'code'>>(children) || children.type !== 'code')
        return <pre {...props}>{children}</pre>;

    const { className = '', children: code } = children.props;
    const sourceLanguage = className.replace(/^language-/, '') || 'text';
    const language = sourceLanguage === 'diff' ? 'text' : sourceLanguage;

    return <CodeCard language={language}>{code}</CodeCard>;
};

export const CodeExample: FC<CodeExampleProps> = ({ code, source, children }) => (
    <>
        {children}
        <CodeCard source={source}>{code ?? children}</CodeCard>
    </>
);
