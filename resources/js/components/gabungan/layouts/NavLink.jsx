import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import {
    getShapeStyle,
    getStyleColorValue,
    hexToRgba,
} from '@/components/gabungan/theme/Style';
import { cn } from '@/lib/utils';

const normalizePath = (value = '') => {
    const path = String(value).split('?')[0].split('#')[0];
    if (!path) return '/';
    return path.length > 1 ? path.replace(/\/+$/, '') : path;
};

function useSafeCurrentUrl() {
    try {
        const page = usePage();
        return page?.url ?? '';
    } catch {
        if (typeof window !== 'undefined') return window.location.pathname;
        return '/';
    }
}

export function NavLink({
    href = '/',
    active,
    children,
    icon,
    iconPosition = 'left',
    size = 14,
    iconSize,
    gap = 8,
    paddingX,
    paddingY,
    radius,
    color = 'auto',
    surfaceTone = 'auto',
    className,
    exact = false,
    appearance = 'default',
    mobile = false,
    activeClassName,
    inactiveClassName,
    style,
    ...props
}) {
    const url = useSafeCurrentUrl();
    const currentPath = normalizePath(url);
    const targetPath = normalizePath(href);
    const matches = exact
        ? currentPath === targetPath
        : currentPath === targetPath || (targetPath !== '/' && currentPath.startsWith(`${targetPath}/`));
    const isActive = active !== undefined ? active : matches;

    const isUnderline = appearance === 'underline';
    const isSolidLightText = surfaceTone === 'solid-light-text' || appearance === 'floating-dark';
    const isSolidDarkText = surfaceTone === 'solid-dark-text';
    const isSolidSurface = isSolidLightText || isSolidDarkText;

    const numericSize = Math.max(11, Number.isFinite(Number(size)) ? Number(size) : 14);
    const resolvedIconSize = Math.max(12, Number.isFinite(Number(iconSize)) ? Number(iconSize) : numericSize + 2);
    const numericGap = Math.max(0, Number.isFinite(Number(gap)) ? Number(gap) : 8);

    const resolvedPx = paddingX !== undefined && paddingX !== null && paddingX !== ''
        ? Math.max(0, Number(paddingX))
        : (mobile ? 14 : 12);
    const resolvedPy = paddingY !== undefined && paddingY !== null && paddingY !== ''
        ? Math.max(0, Number(paddingY))
        : (mobile ? 10 : 7);
    const resolvedRadius = radius !== undefined && radius !== null && radius !== ''
        ? Math.max(0, Number(radius))
        : (isUnderline ? 0 : 8);

    const normalizedColor = String(color ?? 'auto').trim();
    const isAutoColor = !normalizedColor || normalizedColor.toLowerCase() === 'auto' || normalizedColor.toLowerCase() === 'default';
    const resolvedAccent = isAutoColor ? 'var(--primary)' : getStyleColorValue(normalizedColor);

    const activeStyles = activeClassName ?? (isSolidLightText
        ? 'bg-white/18 font-semibold text-current'
        : isSolidDarkText
            ? 'bg-black/10 font-semibold text-current'
            : 'font-semibold');

    const inactiveStyles = inactiveClassName ?? (isSolidLightText
        ? 'text-current opacity-80 hover:bg-white/10 hover:opacity-100'
        : isSolidDarkText
            ? 'text-current opacity-75 hover:bg-black/10 hover:opacity-100'
            : surfaceTone === 'inherit'
                ? 'text-current opacity-75 hover:bg-current/10 hover:opacity-100'
                : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/[0.07] dark:hover:text-white');

    const customActiveStyle = isActive && !isSolidSurface
        ? (isUnderline
            ? {
                color: resolvedAccent,
                borderBottomWidth: '2px',
                borderBottomStyle: 'solid',
                borderBottomColor: resolvedAccent,
            }
            : {
                color: resolvedAccent,
                backgroundColor: resolvedAccent.startsWith('#')
                    ? hexToRgba(resolvedAccent, 0.13)
                    : `color-mix(in srgb, ${resolvedAccent} 13%, transparent)`,
            })
        : {};

    const renderedIcon = icon
        ? (typeof icon === 'string'
            ? <Icon name={icon} size={resolvedIconSize} color="currentColor" className="shrink-0" />
            : icon)
        : null;

    return (
        <Link
            href={href}
            {...props}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
                'inline-flex items-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500',
                mobile && 'w-full justify-start',
                isActive ? activeStyles : inactiveStyles,
                className
            )}
            style={{
                gap: `${numericGap}px`,
                paddingInline: `${resolvedPx}px`,
                paddingBlock: `${resolvedPy}px`,
                ...getShapeStyle('default', false, false, resolvedRadius),
                ...customActiveStyle,
                ...style,
            }}
        >
            {iconPosition === 'left' && renderedIcon}
            <Typography
                variant="span"
                inline
                size={numericSize}
                weight={isActive ? 'semibold' : 'medium'}
                color="inherit"
                nowrap
            >
                {children}
            </Typography>
            {iconPosition === 'right' && renderedIcon}
        </Link>
    );
}

export default NavLink;
