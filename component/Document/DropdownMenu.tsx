'use client';

import { Menu, type MenuProps, Icon } from 'idea-react';
import { type FC, type PropsWithChildren, type ReactNode } from 'react';

export interface DropdownMenuProps extends PropsWithChildren, Pick<MenuProps, 'toggleProps'> {
    label: ReactNode;
    className?: string;
}

export const DropdownMenu: FC<DropdownMenuProps> = ({
    label,
    className = '',
    children,
    toggleProps
}) => (
    <Menu
        className={className}
        menuClassName="mt-3"
        autoClose="outside"
        toggleProps={{
            variant: 'text',
            ...toggleProps,
            className: `d-flex justify-content-center align-items-center gap-1 h-100 ${toggleProps?.className ?? ''}`
        }}
        label={
            <>
                {label}
                <Icon name="chevron-expand" size={0.75} aria-hidden="true" />
            </>
        }
    >
        {children}
    </Menu>
);
