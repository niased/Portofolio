// CardLogic.jsx
// Centralized visual rules for CustomCard. Unified with ButtonLogic & Checkbox
// so variant="auto" and color="auto" adapt seamlessly to light/dark themes,
// supports numeric padding & gap, and keeps all text & icons safely inside any card shape.

import {
    COLORS,
    LAYER_STYLES,
    WIDTHS,
    getShapeStyle,
    getColorHex,
    getVariantColorStyle,
    getStyleColorValue,
    normalizeThreeDSides,
    getThreeDClasses,
} from '../theme/Style';

export const CARD_VARIANTS = [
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

export const CARD_WIDTHS = WIDTHS;

export const CARD_PADDING_PX = {
    none: 0,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    'p-0': 0,
    'p-1': 4,
    'p-2': 8,
    'p-3': 12,
    'p-4': 16,
    'p-5': 20,
    'p-6': 24,
    'p-8': 32,
};

export const CARD_GAP_PX = {
    none: 0,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    'gap-0': 0,
    'gap-1': 4,
    'gap-2': 8,
    'gap-3': 12,
    'gap-4': 16,
    'gap-5': 20,
    'gap-6': 24,
    'gap-8': 32,
};

export const CARD_PADDING = {
    none: 'p-0',
    xs: 'p-2',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
    xl: 'p-6',
};

export const CARD_GAP = {
    none: 'gap-0',
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-3',
    lg: 'gap-4',
    xl: 'gap-6',
};

const SOLID_FILL_VARIANTS = new Set([
    'filled',
    '3d',
    'duotone',
    'gradient',
    'inset',
]);

const BORDERLESS_SOLID_VARIANTS = new Set([
    'filled',
    'flat',
    'gradient',
    'unstyled',
]);

const isHexColor = color =>
    typeof color === 'string' &&
    /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color.trim());

const isPaletteColor = color =>
    typeof color === 'string' && Object.prototype.hasOwnProperty.call(COLORS, color.trim());

