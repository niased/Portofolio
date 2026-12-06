export const COLORS = {
    default: { base: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200', hover: 'hover:bg-slate-50 dark:hover:bg-slate-800', active: 'active:bg-slate-100 dark:active:bg-slate-700', hex: '#94A3B8' },
    blue: { base: 'bg-blue-500 border-blue-500 text-white', hover: 'hover:bg-blue-600 hover:border-blue-600', active: 'active:bg-blue-700 active:border-blue-700', hex: '#3B82F6' },
    red: { base: 'bg-red-500 border-red-500 text-white', hover: 'hover:bg-red-600 hover:border-red-600', active: 'active:bg-red-700 active:border-red-700', hex: '#EF4444' },
    green: { base: 'bg-emerald-500 border-emerald-500 text-white', hover: 'hover:bg-emerald-600 hover:border-emerald-600', active: 'active:bg-emerald-700 active:border-emerald-700', hex: '#10B981' },
    amber: { base: 'bg-amber-500 border-amber-500 text-white', hover: 'hover:bg-amber-600 hover:border-amber-600', active: 'active:bg-amber-700 active:border-amber-700', hex: '#F59E0B' },
    purple: { base: 'bg-purple-500 border-purple-500 text-white', hover: 'hover:bg-purple-600 hover:border-purple-600', active: 'active:bg-purple-700 active:border-purple-700', hex: '#A855F7' },
    orange: { base: 'bg-orange-500 border-orange-500 text-white', hover: 'hover:bg-orange-600 hover:border-orange-600', active: 'active:bg-orange-700 active:border-orange-700', hex: '#F97316' },
    cyan: { base: 'bg-cyan-500 border-cyan-500 text-white', hover: 'hover:bg-cyan-600 hover:border-cyan-600', active: 'active:bg-cyan-700 active:border-cyan-700', hex: '#06B6D4' },
    pink: { base: 'bg-pink-500 border-pink-500 text-white', hover: 'hover:bg-pink-600 hover:border-pink-600', active: 'active:bg-pink-700 active:border-pink-700', hex: '#EC4899' },
    indigo: { base: 'bg-indigo-500 border-indigo-500 text-white', hover: 'hover:bg-indigo-600 hover:border-indigo-600', active: 'active:bg-indigo-700 active:border-indigo-700', hex: '#6366F1' },
    slate: { base: 'bg-slate-600 border-slate-600 text-white', hover: 'hover:bg-slate-700 hover:border-slate-700', active: 'active:bg-slate-800 active:border-slate-800', hex: '#64748B' },
    gray: { base: 'bg-gray-500 border-gray-500 text-white', hover: 'hover:bg-gray-600 hover:border-gray-600', active: 'active:bg-gray-700 active:border-gray-700', hex: '#6B7280' },
    white: { base: 'bg-white border-slate-200 text-slate-700', hover: 'hover:bg-slate-50', active: 'active:bg-slate-100', hex: '#FFFFFF' },
    black: { base: 'bg-black border-black text-white', hover: 'hover:bg-slate-900', active: 'active:bg-slate-800', hex: '#000000' },
};

// Modal color accents. These define accents, not the surface background.
export const MODAL_COLOR_STYLES = {
    default: { border: 'border-slate-400/30', ring: 'ring-slate-400/10', shadow: 'shadow-slate-500/10', text: 'text-slate-600 dark:text-slate-300', tint: 'bg-slate-500/5' },
    blue: { border: 'border-blue-500/30', ring: 'ring-blue-500/15', shadow: 'shadow-blue-500/10', text: 'text-blue-600 dark:text-blue-400', tint: 'bg-blue-500/5' },
    red: { border: 'border-red-500/30', ring: 'ring-red-500/15', shadow: 'shadow-red-500/10', text: 'text-red-600 dark:text-red-400', tint: 'bg-red-500/5' },
    green: { border: 'border-emerald-500/30', ring: 'ring-emerald-500/15', shadow: 'shadow-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', tint: 'bg-emerald-500/5' },
    amber: { border: 'border-amber-500/30', ring: 'ring-amber-500/15', shadow: 'shadow-amber-500/10', text: 'text-amber-600 dark:text-amber-400', tint: 'bg-amber-500/5' },
    purple: { border: 'border-purple-500/30', ring: 'ring-purple-500/15', shadow: 'shadow-purple-500/10', text: 'text-purple-600 dark:text-purple-400', tint: 'bg-purple-500/5' },
    orange: { border: 'border-orange-500/30', ring: 'ring-orange-500/15', shadow: 'shadow-orange-500/10', text: 'text-orange-600 dark:text-orange-400', tint: 'bg-orange-500/5' },
    cyan: { border: 'border-cyan-500/30', ring: 'ring-cyan-500/15', shadow: 'shadow-cyan-500/10', text: 'text-cyan-600 dark:text-cyan-400', tint: 'bg-cyan-500/5' },
    pink: { border: 'border-pink-500/30', ring: 'ring-pink-500/15', shadow: 'shadow-pink-500/10', text: 'text-pink-600 dark:text-pink-400', tint: 'bg-pink-500/5' },
    indigo: { border: 'border-indigo-500/30', ring: 'ring-indigo-500/15', shadow: 'shadow-indigo-500/10', text: 'text-indigo-600 dark:text-indigo-400', tint: 'bg-indigo-500/5' },
    slate: { border: 'border-slate-500/30', ring: 'ring-slate-500/15', shadow: 'shadow-slate-500/10', text: 'text-slate-600 dark:text-slate-300', tint: 'bg-slate-500/5' },
    gray: { border: 'border-gray-500/30', ring: 'ring-gray-500/10', shadow: 'shadow-gray-500/10', text: 'text-gray-600 dark:text-gray-300', tint: 'bg-gray-500/5' },
    white: { border: 'border-white/50', ring: 'ring-white/15', shadow: 'shadow-white/10', text: 'text-white', tint: 'bg-white/5' },
    black: { border: 'border-black/20 dark:border-white/15', ring: 'ring-black/10 dark:ring-white/10', shadow: 'shadow-black/10', text: 'text-black dark:text-white', tint: 'bg-black/5 dark:bg-white/5' },
};

// Automatic theme color. The CSS variable value changes with the active light/dark theme.
export const THEME_COLORS = {
    auto: 'var(--primary)',
    theme: 'var(--primary)',
};

// Returns a CSS color from a palette name, HEX, or supported CSS value.
export function getStyleColorValue(color, fallback = 'default') {
    const fallbackValue = COLORS[fallback]?.hex ?? COLORS.default.hex;

    if (typeof color !== 'string' || !color.trim()) return fallbackValue;

    const value = color.trim();

    if (COLORS[value]?.hex) return COLORS[value].hex;
    if (Object.prototype.hasOwnProperty.call(THEME_COLORS, value.toLowerCase())) return THEME_COLORS[value.toLowerCase()];
    if (/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value)) return value;

    if (/^(?:rgb|rgba|hsl|hsla|hwb|oklch|oklab|lab|lch)\(/i.test(value) || /^var\(--[\w-]+(?:,\s*.+)?\)$/.test(value)) {
        return value;
    }

    return fallbackValue;
}

// Builds reusable inline styles for variants that need a custom HEX color.
// Named palette colors keep using the existing Tailwind classes unchanged.
export function getVariantColorStyle({
    variant = 'default',
    color = 'default',
    gradientDirection = 'br',
} = {}) {
    if (typeof color !== 'string' || !color.trim()) return {};

    const inputColor = color.trim();
    const hexMatch = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(inputColor);
    const paletteHex = COLORS[inputColor]?.hex;
    const themeValue = Object.prototype.hasOwnProperty.call(THEME_COLORS, inputColor.toLowerCase())
        ? THEME_COLORS[inputColor.toLowerCase()]
        : null;
    const supportedCssColor = /^(?:rgb|rgba|hsl|hsla|hwb|oklch|oklab|lab|lch)\(/i.test(inputColor)
        || /^var\(--[\w-]+(?:,\s*.+)?\)$/.test(inputColor);

    const hex = hexMatch ? inputColor : (paletteHex || themeValue || (supportedCssColor ? inputColor : null));
    if (!hex) return {};
    const directions = {
        r: 'to right',
        l: 'to left',
        t: 'to top',
        b: 'to bottom',
        tr: 'to top right',
        tl: 'to top left',
        br: 'to bottom right',
        bl: 'to bottom left',
    };
    const direction = directions[gradientDirection] || directions.br;
    const light = `color-mix(in srgb, ${hex} 42%, white)`;
    const lighter = `color-mix(in srgb, ${hex} 24%, white)`;
    const dark = `color-mix(in srgb, ${hex} 68%, black)`;
    const darker = `color-mix(in srgb, ${hex} 78%, black)`;

    if (variant === 'gradient') {
        return {
            backgroundColor: hex,
            backgroundImage: `linear-gradient(${direction}, ${lighter}, ${hex} 52%, ${dark})`,
            borderColor: 'transparent',
            color: '#FFFFFF',
        };
    }

    if (variant === '3d') {
        return {
            backgroundColor: hex,
            backgroundImage: `linear-gradient(to bottom, ${light}, ${hex} 48%, ${darker})`,
            borderColor: light,
            color: '#FFFFFF',
        };
    }

    if (variant === 'duotone') {
        return {
            backgroundColor: hex,
            backgroundImage: `linear-gradient(135deg, ${lighter}, ${hex} 48%, ${dark})`,
            borderColor: 'rgb(255 255 255 / 20%)',
            color: '#FFFFFF',
        };
    }

    if (variant === 'holographic') {
        return {
            backgroundColor: hex,
            backgroundImage: `linear-gradient(120deg, ${light}, ${hex} 42%, color-mix(in srgb, ${hex} 52%, #A855F7) 72%, color-mix(in srgb, ${hex} 55%, #06B6D4))`,
            borderColor: 'rgb(255 255 255 / 30%)',
            color: '#FFFFFF',
        };
    }

    if (variant === 'glass') {
        return {
            backgroundColor: `color-mix(in srgb, ${hex} 12%, transparent)`,
            backgroundImage: 'none',
            borderColor: `color-mix(in srgb, ${hex} 32%, transparent)`,
            color: `color-mix(in srgb, ${hex} 78%, black)`,
        };
    }

    if (variant === 'filled' || variant === 'flat') {
        return {
            backgroundColor: hex,
            borderColor: hex,
            color: '#FFFFFF',
        };
    }

    if (variant === 'soft') {
        return {
            backgroundColor: `color-mix(in srgb, ${hex} 10%, transparent)`,
            borderColor: `color-mix(in srgb, ${hex} 24%, transparent)`,
            color: hex,
        };
    }

    if (variant === 'outlined') {
        return {
            backgroundColor: 'transparent',
            backgroundImage: 'none',
            borderColor: hex,
            color: hex,
        };
    }

    return {};
}

// Creates inline styles for a custom border color and width.
export function getBorderStyle({ borderColor, borderWidth, fallbackColor = 'default' } = {}) {
    const style = {};

    if (borderColor !== undefined && borderColor !== null && borderColor !== '') {
        style.borderColor = getStyleColorValue(borderColor, fallbackColor);
    }

    if (borderWidth !== undefined && borderWidth !== null && borderWidth !== '') {
        const isNumeric = typeof borderWidth === 'number' || (typeof borderWidth === 'string' && /^\d+(\.\d+)?$/.test(borderWidth));

        if (isNumeric) {
            const width = Number(borderWidth);

            if (Number.isFinite(width) && width >= 0) {
                style.borderWidth = `${width}px`;
                style.borderStyle = width === 0 ? 'none' : 'solid';
            }
        } else if (typeof borderWidth === 'string' && /^\d*\.?\d+(?:px|rem|em|%)$/.test(borderWidth.trim())) {
            style.borderWidth = borderWidth.trim();
            style.borderStyle = borderWidth.trim() === '0px' ? 'none' : 'solid';
        }
    }

    return style;
}

export function hexToRgba(hex, alpha = 1) {
    if (typeof hex !== 'string') return `rgba(148, 163, 184, ${alpha})`;

    let value = hex.replace('#', '').trim();
    if (/^[0-9a-fA-F]{3}$/.test(value)) value = value.split('').map(char => char + char).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(value)) return `rgba(148, 163, 184, ${alpha})`;

    const number = parseInt(value, 16);
    const red = (number >> 16) & 255;
    const green = (number >> 8) & 255;
    const blue = number & 255;

    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function getColorHex(color = 'default') {
    if (typeof color === 'string') {
        const value = color.trim();
        const paletteKey = value.toLowerCase();
        if (COLORS[paletteKey]?.hex) return COLORS[paletteKey].hex;
        if (/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value)) return value;
    }

    return COLORS.default.hex;
}

export function getColorRgba(color = 'default', alpha = 1) {
    return hexToRgba(getColorHex(color), alpha);
}
