import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BACKGROUND_SCHEMAS } from './backgroundSchemas';
import './backgrounds.css';

// Prioritaskan folder resources/images/bg/, lalu fallback ke root resources/images/
const BG_FOLDER_MODULES = import.meta.glob(
    '/resources/images/bg/**/*.{webp,png,jpg,jpeg,svg,avif,gif}',
    { eager: true, query: '?url', import: 'default' }
);

const ROOT_IMAGE_MODULES = import.meta.glob(
    '/resources/images/*.{webp,png,jpg,jpeg,svg,avif,gif}',
    { eager: true, query: '?url', import: 'default' }
);

const ALL_LOCAL_BG_MODULES = {
    ...ROOT_IMAGE_MODULES,
    ...BG_FOLDER_MODULES,
};

const LOCAL_BG_LOOKUP = Object.entries(ALL_LOCAL_BG_MODULES).reduce((acc, [fullPath, resolvedUrl]) => {
    const normalized = fullPath.toLowerCase();
    const withoutLeadingSlash = normalized.replace(/^\//, '');
    const relativeToImages = withoutLeadingSlash.replace(/^resources\/images\//, '');
    const relativeToBg = relativeToImages.replace(/^bg\//, '');
    const fileName = normalized.split('/').pop();

    acc[normalized] = resolvedUrl;
    acc[withoutLeadingSlash] = resolvedUrl;
    acc[relativeToImages] = resolvedUrl;
    acc[relativeToBg] = resolvedUrl;
    if (fileName) {
        acc[fileName] = resolvedUrl;
    }
    return acc;
}, {});

export const AVAILABLE_BG_IMAGES = Object.entries(BG_FOLDER_MODULES)
    .map(([fullPath, url]) => {
        const label = fullPath.replace(/^\/resources\/images\/bg\//i, '');
        return { value: label, label, url };
    })
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));

const IMAGE_EXT_REGEX = /\.(?:webp|png|jpe?g|svg|avif|gif)(?:[?#].*)?$/i;

export function resolveBackgroundImageSrc(source) {
    if (typeof source !== 'string') return '';
    const trimmed = source.trim();
    if (!trimmed) return '';

    const lookupKey = decodeURIComponent(trimmed).toLowerCase();
    if (LOCAL_BG_LOOKUP[lookupKey]) {
        return LOCAL_BG_LOOKUP[lookupKey];
    }
    if (LOCAL_BG_LOOKUP[trimmed.toLowerCase()]) {
        return LOCAL_BG_LOOKUP[trimmed.toLowerCase()];
    }

    return trimmed;
}

export function isImageBackground(bg) {
    if (typeof bg !== 'string') return false;
    const trimmed = bg.trim();
    if (!trimmed || trimmed === 'none') return false;
    if (trimmed === 'image') return true;
    if (LOCAL_BG_LOOKUP[trimmed.toLowerCase()]) return true;
    if (/^(?:https?:\/\/|data:image\/|blob:|\/|\.\.?\/)/i.test(trimmed)) return true;
    return IMAGE_EXT_REGEX.test(trimmed);
}

function ImageBackground({
    src = '',
    fit = 'cover',
    position = 'center',
    tileSize = 'auto',
    overlay = '',
    blur = 0,
    className = '',
    style = {},
}) {
    const resolvedSrc = resolveBackgroundImageSrc(src);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        setHasError(false);
    }, [resolvedSrc]);

    if (!resolvedSrc || hasError) return null;

    const safeBlur = Number.isFinite(Number(blur)) ? Math.max(0, Number(blur)) : 0;
    const filterStyle = safeBlur > 0 ? `blur(${safeBlur}px)` : undefined;
    const scaleStyle = safeBlur > 0 ? 'scale(1.06)' : undefined;
    const isRepeat = fit === 'repeat';

    return (
        <div
            aria-hidden="true"
            className={`reactbit-background reactbit-image-background ${className}`.trim()}
            style={style}
        >
            {isRepeat ? (
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage: `url("${resolvedSrc}")`,
                        backgroundRepeat: 'repeat',
                        backgroundPosition: position || 'center',
                        backgroundSize: tileSize || 'auto',
                        filter: filterStyle,
                        transform: scaleStyle,
                    }}
                />
            ) : (
                <img
                    src={resolvedSrc}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={() => setHasError(true)}
                    className="block h-full w-full select-none"
                    style={{
                        objectFit: ['cover', 'contain', 'fill'].includes(fit) ? fit : 'cover',
                        objectPosition: position || 'center',
                        filter: filterStyle,
                        transform: scaleStyle,
                    }}
                />
            )}
            {overlay && (
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{ background: overlay }}
                />
            )}
        </div>
    );
}

const ANIMATED_BACKGROUND_COMPONENTS = {
    'flux-lines': lazy(() => import('./FluxLines')),
    dither: lazy(() => import('./Dither')),
    'dot-grid': lazy(() => import('./DotGrid')),
    'floating-lines': lazy(() => import('./FloatingLines')),
};

export const BACKGROUND_OPTIONS = [
    ...Object.keys(ANIMATED_BACKGROUND_COMPONENTS),
    'image',
].map((value) => ({
    value,
    label: BACKGROUND_SCHEMAS[value]?.label || value,
}));

export function getBackgroundComponent(bg) {
    if (ANIMATED_BACKGROUND_COMPONENTS[bg]) {
        return ANIMATED_BACKGROUND_COMPONENTS[bg];
    }
    if (isImageBackground(bg)) {
        return ImageBackground;
    }
    return null;
}

export function getBackgroundSchema(bg) {
    if (isImageBackground(bg)) {
        return BACKGROUND_SCHEMAS.image || null;
    }
    return BACKGROUND_SCHEMAS[bg] || null;
}

/** Renders an animated or static image background behind the host component's content. */
export function BackgroundLayer({
    bg = 'none',
    bgProps = {},
    opacity = 1,
    className = '',
    style = {},
    shapeStyle = {},
}) {
    const isImage = isImageBackground(bg);
    const Component = getBackgroundComponent(bg);
    if (!Component) return null;

    const safeOpacity = Number.isFinite(Number(opacity))
        ? Math.max(0, Math.min(1, Number(opacity)))
        : 1;

    const resolvedProps = isImage
        ? {
            ...bgProps,
            src: bg !== 'image' ? bg : (bgProps?.src || ''),
        }
        : bgProps;

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`.trim()}
            style={{ ...shapeStyle, opacity: safeOpacity, ...style }}
        >
            <Suspense fallback={null}>
                <Component
                    {...resolvedProps}
                    className={`reactbit-background ${resolvedProps?.className || ''}`.trim()}
                    style={{ width: '100%', height: '100%', ...(resolvedProps?.style || {}) }}
                />
            </Suspense>
        </div>
    );
}

export default BackgroundLayer;