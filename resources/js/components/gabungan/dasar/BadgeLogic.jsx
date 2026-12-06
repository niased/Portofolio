import {
    COLORS,
    GRADIENTS,
    THREE_D,
    GLASS,
    DUOTONE,
    HOLOGRAPHIC,
    GRADIENT_DIRECTIONS,
    LAYER_STYLES,
    getShapeStyle,
    getVariantColorStyle,
    hexToRgba,
} from '../theme/Style';

const BASE = 'inline-flex items-center justify-center whitespace-nowrap select-none antialiased font-medium leading-none';

export const BADGE_VARIANTS = {
    default: `${BASE} border shadow-xs`,
    soft: `${BASE} border`,
    outlined: `${BASE} border bg-transparent`,
    filled: `${BASE} border-0`,
    flat: `${BASE} border-0`,
    glass: `${BASE} relative border backdrop-blur-xl`,
    '3d': `${BASE} relative border`,
    duotone: `${BASE} relative border`,
    gradient: `${BASE} border-0`,
    ghost: `${BASE} border-0 bg-transparent`,
    inset: `${BASE} border shadow-inner`,
    holographic: `${BASE} relative border`,
};

const BORDERLESS_VARIANTS = new Set(['filled', 'flat', 'gradient', 'ghost']);

const NAMED_BADGE_SIZES = {
    xs: { height: 18, fontSize: 10, paddingX: 6, gap: 4, iconSize: 10, dotSize: 6 },
    sm: { height: 22, fontSize: 11, paddingX: 8, gap: 5, iconSize: 12, dotSize: 6 },
    md: { height: 26, fontSize: 12, paddingX: 10, gap: 6, iconSize: 13, dotSize: 7 },
    lg: { height: 30, fontSize: 13, paddingX: 12, gap: 6, iconSize: 14, dotSize: 8 },
};

export const BADGE_EFFECTS = {
    none: '',
    neon: 'relative isolate before:content-[""] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border before:z-10',
    glow: 'relative isolate before:content-[""] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border before:z-10',
    shine: 'relative isolate before:content-[""] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border before:border-white/60 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] before:z-10',
    'glass-edge': 'relative isolate before:content-[""] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border before:border-white/50 before:shadow-[0_0_0_1px_rgba(255,255,255,0.12)] before:z-10',
};

