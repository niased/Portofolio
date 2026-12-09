import React from 'react';
import { Burger as MantineBurger } from '@mantine/core';
import { cn } from '@/lib/utils';
import {
    COLORS,
    getBorderStyle,
    getShapeStyle,
    getStyleColorValue,
    getVariantColorStyle,
} from '@/components/gabungan/theme/Style';

const toSafeNumber = (value, fallback, min = 0) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(min, parsed) : fallback;
};

function getReadableTextColor(color) {
    if (typeof color !== 'string' || !color.startsWith('#')) return '#FFFFFF';
    let hex = color.slice(1).trim();
    if (hex.length === 3) hex = hex.split('').map((part) => part + part).join('');
    if (!/^[\da-f]{6}$/i.test(hex)) return '#FFFFFF';

    const red = parseInt(hex.slice(0, 2), 16);
    const green = parseInt(hex.slice(2, 4), 16);
    const blue = parseInt(hex.slice(4, 6), 16);
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
    return brightness > 155 ? '#111827' : '#FFFFFF';
}

/**
 * Burger universal berbasis Mantine & Style.jsx.
 * Memisahkan `color` (warna garis ikon burger) dengan `variant` & `variantColor` (warna wadah tombol),
 * serta otomatis menjaga kontras ikon saat `color="auto"`.
 */
