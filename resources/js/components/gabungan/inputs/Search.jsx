import React, { forwardRef, useId } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import { STANDARD_VARIANTS, getStyleColorValue, getVariantColorStyle, normalizeVariantName, normalizeThreeDSides } from '../theme/Style';

const SEARCH_TYPES = ['pill', 'attached', 'divider', 'leading', 'minimal'];
const SEARCH_VARIANTS = STANDARD_VARIANTS;

const SEARCH_TYPE_STYLES = {
    pill: {
        wrapper: 'gap-3 border-0 bg-transparent',
        input: 'border-2',
        button: 'border-0',
        buttonPosition: 'relative',
    },
    attached: {
        wrapper: 'overflow-hidden border',
        input: 'border-0 bg-transparent',
        button: '',
        buttonPosition: 'relative',
    },
    divider: {
        wrapper: 'overflow-hidden border',
        input: 'border-0 bg-transparent',
        button: 'border-l',
        buttonPosition: 'relative',
    },
    leading: {
        wrapper: 'overflow-hidden border',
        input: 'border-0 bg-transparent',
        button: 'hidden',
        buttonPosition: 'hidden',
    },
    minimal: {
        wrapper: 'border-b',
        input: 'border-0 bg-transparent',
        button: 'border-0 bg-transparent',
        buttonPosition: 'absolute right-0 top-1/2 -translate-y-1/2',
    },
};

function normalizeSearchType(type) {
    if (type === 'capsule-float') return 'pill';
    if (type === 'classic') return 'attached';
    return SEARCH_TYPES.includes(type) ? type : null;
}

function resolveSearchType(type, legacyVariant) {
    return normalizeSearchType(type) || normalizeSearchType(legacyVariant) || 'pill';
}

function resolveSearchVariant(variant) {
    // Compatibility: variant lama (pill/classic/capsule-float, dll.)
    // tetap dibaca sebagai type, bukan treatment visual.
    if (normalizeSearchType(variant)) return 'auto';
    return normalizeVariantName(variant, 'auto');
}

function getSearchSurfaceStyle(variant, color) {
    switch (variant) {
        case 'filled':
            return {
                backgroundColor: `color-mix(in srgb, ${color} 10%, var(--background))`,
                borderColor: `color-mix(in srgb, ${color} 34%, var(--border))`,
            };
        case 'soft':
            return {
                backgroundColor: `color-mix(in srgb, ${color} 8%, var(--background))`,
                borderColor: `color-mix(in srgb, ${color} 24%, var(--border))`,
            };
        case 'outlined':
            return { backgroundColor: 'transparent', borderColor: color };
        case 'glass':
            return {
                backgroundColor: `color-mix(in srgb, ${color} 8%, transparent)`,
                borderColor: `color-mix(in srgb, ${color} 30%, transparent)`,
                backdropFilter: 'blur(10px)',
            };
        case 'gradient':
        case '3d':
        case 'duotone':
        case 'holographic':
            return {
                backgroundColor: `color-mix(in srgb, ${color} 8%, var(--background))`,
                borderColor: `color-mix(in srgb, ${color} 38%, var(--border))`,
            };
        case 'unstyled':
            return { backgroundColor: 'transparent', borderColor: 'transparent' };
        case 'flat':
        case 'default':
        case 'auto':
        default:
            return {
                backgroundColor: 'var(--background)',
                borderColor: 'var(--border)',
            };
    }
}

