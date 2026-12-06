// StyleEffect.jsx
// Shared visual effects, dimensions, shapes, layers, shadows, and corner frames.

import { getStyleColorValue, getColorHex, hexToRgba } from "./StyleColor";

export const GRADIENTS = {
    default: 'from-slate-500 to-slate-800',
    blue: 'from-blue-400 to-blue-700',
    red: 'from-red-400 to-red-700',
    green: 'from-emerald-400 to-emerald-700',
    amber: 'from-amber-400 to-amber-700',
    purple: 'from-purple-400 to-purple-700',
    orange: 'from-orange-400 to-orange-700',
    cyan: 'from-cyan-400 to-cyan-700',
    pink: 'from-pink-400 to-pink-700',
    indigo: 'from-indigo-400 to-indigo-700',
    slate: 'from-slate-500 to-slate-800',
    gray: 'from-gray-400 to-gray-700',
    white: 'from-white to-slate-200',
    black: 'from-slate-700 to-black',
};

export const THREE_D = {
    default: 'from-slate-700 via-slate-800 to-slate-950 border-slate-500/80',
    blue: 'from-blue-500 via-blue-600 to-blue-800 border-blue-300/60',
    red: 'from-red-500 via-red-600 to-red-800 border-red-300/60',
    green: 'from-emerald-500 via-emerald-600 to-emerald-800 border-emerald-300/60',
    amber: 'from-amber-500 via-amber-600 to-amber-800 border-amber-300/60',
    purple: 'from-purple-500 via-purple-600 to-purple-800 border-purple-300/60',
    orange: 'from-orange-500 via-orange-600 to-orange-800 border-orange-300/60',
    cyan: 'from-cyan-500 via-cyan-600 to-cyan-800 border-cyan-300/60',
    pink: 'from-pink-500 via-pink-600 to-pink-800 border-pink-300/60',
    indigo: 'from-indigo-500 via-indigo-600 to-indigo-800 border-indigo-300/60',
    slate: 'from-slate-600 via-slate-700 to-slate-900 border-slate-400/70',
    gray: 'from-gray-500 via-gray-600 to-gray-800 border-gray-300/60',
    white: 'from-white via-slate-100 to-slate-300 border-slate-300 text-slate-700',
    black: 'from-slate-700 via-slate-800 to-black border-slate-600',
};

export const GLASS = {
    default: 'bg-white/70 dark:bg-slate-900/70 border-white/30 dark:border-white/10 text-slate-700 dark:text-slate-100',
    blue: 'bg-blue-500/10 border-blue-300/30 text-blue-700 dark:text-blue-200',
    red: 'bg-red-500/10 border-red-300/30 text-red-700 dark:text-red-200',
    green: 'bg-emerald-500/10 border-emerald-300/30 text-emerald-700 dark:text-emerald-200',
    amber: 'bg-amber-500/10 border-amber-300/30 text-amber-700 dark:text-amber-200',
    purple: 'bg-purple-500/10 border-purple-300/30 text-purple-700 dark:text-purple-200',
    orange: 'bg-orange-500/10 border-orange-300/30 text-orange-700 dark:text-orange-200',
    cyan: 'bg-cyan-500/10 border-cyan-300/30 text-cyan-700 dark:text-cyan-200',
    pink: 'bg-pink-500/10 border-pink-300/30 text-pink-700 dark:text-pink-200',
    indigo: 'bg-indigo-500/10 border-indigo-300/30 text-indigo-700 dark:text-indigo-200',
    slate: 'bg-slate-500/10 border-slate-300/30 text-slate-700 dark:text-slate-200',
};

