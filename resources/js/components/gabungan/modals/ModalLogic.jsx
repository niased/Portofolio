// ModalLogic.jsx
// Centralized styling & sizing logic for Modal components.
// Unified with CardLogic & Style.jsx so variant="auto" and color="auto"
// adapt seamlessly to light/dark themes, numeric sizes, palette colors, and custom HEX.

import { cn } from '@/lib/utils';
import {
    COLORS,
    MODAL_COLOR_STYLES,
    getColorRgba,
    getStyleColorValue,
    getVariantColorStyle,
} from '../theme/Style';

export const MODAL_VARIANTS = [
    'auto', 'default', 'filled', 'flat', 'soft', 'outlined', 'glass',
    '3d', 'duotone', 'gradient', 'inset', 'holographic', 'unstyled',
];

export const MODAL_SIZE_PRESETS = {
    xs: 360, sm: 420, md: 500, lg: 580, xl: 680,
    '2xl': 768, '3xl': 896, '4xl': 1024, '5xl': 1152,
};

export const MODAL_SIZES = MODAL_SIZE_PRESETS;

export const MODAL_PLACEMENTS = {
    center: 'top-1/2 -translate-y-1/2',
    top: 'top-[max(1rem,env(safe-area-inset-top))] -translate-y-0',
    bottom: 'top-auto bottom-[max(1rem,env(safe-area-inset-bottom))] -translate-y-0',
};

export const MODAL_OVERLAYS = {
    soft: 'bg-slate-950/25 supports-backdrop-filter:backdrop-blur-[2px]',
    default: 'bg-slate-950/45 supports-backdrop-filter:backdrop-blur-sm',
    dark: 'bg-slate-950/65 supports-backdrop-filter:backdrop-blur-sm',
    blur: 'bg-slate-950/35 supports-backdrop-filter:backdrop-blur-md',
};

export const MODAL_DENSITIES = {
    compact: { header: 'px-4 py-3 sm:px-5 sm:py-3.5', body: 'p-4 sm:p-5', footer: 'px-4 py-3 sm:px-5 sm:py-3', gap: 'gap-3', section: 'space-y-2.5', gridGap: 12 },
    comfortable: { header: 'px-5 py-4 sm:px-6 sm:py-5', body: 'p-5 sm:p-6', footer: 'px-5 py-3.5 sm:px-6 sm:py-4', gap: 'gap-4', section: 'space-y-3.5', gridGap: 16 },
    spacious: { header: 'px-6 py-5 sm:px-8 sm:py-6', body: 'p-6 sm:p-8', footer: 'px-6 py-4 sm:px-8 sm:py-5', gap: 'gap-5', section: 'space-y-5', gridGap: 20 },
};

export const MODAL_BODY_LAYOUTS = {
    default: 'block', compact: 'block', 'grid-2': 'block', 'grid-3': 'block', split: 'p-0', flush: 'p-0',
};

export const MODAL_SECTION_COLUMNS = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
};

export const MODAL_LAYOUT_DIVIDERS = {
    visible: { lineStyle: 'solid', opacityClass: '', solidSurfaceOpacityClass: 'opacity-35' },
    subtle: { lineStyle: 'fade', opacityClass: 'opacity-75', solidSurfaceOpacityClass: 'opacity-25' },
    hidden: { lineStyle: 'solid', opacityClass: 'hidden', solidSurfaceOpacityClass: 'hidden' },
};

const SOLID_FILL_VARIANTS = new Set([
    'filled', '3d', 'duotone', 'gradient', 'inset', 'holographic',
]);

const BORDERLESS_VARIANTS = new Set(['filled', 'flat', 'gradient', 'unstyled']);

const VARIANT_ALIASES = {
    clean: 'auto', elevated: 'auto', accent: 'soft', bordered: 'outlined',
    danger: 'soft', ghost: 'unstyled', none: 'unstyled', muted: 'soft',
    transparent: 'unstyled', minimal: 'unstyled',
};