const Search = forwardRef(function Search({
    value = '',
    onChange,
    onSearch,
    placeholder = 'Search here',
    disabled = false,
    className = '',
    type,
    variant,
    color = 'auto',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    size = 44,
    radius = 22,
    buttonLabel = '',
    iconPosition,
    name,
    id,
    ariaLabel,
    clearable = false,
    onClear,
    inputClassName = '',
    buttonClassName = '',
}, ref) {
    const generatedId = useId();
    const inputId = id || `search-${generatedId}`;

    const searchType = resolveSearchType(type, variant);
    const searchVariant = resolveSearchVariant(variant);
    const typeStyle = SEARCH_TYPE_STYLES[searchType];

    const resolvedColor = String(color).toLowerCase() === 'auto'
        ? getStyleColorValue('auto')
        : getStyleColorValue(color, 'blue');

    const colorVariant = ['auto', 'default', 'unstyled'].includes(searchVariant)
        ? 'filled'
        : searchVariant;
    const generatedActionStyle = getVariantColorStyle({
        variant: colorVariant,
        color: resolvedColor,
        gradientDirection,
        threeDSides: normalizeThreeDSides(threeDSides),
        threeDDepth: Number(threeDDepth ?? 4) || 4,
        threeDBevel: Boolean(threeDBevel),
    });
    const actionStyle = searchVariant === 'unstyled'
        ? { backgroundColor: 'transparent', backgroundImage: 'none', borderColor: 'transparent', color: resolvedColor }
        : generatedActionStyle;

    const sizePx = typeof size === 'number' || /^\d+(?:\.\d+)?$/.test(String(size))
        ? Math.min(56, Math.max(32, Number(size)))
        : ({ xs: 32, sm: 36, md: 44, lg: 52, xl: 56 }[size] ?? 44);
    const radiusPx = Number.isFinite(Number(radius)) ? Math.min(32, Math.max(0, Number(radius))) : 22;
    const iconSize = Math.round(sizePx * 0.44);
    const fontSize = Math.max(12, Math.round(sizePx * 0.34));

    const showLeadingIcon = searchType === 'leading' || iconPosition === 'left';
    const showButton = searchType !== 'leading';
    const hasValue = value !== '' && value !== null && value !== undefined;
    const attachedButton = ['attached', 'divider'].includes(searchType);
    const buttonWidth = sizePx;

    const wrapperRadius = ['attached', 'divider', 'leading'].includes(searchType) ? radiusPx : 0;
    const inputRadius = ['attached', 'divider', 'leading'].includes(searchType) ? 0 : radiusPx;
    const buttonRadius = searchType === 'attached'
        ? `0 ${radiusPx}px ${radiusPx}px 0`
        : searchType === 'divider' ? '0px' : `${radiusPx}px`;

    const clearRight = searchType === 'leading'
        ? 8
        : searchType === 'pill'
            ? buttonWidth + 12
            : showButton ? buttonWidth + 8 : 8;
    const inputPadding = showLeadingIcon ? 'pl-10' : (searchType === 'pill' ? 'pl-5' : 'pl-4');
    const rightPadding = clearable && hasValue
        ? 'pr-10'
        : searchType === 'minimal' ? 'pr-12' : attachedButton ? 'pr-3' : 'pr-4';

    const surfaceStyle = {
        ...getSearchSurfaceStyle(searchVariant, resolvedColor),
        borderColor: searchVariant === 'unstyled'
            ? 'transparent'
            : searchType === 'divider' ? 'var(--border)' : resolvedColor,
    };
    const wrapperStyle = {
        '--search-color': resolvedColor,
        height: `${sizePx}px`,
        borderRadius: `${wrapperRadius}px`,
        ...( ['attached', 'leading', 'divider'].includes(searchType) ? surfaceStyle : {}),
        ...(searchType === 'minimal' ? { borderColor: resolvedColor } : {}),
    };
    const inputStyle = {
        height: `${sizePx}px`,
        fontSize: `${fontSize}px`,
        borderRadius: `${inputRadius}px`,
        ...(searchType === 'pill' ? surfaceStyle : {}),
    };
    const buttonStyle = {
        ...actionStyle,
        width: buttonLabel ? 'auto' : `${buttonWidth}px`,
        minWidth: `${buttonWidth}px`,
        height: `${sizePx}px`,
        paddingLeft: buttonLabel ? '0.9rem' : undefined,
        paddingRight: buttonLabel ? '0.9rem' : undefined,
        borderRadius: buttonRadius,
    };

    const handleSubmit = (event) => {
        event?.preventDefault?.();
        if (!disabled) onSearch?.(value);
    };

    return (
        <form
            onSubmit={handleSubmit}
            role="search"
            className={`relative flex w-full min-w-0 items-center ${typeStyle.wrapper} ${className}`}
            style={wrapperStyle}
        >
            {showLeadingIcon && (
                <span
                    className="pointer-events-none absolute left-3 z-10 flex items-center justify-center"
                    style={{ width: iconSize, height: iconSize, color: resolvedColor }}
                >
                    <Icon name="search" size={iconSize} theme="outline" color={resolvedColor} />
                </span>
            )}

            <input
                ref={ref}
                id={inputId}
                name={name}
                type="text"
                value={value}
                onChange={(event) => onChange?.(event.currentTarget.value)}
                placeholder={placeholder}
                disabled={disabled}
                aria-label={ariaLabel || placeholder || 'Search'}
                autoComplete="off"
                className={`h-full min-w-0 flex-1 appearance-none bg-transparent text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--search-color)]/25 disabled:cursor-not-allowed disabled:opacity-50 ${inputPadding} ${rightPadding} ${typeStyle.input} ${inputClassName}`}
                style={inputStyle}
            />

            {clearable && hasValue && !disabled && (
                <button
                    type="button"
                    aria-label="Clear search"
                    title="Clear search"
                    onClick={() => {
                        onChange?.('');
                        onClear?.();
                    }}
                    className="absolute z-20 flex items-center justify-center rounded-full p-1 text-muted-foreground transition hover:text-foreground"
                    style={{ right: `70px` }}
                >
                    <Icon name="close" size={15} theme="outline" color={getStyleColorValue('var(--foreground)')} />
                </button>
            )}

            {showButton && (
                <button
                    type="submit"
                    disabled={disabled}
                    aria-label={buttonLabel || 'Search'}
                    title={buttonLabel || 'Search'}
                    className={`flex shrink-0 items-center justify-center gap-2 border transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${typeStyle.button} ${typeStyle.buttonPosition} ${buttonClassName}`}
                    style={buttonStyle}
                >
                    <Icon name="search" size={iconSize} theme="outline" color="green" />
                    {buttonLabel && (
                        <Typography
                            variant="span"
                            component="span"
                            size={fontSize}
                            weight="medium"
                            color="inherit"
                            className="whitespace-nowrap"
                        >
                            {buttonLabel}
                        </Typography>
                    )}
                </button>
            )}
        </form>
    );
});

Search.displayName = 'Search';
export default Search;
export { SEARCH_TYPES, SEARCH_VARIANTS };
