// MenuLogic.jsx
// Menggunakan sistem variant & color dari theme/Style.js secara langsung pada wrapper <div>
// tanpa membungkus dengan komponen CustomCard.

import {
    COLORS,
    LAYER_STYLES,
    getColorHex,
    getStyleColorValue,
    getVariantColorStyle,
} from '../theme/Style';

export const MENU_ANIMATIONS = ['gooey', 'pill', 'card', 'underline', 'minimal'];

export const MENU_SURFACE_VARIANTS = [
    'auto',
    'default',
    'filled',
    'flat',
    'soft',
    'outlined',
    'glass',
    '3d',
    'duotone',
    'gradient',
    'inset',
    'holographic',
    'unstyled',
];

export const LEGACY_SIZE_MAP = {
    sm: 32,
    md: 38,
    lg: 46,
};

export const DEFAULT_MENU_ITEMS = [
    { label: 'Home', href: '#home' },
    { label: 'Work', href: '#work' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
];

export const DEFAULT_CARD_NAV_ITEMS = [
    {
        label: 'About',
        description: 'The people and the story behind the studio.',
        links: [
            { label: 'Company', href: '#company' },
            { label: 'Careers', href: '#careers' },
        ],
    },
    {
        label: 'Projects',
        description: 'Selected work from the last few years.',
        links: [
            { label: 'Featured', href: '#featured' },
            { label: 'Case studies', href: '#case-studies' },
        ],
    },
    {
        label: 'Contact',
        description: 'Say hello, we read everything.',
        links: [
            { label: 'Email', href: '#email' },
            { label: 'LinkedIn', href: '#linkedin' },
        ],
    },
];

const isHexColor = (color) =>
    typeof color === 'string' &&
    /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color.trim());

export function resolveNumericMenuSize(size = 38) {
    if (typeof size === 'string') {
        const trimmed = size.trim().toLowerCase();
        if (LEGACY_SIZE_MAP[trimmed]) return LEGACY_SIZE_MAP[trimmed];
        const parsed = parseFloat(trimmed);
        if (Number.isFinite(parsed)) return Math.min(64, Math.max(26, Math.round(parsed)));
        return 38;
    }
    const num = Number(size);
    if (!Number.isFinite(num)) return 38;
    return Math.min(64, Math.max(26, Math.round(num)));
}

export function getMenuSizeSpec(size = 38) {
    const height = resolveNumericMenuSize(size);
    const fontSize = Math.max(11, Math.min(20, Math.round(height * 0.365)));
    const paddingX = Math.max(10, Math.round(height * 0.42));
    const paddingY = Math.max(4, Math.round((height - fontSize * 1.2) / 2));
    const framePadding = Math.max(4, Math.round(height * 0.14));
    const gap = Math.max(2, Math.round(height * 0.1));
    const iconSize = Math.max(13, Math.min(24, Math.round(height * 0.42)));
    const bucket = height <= 34 ? 'sm' : height >= 44 ? 'lg' : 'md';

    return {
        height,
        bucket,
        fontSizePx: fontSize,
        fontSize: `${fontSize}px`,
        paddingXPx: paddingX,
        paddingX: `${paddingX}px`,
        paddingYPx: paddingY,
        paddingY: `${paddingY}px`,
        framePaddingPx: framePadding,
        framePadding: `${framePadding}px`,
        gapPx: gap,
        gap: `${gap}px`,
        iconSize,
    };
}

/**
 * Mengonversi warna CSS apa pun (termasuk var(--primary), oklch(...), lab(...), color(srgb ...), rgb/hex)
 * menjadi string HEX (#rrggbb) yang valid agar perhitungan kontras & komponen pihak ketiga selalu akurat.
 */
