import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import Container from './Layout';
import NavLink from './NavLink';
import Burger from './Burger';
import AppLogo from '@/components/gabungan/dasar/ApplicationLogo';
import Button from '@/components/gabungan/dasar/Button';
import {
    COLORS,
    getBorderStyle,
    getShapeStyle,
    getStyleColorValue,
    getVariantColorStyle,
} from '@/components/gabungan/theme/Style';
import { cn } from '@/lib/utils';

const MENU_ALIGN_CLASSES = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
};

const SUPPORTED_TYPES = ['standard', 'centered', 'stacked'];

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
 * Navbar universal terintegrasi dengan AppLogo, NavLink, Button, Burger, dan Style.jsx.
 * Logika variant & color selaras dengan komponen universal (Checkbox, Button, dsb)
 * dan dirender sebagai satu lapisan permukaan tanpa kotak ganda.
 */
export default function Navbar({
    type = 'standard',
    variant = 'default',
    color = 'auto',
    brand,
    brandName = 'Logo name',
    tagline = 'Tagline',
    logoSrc,
    brandHref = '/',
    items = [],
    activeHref,
    onItemClick,
    menuAlign = 'center',
    height = 64,
    paddingX = 20,
    itemGap = 6,
    fontSize = 14,
    iconSize = 16,
    radius = 14,
    container = false,
    containerSize = 1280,
    showCta = true,
    ctaLabel = 'Sign in',
    onCtaClick,
    rightContent,
    scrollSlot,
    children,
    sticky = false,
    mobilePreview = false,
    burger = true,
    mobileOpened: mobileOpenedProp,
    defaultMobileOpened = false,
    onMobileOpenedChange,
    className = '',
    style,
}) {
    const [internalMobileOpened, setInternalMobileOpened] = useState(defaultMobileOpened);
    const isControlled = typeof mobileOpenedProp === 'boolean';
    const mobileOpened = isControlled ? mobileOpenedProp : internalMobileOpened;

    const setMobileOpened = (next) => {
        const value = typeof next === 'function' ? next(mobileOpened) : next;
        if (!isControlled) setInternalMobileOpened(value);
        onMobileOpenedChange?.(value);
    };

    const isBurgerEnabled = Boolean(burger);
    const safeType = SUPPORTED_TYPES.includes(type) ? type : 'standard';
    const isCenteredType = safeType === 'centered';
    const isStackedType = safeType === 'stacked';

    const numericHeight = toSafeNumber(height, 64, 48);
    const numericPaddingX = toSafeNumber(paddingX, 20, 8);
    const numericItemGap = toSafeNumber(itemGap, 6, 0);
    const numericRadius = toSafeNumber(radius, 14, 0);
    const numericIconSize = toSafeNumber(iconSize, 16, 12);

    const normalizedVariant = String(variant ?? 'default').toLowerCase();
    const supportedVariants = [
        'auto', 'default', 'filled', 'flat', 'soft', 'outlined',
        'gradient', '3d', 'duotone', 'holographic', 'glass',
    ];
    const safeVariant = supportedVariants.includes(normalizedVariant) ? normalizedVariant : 'default';

    const rawColor = String(color ?? 'auto').trim();
    const isAutoColor = !rawColor || rawColor.toLowerCase() === 'auto' || rawColor.toLowerCase() === 'default';
    const isLightTheme = rawColor.toLowerCase() === 'white';
    const isDarkTheme = rawColor.toLowerCase() === 'black';

    const resolvedColor = isAutoColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(rawColor, COLORS[rawColor.toLowerCase()] ? rawColor.toLowerCase() : 'default');

    const isNeutralCardSurface = isAutoColor && ['auto', 'default'].includes(safeVariant);
    const effectiveVariant = isNeutralCardSurface
        ? 'default'
        : (['auto', 'default'].includes(safeVariant) ? 'filled' : safeVariant);

    const solidVariants = ['filled', 'flat', 'gradient', '3d', 'duotone', 'holographic'];
    const isSolidVariant = solidVariants.includes(effectiveVariant);

    const generatedVariantStyle = isNeutralCardSurface
        ? {}
        : getVariantColorStyle({
            variant: effectiveVariant,
            color: resolvedColor,
        });

    let surfaceStyle = {};
    let readableText = null;

    if (!isNeutralCardSurface) {
        if (isAutoColor && isSolidVariant && ['filled', 'flat'].includes(effectiveVariant)) {
            surfaceStyle = {
                backgroundColor: 'var(--primary)',
                backgroundImage: 'none',
                borderColor: 'var(--primary)',
                color: 'var(--primary-foreground)',
            };
        } else if (isSolidVariant) {
            readableText = isAutoColor ? '#FFFFFF' : getReadableTextColor(resolvedColor);
            surfaceStyle = {
                ...generatedVariantStyle,
                borderColor: isLightTheme ? '#E2E8F0' : (isDarkTheme ? 'rgba(255,255,255,0.14)' : generatedVariantStyle.borderColor),
                color: readableText,
            };
        } else if (effectiveVariant === 'glass') {
            surfaceStyle = {
                ...generatedVariantStyle,
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                color: isAutoColor
                    ? 'var(--foreground)'
                    : (isLightTheme ? '#111827' : isDarkTheme ? '#F8FAFC' : 'var(--foreground)'),
            };
        } else {
            surfaceStyle = {
                ...generatedVariantStyle,
                color: isDarkTheme ? 'var(--foreground)' : resolvedColor,
            };
        }
    }

    let surfaceTone = 'auto';
    if (isSolidVariant) {
        if (isAutoColor && ['filled', 'flat'].includes(effectiveVariant)) {
            surfaceTone = 'inherit';
        } else {
            surfaceTone = readableText === '#111827' ? 'solid-dark-text' : 'solid-light-text';
        }
    } else if (!isNeutralCardSurface) {
        surfaceTone = 'inherit';
    }

    const linkAccentColor = isNeutralCardSurface
        ? 'auto'
        : isDarkTheme
            ? 'auto'
            : resolvedColor;

    const dividerBorderClass = isSolidVariant
        ? (readableText === '#111827' ? 'border-black/15' : 'border-white/15')
        : 'border-neutral-200/80 dark:border-white/10';

    const renderBrand = () => {
        if (brand) return brand;

        return (
            <Link
                href={brandHref}
                onClick={(event) => {
                    if (onItemClick) {
                        event.preventDefault();
                        onItemClick({ label: brandName, href: brandHref }, event);
                    }
                }}
                className="inline-flex shrink-0 items-center focus-visible:outline-none"
            >
                <AppLogo
                    imageSrc={logoSrc}
                    brandName={brandName}
                    tagline={tagline}
                    logoSize="w-9 h-9"
                    iconSize="w-4 h-4"
                    textClassName="text-xs sm:text-sm text-current"
                />
            </Link>
        );
    };

    const navLinks = items.map((item, index) => {
        const isItemActive = activeHref !== undefined
            ? activeHref === item.href
            : item.active;

        return (
            <NavLink
                key={item.key ?? `${item.label}-${index}`}
                href={item.href || '#'}
                icon={item.icon}
                active={isItemActive}
                surfaceTone={surfaceTone}
                size={fontSize}
                iconSize={numericIconSize}
                radius={8}
                color={linkAccentColor}
                onClick={(event) => {
                    item.onClick?.(event);
                    if (onItemClick) {
                        event.preventDefault();
                        onItemClick(item, event);
                    }
                }}
            >
                {item.label}
            </NavLink>
        );
    });

    const rightSection = (
        <div className="flex shrink-0 items-center gap-2">
            {rightContent}
            {showCta && (
                <Button
                    width="auto"
                    onClick={onCtaClick}
                    className="px-4"
                >
                    {ctaLabel}
                </Button>
            )}
            {isBurgerEnabled && (
                <Burger
                    opened={mobileOpened}
                    onClick={() => setMobileOpened((current) => !current)}
                    size={Math.max(18, numericIconSize + 4)}
                    lineSize={2}
                    color="currentColor"
                    className={mobilePreview ? 'inline-flex' : 'inline-flex sm:hidden'}
                />
            )}
        </div>
    );

    const hasNavLinks = !mobilePreview && (items.length > 0 || Boolean(children));

    const renderLayoutContent = () => {
        if (isCenteredType) {
            return (
                <div
                    className="grid w-full min-w-0 grid-cols-[1fr_auto_1fr] items-center gap-3"
                    style={{
                        minHeight: `${numericHeight}px`,
                        paddingInline: `${numericPaddingX}px`,
                    }}
                >
                    <div
                        className="hidden min-w-0 items-center justify-start sm:flex"
                        style={{ gap: `${numericItemGap}px` }}
                    >
                        {!mobilePreview && navLinks}
                        {!mobilePreview && children}
                    </div>
                    <div className="col-start-1 justify-self-start sm:col-start-2 sm:justify-self-center">
                        {renderBrand()}
                    </div>
                    <div className="col-start-3 justify-self-end">
                        {rightSection}
                    </div>
                </div>
            );
        }

        if (isStackedType) {
            return (
                <div className="flex w-full min-w-0 flex-col">
                    <div
                        className="flex w-full min-w-0 items-center justify-between gap-4"
                        style={{
                            minHeight: `${numericHeight}px`,
                            paddingInline: `${numericPaddingX}px`,
                        }}
                    >
                        {renderBrand()}
                        {rightSection}
                    </div>

                    {hasNavLinks && (
                        <div
                            className={cn(
                                'hidden w-full flex-wrap items-center border-t py-2 sm:flex',
                                MENU_ALIGN_CLASSES[menuAlign] || MENU_ALIGN_CLASSES.left,
                                dividerBorderClass
                            )}
                            style={{
                                paddingInline: `${numericPaddingX}px`,
                                gap: `${numericItemGap}px`,
                            }}
                        >
                            {navLinks}
                            {children}
                        </div>
                    )}
                </div>
            );
        }

        return (
            <div
                className="flex w-full min-w-0 items-center justify-between gap-4"
                style={{
                    minHeight: `${numericHeight}px`,
                    paddingInline: `${numericPaddingX}px`,
                }}
            >
                {renderBrand()}

                {hasNavLinks && (
                    <div
                        className={cn(
                            'flex min-w-0 flex-1 items-center overflow-visible',
                            MENU_ALIGN_CLASSES[menuAlign] || MENU_ALIGN_CLASSES.center
                        )}
                        style={{ gap: `${numericItemGap}px` }}
                    >
                        {navLinks}
                        {children}
                    </div>
                )}

                {rightSection}
            </div>
        );
    };

    const innerContent = container ? (
        <Container size={containerSize} padding={0}>
            {renderLayoutContent()}
        </Container>
    ) : renderLayoutContent();

    const hasCustomSurface = !isNeutralCardSurface;

    return (
        <header
            data-slot="navbar"
            data-type={safeType}
            data-variant={effectiveVariant}
            className={cn(
                'relative w-full min-w-0 overflow-visible transition-all duration-200',
                sticky && 'sticky top-0 z-40',
                isNeutralCardSurface && 'border border-neutral-200 bg-white text-slate-900 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100',
                className
            )}
            style={{
                ...getShapeStyle('default', false, false, numericRadius),
                ...(!isNeutralCardSurface ? getBorderStyle({ borderWidth: 1 }) : {}),
                ...(hasCustomSurface ? surfaceStyle : {}),
                ...style,
            }}
        >
            {innerContent}

            {isBurgerEnabled && (mobilePreview || mobileOpened) && mobileOpened && items.length > 0 && (
                <div
                    className={cn(
                        'flex flex-col border-t px-4 py-3',
                        !mobilePreview && 'sm:hidden',
                        dividerBorderClass
                    )}
                    style={{ gap: `${Math.max(4, numericItemGap)}px` }}
                >
                    {items.map((item, index) => {
                        const isItemActive = activeHref !== undefined
                            ? activeHref === item.href
                            : item.active;

                        return (
                            <NavLink
                                key={`mobile-${item.key ?? `${item.label}-${index}`}`}
                                href={item.href || '#'}
                                icon={item.icon}
                                active={isItemActive}
                                mobile
                                surfaceTone={surfaceTone}
                                size={fontSize}
                                iconSize={numericIconSize}
                                color={linkAccentColor}
                                onClick={(event) => {
                                    item.onClick?.(event);
                                    if (onItemClick) {
                                        event.preventDefault();
                                        onItemClick(item, event);
                                    }
                                    if (!mobilePreview) setMobileOpened(false);
                                }}
                            >
                                {item.label}
                            </NavLink>
                        );
                    })}
                </div>
            )}

            {/* Divider pemisah tegas di bawah bar navbar full sebelum konten scroll-down */}
            {scrollSlot && (
                <div
                    role="separator"
                    data-slot="navbar-scroll-divider"
                    className={cn(
                        'w-full border-t',
                        dividerBorderClass
                    )}
                />
            )}

            {/* Area scroll-down di bawah garis divider navbar */}
            {scrollSlot && (
                <div
                    data-slot="navbar-scroll-area"
                    className="w-full min-w-0 overflow-visible"
                >
                    {scrollSlot}
                </div>
            )}
        </header>
    );
}