export default function Burger({
    opened = false,
    onClick,
    size = 22,
    lineSize = 2,
    color = 'auto',
    transitionDuration = 250,
    withBox = false,
    variant = 'default',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    variantColor = 'auto',
    boxSize = 44,
    radius = 12,
    borderColor,
    borderWidth = 1,
    ariaLabel,
    'aria-label': ariaLabelProp,
    title,
    className,
    style,
    disabled = false,
    ...props
}) {
    const label = ariaLabelProp ?? ariaLabel ?? (opened ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    const numericLineSize = toSafeNumber(lineSize, 2, 1);
    const numericSize = typeof size === 'number' && Number.isFinite(size)
        ? Math.max(14, size)
        : (typeof size === 'string' && /^-?(?:\d+\.?\d*|\.\d+)$/.test(size.trim())
            ? Math.max(14, Number(size))
            : null);
    const resolvedSize = numericSize ?? size;

    // 1. Resolve Icon Color (`color`)
    const rawIconColor = String(color ?? 'auto').trim();
    const isAutoIconColor = !rawIconColor
        || rawIconColor.toLowerCase() === 'auto'
        || rawIconColor.toLowerCase() === 'default';
    const explicitIconColor = isAutoIconColor
        ? undefined
        : getStyleColorValue(rawIconColor, COLORS[rawIconColor.toLowerCase()] ? rawIconColor.toLowerCase() : 'default');

    // 2. Resolve Container Variant & Variant Color (`variant` + `variantColor`)
    const normalizedVariant = String(variant ?? 'default').toLowerCase();
    const supportedVariants = [
        'auto', 'default', 'filled', 'flat', 'soft', 'outlined', 'ghost',
        'gradient', '3d', 'duotone', 'holographic', 'glass',
    ];
    const safeVariant = supportedVariants.includes(normalizedVariant) ? normalizedVariant : 'default';

    const rawVariantColor = String(variantColor ?? 'auto').trim();
    const isAutoVariantColor = !rawVariantColor
        || rawVariantColor.toLowerCase() === 'auto'
        || rawVariantColor.toLowerCase() === 'default';
    const resolvedVariantColor = isAutoVariantColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(rawVariantColor, COLORS[rawVariantColor.toLowerCase()] ? rawVariantColor.toLowerCase() : 'default');

    const isNeutralBox = isAutoVariantColor && ['auto', 'default'].includes(safeVariant);
    const effectiveVariant = isNeutralBox
        ? 'default'
        : (['auto', 'default'].includes(safeVariant) ? 'filled' : safeVariant);

    const solidVariants = ['filled', 'flat', 'gradient', '3d', 'duotone', 'holographic'];
    const isSolidBox = withBox && solidVariants.includes(effectiveVariant);

    // 3. Determine Final Icon Line Color (Explicit icon color wins; otherwise auto-contrast against container)
    let finalIconColor = explicitIconColor;
    if (!finalIconColor && withBox && !isNeutralBox) {
        if (isSolidBox) {
            if (isAutoVariantColor && ['filled', 'flat'].includes(effectiveVariant)) {
                finalIconColor = 'var(--primary-foreground)';
            } else {
                finalIconColor = isAutoVariantColor ? '#FFFFFF' : getReadableTextColor(resolvedVariantColor);
            }
        } else if (['soft', 'outlined', 'ghost'].includes(effectiveVariant)) {
            finalIconColor = isAutoVariantColor ? 'var(--primary)' : resolvedVariantColor;
        }
    }

    const burgerNode = (
        <MantineBurger
            opened={opened}
            onClick={withBox ? undefined : onClick}
            component={withBox ? 'div' : 'button'}
            size={resolvedSize}
            lineSize={numericLineSize}
            color={finalIconColor || 'currentColor'}
            transitionDuration={toSafeNumber(transitionDuration, 250, 0)}
            aria-label={withBox ? undefined : label}
            aria-expanded={withBox ? undefined : opened}
            title={withBox ? undefined : (title ?? label)}
            disabled={withBox ? undefined : disabled}
            styles={{
                root: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                    width: numericSize ? `${numericSize}px` : undefined,
                    height: numericSize ? `${numericSize}px` : undefined,
                    lineHeight: 0,
                },
            }}
            className={cn(
                'inline-flex shrink-0 items-center justify-center transition-opacity hover:opacity-85',
                !finalIconColor && 'text-neutral-800 dark:text-neutral-100',
                !withBox && 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950',
                !withBox && className
            )}
            style={withBox ? { pointerEvents: 'none' } : style}
            {...(withBox ? {} : props)}
        />
    );

    if (!withBox) return burgerNode;

    const requestedBoxSize = toSafeNumber(boxSize, 44, 28);
    // Ensure outer box always accommodates the burger icon with breathing room so lines never overflow
    const effectiveBoxSize = numericSize
        ? Math.max(requestedBoxSize, numericSize + 14)
        : requestedBoxSize;

    const generatedVariantStyle = isNeutralBox
        ? {}
        : getVariantColorStyle({
            variant: effectiveVariant,
            color: resolvedVariantColor,
            gradientDirection,
            threeDSides,
            threeDDepth,
            threeDBevel,
        });

    let containerSurfaceStyle = {};
    if (!isNeutralBox) {
        if (isAutoVariantColor && isSolidBox && ['filled', 'flat'].includes(effectiveVariant)) {
            containerSurfaceStyle = {
                backgroundColor: 'var(--primary)',
                backgroundImage: 'none',
                borderColor: 'var(--primary)',
                color: 'var(--primary-foreground)',
            };
        } else if (effectiveVariant === 'glass') {
            containerSurfaceStyle = {
                ...generatedVariantStyle,
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
            };
        } else {
            containerSurfaceStyle = generatedVariantStyle;
        }
    }

    const boxStyle = {
        width: `${effectiveBoxSize}px`,
        height: `${effectiveBoxSize}px`,
        ...getShapeStyle('default', false, false, toSafeNumber(radius, 12, 0)),
        ...containerSurfaceStyle,
        ...(!isNeutralBox && ['outlined', 'glass'].includes(effectiveVariant)
            ? getBorderStyle({
                borderColor: borderColor || (effectiveVariant === 'outlined' ? resolvedVariantColor : undefined),
                borderWidth,
            })
            : {}),
        ...style,
    };

    return (
        <button
            type="button"
            onClick={disabled ? undefined : onClick}
            disabled={disabled}
            aria-label={label}
            aria-expanded={opened}
            title={title ?? label}
            className={cn(
                'inline-flex shrink-0 items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950',
                isNeutralBox && 'border border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-white/[0.06]',
                disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                className
            )}
            style={boxStyle}
            {...props}
        >
            {burgerNode}
        </button>
    );
}