export function cssColorToHex(colorValue, fallback = '#27272a') {
    if (!colorValue) return fallback;
    const trimmed = String(colorValue).trim();
    if (!trimmed) return fallback;

    if (isHexColor(trimmed)) {
        if (trimmed.length === 4) {
            return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toLowerCase();
        }
        return trimmed.toLowerCase();
    }

    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return fallback;
    }

    try {
        let resolvedCss = trimmed;
        if (trimmed.startsWith('var(')) {
            const probe = document.createElement('span');
            probe.style.color = trimmed;
            probe.style.display = 'none';
            document.body.appendChild(probe);
            resolvedCss = window.getComputedStyle(probe).color || fallback;
            document.body.removeChild(probe);
        }

        const rgbMatch = /^rgba?\(([^)]+)\)$/i.exec(resolvedCss);
        if (rgbMatch) {
            const [r = 0, g = 0, b = 0] = rgbMatch[1].split(',').map((n) => Math.max(0, Math.min(255, Math.round(parseFloat(n)))));
            return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
        }

        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.fillStyle = resolvedCss;
            ctx.fillRect(0, 0, 1, 1);
            const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
            if (a > 0) {
                return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
            }
        }
    } catch {
        // fallback di bawah
    }

    return fallback;
}

export function resolveCssColor(colorValue, fallback = '#27272a') {
    return cssColorToHex(colorValue, fallback);
}

export function getReadableInk(color) {
    const hexColor = cssColorToHex(color, '#27272a');
    let hex = hexColor.slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    if (/^[\da-f]{6}$/i.test(hex)) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const luminance = (r * 299 + g * 587 + b * 114) / 1000;
        return luminance > 155 ? '#18181b' : '#ffffff';
    }
    return '#ffffff';
}