export const DUOTONE = {
    default: 'from-slate-700 via-slate-500 to-slate-900',
    blue: 'from-blue-400 via-indigo-500 to-blue-800',
    red: 'from-red-400 via-orange-500 to-red-800',
    green: 'from-emerald-400 via-teal-500 to-emerald-800',
    amber: 'from-amber-300 via-orange-500 to-amber-800',
    purple: 'from-purple-400 via-fuchsia-500 to-indigo-800',
    orange: 'from-orange-400 via-red-500 to-orange-800',
    cyan: 'from-cyan-300 via-blue-500 to-cyan-800',
    pink: 'from-pink-300 via-purple-500 to-pink-800',
    indigo: 'from-indigo-400 via-blue-500 to-indigo-900',
    slate: 'from-slate-400 via-slate-600 to-slate-900',
    gray: 'from-gray-300 via-gray-500 to-gray-800',
    white: 'from-white via-slate-100 to-slate-300',
    black: 'from-slate-700 via-slate-900 to-black',
};

export const HOLOGRAPHIC = {
    default: 'from-slate-300 via-white to-slate-400',
    blue: 'from-cyan-300 via-blue-500 to-purple-500',
    red: 'from-orange-300 via-red-500 to-pink-500',
    green: 'from-emerald-300 via-cyan-400 to-blue-500',
    purple: 'from-pink-300 via-purple-500 to-cyan-400',
    cyan: 'from-cyan-300 via-blue-400 to-purple-400',
    pink: 'from-pink-300 via-purple-400 to-blue-400',
    indigo: 'from-indigo-300 via-purple-500 to-pink-400',
    orange: 'from-yellow-300 via-orange-500 to-pink-500',
    amber: 'from-yellow-300 via-amber-500 to-orange-500',
    slate: 'from-slate-300 via-blue-300 to-purple-300',
};


// PADDINGS describes spacing utility classes. SIZES is retained as a legacy alias
// so existing components do not break while they are migrated incrementally.
export const PADDINGS = { none: 'p-0', xs: 'p-2', sm: 'p-3', md: 'p-4', lg: 'p-5', xl: 'p-6' };
export const SIZES = PADDINGS;

// Component dimensions are separate from padding/spacing.
export const COMPONENT_SIZES = {
    xs: { height: '1.75rem', fontSize: '0.75rem', iconSize: '0.875rem' },
    sm: { height: '2rem', fontSize: '0.875rem', iconSize: '1rem' },
    md: { height: '2.5rem', fontSize: '0.875rem', iconSize: '1.125rem' },
    lg: { height: '2.75rem', fontSize: '1rem', iconSize: '1.25rem' },
    xl: { height: '3rem', fontSize: '1rem', iconSize: '1.375rem' },
};

export const WIDTHS = { auto: 'w-auto', full: 'w-full', fit: 'w-fit' };

export const GRADIENT_DIRECTIONS = {
    r: 'bg-gradient-to-r',
    l: 'bg-gradient-to-l',
    t: 'bg-gradient-to-t',
    b: 'bg-gradient-to-b',
    tr: 'bg-gradient-to-tr',
    tl: 'bg-gradient-to-tl',
    br: 'bg-gradient-to-br',
    bl: 'bg-gradient-to-bl',
};

export const LAYER_STYLES = {
    behind: 'relative z-[-10]',
    below: 'z-0',
    normal: 'z-10',
    above: 'z-30',
    front: 'z-50',
};

// Shared shadow effect presets for Button, Card, and Modal.
export const SHADOW_EFFECTS = {
    shadow: {
        offsetX: 0,
        offsetY: 8,
        blur: 24,
        spread: 0,
        opacity: 0.24,
    },
};
// Shared shape tokens for Button, Card, and Modal.


export const SHAPES = {
    // Default shape: radius is configurable through the `radius` prop.
    default: { borderRadius: '1rem' },

    // Keep only shapes with a visibly distinct silhouette.
    'bawah-membulat': { borderRadius: '0 0 56px 56px' },
    'kiri-bawah-kanan-kapsul': { borderRadius: '0 56px 56px 56px' },
    'kiri-atas-kanan-bawah': { borderRadius: '56px 0 56px 0' },
    'pita-cekung': {
        clipPath: 'polygon(0 0, 90% 0, 100% 50%, 90% 100%, 0 100%, 0 0)',
    },
    'kiri-siku-kanan-kapsul': { borderRadius: '0 56px 56px 0' },
};



