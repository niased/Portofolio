import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import {
    COLORS,
    getStyleColorValue,
    getVariantColorStyle,
    normalizeVariantName,
} from '../theme/Style';

function resolveScrollDownSurface({
    variant = 'unstyled',
    color = 'auto',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
} = {}) {
    const normalizedVariant = normalizeVariantName(variant, 'unstyled');
    if (normalizedVariant === 'unstyled') {
        return {
            resolvedVariant: 'unstyled',
            surfaceClassName: '',
            surfaceStyle: undefined,
        };
    }

    const rawColor = typeof color === 'string' && color.trim() ? color.trim() : 'auto';
    const lowerColor = rawColor.toLowerCase();
    const isAutoColor = lowerColor === 'auto' || lowerColor === 'theme';

    const resolvedColor = isAutoColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(rawColor, COLORS[rawColor] ? rawColor : 'default');

    if (normalizedVariant === 'default') {
        return {
            resolvedVariant: 'default',
            surfaceClassName: 'bg-card text-card-foreground border border-border shadow-sm',
            surfaceStyle: {
                backgroundColor: 'var(--card)',
                borderColor: 'var(--border)',
                borderWidth: '1px',
                borderStyle: 'solid',
            },
        };
    }

    if (normalizedVariant === 'glass') {
        return {
            resolvedVariant: 'glass',
            surfaceClassName: 'backdrop-blur-xl',
            surfaceStyle: isAutoColor
                ? {
                    backgroundColor: 'color-mix(in srgb, var(--card) 72%, transparent)',
                    borderColor: 'var(--border)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    backdropFilter: 'blur(20px) saturate(1.5)',
                    WebkitBackdropFilter: 'blur(20px) saturate(1.5)',
                }
                : {
                    backgroundColor: `color-mix(in srgb, ${resolvedColor} 14%, transparent)`,
                    borderColor: `color-mix(in srgb, ${resolvedColor} 32%, transparent)`,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    backdropFilter: 'blur(20px) saturate(1.5)',
                    WebkitBackdropFilter: 'blur(20px) saturate(1.5)',
                },
        };
    }

    const variantStyle = getVariantColorStyle({
        variant: normalizedVariant,
        color: resolvedColor,
        gradientDirection,
        threeDSides,
        threeDDepth,
        threeDBevel,
    });

    return {
        resolvedVariant: normalizedVariant,
        surfaceClassName:
            normalizedVariant === '3d'
                ? 'shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_6px_14px_rgba(0,0,0,0.2)]'
                : normalizedVariant === 'outlined'
                    ? 'bg-transparent'
                    : '',
        surfaceStyle: {
            borderWidth: normalizedVariant === 'outlined' ? '1px' : undefined,
            borderStyle: normalizedVariant === 'outlined' ? 'solid' : undefined,
            ...variantStyle,
        },
    };
}

/**
 * ScrollDown
 * Wrapper viewport yang memisahkan area scroll konten di bawah header
 * sehingga scrollbar berada tepat di bawah garis navbar — bukan naik sampai ke samping navbar atas.
 */
export default function ScrollDown({
    navbar,
    floatingNavbar,
    children,
    footer,
    threshold = 24,
    variant = 'unstyled',
    color = 'auto',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    onScrolledChange,
    className = '',
    viewportClassName = '',
    contentClassName = '',
    style = {},
    ...props
}) {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        onScrolledChange?.(isScrolled);
    }, [isScrolled, onScrolledChange]);

    const handleScroll = (event) => {
        const nextScrolled = event.currentTarget.scrollTop > threshold;
        setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
    };

    const surface = resolveScrollDownSurface({
        variant,
        color,
        gradientDirection,
        threeDSides,
        threeDDepth,
        threeDBevel,
    });

    const resolvedNavbar = typeof navbar === 'function' ? navbar({ isScrolled }) : navbar;
    const resolvedFloatingNavbar = typeof floatingNavbar === 'function'
        ? floatingNavbar({ isScrolled })
        : floatingNavbar;
    const resolvedChildren = typeof children === 'function' ? children({ isScrolled }) : children;
    const resolvedFooter = typeof footer === 'function' ? footer({ isScrolled }) : footer;

    return (
        <div
            data-slot="scrolldown-shell"
            data-variant={surface.resolvedVariant}
            className={cn(
                'relative isolate flex h-dvh min-h-0 w-full flex-col overflow-hidden transition-colors duration-200',
                surface.surfaceClassName,
                className
            )}
            style={{
                ...(surface.surfaceStyle || {}),
                ...style,
            }}
            {...props}
        >
            {/* Header/Navbar full di atas (hanya tampil saat belum di-scroll) */}
            {resolvedNavbar && (
                <div
                    data-slot="scrolldown-navbar"
                    className="relative z-50 w-full shrink-0 overflow-visible"
                >
                    {resolvedNavbar}
                </div>
            )}

            {/* Area scroll-down di bawah garis navbar */}
            <div
                data-slot="scrolldown-viewport"
                onScroll={handleScroll}
                className={cn(
                    'relative z-20 flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden scroll-smooth',
                    viewportClassName
                )}
            >
                {/* Nav Custom Card melayang saat di-scroll ke bawah */}
                {resolvedFloatingNavbar && (
                    <div
                        data-slot="scrolldown-floating-navbar"
                        className="pointer-events-none sticky top-3 z-40 flex h-0 w-full justify-center overflow-visible px-4 sm:px-8"
                    >
                        <div className="pointer-events-auto w-full max-w-[640px] overflow-visible">
                            {resolvedFloatingNavbar}
                        </div>
                    </div>
                )}

                {/* Alur dokumen vertikal: konten utama di atas, footer selalu di paling bawah aliran dokumen */}
                <div className={cn('flex min-h-full w-full flex-col', contentClassName)}>
                    <div className="w-full min-w-0">
                        {resolvedChildren}
                    </div>
                    {resolvedFooter && (
                        <div
                            data-slot="scrolldown-footer"
                            className="mt-auto w-full min-w-0"
                        >
                            {resolvedFooter}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