function getMenuEffectStyle(effect, effectColor) {
    if (!effect || effect === 'none') return {};

    const resolved = getStyleColorValue(effectColor || '#22D3EE');
    const isHex = isHexColor(resolved);
    const rgba = (alpha) => {
        if (isHex) {
            let hex = resolved.slice(1);
            if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
        return `color-mix(in srgb, ${resolved} ${Math.round(alpha * 100)}%, transparent)`;
    };

    if (effect === 'neon') {
        return {
            border: `1.5px solid ${resolved}`,
            boxShadow: `0 0 14px ${rgba(0.65)}, inset 0 0 8px ${rgba(0.14)}`,
        };
    }
    if (effect === 'glow') {
        return {
            border: `1px solid ${rgba(0.7)}`,
            boxShadow: `0 0 22px ${rgba(0.38)}`,
        };
    }
    return {};
}

function getMenuFrameSurface({
    variant = 'glass',
    surfaceColor = 'auto',
    theme = 'dark',
    borderEnabled,
    borderColor = 'var(--border)',
    borderWidth = 1,
}) {
    const normalizedVariant = String(variant ?? 'glass').trim().toLowerCase();
    const safeVariant = MENU_SURFACE_VARIANTS.includes(normalizedVariant) ? normalizedVariant : 'glass';

    const normalizedColor = String(surfaceColor ?? 'auto').trim();
    const lowerColor = normalizedColor.toLowerCase();
    const isAutoColor = !normalizedColor || lowerColor === 'auto' || lowerColor === 'theme';
    const isNeutralDefault = lowerColor === 'default';

    const resolvedColor = isAutoColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(normalizedColor, COLORS[normalizedColor] ? normalizedColor : 'default');

    const isDark = theme === 'dark';
    let surfaceClassName = '';
    let surfaceStyle = {};

    if (safeVariant === 'unstyled' || safeVariant === 'flat') {
        surfaceClassName = 'bg-transparent border-0 shadow-none';
        surfaceStyle = {
            backgroundColor: 'transparent',
            backgroundImage: 'none',
            borderColor: 'transparent',
            borderWidth: '0px',
            boxShadow: 'none',
        };
    } else if (safeVariant === 'auto' || safeVariant === 'default') {
        surfaceClassName = 'bg-card text-card-foreground shadow-sm border border-border';
        surfaceStyle = {
            backgroundColor: 'var(--card)',
            borderColor: 'var(--border)',
            borderWidth: '1px',
            borderStyle: 'solid',
        };
    } else if (safeVariant === 'glass') {
        surfaceClassName = 'backdrop-blur-xl';
        surfaceStyle = isAutoColor
            ? {
                backgroundColor: isDark ? 'rgba(38, 35, 46, 0.68)' : 'rgba(244, 244, 246, 0.82)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(24, 24, 27, 0.08)',
                borderWidth: '1px',
                borderStyle: 'solid',
                backdropFilter: 'blur(20px) saturate(1.6)',
                WebkitBackdropFilter: 'blur(20px) saturate(1.6)',
                boxShadow: isDark
                    ? '0 18px 38px -18px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
                    : '0 18px 38px -20px rgba(24, 24, 27, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
            }
            : {
                backgroundColor: `color-mix(in srgb, ${resolvedColor} 22%, transparent)`,
                borderColor: `color-mix(in srgb, ${resolvedColor} 42%, transparent)`,
                borderWidth: '1px',
                borderStyle: 'solid',
                backdropFilter: 'blur(20px) saturate(1.6)',
                WebkitBackdropFilter: 'blur(20px) saturate(1.6)',
                boxShadow: `0 18px 38px -18px color-mix(in srgb, ${resolvedColor} 45%, rgba(0, 0, 0, 0.6)), inset 0 1px 0 rgba(255, 255, 255, 0.16)`,
            };
    } else if (safeVariant === 'soft') {
        surfaceStyle = {
            backgroundColor: `color-mix(in srgb, ${resolvedColor} 14%, transparent)`,
            borderColor: `color-mix(in srgb, ${resolvedColor} 26%, transparent)`,
            borderWidth: '1px',
            borderStyle: 'solid',
        };
    } else if (safeVariant === 'outlined') {
        surfaceClassName = 'bg-transparent';
        surfaceStyle = {
            backgroundColor: 'transparent',
            borderColor: isAutoColor ? 'var(--border)' : resolvedColor,
            borderWidth: `${Math.max(1, Number(borderWidth) || 1)}px`,
            borderStyle: 'solid',
        };
    } else if (safeVariant === 'filled') {
        surfaceClassName = 'shadow-sm';
        surfaceStyle = isAutoColor
            ? {
                backgroundColor: 'var(--primary)',
                borderColor: 'var(--primary)',
                borderWidth: '1px',
                borderStyle: 'solid',
            }
            : {
                backgroundColor: resolvedColor,
                borderColor: resolvedColor,
                borderWidth: '1px',
                borderStyle: 'solid',
            };
    } else if (safeVariant === 'inset') {
        surfaceClassName = 'shadow-[inset_0_2px_8px_rgba(0,0,0,0.22),inset_0_-1px_2px_rgba(255,255,255,0.12)]';
        surfaceStyle = {
            backgroundColor: resolvedColor,
            backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${resolvedColor} 40%, white), ${resolvedColor} 48%, color-mix(in srgb, ${resolvedColor} 78%, black))`,
            borderColor: `color-mix(in srgb, ${resolvedColor} 42%, white)`,
            borderWidth: '1px',
            borderStyle: 'solid',
        };
    } else {
        const shadowMap = {
            '3d': 'shadow-[inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-2px_4px_rgba(0,0,0,0.25),0_6px_14px_rgba(0,0,0,0.2)]',
            duotone: 'shadow-md',
            gradient: 'shadow-md',
            holographic: 'shadow-md',
        };
        surfaceClassName = shadowMap[safeVariant] || 'shadow-sm';
        surfaceStyle = {
            ...getVariantColorStyle({
                variant: safeVariant,
                color: resolvedColor,
                gradientDirection: 'r',
            }),
        };
    }

    if (borderEnabled === true) {
        const bw = Math.max(1, Number(borderWidth) || 1);
        surfaceStyle = {
            ...surfaceStyle,
            borderColor: borderColor || 'var(--border)',
            borderWidth: `${bw}px`,
            borderStyle: 'solid',
        };
    } else if (borderEnabled === false) {
        surfaceStyle = {
            ...surfaceStyle,
            borderWidth: '0px',
            borderStyle: 'none',
        };
    }

    return {
        resolvedVariant: safeVariant,
        surfaceClassName,
        surfaceStyle,
    };
}

export function getMenuLogic({
    animation = 'gooey',
    variant = 'glass',
    color = 'auto',
    surfaceColor = 'auto',
    activeTextColor,
    theme = 'dark',
    size = 38,
    radius,
    indicatorRadius,
    borderEnabled,
    borderColor = 'var(--border)',
    borderWidth = 1,
    effect = 'none',
    effectColor,
    layer = 'normal',
}) {
    const normalizedAnimation = String(animation ?? 'gooey').trim().toLowerCase();
    const resolvedAnimation = MENU_ANIMATIONS.includes(normalizedAnimation) ? normalizedAnimation : 'gooey';

    const sizeSpec = getMenuSizeSpec(size);

    const normalizedColor = String(color ?? 'auto').trim();
    const lowerColor = normalizedColor.toLowerCase();
    const isAutoColor = !normalizedColor || lowerColor === 'auto' || lowerColor === 'theme';
    const isDefaultColor = lowerColor === 'default';

    let resolvedPillColor = null;
    if (isAutoColor) {
        const rawPrimary = getStyleColorValue('auto');
        resolvedPillColor = cssColorToHex(rawPrimary, theme === 'light' ? '#18181b' : '#f4f4f5');
    } else if (!isDefaultColor) {
        const rawColor = getStyleColorValue(normalizedColor, COLORS[normalizedColor] ? normalizedColor : 'default');
        resolvedPillColor = cssColorToHex(rawColor, theme === 'light' ? '#18181b' : '#f4f4f5');
    }

    const effectivePillColor = resolvedPillColor || (theme === 'light' ? '#18181b' : '#f4f4f5');
    const resolvedActiveTextColor = activeTextColor || getReadableInk(effectivePillColor);
    const layerClass = LAYER_STYLES[layer] || LAYER_STYLES.normal;

    const isUnderline = resolvedAnimation === 'underline';
    const effectiveVariant = isUnderline ? 'unstyled' : variant;

    const frameSurface = getMenuFrameSurface({
        variant: effectiveVariant,
        surfaceColor,
        theme,
        borderEnabled: isUnderline ? false : borderEnabled,
        borderColor,
        borderWidth,
    });

    const defaultRadius = resolvedAnimation === 'card'
        ? 18
        : resolvedAnimation === 'minimal'
            ? 12
            : isUnderline
                ? 0
                : 9999;
    const resolvedRadius = isUnderline
        ? 0
        : (radius !== undefined && radius !== null && Number.isFinite(Number(radius))
            ? Math.max(0, Number(radius))
            : defaultRadius);

    const supportsIndicatorRadius = resolvedAnimation !== 'card' && resolvedAnimation !== 'underline';
    const defaultIndicatorRadius = resolvedAnimation === 'minimal' ? 10 : 9999;
    const resolvedIndicatorRadius = !supportsIndicatorRadius
        ? undefined
        : (indicatorRadius !== undefined && indicatorRadius !== null && Number.isFinite(Number(indicatorRadius))
            ? Math.max(0, Number(indicatorRadius))
            : defaultIndicatorRadius);

    const resolvedEffectColor = effectColor || (isAutoColor ? 'var(--primary)' : (isHexColor(normalizedColor) ? normalizedColor : getColorHex(normalizedColor)));

    return {
        resolvedAnimation,
        resolvedVariant: frameSurface.resolvedVariant,
        surfaceClassName: frameSurface.surfaceClassName,
        surfaceStyle: frameSurface.surfaceStyle,
        effectStyle: isUnderline ? {} : getMenuEffectStyle(effect, resolvedEffectColor),
        sizeSpec,
        isAutoColor,
        isDefaultColor,
        resolvedPillColor,
        effectivePillColor,
        resolvedActiveTextColor,
        supportsIndicatorRadius,
        resolvedRadius,
        resolvedIndicatorRadius,
        layerClass,
    };
}