function flipBorderRadius(value, flipHorizontal, flipVertical) {
    const corners = value.split(/\s+/);
    const normalized = corners.length === 1
        ? Array(4).fill(corners[0])
        : corners.length === 2
            ? [corners[0], corners[1], corners[0], corners[1]]
            : corners.length === 3
                ? [corners[0], corners[1], corners[2], corners[1]]
                : corners;

    let [topLeft, topRight, bottomRight, bottomLeft] = normalized;

    if (flipHorizontal) {
        [topLeft, topRight] = [topRight, topLeft];
        [bottomLeft, bottomRight] = [bottomRight, bottomLeft];
    }

    if (flipVertical) {
        [topLeft, bottomLeft] = [bottomLeft, topLeft];
        [topRight, bottomRight] = [bottomRight, topRight];
    }

    return `${topLeft} ${topRight} ${bottomRight} ${bottomLeft}`;
}

function flipClipPath(value, flipHorizontal, flipVertical) {
    if (!value?.startsWith('polygon(') || (!flipHorizontal && !flipVertical)) return value;

    const points = value.match(/-?\d*\.?\d+%?\s+-?\d*\.?\d+%?/g);
    if (!points) return value;

    const flippedPoints = points.map(point => {
        let [x, y] = point.trim().split(/\s+/);
        if (flipHorizontal) x = `${100 - parseFloat(x)}%`;
        if (flipVertical) y = `${100 - parseFloat(y)}%`;
        return `${x} ${y}`;
    });

    return `polygon(${flippedPoints.join(', ')})`;
}

export function getShapeStyle(shape, flipHorizontal = false, flipVertical = false, radius) {
    const style = { ...(SHAPES[shape] || SHAPES.default) };

    // A custom radius can be a number (pixels) or any valid CSS radius value.
    // Apply it to every shape that uses border-radius; clip-path silhouettes remain intact.
    if (radius !== undefined && radius !== null && radius !== '') {
        const normalizedRadius = typeof radius === 'number'
            ? `${Math.max(0, radius)}px`
            : String(radius).trim();
        if (normalizedRadius) style.borderRadius = normalizedRadius;
    }

    if (style.borderRadius && (flipHorizontal || flipVertical)) {
        style.borderRadius = flipBorderRadius(style.borderRadius, flipHorizontal, flipVertical);
    }

    if (style.clipPath) {
        style.clipPath = flipClipPath(style.clipPath, flipHorizontal, flipVertical);
    }

    return style;
}

// Returns a reusable box-shadow style for supported shadow effects.
export function getShadowEffectStyle({
    effect = 'none',
    effectColor = '#000000',
    effectOpacity,
    effectOffsetX,
    effectOffsetY,
    effectBlur,
    effectSpread,
} = {}) {
    const preset = SHADOW_EFFECTS[effect];
    if (!preset) return {};

    const getValue = (value, fallback) => {
        const number = Number(value);
        return value !== undefined && Number.isFinite(number) ? number : fallback;
    };

    const offsetX = getValue(effectOffsetX, preset.offsetX);
    const offsetY = getValue(effectOffsetY, preset.offsetY);
    const blur = Math.max(0, getValue(effectBlur, preset.blur));
    const spread = getValue(effectSpread, preset.spread);
    const opacity = Math.max(0, Math.min(1, getValue(effectOpacity, preset.opacity)));
    const color = hexToRgba(getColorHex(effectColor), opacity);

    return {
        boxShadow: `${offsetX}px ${offsetY}px ${blur}px ${spread}px ${color}`,
    };
}



// =====================================================
// CORNER FRAME
// Shared configuration helpers for Button and CustomCard.
// Rendering the optional icon remains the responsibility of each component,
// so this file does not introduce an Icon.jsx dependency.
// =====================================================

export const CORNER_FRAME_POSITIONS = [
    'top-left',
    'top-center',
    'top-right',
    'right-center',
    'bottom-right',
    'bottom-center',
    'bottom-left',
    'left-center',
];

