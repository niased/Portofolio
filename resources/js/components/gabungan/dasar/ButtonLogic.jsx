// ButtonLogic.jsx
import {
    COLORS,
    SIZES,
    COMPONENT_SIZES,
    WIDTHS,
    LAYER_STYLES,
    getShapeStyle,
    getStyleColorValue,
    hexToRgba,
    getVariantColorStyle,
} from '../theme/Style';

const BASE = 'inline-flex items-center justify-center whitespace-nowrap select-none antialiased';

export const VARIANTS = {
    auto: `${BASE} border-0 shadow-sm`,
    default: `${BASE} border shadow-sm`,
    filled: `${BASE} border-0 shadow-sm`,
    flat: `${BASE} border-0 shadow-none`,
    soft: `${BASE} border`,
    outlined: `${BASE} border bg-transparent`,
    glass: `${BASE} relative border backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)]`,
    '3d': `${BASE} relative border shadow-[inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-2px_4px_rgba(0,0,0,0.25),0_3px_5px_rgba(0,0,0,0.35)]`,
    duotone: `${BASE} relative border shadow-md`,
    gradient: `${BASE} border-0 shadow-md`,
    holographic: `${BASE} relative border shadow-lg`,
    pill: `${BASE} border-0 rounded-full shadow-sm`,
    filter: `${BASE} border shadow-sm`,
    game: `${BASE} border-0 shadow-[0_3px_0_rgba(0,0,0,0.35)]`,
    inset: `${BASE} border-0 shadow-[inset_0_2px_5px_rgba(0,0,0,0.18),inset_0_-1px_2px_rgba(255,255,255,0.12)]`,
    ghost: `${BASE} border-0 bg-transparent`,
    unstyled: `${BASE} border-0 bg-transparent shadow-none`,
};

const SUPPORTED_VARIANTS = Object.keys(VARIANTS);

const SOLID_FILL_VARIANTS = new Set([
    'auto',
    'default',
    'filled',
    'flat',
    'pill',
    'filter',
    'game',
    'inset',
]);

const BORDERLESS_SOLID_VARIANTS = new Set([
    'auto',
    'filled',
    'flat',
    'gradient',
    'pill',
    'game',
    'inset',
    'ghost',
    'unstyled',
]);

export const EFFECTS = {
    none: '',
    neon: 'relative isolate before:content-[""] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border-2 before:z-10',
    glow: 'relative isolate before:content-[""] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border before:z-10',
};

export const EFFECT_COLORS = {
    auto: {
        neon: 'before:border-[var(--primary)] before:shadow-[0_0_12px_color-mix(in_srgb,var(--primary)_70%,transparent)]',
        glow: 'before:border-[var(--primary)]/70 before:shadow-[0_0_16px_color-mix(in_srgb,var(--primary)_55%,transparent)]',
    },
    default: {
        neon: 'before:border-slate-400 before:shadow-[0_0_12px_rgba(148,163,184,0.65)]',
        glow: 'before:border-slate-400/70 before:shadow-[0_0_16px_rgba(148,163,184,0.55)]',
    },
    blue: {
        neon: 'before:border-blue-400 before:shadow-[0_0_12px_rgba(59,130,246,0.75)]',
        glow: 'before:border-blue-400/70 before:shadow-[0_0_16px_rgba(59,130,246,0.6)]',
    },
    red: {
        neon: 'before:border-red-400 before:shadow-[0_0_12px_rgba(239,68,68,0.75)]',
        glow: 'before:border-red-400/70 before:shadow-[0_0_16px_rgba(239,68,68,0.6)]',
    },
    green: {
        neon: 'before:border-emerald-400 before:shadow-[0_0_12px_rgba(16,185,129,0.75)]',
        glow: 'before:border-emerald-400/70 before:shadow-[0_0_16px_rgba(16,185,129,0.6)]',
    },
    amber: {
        neon: 'before:border-amber-400 before:shadow-[0_0_12px_rgba(245,158,11,0.75)]',
        glow: 'before:border-amber-400/70 before:shadow-[0_0_16px_rgba(245,158,11,0.6)]',
    },
    purple: {
        neon: 'before:border-purple-400 before:shadow-[0_0_12px_rgba(168,85,247,0.75)]',
        glow: 'before:border-purple-400/70 before:shadow-[0_0_16px_rgba(168,85,247,0.6)]',
    },
    orange: {
        neon: 'before:border-orange-400 before:shadow-[0_0_12px_rgba(249,115,22,0.75)]',
        glow: 'before:border-orange-400/70 before:shadow-[0_0_16px_rgba(249,115,22,0.6)]',
    },
    cyan: {
        neon: 'before:border-cyan-400 before:shadow-[0_0_12px_rgba(6,182,212,0.75)]',
        glow: 'before:border-cyan-400/70 before:shadow-[0_0_16px_rgba(6,182,212,0.6)]',
    },
    pink: {
        neon: 'before:border-pink-400 before:shadow-[0_0_12px_rgba(236,72,153,0.75)]',
        glow: 'before:border-pink-400/70 before:shadow-[0_0_16px_rgba(236,72,153,0.6)]',
    },
    indigo: {
        neon: 'before:border-indigo-400 before:shadow-[0_0_12px_rgba(99,102,241,0.75)]',
        glow: 'before:border-indigo-400/70 before:shadow-[0_0_16px_rgba(99,102,241,0.6)]',
    },
    slate: {
        neon: 'before:border-slate-400 before:shadow-[0_0_12px_rgba(100,116,139,0.65)]',
        glow: 'before:border-slate-400/70 before:shadow-[0_0_16px_rgba(100,116,139,0.55)]',
    },
    gray: {
        neon: 'before:border-gray-400 before:shadow-[0_0_12px_rgba(156,163,175,0.65)]',
        glow: 'before:border-gray-400/70 before:shadow-[0_0_16px_rgba(156,163,175,0.55)]',
    },
    white: {
        neon: 'before:border-white before:shadow-[0_0_12px_rgba(255,255,255,0.75)]',
        glow: 'before:border-white/70 before:shadow-[0_0_16px_rgba(255,255,255,0.55)]',
    },
    black: {
        neon: 'before:border-slate-700 before:shadow-[0_0_12px_rgba(15,23,42,0.65)]',
        glow: 'before:border-slate-700/70 before:shadow-[0_0_16px_rgba(15,23,42,0.55)]',
    },
};

