// StyleEffect.jsx
// Shared visual effects, dimensions, shapes, layers, shadows, and corner frames.

import { getStyleColorValue, getColorHex, hexToRgba, normalizeThreeDSides } from "./StyleColor";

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

// Tactile 3D surface classes: solid base + crisp directional extrusion lip without border or blur shadow.
export const THREE_D = {
    default: 'bg-slate-800 border-transparent text-white shadow-[0_4px_0_0_#0f172a]',
    blue: 'bg-blue-600 border-transparent text-white shadow-[0_4px_0_0_#1e3a8a]',
    red: 'bg-red-600 border-transparent text-white shadow-[0_4px_0_0_#7f1d1d]',
    green: 'bg-emerald-600 border-transparent text-white shadow-[0_4px_0_0_#064e3b]',
    amber: 'bg-amber-500 border-transparent text-white shadow-[0_4px_0_0_#78350f]',
    purple: 'bg-purple-600 border-transparent text-white shadow-[0_4px_0_0_#4c1d95]',
    orange: 'bg-orange-600 border-transparent text-white shadow-[0_4px_0_0_#7c2d12]',
    cyan: 'bg-cyan-600 border-transparent text-white shadow-[0_4px_0_0_#164e63]',
    pink: 'bg-pink-600 border-transparent text-white shadow-[0_4px_0_0_#831843]',
    indigo: 'bg-indigo-600 border-transparent text-white shadow-[0_4px_0_0_#312e81]',
    slate: 'bg-slate-700 border-transparent text-white shadow-[0_4px_0_0_#0f172a]',
    gray: 'bg-gray-600 border-transparent text-white shadow-[0_4px_0_0_#1f2937]',
    white: 'bg-white border-transparent text-slate-800 shadow-[0_4px_0_0_#cbd5e1]',
    black: 'bg-neutral-900 border-transparent text-white shadow-[0_4px_0_0_#000000]',
};

export function getThreeDClasses(color = 'default', sides = ['bottom'], depth = 4, bevel = false) {
    const baseMap = {
        auto: 'bg-primary border-transparent text-primary-foreground',
        default: 'bg-slate-800 border-transparent text-white',
        blue: 'bg-blue-600 border-transparent text-white',
        red: 'bg-red-600 border-transparent text-white',
        green: 'bg-emerald-600 border-transparent text-white',
        amber: 'bg-amber-500 border-transparent text-white',
        purple: 'bg-purple-600 border-transparent text-white',
        orange: 'bg-orange-600 border-transparent text-white',
        cyan: 'bg-cyan-600 border-transparent text-white',
        pink: 'bg-pink-600 border-transparent text-white',
        indigo: 'bg-indigo-600 border-transparent text-white',
        slate: 'bg-slate-700 border-transparent text-white',
        gray: 'bg-gray-600 border-transparent text-white',
        white: 'bg-white border-transparent text-slate-900',
        black: 'bg-neutral-900 border-transparent text-white',
    };

    const raw = String(color || 'default').trim();
    const lower = raw.toLowerCase();
    const isAuto = lower === 'auto' || lower === 'theme';
    const surfaceColor = isAuto ? 'var(--primary)' : (lower === 'default' ? '#1e293b' : getStyleColorValue(raw, 'default'));
    const sideSet = new Set(normalizeThreeDSides(sides));
    const safeDepth = Math.max(1, Math.min(16, Number(depth) || 4));
    const lip = `color-mix(in srgb, ${surfaceColor} 72%, black)`;
    const highlight = `color-mix(in srgb, ${surfaceColor} 30%, white)`;
    const x = (sideSet.has('right') ? safeDepth : 0) - (sideSet.has('left') ? safeDepth : 0);
    const y = (sideSet.has('bottom') ? safeDepth : 0) - (sideSet.has('top') ? safeDepth : 0);

    const shadows = [];
    if (x !== 0 || y !== 0) {
        shadows.push(`${x}px ${y}px 0px 0px ${lip}`);
    }
    if (bevel) {
        shadows.push(`inset 0 1px 0 0 ${hexToRgba(highlight, 0.55)}`);
    }

    const hex = getColorHex(raw);
    const cleanHex = hex.replace('#', '');
    let textColor = '#FFFFFF';
    if (isAuto) {
        textColor = 'var(--primary-foreground, #FFFFFF)';
    } else if (lower === 'white') {
        textColor = '#0F172A';
    } else if (/^[0-9a-fA-F]{6}$/.test(cleanHex)) {
        const num = parseInt(cleanHex, 16);
        const lum = (0.299 * ((num >> 16) & 255) + 0.587 * ((num >> 8) & 255) + 0.114 * (num & 255)) / 255;
        if (lum > 0.65) textColor = '#0F172A';
    }

    return {
        className: baseMap[lower] || baseMap.default,
        style: {
            backgroundColor: surfaceColor,
            backgroundImage: 'none',
            borderColor: 'transparent',
            boxShadow: shadows.length > 0 ? shadows.join(', ') : 'none',
            color: textColor,
        },
    };
}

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

export const PADDINGS = { none: 'p-0', xs: 'p-2', sm: 'p-3', md: 'p-4', lg: 'p-5', xl: 'p-6' };
export const SIZES = PADDINGS;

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

export const SHADOW_EFFECTS = {
    shadow: {
        offsetX: 0,
        offsetY: 8,
        blur: 24,
        spread: 0,
        opacity: 0.24,
    },
};

export const SHAPES = {
    default: { borderRadius: '1rem' },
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