export const CORNER_FRAME_MARKERS = ['none', 'icon', 'dot', 'diamond'];
export const CORNER_FRAME_STYLES = ['bracket', 'lines'];

export const CORNER_FRAME_POSITION_STYLES = {
    'top-left': { top: 0, left: 0, transform: 'translate(-50%, -80%)' },
    'top-center': { top: 0, left: '50%', transform: 'translate(-50%, -50%)' },
    'top-right': { top: 0, right: 0, transform: 'translate(60%, -80%)' },
    'right-center': { top: '50%', right: 0, transform: 'translate(80%, -50%)' },
    'bottom-right': { bottom: 0, right: 0, transform: 'translate(60%, 80%)' },
    'bottom-center': { bottom: 0, left: '50%', transform: 'translate(-50%, 50%)' },
    'bottom-left': { bottom: 0, left: 0, transform: 'translate(-50%, 80%)' },
    'left-center': { top: '50%', left: 0, transform: 'translate(-50%, -50%)' },
};

/**
 * Normalizes cornerFrame props without changing the existing component APIs.
 * Defaults are intentionally disabled so existing Button/Card appearance stays the same.
 */
export function normalizeCornerFrame(cornerFrame = {}) {
    if (cornerFrame === false || cornerFrame == null) {
        return { enabled: false, line: true, positions: [], marker: 'none' };
    }

    if (cornerFrame === true) cornerFrame = { enabled: true };

    const rawPositions = Array.isArray(cornerFrame.positions)
        ? cornerFrame.positions
        : ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
    const positions = [];
    const seen = new Set();

    rawPositions.forEach(item => {
        const position = typeof item === 'string' ? item : item?.position;
        if (!CORNER_FRAME_POSITIONS.includes(position) || seen.has(position)) return;
        seen.add(position);
        positions.push(position);
    });

    const positionOptions = {};
    rawPositions.forEach(item => {
        if (!item || typeof item !== 'object' || !CORNER_FRAME_POSITIONS.includes(item.position)) return;
        const numberOr = (value, fallback, min = 0) => {
            const number = Number(value);
            return Number.isFinite(number) ? Math.max(min, number) : fallback;
        };
        positionOptions[item.position] = {
            ...(typeof item.icon === 'string' ? { icon: item.icon } : {}),
            ...(typeof item.marker === 'string' && CORNER_FRAME_MARKERS.includes(item.marker) ? { marker: item.marker } : {}),
            ...(item.color !== undefined ? { color: getStyleColorValue(item.color, 'cyan') } : {}),
            ...(item.size !== undefined ? { size: numberOr(item.size, 16, 0) } : {}),
            ...(item.opacity !== undefined ? { opacity: numberOr(item.opacity, 1, 0) } : {}),
            ...(item.x !== undefined ? { x: Number.isFinite(Number(item.x)) ? Number(item.x) : 0 } : {}),
            ...(item.y !== undefined ? { y: Number.isFinite(Number(item.y)) ? Number(item.y) : 0 } : {}),
            ...(item.offset !== undefined ? { offset: numberOr(item.offset, 0, 0) } : {}),
            ...(item.line !== undefined ? { line: item.line !== false } : {}),
            ...(item.lineLength !== undefined ? { lineLength: numberOr(item.lineLength, 12, 0) } : {}),
            ...(item.thickness !== undefined ? { thickness: numberOr(item.thickness, 2, 0) } : {}),
        };
    });

    const marker = CORNER_FRAME_MARKERS.includes(cornerFrame.marker) ? cornerFrame.marker : 'none';
    const style = CORNER_FRAME_STYLES.includes(cornerFrame.style) ? cornerFrame.style : 'bracket';
    const numberOr = (value, fallback, min = 0) => {
        const number = Number(value);
        return Number.isFinite(number) ? Math.max(min, number) : fallback;
    };

    return {
        enabled: cornerFrame.enabled === true,
        line: cornerFrame.line !== false,
        style,
        positions,
        positionOptions,
        marker,
        icon: typeof cornerFrame.icon === 'string' ? cornerFrame.icon : '',
        color: getStyleColorValue(cornerFrame.color, 'cyan'),
        size: numberOr(cornerFrame.size, 16, 0),
        thickness: numberOr(cornerFrame.thickness, 2, 0),
        offset: numberOr(cornerFrame.offset, 0, 0),
        lineLength: numberOr(cornerFrame.lineLength, 12, 0),
        className: typeof cornerFrame.className === 'string' ? cornerFrame.className : '',
    };
}