const fallback = (map, key, defaultKey) => map[key] ?? map[defaultKey] ?? '';

const isHexColor = (color) =>
    typeof color === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color.trim());

function getReadableTextColor(color) {
    if (!isHexColor(color)) return '#FFFFFF';
    let hex = color.trim().slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 155 ? '#111827' : '#FFFFFF';
}

export function normalizeModalVariant(variant = 'auto', { allowInherit = false } = {}) {
    const raw = String(variant ?? 'auto').trim().toLowerCase();
    if (allowInherit && raw === 'inherit') return 'inherit';
    const mapped = VARIANT_ALIASES[raw] ?? raw;
    return MODAL_VARIANTS.includes(mapped) ? mapped : 'auto';
}

export function resolveModalColor(color = 'auto') {
    const raw = String(color ?? 'auto').trim();
    const lower = raw.toLowerCase();
    const isAuto = !raw || lower === 'auto' || lower === 'theme';
    const isNeutralDefault = lower === 'default';

    const resolvedColor = isAuto
        ? getStyleColorValue('auto')
        : getStyleColorValue(raw, COLORS[raw] ? raw : 'default');

    return { raw, lower, isAuto, isNeutralDefault, resolvedColor };
}

export function resolveModalSize(size = 580) {
    if (typeof size === 'string') {
        const trimmed = size.trim().toLowerCase();
        if (trimmed === 'fullscreen') return { isFullscreen: true, isFull: false, numericPx: null, widthStyle: {} };
        if (trimmed === 'full') return { isFullscreen: false, isFull: true, numericPx: null, widthStyle: { width: '100%', maxWidth: 'calc(100vw - 2rem)' } };
        if (Object.prototype.hasOwnProperty.call(MODAL_SIZE_PRESETS, trimmed)) {
            const px = MODAL_SIZE_PRESETS[trimmed];
            return { isFullscreen: false, isFull: false, numericPx: px, widthStyle: { width: '100%', maxWidth: `min(${px}px, calc(100vw - 2rem))` } };
        }
        if (/^\d+(?:\.\d+)?(?:px)?$/.test(trimmed)) {
            const px = Math.max(240, Math.round(parseFloat(trimmed)));
            return { isFullscreen: false, isFull: false, numericPx: px, widthStyle: { width: '100%', maxWidth: `min(${px}px, calc(100vw - 2rem))` } };
        }
        if (/^\d*\.?\d+(?:rem|em|vw|%)$/.test(trimmed)) {
            return { isFullscreen: false, isFull: false, numericPx: null, widthStyle: { width: '100%', maxWidth: `min(${trimmed}, calc(100vw - 2rem))` } };
        }
    }

    const numeric = Number(size);
    const safePx = Number.isFinite(numeric) ? Math.max(240, Math.round(numeric)) : MODAL_SIZE_PRESETS.lg;

    return {
        isFullscreen: false,
        isFull: false,
        numericPx: safePx,
        widthStyle: { width: '100%', maxWidth: `min(${safePx}px, calc(100vw - 2rem))` },
    };
}