const isSemanticOrCssColor = color =>
    typeof color === 'string' &&
    !isPaletteColor(color) &&
    (isHexColor(color) ||
        /^(?:rgb|rgba|hsl|hsla|hwb|oklch|oklab|lab|lch)\(/i.test(color.trim()) ||
        /^var\(--[\w-]+(?:,\s*.+)?\)$/.test(color.trim()) ||
        [
            'primary', 'primaryForeground', 'background', 'foreground', 'card',
            'cardForeground', 'popover', 'popoverForeground', 'secondary',
            'secondaryForeground', 'muted', 'mutedForeground', 'accent',
            'accentForeground', 'destructive', 'destructiveForeground', 'border',
            'input', 'ring', 'sidebar', 'sidebarBackground', 'sidebarForeground',
            'transparent', 'current',
        ].includes(color.trim()));

function getReadableTextColor(color) {
    if (typeof color !== 'string' || !color.startsWith('#')) return '#FFFFFF';
    let hex = color.slice(1);
    if (hex.length === 3) hex = hex.split('').map(part => part + part).join('');
    if (!/^[\da-f]{6}$/i.test(hex)) return '#FFFFFF';

    const red = parseInt(hex.slice(0, 2), 16);
    const green = parseInt(hex.slice(2, 4), 16);
    const blue = parseInt(hex.slice(4, 6), 16);
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
    return brightness > 155 ? '#111827' : '#FFFFFF';
}

const getEffectStyle = (effect, effectColor) => {
    if (!effect || effect === 'none') return {};

    const color = getStyleColorValue(effectColor || '#22D3EE');
    const isHex = isHexColor(color);
    const rgba = (alpha) => {
        if (isHex) {
            let hex = color.slice(1);
            if (hex.length === 3) hex = hex.split('').map(char => char + char).join('');
            const red = parseInt(hex.slice(0, 2), 16);
            const green = parseInt(hex.slice(2, 4), 16);
            const blue = parseInt(hex.slice(4, 6), 16);
            return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
        }
        return `color-mix(in srgb, ${color} ${Math.round(alpha * 100)}%, transparent)`;
    };

    switch (effect) {
        case 'neon':
            return {
                border: `2px solid ${color}`,
                boxShadow: `0 0 12px ${rgba(0.7)}, inset 0 0 8px ${rgba(0.12)}`,
            };
        case 'glow':
            return {
                border: `1px solid ${rgba(0.75)}`,
                boxShadow: `0 0 20px ${rgba(0.4)}`,
            };
        default:
            return {};
    }
};

function parseCssLengthToPx(token) {
    if (typeof token === 'number') return Number.isFinite(token) ? Math.max(0, token) : 0;
    if (typeof token !== 'string') return 0;
    const trimmed = token.trim();
    if (!trimmed) return 0;
    if (/^-?\d*\.?\d+$/.test(trimmed)) return Math.max(0, Number(trimmed));
    if (trimmed.endsWith('px')) return Math.max(0, parseFloat(trimmed) || 0);
    if (trimmed.endsWith('rem')) return Math.max(0, (parseFloat(trimmed) || 0) * 16);
    if (trimmed.endsWith('em')) return Math.max(0, (parseFloat(trimmed) || 0) * 16);
    return 0;
}

export function resolveCardPaddingPx(padding, fallback = 20) {
    if (typeof padding === 'number' && Number.isFinite(padding)) {
        return { px: Math.max(0, padding), customClassName: '' };
    }
    if (typeof padding === 'string') {
        const trimmed = padding.trim();
        if (!trimmed) return { px: fallback, customClassName: '' };
        if (Object.prototype.hasOwnProperty.call(CARD_PADDING_PX, trimmed)) {
            return { px: CARD_PADDING_PX[trimmed], customClassName: '' };
        }
        if (/^-?\d*\.?\d+(?:px|rem|em)?$/.test(trimmed)) {
            return { px: parseCssLengthToPx(trimmed), customClassName: '' };
        }
        return { px: 0, customClassName: trimmed };
    }
    return { px: fallback, customClassName: '' };
}

export function resolveCardGapPx(gap, fallback = 12) {
    if (typeof gap === 'number' && Number.isFinite(gap)) {
        return { px: Math.max(0, gap), customClassName: '' };
    }
    if (typeof gap === 'string') {
        const trimmed = gap.trim();
        if (!trimmed) return { px: fallback, customClassName: '' };
        if (Object.prototype.hasOwnProperty.call(CARD_GAP_PX, trimmed)) {
            return { px: CARD_GAP_PX[trimmed], customClassName: '' };
        }
        if (/^-?\d*\.?\d+(?:px|rem|em)?$/.test(trimmed)) {
            return { px: parseCssLengthToPx(trimmed), customClassName: '' };
        }
        return { px: null, customClassName: trimmed };
    }
    return { px: fallback, customClassName: '' };
}

export function getShapeSafePaddingStyle(shapeStyle = {}, basePaddingPx = 20) {
    const base = Math.max(0, Number(basePaddingPx) || 0);
    let minTop = 0;
    let minRight = 0;
    let minBottom = 0;
    let minLeft = 0;
    let extraRightPct = 0;
    let extraLeftPct = 0;

    if (typeof shapeStyle.borderRadius === 'string' && shapeStyle.borderRadius.trim()) {
        const rawCorners = shapeStyle.borderRadius.trim().split(/\s+/).map(parseCssLengthToPx);
        const [rTL, rTR, rBR, rBL] = rawCorners.length === 1
            ? [rawCorners[0], rawCorners[0], rawCorners[0], rawCorners[0]]
            : rawCorners.length === 2
                ? [rawCorners[0], rawCorners[1], rawCorners[0], rawCorners[1]]
                : rawCorners.length === 3
                    ? [rawCorners[0], rawCorners[1], rawCorners[2], rawCorners[1]]
                    : [rawCorners[0] || 0, rawCorners[1] || 0, rawCorners[2] || 0, rawCorners[3] || 0];

        const insetFactor = 0.28;
        minTop = Math.ceil(Math.max(rTL, rTR) * insetFactor);
        minRight = Math.ceil(Math.max(rTR, rBR) * insetFactor);
        minBottom = Math.ceil(Math.max(rBL, rBR) * insetFactor);
        minLeft = Math.ceil(Math.max(rTL, rBL) * insetFactor);
    }

    if (typeof shapeStyle.clipPath === 'string' && shapeStyle.clipPath.startsWith('polygon(')) {
        const pointMatches = shapeStyle.clipPath.match(/-?\d*\.?\d+%\s+-?\d*\.?\d+%/g);
        if (pointMatches && pointMatches.length > 0) {
            const points = pointMatches.map(pair => {
                const [xStr, yStr] = pair.trim().split(/\s+/);
                return { x: parseFloat(xStr), y: parseFloat(yStr) };
            });
            const topBottomPoints = points.filter(pt => pt.y <= 15 || pt.y >= 85);
            if (topBottomPoints.length > 0) {
                const minLeftX = Math.min(...topBottomPoints.map(pt => pt.x));
                const maxRightX = Math.max(...topBottomPoints.map(pt => pt.x));
                if (minLeftX > 0 && minLeftX <= 25) extraLeftPct = minLeftX;
                if (maxRightX < 100 && maxRightX >= 75) extraRightPct = 100 - maxRightX;
            }
        }
    }

    const topPx = Math.max(base, minTop);
    const rightPx = Math.max(base, minRight);
    const bottomPx = Math.max(base, minBottom);
    const leftPx = Math.max(base, minLeft);

    return {
        paddingTop: `${topPx}px`,
        paddingBottom: `${bottomPx}px`,
        paddingLeft: extraLeftPct > 0
            ? `max(${leftPx}px, min(22%, calc(${extraLeftPct}% + 12px)))`
            : `min(${leftPx}px, 22%)`,
        paddingRight: extraRightPct > 0
            ? `max(${rightPx}px, min(22%, calc(${extraRightPct}% + 12px)))`
            : `min(${rightPx}px, 22%)`,
    };
}

export function getCardLogic({
    variant = 'auto',
    color = 'auto',
    gradientDirection = 'b',
    threeDSides,
    threeDDepth = 4,
    threeDBevel = false,
    shape = 'default',
    radius,
    borderEnabled,
    borderColor = 'var(--border)',
    borderWidth = 1,
    borderStyle = 'solid',
    flipHorizontal = false,
    flipVertical = false,
    effect = 'none',
    effectColor,
    layer = 'normal',
    padding = 20,
    gap = 12,
}) {
    const normalizedVariant = String(variant ?? 'auto').trim().toLowerCase();
    const safeVariant = CARD_VARIANTS.includes(normalizedVariant) ? normalizedVariant : 'auto';

    const normalizedColor = String(color ?? 'auto').trim();
    const lowerColor = normalizedColor.toLowerCase();
    const isAutoColor = !normalizedColor || lowerColor === 'auto' || lowerColor === 'theme';
    const isNeutralDefaultColor = lowerColor === 'default';
    const customColor = isSemanticOrCssColor(normalizedColor);

    const resolvedColor = isAutoColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(normalizedColor, COLORS[normalizedColor] ? normalizedColor : 'default');

    let surfaceClassName = '';
    let contentColorClassName = 'text-card-foreground';
    let variantSurfaceStyle = {};
    let contentStyle = {};

    if (safeVariant === 'auto' || safeVariant === 'default') {
        if (isAutoColor || isNeutralDefaultColor) {
            surfaceClassName = 'bg-card text-card-foreground shadow-sm';
            contentColorClassName = 'text-card-foreground';
            if (borderEnabled === true) {
                variantSurfaceStyle = {
                    borderColor: borderColor || 'var(--border)',
                    borderWidth: `${Math.max(0, Number(borderWidth) || 1)}px`,
                    borderStyle: borderStyle || 'solid',
                };
            }
        } else {
            surfaceClassName = 'shadow-sm';
            variantSurfaceStyle = {
                backgroundColor: `color-mix(in srgb, ${resolvedColor} 12%, var(--card))`,
                backgroundImage: 'none',
                ...(borderEnabled === true
                    ? {
                        borderColor: borderColor || `color-mix(in srgb, ${resolvedColor} 35%, var(--border))`,
                        borderWidth: `${Math.max(0, Number(borderWidth) || 1)}px`,
                        borderStyle: borderStyle || 'solid',
                    }
                    : {}),
            };
            contentStyle = { color: 'var(--card-foreground)' };
        }
    } else if (safeVariant === 'unstyled') {
        surfaceClassName = 'bg-transparent border-0 shadow-none';
        variantSurfaceStyle = {
            backgroundColor: 'transparent',
            backgroundImage: 'none',
            borderColor: 'transparent',
            borderWidth: '0px',
            borderStyle: 'none',
            boxShadow: 'none',
        };
        contentStyle = {
            color: isAutoColor ? 'var(--card-foreground)' : resolvedColor,
        };
    } else if (safeVariant === 'flat') {
        surfaceClassName = 'bg-transparent border-0 shadow-none';
        variantSurfaceStyle = {
            backgroundColor: 'transparent',
            backgroundImage: 'none',
            borderColor: 'transparent',
            borderWidth: '0px',
            borderStyle: 'none',
        };
        contentStyle = {
            color: isAutoColor ? 'var(--card-foreground)' : resolvedColor,
        };
    } else if (safeVariant === 'soft') {
        surfaceClassName = 'shadow-none';
        variantSurfaceStyle = {
            backgroundColor: `color-mix(in srgb, ${resolvedColor} 12%, transparent)`,
            backgroundImage: 'none',
            ...(borderEnabled === true
                ? {
                    borderColor: borderColor || `color-mix(in srgb, ${resolvedColor} 28%, transparent)`,
                    borderWidth: `${Math.max(0, Number(borderWidth) || 1)}px`,
                    borderStyle: borderStyle || 'solid',
                }
                : {}),
        };
        contentStyle = {
            color: isAutoColor ? 'var(--primary)' : resolvedColor,
        };
    } else if (safeVariant === 'outlined') {
        surfaceClassName = 'bg-transparent shadow-none';
        variantSurfaceStyle = {
            backgroundColor: 'transparent',
            backgroundImage: 'none',
            borderColor: borderEnabled === true && borderColor ? borderColor : (isAutoColor ? 'var(--primary)' : resolvedColor),
            borderWidth: `${Math.max(1, Number(borderWidth) || 2)}px`,
            borderStyle: borderStyle || 'solid',
        };
        contentStyle = {
            color: isAutoColor ? 'var(--primary)' : resolvedColor,
        };
    } else if (safeVariant === 'glass') {
        surfaceClassName = 'backdrop-blur-xl shadow-lg';
        variantSurfaceStyle = {
            backgroundColor: `color-mix(in srgb, ${resolvedColor} 14%, transparent)`,
            backgroundImage: 'none',
            ...(borderEnabled === true
                ? {
                    borderColor: borderColor || `color-mix(in srgb, ${resolvedColor} 32%, transparent)`,
                    borderWidth: `${Math.max(0, Number(borderWidth) || 1)}px`,
                    borderStyle: borderStyle || 'solid',
                }
                : {}),
        };
        contentStyle = {
            color: isAutoColor ? 'var(--foreground)' : resolvedColor,
        };
    } else if (safeVariant === 'filled') {
        surfaceClassName = 'border-0 shadow-sm';
        if (isAutoColor) {
            variantSurfaceStyle = {
                backgroundColor: 'var(--primary)',
                backgroundImage: 'none',
                borderColor: 'var(--primary)',
            };
            contentStyle = { color: 'var(--primary-foreground)' };
        } else {
            const readable = getReadableTextColor(resolvedColor);
            variantSurfaceStyle = {
                backgroundColor: resolvedColor,
                backgroundImage: 'none',
                borderColor: resolvedColor,
            };
            contentStyle = { color: readable };
        }
    } else if (safeVariant === 'inset') {
        surfaceClassName = 'shadow-[inset_0_2px_8px_rgba(0,0,0,0.18),inset_0_-1px_2px_rgba(255,255,255,0.12)]';
        const textColor = isAutoColor ? 'var(--primary-foreground)' : getReadableTextColor(resolvedColor);
        variantSurfaceStyle = {
            backgroundColor: resolvedColor,
            backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${resolvedColor} 42%, white), ${resolvedColor} 48%, color-mix(in srgb, ${resolvedColor} 78%, black))`,
            borderColor: `color-mix(in srgb, ${resolvedColor} 42%, white)`,
            borderWidth: '1px',
            borderStyle: 'solid',
        };
        contentStyle = { color: textColor };
    } else if (safeVariant === '3d') {
        const sides = normalizeThreeDSides(threeDSides);
        const depth = Number(threeDDepth ?? 4) || 4;
        const effectiveThreeDColor = isNeutralDefaultColor ? '#1e293b' : (isAutoColor ? 'auto' : resolvedColor);
        const { className: threeDClass } = getThreeDClasses(
            isNeutralDefaultColor ? 'default' : (isAutoColor ? 'auto' : normalizedColor),
            sides,
            depth,
            threeDBevel
        );
        const generatedThreeDStyle = getVariantColorStyle({
            variant: '3d',
            color: effectiveThreeDColor,
            threeDSides: sides,
            threeDDepth: depth,
            threeDBevel,
        });
        const textColor = isAutoColor
            ? 'var(--primary-foreground)'
            : getReadableTextColor(effectiveThreeDColor);
        surfaceClassName = threeDClass;
        variantSurfaceStyle = {
            ...generatedThreeDStyle,
        };
        contentStyle = { color: textColor };
    } else {
        const shadowMap = {
            duotone: 'shadow-lg',
            gradient: 'border-0 shadow-md',
            holographic: 'shadow-lg',
        };
        surfaceClassName = shadowMap[safeVariant] || 'shadow-md';
        const generatedStyle = getVariantColorStyle({
            variant: safeVariant,
            color: resolvedColor,
            gradientDirection,
        });
        const textColor = isAutoColor && safeVariant !== 'holographic'
            ? 'var(--primary-foreground)'
            : getReadableTextColor(resolvedColor);
        variantSurfaceStyle = {
            ...generatedStyle,
        };
        contentStyle = { color: textColor };
    }

    if (SOLID_FILL_VARIANTS.has(safeVariant) && contentStyle.color) {
        variantSurfaceStyle = {
            ...variantSurfaceStyle,
            color: contentStyle.color,
        };
    }

    if (BORDERLESS_SOLID_VARIANTS.has(safeVariant) && borderEnabled !== true) {
        variantSurfaceStyle = {
            ...variantSurfaceStyle,
            borderColor: 'transparent',
            borderWidth: '0px',
            borderStyle: 'none',
        };
    }

    const normalizedBorderWidth = Number.isFinite(Number(borderWidth))
        ? Math.max(0, Number(borderWidth))
        : 1;

    const borderStyleOverrides = borderEnabled === true
        ? {
            borderColor: borderColor || 'var(--border)',
            borderWidth: `${normalizedBorderWidth}px`,
            borderStyle: normalizedBorderWidth === 0 ? 'none' : (borderStyle || 'solid'),
        }
        : {};

    const surfaceStyle = {
        backgroundClip: 'padding-box',
        boxSizing: 'border-box',
        ...variantSurfaceStyle,
        ...borderStyleOverrides,
    };

    const shapeStyle = getShapeStyle(shape, flipHorizontal, flipVertical, radius);
    const resolvedPadding = resolveCardPaddingPx(padding, 20);
    const resolvedGap = resolveCardGapPx(gap, 12);
    const contentPaddingStyle = getShapeSafePaddingStyle(shapeStyle, resolvedPadding.px);
    const contentGapStyle = resolvedGap.px !== null ? { gap: `${resolvedGap.px}px` } : {};

    const resolvedEffectColor = effectColor || (isAutoColor ? 'var(--primary)' : (customColor ? normalizedColor : getColorHex(normalizedColor)));

    return {
        surfaceClassName,
        contentColorClassName,
        surfaceStyle,
        contentStyle,
        shapeStyle,
        contentPaddingStyle,
        contentPaddingClassName: resolvedPadding.customClassName,
        contentGapStyle,
        contentGapClassName: resolvedGap.customClassName,
        effectStyle: getEffectStyle(effect, resolvedEffectColor),
        layerClassName: LAYER_STYLES[layer] || LAYER_STYLES.normal,
    };
}