/** Returns the anchor position for one supported corner-frame marker. */
export function getCornerFramePositionStyle(position, offset = 0, positionOptions = {}) {
    const baseStyle = CORNER_FRAME_POSITION_STYLES[position];
    if (!baseStyle) return {};

    const gap = Number.isFinite(Number(offset)) ? Number(offset) : 0;
    const result = { ...baseStyle };

    if (position.includes('top')) result.top = gap;
    if (position.includes('bottom')) result.bottom = gap;
    if (position.includes('left')) result.left = gap;
    if (position.includes('right')) result.right = gap;

    const custom = positionOptions?.[position];
    if (!custom) return result;

    // x/y are pixel adjustments relative to the configured global transform.
    if (custom.offset !== undefined) {
        const customGap = Number(custom.offset);
        if (Number.isFinite(customGap)) {
            if (position.includes('top')) result.top = customGap;
            if (position.includes('bottom')) result.bottom = customGap;
            if (position.includes('left')) result.left = customGap;
            if (position.includes('right')) result.right = customGap;
        }
    }

    if (custom.x !== undefined || custom.y !== undefined) {
        const transform = result.transform || 'translate(0, 0)';
        const match = transform.match(/translate\(\s*(-?[\d.]+)%\s*,\s*(-?[\d.]+)%\s*\)/);
        if (match) {
            const x = Number(match[1]) + (Number(custom.x) || 0);
            const y = Number(match[2]) + (Number(custom.y) || 0);
            result.transform = `translate(${x}%, ${y}%)`;
        } else {
            result.transform = `translate(${Number(custom.x) || 0}px, ${Number(custom.y) || 0}px)`;
        }
    }

    return result;
}

/** Returns inline styles for the line segment(s) at a selected edge position. */
export function getCornerFrameLineStyle(position, {
    style = 'bracket',
    color = '#06B6D4',
    thickness = 2,
    lineLength = 12,
} = {}) {
    const base = {
        position: 'absolute',
        display: 'block',
        backgroundColor: getStyleColorValue(color, 'cyan'),
        width: `${Math.max(0, Number(thickness) || 0)}px`,
        height: `${Math.max(0, Number(thickness) || 0)}px`,
        pointerEvents: 'none',
    };
    const length = `${Math.max(0, Number(lineLength) || 0)}px`;
    const vertical = position === 'left-center' || position === 'right-center';
    const horizontal = position === 'top-center' || position === 'bottom-center';

    if (horizontal) return { ...base, width: length };
    if (vertical) return { ...base, height: length };

    if (style === 'lines') {
        return position.includes('top') || position.includes('bottom')
            ? { ...base, width: length }
            : { ...base, height: length };
    }

    const isLeft = position.includes('left');
    const isTop = position.includes('top');
    return {
        ...base,
        width: length,
        height: length,
        backgroundColor: 'transparent',
        borderTop: isTop ? `${thickness}px solid ${getStyleColorValue(color, 'cyan')}` : 'none',
        borderBottom: !isTop ? `${thickness}px solid ${getStyleColorValue(color, 'cyan')}` : 'none',
        borderLeft: isLeft ? `${thickness}px solid ${getStyleColorValue(color, 'cyan')}` : 'none',
        borderRight: !isLeft ? `${thickness}px solid ${getStyleColorValue(color, 'cyan')}` : 'none',
        boxSizing: 'border-box',
    };
}