export function getBadgeLogic({
    variant = 'auto',
    effect = 'none',
    effectColor,
    color = 'auto',
    gradient = false,
    gradientDirection = 'br',
    size = 'sm',
    shape = 'pill',
    radius,
    borderEnabled = false,
    borderColor,
    borderWidth = 1,
    borderStyle = 'solid',
    flipHorizontal = false,
    flipVertical = false,
    layer = 'normal',
    isCountOnly = false,
    isDotOnly = false,
    interactive = false,
    disabled = false,
}) {
    const resolvedVariant = variant === 'auto' ? 'soft' : variant;
    const isUnstyled = resolvedVariant === 'unstyled';
    const variantClass = isUnstyled ? BASE : (BADGE_VARIANTS[resolvedVariant] || BADGE_VARIANTS.soft);

    const isHexColor = typeof color === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color.trim());
    const isAutoThemeColor = typeof color === 'string' && ['auto', 'theme'].includes(color.trim().toLowerCase());
    const colorConfig = COLORS[color] || COLORS.default;
    const gradientColor = GRADIENTS[color] || GRADIENTS.default;
    const threeDColor = THREE_D[color] || THREE_D.default;
    const glassColor = GLASS[color] || GLASS.default;
    const duotoneColor = DUOTONE[color] || DUOTONE.default;
    const holographicColor = HOLOGRAPHIC[color] || HOLOGRAPHIC.default;
    const gradientDirectionClass = GRADIENT_DIRECTIONS[gradientDirection] || GRADIENT_DIRECTIONS.br;
    const layerClass = LAYER_STYLES[layer] || LAYER_STYLES.normal;

    // Sizing: supports named tokens ('xs'..'lg') or numeric px height (e.g., 20, 24, 28)
    const numericSize = typeof size === 'number'
        ? size
        : (typeof size === 'string' && size.trim() !== '' && Number.isFinite(Number(size)) ? Number(size) : null);

    const metrics = numericSize !== null
        ? {
            height: Math.max(14, numericSize),
            fontSize: Math.max(10, Math.min(18, Math.round(numericSize * 0.44))),
            paddingX: Math.max(5, Math.round(numericSize * 0.34)),
            gap: Math.max(4, Math.round(numericSize * 0.2)),
            iconSize: Math.max(10, Math.min(18, Math.round(numericSize * 0.48))),
            dotSize: Math.max(5, Math.min(10, Math.round(numericSize * 0.28))),
        }
        : (NAMED_BADGE_SIZES[size] || NAMED_BADGE_SIZES.sm);

    const sizeStyle = isDotOnly
        ? {
            width: `${Math.max(8, metrics.dotSize + 2)}px`,
            height: `${Math.max(8, metrics.dotSize + 2)}px`,
            padding: 0,
        }
        : {
            height: `${metrics.height}px`,
            minHeight: `${metrics.height}px`,
            minWidth: isCountOnly ? `${metrics.height}px` : undefined,
            fontSize: `${metrics.fontSize}px`,
            paddingLeft: isCountOnly ? `${Math.max(4, Math.round(metrics.height * 0.24))}px` : `${metrics.paddingX}px`,
            paddingRight: isCountOnly ? `${Math.max(4, Math.round(metrics.height * 0.24))}px` : `${metrics.paddingX}px`,
            gap: `${metrics.gap}px`,
        };

    // Shape & radius
    const resolvedRadius = shape === 'pill'
        ? '9999px'
        : (shape === 'default' ? (radius ?? 6) : undefined);

    const shapeStyle = getShapeStyle(
        shape === 'pill' ? 'default' : shape,
        flipHorizontal,
        flipVertical,
        resolvedRadius
    );

    // Color & Variant styling
    let colorClass = '';
    if (!isUnstyled) {
        if (resolvedVariant === '3d') {
            colorClass = `bg-gradient-to-b ${threeDColor} text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_4px_rgba(0,0,0,0.25)]`;
        } else if (resolvedVariant === 'glass') {
            colorClass = `${glassColor} shadow-xs`;
        } else if (resolvedVariant === 'duotone') {
            colorClass = `bg-gradient-to-br ${duotoneColor} border-white/20 text-white`;
        } else if (resolvedVariant === 'gradient' || gradient) {
            colorClass = `${gradientDirectionClass} ${gradientColor} text-white border-0`;
        } else if (resolvedVariant === 'holographic') {
            colorClass = `bg-gradient-to-r ${holographicColor} text-white border-white/30`;
        } else if (resolvedVariant === 'outlined') {
            colorClass = 'bg-transparent text-slate-700 border-slate-300 dark:text-slate-200 dark:border-slate-700';
        } else if (resolvedVariant === 'soft') {
            colorClass = 'bg-slate-100 border-slate-200/80 text-slate-700 dark:bg-white/[0.08] dark:border-white/10 dark:text-slate-200';
        } else if (resolvedVariant === 'ghost') {
            colorClass = 'text-slate-600 dark:text-slate-300';
        } else if (resolvedVariant === 'inset') {
            colorClass = `${colorConfig.base} shadow-inner`;
        } else {
            colorClass = colorConfig.base;
        }
    }

    const effectiveVariantKey = gradient ? 'gradient' : resolvedVariant;
    let variantColorStyle = isUnstyled
        ? {}
        : getVariantColorStyle({
            variant: effectiveVariantKey === 'default' ? 'filled' : effectiveVariantKey,
            color,
            gradientDirection,
        });

    if (!isUnstyled && isAutoThemeColor && ['default', 'filled', 'flat'].includes(effectiveVariantKey)) {
        variantColorStyle = {
            ...variantColorStyle,
            color: 'var(--primary-foreground, #FFFFFF)',
        };
    }

    if (!isUnstyled && (BORDERLESS_VARIANTS.has(effectiveVariantKey) || (isHexColor && effectiveVariantKey === 'default'))) {
        variantColorStyle = {
            ...variantColorStyle,
            borderColor: 'transparent',
            borderWidth: 0,
        };
    }

    const customBorderStyle = borderEnabled
        ? {
            borderColor: borderColor || 'currentColor',
            borderWidth: `${Math.max(0, Number(borderWidth) || 1)}px`,
            borderStyle: borderStyle || 'solid',
        }
        : {};

    const effectClass = BADGE_EFFECTS[effect] || '';
    const customEffectStyle = effectColor
        ? {
            '--badge-effect-color': effectColor,
            '--badge-effect-glow': hexToRgba(effectColor, 0.75),
        }
        : {};
    const customEffectClass = effectColor && ['neon', 'glow'].includes(effect)
        ? 'before:border-[var(--badge-effect-color)] before:shadow-[0_0_10px_var(--badge-effect-glow)]'
        : '';

    const interactiveClass = interactive && !disabled
        ? 'cursor-pointer transition-all duration-150 hover:brightness-110 active:scale-[0.98]'
        : '';
    const disabledClass = disabled ? 'opacity-50 pointer-events-none' : '';

    return {
        variantClass,
        colorClass,
        effectClass,
        customEffectClass,
        layerClass,
        interactiveClass,
        disabledClass,
        metrics,
        sizeStyle,
        shapeStyle,
        variantColorStyle: {
            backgroundClip: 'padding-box',
            ...variantColorStyle,
            ...customBorderStyle,
        },
        customEffectStyle,
    };
}