export function getModalSurfaceLogic({
    variant = 'auto',
    color = 'auto',
    gradientDirection = 'br',
    borderEnabled,
    borderColor,
    borderWidth,
    borderStyle = 'solid',
    isOuterSurface = true,
    allowInherit = false,
} = {}) {
    const rawVariant = String(variant ?? 'auto').trim().toLowerCase();
    const safeVariant = normalizeModalVariant(variant, { allowInherit });
    const effectiveRawColor = rawVariant === 'danger' && (!color || color === 'auto' || color === 'default') ? 'red' : color;
    const { isAuto, isNeutralDefault, resolvedColor } = resolveModalColor(effectiveRawColor);

    let surfaceClassName = '';
    let contentColorClassName = isOuterSurface ? 'text-card-foreground' : 'text-inherit';
    let surfaceStyle = { '--modal-accent-color': resolvedColor };
    let contentStyle = {};

    if (safeVariant === 'inherit') {
        surfaceClassName = 'bg-transparent';
        contentColorClassName = 'text-inherit';
    } else if (safeVariant === 'auto' || safeVariant === 'default') {
        if (isAuto || isNeutralDefault) {
            surfaceClassName = isOuterSurface
                ? cn(
                    'bg-card text-card-foreground border border-border',
                    rawVariant === 'elevated' ? 'shadow-2xl shadow-black/20 dark:shadow-black/50' : 'shadow-xl shadow-black/10 dark:shadow-black/35',
                )
                : 'bg-card text-card-foreground';
            contentColorClassName = 'text-card-foreground';
        } else {
            surfaceClassName = isOuterSurface ? 'border shadow-xl shadow-black/10 dark:shadow-black/35' : '';
            surfaceStyle = {
                ...surfaceStyle,
                backgroundColor: `color-mix(in srgb, ${resolvedColor} 10%, var(--card))`,
                backgroundImage: 'none',
                borderColor: `color-mix(in srgb, ${resolvedColor} 32%, var(--border))`,
                ...(isOuterSurface ? { borderWidth: '1px', borderStyle: 'solid' } : {}),
            };
            contentColorClassName = 'text-card-foreground';
            contentStyle = { color: 'var(--card-foreground)' };
        }
    } else if (safeVariant === 'unstyled') {
        surfaceClassName = 'bg-transparent border-0 shadow-none';
        surfaceStyle = { ...surfaceStyle, backgroundColor: 'transparent', backgroundImage: 'none', borderColor: 'transparent', borderWidth: '0px', borderStyle: 'none', boxShadow: 'none' };
        contentStyle = { color: isAuto ? 'var(--foreground)' : resolvedColor };
    } else if (safeVariant === 'flat') {
        surfaceClassName = isOuterSurface ? 'bg-card border-0 shadow-none' : 'bg-transparent border-0 shadow-none';
        surfaceStyle = { ...surfaceStyle, backgroundColor: isAuto ? 'var(--card)' : `color-mix(in srgb, ${resolvedColor} 8%, var(--card))`, backgroundImage: 'none', borderColor: 'transparent', borderWidth: '0px', borderStyle: 'none' };
        contentStyle = { color: isAuto ? 'var(--card-foreground)' : resolvedColor };
    } else if (safeVariant === 'soft') {
        surfaceClassName = isOuterSurface ? 'border shadow-lg shadow-black/5' : '';
        surfaceStyle = {
            ...surfaceStyle,
            backgroundColor: `color-mix(in srgb, ${resolvedColor} 14%, var(--card))`,
            backgroundImage: 'none',
            borderColor: `color-mix(in srgb, ${resolvedColor} 30%, var(--border))`,
            ...(isOuterSurface ? { borderWidth: '1px', borderStyle: 'solid' } : {}),
        };
        contentStyle = { color: isAuto ? 'var(--foreground)' : resolvedColor };
    } else if (safeVariant === 'outlined') {
        surfaceClassName = isOuterSurface ? 'border-2 shadow-lg shadow-black/5' : '';
        surfaceStyle = {
            ...surfaceStyle,
            backgroundColor: isOuterSurface ? 'var(--card)' : 'transparent',
            backgroundImage: 'none',
            borderColor: isAuto ? 'var(--primary)' : resolvedColor,
            ...(isOuterSurface ? { borderWidth: '2px', borderStyle: 'solid' } : {}),
        };
        contentStyle = { color: isAuto ? 'var(--foreground)' : resolvedColor };
    } else if (safeVariant === 'glass') {
        surfaceClassName = isOuterSurface ? 'border backdrop-blur-xl shadow-2xl shadow-black/15 dark:shadow-black/45' : 'backdrop-blur-xl';
        surfaceStyle = {
            ...surfaceStyle,
            backgroundColor: isAuto
                ? 'color-mix(in srgb, var(--card) 80%, transparent)'
                : `color-mix(in srgb, ${resolvedColor} 14%, color-mix(in srgb, var(--card) 78%, transparent))`,
            backgroundImage: 'none',
            borderColor: isAuto ? 'color-mix(in srgb, var(--border) 75%, transparent)' : `color-mix(in srgb, ${resolvedColor} 32%, transparent)`,
            ...(isOuterSurface ? { borderWidth: '1px', borderStyle: 'solid' } : {}),
        };
        contentStyle = { color: 'var(--foreground)' };
    } else if (safeVariant === 'filled') {
        surfaceClassName = isOuterSurface ? 'border-0 shadow-xl' : '';
        if (isAuto) {
            surfaceStyle = { ...surfaceStyle, backgroundColor: 'var(--primary)', backgroundImage: 'none', borderColor: 'var(--primary)' };
            contentStyle = { color: 'var(--primary-foreground)' };
        } else {
            const readable = getReadableTextColor(resolvedColor);
            surfaceStyle = { ...surfaceStyle, backgroundColor: resolvedColor, backgroundImage: 'none', borderColor: resolvedColor };
            contentStyle = { color: readable };
        }
    } else if (safeVariant === 'inset') {
        surfaceClassName = 'border shadow-[inset_0_2px_8px_rgba(0,0,0,0.18),inset_0_-1px_2px_rgba(255,255,255,0.12)]';
        const textColor = isAuto ? 'var(--primary-foreground)' : getReadableTextColor(resolvedColor);
        surfaceStyle = {
            ...surfaceStyle,
            backgroundColor: resolvedColor,
            backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${resolvedColor} 42%, white), ${resolvedColor} 48%, color-mix(in srgb, ${resolvedColor} 78%, black))`,
            borderColor: `color-mix(in srgb, ${resolvedColor} 42%, white)`,
            borderWidth: '1px',
            borderStyle: 'solid',
        };
        contentStyle = { color: textColor };
    } else {
        const shadowMap = {
            '3d': 'border shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-2px_4px_rgba(0,0,0,0.28),0_14px_32px_rgba(0,0,0,0.22)]',
            duotone: 'border shadow-xl',
            gradient: 'border-0 shadow-xl',
            holographic: 'border shadow-xl',
        };
        surfaceClassName = shadowMap[safeVariant] || 'border shadow-xl';
        const generatedStyle = getVariantColorStyle({ variant: safeVariant, color: resolvedColor, gradientDirection });
        const textColor = isAuto && safeVariant !== 'holographic' ? 'var(--primary-foreground)' : getReadableTextColor(resolvedColor);
        surfaceStyle = { ...surfaceStyle, ...generatedStyle };
        contentStyle = { color: textColor };
    }

    const isSolidSurface = SOLID_FILL_VARIANTS.has(safeVariant);
    const isDarkForeground = isSolidSurface && contentStyle.color === '#111827';

    if (isSolidSurface && contentStyle.color) {
        surfaceStyle.color = contentStyle.color;
    }

    if (BORDERLESS_VARIANTS.has(safeVariant) && borderEnabled !== true && isOuterSurface) {
        surfaceStyle.borderColor = 'transparent';
        surfaceStyle.borderWidth = '0px';
        surfaceStyle.borderStyle = 'none';
    }

    const hasCustomBorder =
        borderEnabled === true ||
        (borderColor !== undefined && borderColor !== null && borderColor !== '') ||
        (borderWidth !== undefined && borderWidth !== null && borderWidth !== '');

    if (borderEnabled === false) {
        surfaceStyle.borderWidth = '0px';
        surfaceStyle.borderStyle = 'none';
    } else if (hasCustomBorder) {
        if (borderColor !== undefined && borderColor !== null && borderColor !== '') {
            surfaceStyle.borderColor = getStyleColorValue(borderColor, effectiveRawColor);
        } else if (borderEnabled === true && !surfaceStyle.borderColor) {
            surfaceStyle.borderColor = 'var(--border)';
        }

        if (borderWidth !== undefined && borderWidth !== null && borderWidth !== '') {
            const numericWidth = Number(borderWidth);
            if (Number.isFinite(numericWidth) && numericWidth >= 0) {
                surfaceStyle.borderWidth = `${numericWidth}px`;
                surfaceStyle.borderStyle = numericWidth === 0 ? 'none' : (borderStyle || 'solid');
            }
        } else if (borderEnabled === true) {
            surfaceStyle.borderWidth = '1px';
            surfaceStyle.borderStyle = borderStyle || 'solid';
        }
    }

    return {
        safeVariant,
        isSolidSurface,
        isDarkForeground,
        surfaceClassName,
        contentColorClassName,
        surfaceStyle,
        contentStyle,
    };
}

export function getModalFooterButtonProps({
    variant = 'auto',
    color = 'auto',
    role = 'cancel',
    buttonVariant,
    buttonColor,
} = {}) {
    const { isAuto } = resolveModalColor(color);
    const { isSolidSurface, isDarkForeground } = getModalSurfaceLogic({ variant, color });

    if (role === 'cancel') {
        if (!isSolidSurface) {
            return {
                variant: buttonVariant ?? 'soft',
                color: buttonColor ?? 'slate',
                style: undefined,
                className: '',
            };
        }

        return {
            variant: buttonVariant ?? 'soft',
            color: buttonColor ?? 'currentColor',
            style: undefined,
            className: '',
        };
    }

    const resolvedPrimaryVariant = buttonVariant ?? 'filled';
    const resolvedPrimaryColor = buttonColor ?? 'auto';

    if (!isSolidSurface) {
        return {
            variant: resolvedPrimaryVariant,
            color: resolvedPrimaryColor,
            style: undefined,
            className: '',
        };
    }

    if (isAuto) {
        return {
            variant: 'default',
            color: 'auto',
            style: {
                backgroundColor: 'var(--primary-foreground)',
                borderColor: 'var(--primary-foreground)',
                color: 'var(--primary)',
            },
            className: 'shadow-sm',
        };
    }

    return {
        variant: 'default',
        color: 'auto',
        style: isDarkForeground
            ? {
                backgroundColor: '#111827',
                borderColor: '#111827',
                color: '#FFFFFF',
            }
            : {
                backgroundColor: '#FFFFFF',
                borderColor: '#FFFFFF',
                color: '#111827',
            },
        className: 'shadow-sm',
    };
}

export function getModalLayoutDividerProps({
    variant = 'visible',
    isSolidSurface = false,
    className = '',
} = {}) {
    const safeVariant = MODAL_LAYOUT_DIVIDERS[variant] ? variant : 'visible';
    const config = MODAL_LAYOUT_DIVIDERS[safeVariant];

    return {
        hidden: safeVariant === 'hidden',
        lineStyle: config.lineStyle,
        color: isSolidSurface ? 'currentColor' : 'auto',
        className: cn(isSolidSurface ? config.solidSurfaceOpacityClass : config.opacityClass, className),
    };
}

export function getModalColorClass({ color = 'auto', parts = ['ring'], className = '' } = {}) {
    const { isAuto, raw } = resolveModalColor(color);
    if (isAuto) return className;
    const styles = MODAL_COLOR_STYLES[raw] ?? MODAL_COLOR_STYLES.default;
    const activeParts = parts.filter((part) => styles[part]).map((part) => styles[part]);
    const ringClass = raw !== 'default' && parts.includes('ring') ? 'ring-1' : '';

    return cn(ringClass, ...activeParts, className);
}

export function getModalSurfaceStyle({ color = 'auto', borderColor, borderWidth, borderAlpha = 0.35, ringAlpha = 0.18 } = {}) {
    const { isAuto, raw, resolvedColor } = resolveModalColor(color);
    const style = { '--modal-accent-color': resolvedColor };

    if (borderColor !== undefined && borderColor !== null && borderColor !== '') {
        style.borderColor = getStyleColorValue(borderColor, raw);
    } else if (!isAuto && raw !== 'default') {
        style.borderColor = getColorRgba(raw, borderAlpha);
    }

    if (borderWidth !== undefined && borderWidth !== null && borderWidth !== '') {
        const width = Number(borderWidth);
        if (Number.isFinite(width) && width >= 0) {
            style.borderWidth = `${width}px`;
            style.borderStyle = width === 0 ? 'none' : 'solid';
        }
    }

    if (!isAuto && raw !== 'default') {
        style['--tw-ring-color'] = getColorRgba(raw, ringAlpha);
    }

    return style;
}

export function getModalContentClass({ size = 580, placement = 'center', className = '' } = {}) {
    const positionClass = {
        center: '!left-1/2 !top-1/2 !-translate-x-1/2 !-translate-y-1/2',
        top: '!left-1/2 !top-[max(1rem,env(safe-area-inset-top))] !-translate-x-1/2 !translate-y-0',
        bottom: '!left-1/2 !top-auto !bottom-[max(1rem,env(safe-area-inset-bottom))] !-translate-x-1/2 !translate-y-0',
    };
    const { isFullscreen } = resolveModalSize(size);
    const safePlacement = Object.prototype.hasOwnProperty.call(positionClass, placement) ? placement : 'center';

    return cn(
        '!fixed !z-50 !isolate !flex min-h-0 max-h-[calc(100dvh-2rem)] !flex-col !gap-0 !overflow-visible !rounded-none !border-0 !bg-transparent !p-0 !text-sm !shadow-none !ring-0 !outline-none sm:max-h-[calc(100dvh-3rem)]',
        positionClass[safePlacement],
        isFullscreen ? '!left-0 !top-0 !h-[100dvh] !w-screen !max-w-none !translate-x-0 !translate-y-0 !rounded-none !max-h-none' : '',
        className,
    );
}

export function getModalOverlayClass(overlay = 'default', className = '') {
    return cn(fallback(MODAL_OVERLAYS, overlay, 'default'), className);
}

export function getModalHeaderClass({ density = 'comfortable', className = '' } = {}) {
    return cn('relative flex shrink-0 flex-col gap-3', fallback(MODAL_DENSITIES, density, 'comfortable').header, className);
}

export function getModalBodyClass({ density = 'comfortable', layout = 'default', scrollable = true, className = '' } = {}) {
    const isFlushLike = layout === 'flush' || layout === 'split';
    return cn(
        'min-h-0 flex-1',
        scrollable ? 'overflow-y-auto overscroll-contain' : 'overflow-visible',
        fallback(MODAL_BODY_LAYOUTS, layout, 'default'),
        isFlushLike ? 'p-0' : fallback(MODAL_DENSITIES, density, 'comfortable').body,
        className,
    );
}

export function getModalFooterClass({ density = 'comfortable', align = 'end', className = '' } = {}) {
    const alignments = {
        start: 'sm:justify-start', center: 'sm:justify-center', end: 'sm:justify-end', between: 'sm:justify-between',
    };

    return cn(
        'flex shrink-0 flex-col-reverse gap-2 sm:flex-row',
        fallback(alignments, align, 'end'),
        fallback(MODAL_DENSITIES, density, 'comfortable').footer,
        '[&>button]:w-full sm:[&>button]:w-auto',
        className,
    );
}

export function getModalSectionClass({ columns = 1, className = '' } = {}) {
    return cn('grid gap-x-4 gap-y-4', fallback(MODAL_SECTION_COLUMNS, columns, 1), className);
}

export function getModalPanelClass({ variant = 'soft', className = '' } = {}) {
    const safeVariant = normalizeModalVariant(variant, { allowInherit: true });
    return cn('min-w-0 p-4 sm:p-5', safeVariant === 'outlined' || safeVariant === 'soft' ? 'rounded-xl border' : '', className);
}