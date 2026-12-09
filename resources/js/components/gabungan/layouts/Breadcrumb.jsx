import React from 'react';
import { Breadcrumbs as MantineBreadcrumbs } from '@mantine/core';
import { Link } from '@inertiajs/react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import {
    getBorderStyle,
    getShapeStyle,
    getStyleColorValue,
    getVariantColorStyle,
} from '@/components/gabungan/theme/Style';
import { cn } from '@/lib/utils';

const LEGACY_SIZES = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
};

const TEXT_SEPARATORS = new Set(['/', '>', '•', '|', '·', '→', '»']);

function resolveNumericSize(size, fallback = 14) {
    if (typeof size === 'number' && Number.isFinite(size)) return Math.max(10, size);
    if (typeof size === 'string') {
        const trimmed = size.trim();
        if (Object.prototype.hasOwnProperty.call(LEGACY_SIZES, trimmed)) return LEGACY_SIZES[trimmed];
        if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) return Math.max(10, Number(trimmed));
    }
    return fallback;
}

/**
 * Breadcrumb universal untuk Laravel + Inertia + React + Mantine.
 * Terintegrasi dengan Icon, Typography, dan Style.jsx dengan dukungan ukuran/jarak angka (px).
 */
export default function Breadcrumb({
    items = [],
    separator = 'chevronRight',
    separatorSize,
    showHomeIcon = false,
    size = 14,
    gap = 6,
    color,
    activeColor,
    separatorColor,
    variant = 'plain',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    surfaceColor = 'default',
    paddingX = 0,
    paddingY = 0,
    radius = 8,
    borderColor,
    borderWidth = 1,
    className,
    itemClassName,
    linkClassName,
    currentClassName,
    separatorClassName,
    ariaLabel = 'Breadcrumb',
    style,
    ...props
}) {
    const resolvedSize = resolveNumericSize(size, 14);
    const resolvedSeparatorSize = resolveNumericSize(separatorSize, Math.max(11, resolvedSize - 1));
    const numericGap = Math.max(0, Number.isFinite(Number(gap)) ? Number(gap) : 6);

    const resolvedInactiveColor = color ? getStyleColorValue(color) : undefined;
    const resolvedActiveColor = activeColor ? getStyleColorValue(activeColor) : undefined;
    const resolvedSeparatorColor = separatorColor
        ? getStyleColorValue(separatorColor)
        : resolvedInactiveColor;

    const validItems = Array.isArray(items)
        ? items.filter((item) => item && (item.label !== undefined || item.title !== undefined))
        : [];

    const resolvedItems = validItems.map((item, index) => ({
        ...item,
        label: item.label ?? item.title,
        current: item.current ?? index === validItems.length - 1,
    }));

    const renderSeparator = () => {
        if (React.isValidElement(separator)) {
            return (
                <span className="inline-flex shrink-0 items-center justify-center leading-none [&_svg]:block [&_svg]:shrink-0">
                    {separator}
                </span>
            );
        }

        if (typeof separator === 'string' && separator.trim()) {
            const trimmed = separator.trim();
            if (TEXT_SEPARATORS.has(trimmed)) {
                return (
                    <Typography
                        variant="span"
                        inline
                        size={resolvedSeparatorSize}
                        color="inherit"
                        leading="none"
                        className={cn(
                            'inline-flex shrink-0 items-center justify-center select-none leading-none',
                            separatorClassName
                        )}
                        style={resolvedSeparatorColor ? { color: resolvedSeparatorColor } : undefined}
                    >
                        {trimmed}
                    </Typography>
                );
            }

            return (
                <span
                    className={cn(
                        'inline-flex shrink-0 items-center justify-center leading-none [&_svg]:block [&_svg]:shrink-0',
                        separatorClassName
                    )}
                >
                    <Icon
                        name={trimmed}
                        size={resolvedSeparatorSize}
                        color={resolvedSeparatorColor || 'currentColor'}
                        aria-hidden="true"
                        className="block shrink-0"
                    />
                </span>
            );
        }

        return (
            <span
                className={cn(
                    'inline-flex shrink-0 items-center justify-center leading-none [&_svg]:block [&_svg]:shrink-0',
                    separatorClassName
                )}
            >
                <Icon
                    name="chevronRight"
                    size={resolvedSeparatorSize}
                    color={resolvedSeparatorColor || 'currentColor'}
                    aria-hidden="true"
                    className="block shrink-0"
                />
            </span>
        );
    };

    const renderIcon = (itemIcon) => {
        if (!itemIcon) return null;
        if (typeof itemIcon === 'string') {
            return <Icon name={itemIcon} size={resolvedSize} color="currentColor" className="block shrink-0" />;
        }
        return itemIcon;
    };

    const renderItem = (item, index) => {
        const label = item.label;
        const isCurrent = item.current;
        const itemColor = isCurrent ? resolvedActiveColor : resolvedInactiveColor;

        const content = (
            <>
                {item.icon && (
                    <span
                        className="inline-flex shrink-0 items-center justify-center leading-none [&_svg]:block [&_svg]:shrink-0"
                        aria-hidden="true"
                    >
                        {renderIcon(item.icon)}
                    </span>
                )}
                <Typography
                    variant="span"
                    inline
                    size={resolvedSize}
                    weight={isCurrent ? 'semibold' : 'medium'}
                    color="inherit"
                    leading="none"
                    truncate
                    className="leading-none"
                >
                    {label}
                </Typography>
            </>
        );

        const baseClass = cn(
            'inline-flex max-w-full min-w-0 items-center leading-none rounded-sm transition-colors',
            isCurrent
                ? (!resolvedActiveColor && 'text-slate-900 dark:text-slate-100')
                : (!resolvedInactiveColor && 'text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400'),
            itemClassName,
            isCurrent ? currentClassName : linkClassName,
            item.className
        );

        const itemStyle = {
            gap: `${Math.max(4, Math.round(resolvedSize * 0.4))}px`,
            ...(itemColor ? { color: itemColor } : {}),
        };

        if (isCurrent || (!item.href && !item.external)) {
            return (
                <span
                    key={item.key ?? `${String(label)}-${index}`}
                    className={baseClass}
                    style={itemStyle}
                    aria-current={isCurrent ? 'page' : undefined}
                    title={typeof label === 'string' ? label : undefined}
                >
                    {content}
                </span>
            );
        }

        if (item.external) {
            return (
                <a
                    key={item.key ?? `${String(label)}-${index}`}
                    href={item.href}
                    target={item.target ?? '_blank'}
                    rel={item.target === '_self' ? undefined : 'noopener noreferrer'}
                    className={baseClass}
                    style={itemStyle}
                    onClick={item.onClick}
                >
                    {content}
                </a>
            );
        }

        return (
            <Link
                key={item.key ?? `${String(label)}-${index}`}
                href={item.href}
                className={baseClass}
                style={itemStyle}
                onClick={item.onClick}
            >
                {content}
            </Link>
        );
    };

    const breadcrumbItems = resolvedItems.map((item, index) => {
        if (showHomeIcon && index === 0 && !item.icon) {
            return renderItem({ ...item, icon: 'home' }, index);
        }
        return renderItem(item, index);
    });

    if (breadcrumbItems.length === 0) return null;

    const hasSurface = variant && variant !== 'plain';
    const surfaceStyle = hasSurface
        ? {
            ...getVariantColorStyle({
                variant,
                color: surfaceColor,
                gradientDirection,
                threeDSides,
                threeDDepth,
                threeDBevel,
            }),
            ...getShapeStyle('default', false, false, Number(radius) || 0),
            ...(variant === 'outlined' || variant === 'default'
                ? getBorderStyle({ borderColor: borderColor || surfaceColor, borderWidth })
                : {}),
            paddingInline: `${Math.max(0, Number(paddingX) || 0)}px`,
            paddingBlock: `${Math.max(0, Number(paddingY) || 0)}px`,
        }
        : {};

    return (
        <nav
            aria-label={ariaLabel}
            className={cn(
                'inline-flex max-w-full min-w-0 items-center leading-none',
                variant === 'default' && 'border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900',
                className
            )}
            style={{ ...surfaceStyle, ...style }}
        >
            <MantineBreadcrumbs
                separator={renderSeparator()}
                className={cn(
                    '[&_.mantine-Breadcrumbs-root]:flex [&_.mantine-Breadcrumbs-root]:flex-wrap [&_.mantine-Breadcrumbs-root]:items-center',
                    '[&_.mantine-Breadcrumbs-breadcrumb]:inline-flex [&_.mantine-Breadcrumbs-breadcrumb]:items-center [&_.mantine-Breadcrumbs-breadcrumb]:leading-none',
                    '[&_.mantine-Breadcrumbs-separator]:inline-flex [&_.mantine-Breadcrumbs-separator]:items-center [&_.mantine-Breadcrumbs-separator]:justify-center [&_.mantine-Breadcrumbs-separator]:leading-none [&_.mantine-Breadcrumbs-separator]:text-slate-400'
                )}
                styles={{
                    root: {
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        rowGap: `${Math.max(4, numericGap)}px`,
                    },
                    breadcrumb: {
                        display: 'inline-flex',
                        alignItems: 'center',
                        lineHeight: 1,
                    },
                    separator: {
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1,
                        marginInline: `${numericGap}px`,
                    },
                }}
                separatorMargin={0}
                {...props}
            >
                {breadcrumbItems.map((item, index) => (
                    <React.Fragment key={resolvedItems[index]?.key ?? `${String(resolvedItems[index]?.label)}-${index}`}>
                        {item}
                    </React.Fragment>
                ))}
            </MantineBreadcrumbs>
        </nav>
    );
}