export const ATTACHED_STYLES = {
    none: '',
    left: 'relative rounded-r-none z-10',
    middle: 'relative -ml-px rounded-none z-10',
    right: 'relative -ml-px rounded-l-none z-10',
};

function getReadableTextColor(color) {
    if (typeof color !== 'string' || !color.startsWith('#')) return '#FFFFFF';
    let hex = color.slice(1);
    if (hex.length === 3) hex = hex.split('').map((part) => part + part).join('');
    if (!/^[\da-f]{6}$/i.test(hex)) return '#FFFFFF';

    const red = parseInt(hex.slice(0, 2), 16);
    const green = parseInt(hex.slice(2, 4), 16);
    const blue = parseInt(hex.slice(4, 6), 16);
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
    return brightness > 155 ? '#111827' : '#FFFFFF';
}

export function getButtonLogic({
    variant = 'auto',
    effect = 'none',
    effectColor,
    color = 'auto',
    gradient = false,
    gradientDirection = 'b',
    size = 'md',
    shape = 'default',
    radius,
    flipHorizontal = false,
    flipVertical = false,
    width = 'full',
    layer = 'normal',
    attached = 'none',
    hover = false,
    selected = false,
    disabled = false,
    loading = false,
    isAnimatedBackground = false,
    onClick,
}) {
    const normalizedVariant = String(variant ?? 'auto').trim().toLowerCase();
    const baseVariant = SUPPORTED_VARIANTS.includes(normalizedVariant) ? normalizedVariant : 'auto';
    const effectiveVariant = gradient && ['auto', 'default', 'filled'].includes(baseVariant)
        ? 'gradient'
        : baseVariant;
    const variantClass = VARIANTS[effectiveVariant] || VARIANTS.auto;

    const normalizedColor = String(color ?? 'auto').trim();
    const lowerColor = normalizedColor.toLowerCase();
    const isCurrentColor = lowerColor === 'current' || lowerColor === 'currentcolor' || lowerColor === 'inherit';
    const isAutoColor = !normalizedColor || lowerColor === 'auto' || lowerColor === 'theme';
    const isNeutralDefaultColor = lowerColor === 'default';
    const isNeutralDefaultButton = isNeutralDefaultColor && ['auto', 'default'].includes(effectiveVariant);

    const resolvedColor = isCurrentColor
        ? 'currentColor'
        : (isAutoColor
            ? getStyleColorValue('auto')
            : getStyleColorValue(normalizedColor, COLORS[normalizedColor] ? normalizedColor : 'default'));

    const effectClass = EFFECTS[effect] || '';
    const effectColorClass = effectColor
        ? ''
        : (isAutoColor
            ? EFFECT_COLORS.auto?.[effect]
            : EFFECT_COLORS[lowerColor]?.[effect]) ||
          EFFECT_COLORS.default[effect] ||
          '';

    const numericSize = typeof size === 'number'
        ? size
        : (typeof size === 'string' && size.trim() !== '' && Number.isFinite(Number(size)) ? Number(size) : null);
    const isNumericSize = numericSize !== null && Number.isFinite(numericSize);
    const normalizedSize = isNumericSize ? Math.max(16, numericSize) : null;

    const sizeClass = isNumericSize ? 'px-[0.65em]' : (SIZES[size] || SIZES.md);
    const componentSize = isNumericSize ? null : (COMPONENT_SIZES[size] || COMPONENT_SIZES.md);
    const sizeStyle = isNumericSize
        ? {
            height: `${normalizedSize}px`,
            minHeight: `${normalizedSize}px`,
            minWidth: `${normalizedSize}px`,
            fontSize: `${Math.max(10, Math.min(24, normalizedSize * 0.36))}px`,
            paddingLeft: `${Math.max(6, normalizedSize * 0.24)}px`,
            paddingRight: `${Math.max(6, normalizedSize * 0.24)}px`,
        }
        : {
            minHeight: componentSize.height,
            fontSize: componentSize.fontSize,
        };
    const widthClass = WIDTHS[width] || WIDTHS.full;
    const attachedClass = ATTACHED_STYLES[attached] || '';
    const layerClass = LAYER_STYLES[layer] || LAYER_STYLES.normal;

    const effectiveRadius = effectiveVariant === 'pill' && (radius === undefined || radius === null || radius === '')
        ? 9999
        : (shape === 'default' ? radius : undefined);

    const shapeStyle = getShapeStyle(
        shape,
        flipHorizontal,
        flipVertical,
        effectiveRadius
    );

    if (selected) {
        shapeStyle['--tw-ring-color'] = isCurrentColor
            ? 'currentColor'
            : (isAutoColor ? 'var(--ring)' : resolvedColor);
    }

    const isSubtleSurfaceVariant = ['outlined', 'ghost', 'soft', 'unstyled'].includes(effectiveVariant)
        || (effectiveVariant === 'filter' && !selected);

    const interactiveClass = hover || onClick
        ? (isSubtleSurfaceVariant
            ? 'transition-all duration-200 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] active:translate-y-[1px]'
            : 'transition-all duration-200 hover:brightness-110 active:translate-y-[1px]')
        : '';

    const selectedClass = selected
        ? 'ring-2 ring-offset-2 ring-offset-transparent brightness-105'
        : '';

    const isUnavailable = disabled || loading;
    const disabledClass = isUnavailable
        ? 'opacity-50 pointer-events-none'
        : '';

    const cursorClass = isUnavailable ? 'cursor-not-allowed' : 'cursor-pointer';

    let colorClass = '';
    const contentClass = effectiveVariant === 'game' ? 'font-black tracking-wide' : '';
    let variantColorStyle = {};

    if (isCurrentColor) {
        if (effectiveVariant === 'unstyled' || effectiveVariant === 'ghost') {
            variantColorStyle = {
                borderColor: 'transparent',
                borderWidth: 0,
                boxShadow: 'none',
                color: 'currentColor',
            };
        } else if (effectiveVariant === 'outlined') {
            variantColorStyle = {
                borderColor: 'color-mix(in srgb, currentColor 38%, transparent)',
                color: 'currentColor',
            };
        } else if (effectiveVariant === 'glass') {
            variantColorStyle = {
                backgroundColor: 'color-mix(in srgb, currentColor 14%, transparent)',
                backgroundImage: 'none',
                borderColor: 'color-mix(in srgb, currentColor 30%, transparent)',
                color: 'currentColor',
            };
        } else if (effectiveVariant === 'filter' && !selected) {
            variantColorStyle = {
                backgroundColor: 'color-mix(in srgb, currentColor 10%, transparent)',
                backgroundImage: 'none',
                borderColor: 'color-mix(in srgb, currentColor 24%, transparent)',
                color: 'currentColor',
            };
        } else {
            variantColorStyle = {
                backgroundColor: 'color-mix(in srgb, currentColor 14%, transparent)',
                backgroundImage: 'none',
                borderColor: 'color-mix(in srgb, currentColor 26%, transparent)',
                color: 'currentColor',
            };
        }
    } else if (isNeutralDefaultButton) {
        colorClass = `${COLORS.default.base} ${COLORS.default.hover} ${COLORS.default.active}`;
    } else if (effectiveVariant === 'unstyled') {
        variantColorStyle = {
            borderColor: 'transparent',
            borderWidth: 0,
            boxShadow: 'none',
            color: isAutoColor ? 'var(--primary)' : resolvedColor,
        };
    } else if (effectiveVariant === 'ghost') {
        variantColorStyle = {
            borderColor: 'transparent',
            borderWidth: 0,
            color: isAutoColor
                ? 'var(--primary)'
                : (isNeutralDefaultColor ? 'inherit' : resolvedColor),
        };
    } else if (effectiveVariant === 'glass') {
        variantColorStyle = {
            backgroundColor: `color-mix(in srgb, ${resolvedColor} 14%, transparent)`,
            backgroundImage: 'none',
            borderColor: `color-mix(in srgb, ${resolvedColor} 32%, transparent)`,
            color: isAutoColor ? 'var(--foreground)' : resolvedColor,
        };
    } else if (effectiveVariant === 'filter' && !selected) {
        variantColorStyle = {
            backgroundColor: `color-mix(in srgb, ${resolvedColor} 10%, transparent)`,
            backgroundImage: 'none',
            borderColor: `color-mix(in srgb, ${resolvedColor} 26%, transparent)`,
            color: isAutoColor ? 'var(--foreground)' : resolvedColor,
        };
    } else if (SOLID_FILL_VARIANTS.has(effectiveVariant)) {
        if (isAutoColor) {
            variantColorStyle = {
                backgroundColor: 'var(--primary)',
                backgroundImage: 'none',
                borderColor: 'var(--primary)',
                color: 'var(--primary-foreground)',
            };
        } else {
            const generatedSolidStyle = getVariantColorStyle({
                variant: 'filled',
                color: resolvedColor,
            });
            variantColorStyle = {
                ...generatedSolidStyle,
                color: getReadableTextColor(resolvedColor),
            };
        }
    } else {
        const generatedStyle = getVariantColorStyle({
            variant: effectiveVariant,
            color: resolvedColor,
            gradientDirection,
        });
        const isOutlineLike = ['soft', 'outlined'].includes(effectiveVariant);
        variantColorStyle = {
            ...generatedStyle,
            color: isOutlineLike
                ? (isAutoColor ? 'var(--primary)' : resolvedColor)
                : (isAutoColor && effectiveVariant !== 'holographic'
                    ? 'var(--primary-foreground)'
                    : getReadableTextColor(resolvedColor)),
        };
    }

    const isSolidFillWithoutBorder =
        !isCurrentColor &&
        !isNeutralDefaultButton &&
        (BORDERLESS_SOLID_VARIANTS.has(effectiveVariant) ||
            (effectiveVariant === 'filter' && selected));

    if (isSolidFillWithoutBorder) {
        variantColorStyle = {
            ...variantColorStyle,
            borderColor: 'transparent',
            borderWidth: 0,
        };
    }

    if (isAnimatedBackground) {
        colorClass = '';
        variantColorStyle = {
            ...variantColorStyle,
            backgroundColor: 'transparent',
            backgroundImage: 'none',
            color: isCurrentColor
                ? 'currentColor'
                : ((isAutoColor || isNeutralDefaultColor)
                    ? 'var(--foreground)'
                    : resolvedColor),
        };
    }

    variantColorStyle = {
        backgroundClip: 'padding-box',
        ...variantColorStyle,
    };

    const customEffectStyle = effectColor
        ? {
            '--button-effect-color': effectColor,
            '--button-effect-glow': hexToRgba(effectColor, 0.75),
        }
        : {};

    const customEffectClass = effectColor && ['neon', 'glow'].includes(effect)
        ? 'before:border-[var(--button-effect-color)] before:shadow-[0_0_12px_var(--button-effect-glow)]'
        : '';

    return {
        widthClass,
        variantClass,
        effectClass,
        colorClass,
        effectColorClass,
        customEffectClass,
        sizeClass,
        sizeStyle,
        attachedClass,
        layerClass,
        interactiveClass,
        selectedClass,
        disabledClass,
        isUnavailable,
        cursorClass,
        contentClass,
        shapeStyle,
        customEffectStyle,
        variantColorStyle,
    };
}
