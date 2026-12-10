import React, { useEffect, useState } from 'react';
import { Container as MantineContainer } from '@mantine/core';
import { cn } from '@/lib/utils';
import CustomCard from '@/components/gabungan/dasar/CustomCard';
import { resolveOverlayPlacement } from '@/components/gabungan/theme/OverlayPosition';
import {
    COLORS,
    getBorderStyle,
    getShapeStyle,
    getStyleColorValue,
    getVariantColorStyle,
    hexToRgba,
} from '@/components/gabungan/theme/Style';

/**
 * Layout.jsx
 *
 * Universal layout primitives (Container & Section) berbasis ukuran angka (px).
 * - `Container` mendukung `overlay`, `overlayPosition`, `overlayOffset` (termasuk di dalam `Section.containers` / `Section.items`)
 *   untuk menempelkan blok konten di pojok/tengah Section atau parent relative secara responsif.
 */

const DEFAULT_CONTAINER_SIZE_PX = 1408;
const DEFAULT_CONTAINER_PADDING_PX = 16;
const DEFAULT_SECTION_SPACING_PX = 48;
const DEFAULT_SECTION_GAP_PX = 16;

const LAYER_Z_INDEX_MAP = {
    behind: 0,
    below: 10,
    normal: 20,
    above: 90,
    front: 140,
};

const SECTION_ALIGNMENTS = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
    stretch: 'items-stretch',
};

const SECTION_BACKGROUNDS = {
    default: 'bg-background text-foreground',
    background: 'bg-background text-foreground',
    card: 'bg-card text-card-foreground',
    muted: 'bg-muted text-muted-foreground',
    primary: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
    accent: 'bg-accent text-accent-foreground',
    transparent: 'bg-transparent',
};

const SECTION_HEIGHTS = {
    auto: 'min-h-0',
    screen: 'min-h-screen',
    'screen-dvh': 'min-h-dvh',
    half: 'min-h-[50vh]',
    full: 'h-full',
};

const SECTION_WIDTHS = {
    full: 'w-full',
    auto: 'w-auto',
    screen: 'w-screen',
};

const SECTION_OVERFLOW = {
    visible: 'overflow-visible',
    hidden: 'overflow-hidden',
    clip: 'overflow-clip',
    auto: 'overflow-auto',
};

const EDGE_MODES = ['default', 'card', 'full', 'both', 'left', 'right'];

const isNumericValue = (value) => (
    (typeof value === 'number' && Number.isFinite(value))
    || (typeof value === 'string' && value.trim() !== '' && /^-?(?:\d+\.\d*|\.\d+)$/.test(value.trim()))
);

const toPx = (value, min = 0) => {
    if (!isNumericValue(value)) return undefined;
    return `${Math.max(min, Number(value))}px`;
};

const resolvePreset = (value, presets, fallback = '') => {
    if (value === undefined || value === null || value === false) return fallback;
    if (typeof value === 'string') {
        if (Object.prototype.hasOwnProperty.call(presets, value)) return presets[value];
        return value;
    }
    return fallback;
};

const resolveLength = (value, min = 0) => {
    if (isNumericValue(value)) {
        return `${Math.max(min, Number(value))}px`;
    }
    if (typeof value === 'string' && value.trim()) {
        const trimmed = value.trim();
        return /^-?(?:\d+\.\d*|\.\d+)$/.test(trimmed)
            ? `${Math.max(min, Number(trimmed))}px`
            : trimmed;
    }
    return undefined;
};

const resolveSignedPxNumber = (value) => {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim() !== '' && /^-?(?:\d+\.\d*|\.\d+)$/.test(value.trim())) {
        return Number(value.trim());
    }
    return 0;
};

function useViewportWidth() {
    const [width, setWidth] = useState(() => (
        typeof window !== 'undefined' ? window.innerWidth : 1280
    ));

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const handleResize = () => setWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return width;
}

function clampMobilePaddingPx(rawPaddingValue, fallbackNumericPx, isMobile, viewportWidth, mobileSafePadding = true, mobileMaxPx) {
    const baseResolved = resolveLength(rawPaddingValue, 0) ?? `${fallbackNumericPx}px`;
    if (!isMobile || !mobileSafePadding) {
        return baseResolved;
    }

    const numericPx = isNumericValue(rawPaddingValue)
        ? Math.max(0, Number(rawPaddingValue))
        : (typeof rawPaddingValue === 'string' && rawPaddingValue.trim().endsWith('px')
            ? Math.max(0, parseFloat(rawPaddingValue))
            : null);

    if (numericPx === null || !Number.isFinite(numericPx)) {
        return baseResolved;
    }

    const safeVw = Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : 390;
    const defaultMaxMobilePx = Math.max(4, Math.min(18, Math.round(safeVw * 0.05)));
    const maxAllowedPx = isNumericValue(mobileMaxPx)
        ? Math.max(0, Number(mobileMaxPx))
        : defaultMaxMobilePx;

    if (numericPx > maxAllowedPx) {
        return `${maxAllowedPx}px`;
    }

    return `${numericPx}px`;
}

function clampMobileVerticalPaddingPy(rawPyValue, isMobile, viewportWidth, mobileSafePy = false, mobileMaxPy) {
    const baseResolved = rawPyValue !== undefined ? resolveLength(rawPyValue, 0) : undefined;
    if (baseResolved === undefined || !isMobile || !mobileSafePy) {
        return baseResolved;
    }

    const numericPy = isNumericValue(rawPyValue)
        ? Math.max(0, Number(rawPyValue))
        : (typeof rawPyValue === 'string' && rawPyValue.trim().endsWith('px')
            ? Math.max(0, parseFloat(rawPyValue))
            : null);

    if (numericPy === null || !Number.isFinite(numericPy)) {
        return baseResolved;
    }

    const safeVw = Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : 390;
    const maxAllowedPy = isNumericValue(mobileMaxPy)
        ? Math.max(0, Number(mobileMaxPy))
        : Math.max(8, Math.round(safeVw * 0.08));

    return numericPy > maxAllowedPy ? `${maxAllowedPy}px` : `${numericPy}px`;
}

function clampMobileShift(deltaX, deltaY, isMobile, viewportWidth, containerWidthPx) {
    if (!isMobile) {
        return { x: deltaX, y: deltaY };
    }

    const safeViewportW = Number.isFinite(viewportWidth) ? viewportWidth : 390;
    const safeBoxW = Number.isFinite(containerWidthPx) && containerWidthPx > 0
        ? Math.min(containerWidthPx, safeViewportW - 24)
        : Math.max(240, safeViewportW - 32);
    const margin = 12;

    const maxShiftX = Math.max(0, (safeViewportW - safeBoxW) / 2 - margin);
    const clampedX = Math.max(-maxShiftX, Math.min(maxShiftX, deltaX));

    const maxShiftY = 120;
    const clampedY = Math.max(-maxShiftY, Math.min(maxShiftY, deltaY));

    return { x: clampedX, y: clampedY };
}

function resolveLayerZIndex(layer, zIndex, fallback = undefined) {
    if (zIndex !== undefined && zIndex !== null && zIndex !== '') {
        if (isNumericValue(zIndex)) return Number(zIndex);
        return fallback;
    }
    if (layer === undefined || layer === null || layer === '') return fallback;
    if (isNumericValue(layer)) return Number(layer);

    const key = String(layer).trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(LAYER_Z_INDEX_MAP, key)) {
        return LAYER_Z_INDEX_MAP[key];
    }
    if (key === 'top' || key === 'high' || key === 'overlay') return LAYER_Z_INDEX_MAP.above;
    if (key === 'back' || key === 'under' || key === 'low') return LAYER_Z_INDEX_MAP.below;
    if (key === 'default' || key === 'auto') return fallback;
    return fallback;
}

const resolveMaxWidthValue = ({ size, fluid, isFullBoth, fallbackPx = DEFAULT_CONTAINER_SIZE_PX }) => {
    if (fluid || isFullBoth) return '100%';
    if (size === undefined || size === null || size === '') {
        return `${fallbackPx}px`;
    }
    return resolveLength(size, 160) || `${fallbackPx}px`;
};

function resolveContainerEdgeMode(edge) {
    const normalizedEdge = String(edge ?? 'default').trim().toLowerCase();
    if (['both', 'full', 'full-bleed', 'full-edge', 'full-width'].includes(normalizedEdge)) {
        return { isFullBoth: true, isFullLeft: false, isFullRight: false };
    }
    if (['left', 'full-left', 'bleed-left'].includes(normalizedEdge)) {
        return { isFullBoth: false, isFullLeft: true, isFullRight: false };
    }
    if (['right', 'full-right', 'bleed-right'].includes(normalizedEdge)) {
        return { isFullBoth: false, isFullLeft: false, isFullRight: true };
    }
    return { isFullBoth: false, isFullLeft: false, isFullRight: false };
}

function resolveContainerPositionStyle({
    padding = DEFAULT_CONTAINER_PADDING_PX,
    px,
    py,
    offsetX,
    offsetY,
    shift,
    overlay,
    overlayPosition = 'none',
    overlayOffset = 16,
    isFullBoth = false,
    isFullLeft = false,
    isFullRight = false,
    mobileSafeShift = true,
    mobileSafePadding = true,
    mobileMaxPx,
    mobileSafePy = false,
    mobileMaxPy,
    isMobile = false,
    viewportWidth = 1280,
    size,
}) {
    const shiftObj = Array.isArray(shift)
        ? { x: shift[0], y: shift[1] }
        : (shift && typeof shift === 'object' ? shift : {});

    const rawHorizontalPadding = px !== undefined ? px : padding;
    const customPxLength = clampMobilePaddingPx(
        rawHorizontalPadding,
        DEFAULT_CONTAINER_PADDING_PX,
        isMobile,
        viewportWidth,
        mobileSafePadding,
        mobileMaxPx
    );
    const resolvedPy = clampMobileVerticalPaddingPy(
        py,
        isMobile,
        viewportWidth,
        mobileSafePy,
        mobileMaxPy
    );

    const xFromAxis = shiftObj.x !== undefined ? resolveSignedPxNumber(shiftObj.x) : undefined;
    const yFromAxis = shiftObj.y !== undefined ? resolveSignedPxNumber(shiftObj.y) : undefined;

    const leftVal = shiftObj.left !== undefined ? resolveSignedPxNumber(shiftObj.left) : 0;
    const rightVal = shiftObj.right !== undefined ? resolveSignedPxNumber(shiftObj.right) : 0;
    const topVal = shiftObj.top !== undefined ? resolveSignedPxNumber(shiftObj.top) : 0;
    const bottomVal = shiftObj.bottom !== undefined ? resolveSignedPxNumber(shiftObj.bottom) : 0;

    const rawDeltaX = xFromAxis !== undefined
        ? xFromAxis
        : (offsetX !== undefined ? resolveSignedPxNumber(offsetX) : (rightVal - leftVal));

    const rawDeltaY = yFromAxis !== undefined
        ? yFromAxis
        : (offsetY !== undefined ? resolveSignedPxNumber(offsetY) : (bottomVal - topVal));

    const numericSize = isNumericValue(size) ? Number(size) : DEFAULT_CONTAINER_SIZE_PX;
    const overlayPlacement = resolveOverlayPlacement({
        overlay,
        overlayPosition,
        overlayOffset,
        shiftX: rawDeltaX,
        shiftY: rawDeltaY,
    });

    const { x: deltaX, y: deltaY } = (!overlayPlacement.enabled && mobileSafeShift)
        ? clampMobileShift(rawDeltaX, rawDeltaY, isMobile, viewportWidth, numericSize)
        : { x: rawDeltaX, y: rawDeltaY };

    const stylePatch = {};
    if (isFullBoth) {
        stylePatch.paddingLeft = '0px';
        stylePatch.paddingRight = '0px';
    } else if (isFullLeft && !isFullRight) {
        stylePatch.paddingLeft = '0px';
        stylePatch.paddingRight = customPxLength;
    } else if (isFullRight && !isFullLeft) {
        stylePatch.paddingLeft = customPxLength;
        stylePatch.paddingRight = '0px';
    } else {
        stylePatch.paddingLeft = customPxLength;
        stylePatch.paddingRight = customPxLength;
    }

    if (resolvedPy !== undefined) {
        stylePatch.paddingTop = resolvedPy;
        stylePatch.paddingBottom = resolvedPy;
    }

    if (overlayPlacement.enabled) {
        Object.assign(stylePatch, overlayPlacement.style);
        stylePatch.transform = overlayPlacement.translateTransform;
    } else if (deltaX !== 0 || deltaY !== 0) {
        stylePatch.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
    }

    return { stylePatch, overlayPlacement };
}

function getReadableTextColor(color) {
    if (typeof color !== 'string' || !color.startsWith('#')) return '#FFFFFF';
    let hex = color.slice(1).trim();
    if (hex.length === 3) hex = hex.split('').map((part) => part + part).join('');
    if (!/^[\da-f]{6}$/i.test(hex)) return '#FFFFFF';

    const red = parseInt(hex.slice(0, 2), 16);
    const green = parseInt(hex.slice(2, 4), 16);
    const blue = parseInt(hex.slice(4, 6), 16);
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
    return brightness > 155 ? '#111827' : '#FFFFFF';
}

const Container = React.forwardRef(function Container(
    {
        children,
        size = DEFAULT_CONTAINER_SIZE_PX,
        padding = DEFAULT_CONTAINER_PADDING_PX,
        px,
        py,
        offsetX,
        offsetY,
        shift,
        overlay,
        overlayPosition = 'none',
        overlayOffset = 16,
        mobileSafeShift = true,
        mobileSafePadding = true,
        mobileMaxPx,
        mobileSafePy = false,
        mobileMaxPy,
        gap,
        layer,
        zIndex,
        edge = 'default',
        card = false,
        asCard = false,
        useCard = false,
        cardProps = {},
        variant,
        color,
        radius,
        cornerFrame,
        framePositions,
        fluid = false,
        centered = true,
        as: Component = 'div',
        className = '',
        style,
        ...props
    },
    ref
) {
    const viewportWidth = useViewportWidth();
    const isMobile = viewportWidth < 768;
    const { isFullBoth, isFullLeft, isFullRight } = resolveContainerEdgeMode(edge);
    const isOneSidedEdge = isFullLeft || isFullRight;
    const isCardContainer = Boolean(card || asCard || useCard);

    const trackLength = resolveLength(size, 160) || `${DEFAULT_CONTAINER_SIZE_PX}px`;

    const maxWidth = resolveMaxWidthValue({
        size,
        fluid,
        isFullBoth,
    });

    const { stylePatch: positionStyle, overlayPlacement } = resolveContainerPositionStyle({
        padding,
        px,
        py,
        offsetX,
        offsetY,
        shift,
        overlay,
        overlayPosition,
        overlayOffset,
        isFullBoth,
        isFullLeft,
        isFullRight,
        mobileSafeShift,
        mobileSafePadding,
        mobileMaxPx,
        mobileSafePy,
        mobileMaxPy,
        isMobile,
        viewportWidth,
        size,
    });

    const resolvedZIndex = resolveLayerZIndex(
        layer,
        zIndex,
        overlayPlacement.enabled ? 30 : undefined
    );
    const radiusStyle = radius !== undefined && radius !== null && radius !== ''
        ? getShapeStyle('default', false, false, Number(radius))
        : {};

    const numericGap = toPx(gap, 0);
    const gapClass = numericGap === undefined && gap !== undefined
        ? resolvePreset(gap, {}, '')
        : '';

    const {
        contentClassName: customCardContentClassName = '',
        style: customCardStyle,
        variant: customCardVariant,
        color: customCardColor,
        radius: customCardRadius,
        cornerFrame: customCornerFrame,
        framePositions: customFramePositions,
        layer: customCardLayer,
        ...restCardProps
    } = cardProps || {};

    const mergedCardProps = {
        variant: variant ?? customCardVariant ?? 'soft',
        color: color ?? customCardColor ?? 'auto',
        radius: radius ?? customCardRadius ?? (isFullBoth ? 0 : 24),
        layer: customCardLayer ?? 'normal',
        ...(cornerFrame !== undefined || customCornerFrame !== undefined
            ? { cornerFrame: cornerFrame ?? customCornerFrame }
            : {}),
        ...(framePositions !== undefined || customFramePositions !== undefined
            ? { framePositions: framePositions ?? customFramePositions }
            : {}),
        ...restCardProps,
    };

    const innerBody = isCardContainer ? (
        <CustomCard
            {...mergedCardProps}
            contentClassName={cn(
                (numericGap !== undefined || gapClass) && 'flex flex-col',
                gapClass,
                customCardContentClassName
            )}
            style={{
                ...(numericGap !== undefined ? { gap: numericGap } : {}),
                ...(customCardStyle || {}),
            }}
        >
            {children}
        </CustomCard>
    ) : children;

    const fullBothStyle = (!overlayPlacement.enabled && isFullBoth) ? {
        maxWidth: '100vw',
        minWidth: '100vw',
        width: '100vw',
        marginLeft: 'calc(50% - 50vw)',
        marginRight: 'calc(50% - 50vw)',
        marginInline: 'calc(50% - 50vw)',
        paddingLeft: '0px',
        paddingRight: '0px',
    } : {};

    const oneSidedWidthExpr = `min(100vw, calc(50vw + (${trackLength} / 2)))`;
    const oneSidedStyle = (!overlayPlacement.enabled && isOneSidedEdge) ? {
        maxWidth: '100vw',
        width: oneSidedWidthExpr,
        position: 'relative',
        left: '50%',
        marginLeft: isFullLeft
            ? '-50vw'
            : `calc(-1 * min(50vw, (${trackLength} / 2)))`,
        marginRight: 0,
        marginInline: undefined,
    } : {};

    const hasExplicitSize = size !== undefined && size !== null && size !== '';

    return (
        <MantineContainer
            {...props}
            ref={ref}
            component={Component}
            fluid={fluid || isFullBoth || isOneSidedEdge || overlayPlacement.enabled}
            size="xl"
            data-slot="container"
            data-size={isFullBoth ? 'full-bleed' : (isFullLeft ? 'full-left' : (isFullRight ? 'full-right' : (fluid ? 'fluid' : maxWidth)))}
            data-edge={isFullBoth ? 'both' : (isFullLeft ? 'left' : (isFullRight ? 'right' : 'default'))}
            data-layer={layer}
            data-card={isCardContainer ? 'true' : undefined}
            data-overlay-position={overlayPlacement.enabled ? overlayPlacement.position : undefined}
            className={cn(
                overlayPlacement.enabled ? 'w-fit max-w-full min-w-0' : 'w-full min-w-0',
                isFullBoth && !overlayPlacement.enabled && 'max-w-none !px-0',
                isOneSidedEdge && !overlayPlacement.enabled && 'max-w-none',
                resolvedZIndex !== undefined && !overlayPlacement.enabled && 'relative',
                centered && !isFullBoth && !isOneSidedEdge && !overlayPlacement.enabled && 'mx-auto',
                !centered && !isOneSidedEdge && !isFullBoth && !overlayPlacement.enabled && '!mx-0',
                !isCardContainer && (numericGap !== undefined || gapClass) && 'flex flex-col',
                !isCardContainer && gapClass,
                className
            )}
            style={{
                maxWidth: overlayPlacement.enabled
                    ? (hasExplicitSize ? maxWidth : '100%')
                    : (isFullBoth ? '100vw' : (fluid ? '100%' : maxWidth)),
                width: overlayPlacement.enabled
                    ? (hasExplicitSize ? '100%' : 'fit-content')
                    : (isFullBoth ? '100vw' : '100%'),
                marginInline: overlayPlacement.enabled
                    ? 0
                    : (centered && !isFullBoth && !isOneSidedEdge ? undefined : (isFullBoth ? 'calc(50% - 50vw)' : 0)),
                ...positionStyle,
                ...oneSidedStyle,
                ...fullBothStyle,
                ...(!isCardContainer ? radiusStyle : {}),
                ...(resolvedZIndex !== undefined ? { zIndex: resolvedZIndex } : {}),
                ...(!isCardContainer && numericGap !== undefined ? { gap: numericGap } : {}),
                ...style,
            }}
        >
            {innerBody}
        </MantineContainer>
    );
});

Container.displayName = 'Container';

const Section = React.forwardRef(function Section(
    {
        children,
        id,
        as: Component = 'section',
        type = 'default',
        layout,
        layer,
        zIndex,
        asCard = false,
        cardProps = {},
        spacing = DEFAULT_SECTION_SPACING_PX,
        gap = DEFAULT_SECTION_GAP_PX,
        align = 'stretch',
        background,
        variant,
        gradientDirection = 'br',
        threeDSides = ['bottom'],
        threeDDepth = 4,
        threeDBevel = false,
        color = 'auto',
        bg,
        bgProps,
        bgOpacity = 0.75,
        bgClassName = '',
        bgStyle,
        image,
        imageOverlay = 0.5,
        imagePosition = 'center',
        imageFit = 'cover',
        radius,
        borderColor,
        borderWidth,
        height = 'auto',
        width = 'full',
        overflow = 'visible',
        container = false,
        containers,
        items,
        containerGap,
        containerSize = DEFAULT_CONTAINER_SIZE_PX,
        containerPadding = DEFAULT_CONTAINER_PADDING_PX,
        containerPx,
        containerPy,
        containerOffsetX,
        containerOffsetY,
        containerShift,
        mobileSafeShift = true,
        mobileSafePadding = true,
        mobileMaxPx,
        mobileSafePy = false,
        mobileMaxPy,
        containerFluid = false,
        containerClassName = '',
        centered = true,
        horizontalPadding = true,
        fullHeight = false,
        className = '',
        contentClassName = '',
        style,
        contentStyle,
        ...props
    },
    ref
) {
    const viewportWidth = useViewportWidth();
    const isMobile = viewportWidth < 768;
    const rawMode = String(layout ?? type ?? 'default').trim().toLowerCase();
    const edgeMode = EDGE_MODES.includes(rawMode) ? rawMode : 'default';
    const isCardMode = Boolean(asCard) || edgeMode === 'card';
    const isLeftBleed = edgeMode === 'left';
    const isRightBleed = edgeMode === 'right';
    const isPartialBleed = isLeftBleed || isRightBleed;

    const multiItems = Array.isArray(containers)
        ? containers
        : (Array.isArray(items) ? items : null);

    const {
        contentClassName: customCardContentClassName = '',
        style: customCardStyle,
        layer: cardLayer,
        zIndex: cardZIndex,
        ...restCardProps
    } = cardProps || {};

    const effectiveLayer = layer ?? cardLayer;
    const effectiveZIndex = resolveLayerZIndex(effectiveLayer, zIndex ?? cardZIndex);
    const contentLayerZIndex = effectiveZIndex !== undefined
        ? effectiveZIndex + 1
        : LAYER_Z_INDEX_MAP.below;

    const numericSpacing = toPx(spacing, 0);
    const spacingValue = numericSpacing !== undefined
        ? numericSpacing
        : (resolveLength(spacing, 0) ?? `${DEFAULT_SECTION_SPACING_PX}px`);

    const resolvedStackGap = containerGap !== undefined ? containerGap : gap;
    const numericGap = toPx(resolvedStackGap, 0);
    const gapValue = numericGap !== undefined
        ? numericGap
        : (resolveLength(resolvedStackGap, 0) ?? `${DEFAULT_SECTION_GAP_PX}px`);

    const alignClass = resolvePreset(align, SECTION_ALIGNMENTS, SECTION_ALIGNMENTS.stretch);
    const hasVariant = variant !== undefined && variant !== null && variant !== '';

    const isPresetBackground = typeof background === 'string' && Object.prototype.hasOwnProperty.call(SECTION_BACKGROUNDS, background);
    const legacyBackgroundClass = !hasVariant && isPresetBackground
        ? SECTION_BACKGROUNDS[background]
        : '';
    const legacyBackgroundStyle = !hasVariant && !isPresetBackground && background
        ? { backgroundColor: getStyleColorValue(background) }
        : {};

    const normalizedVariant = String(variant ?? 'default').toLowerCase();
    const supportedVariants = [
        'auto', 'default', 'filled', 'flat', 'soft', 'outlined', 'ghost',
        'gradient', '3d', 'duotone', 'holographic', 'glass', 'image', 'transparent',
    ];
    const safeVariant = supportedVariants.includes(normalizedVariant) ? normalizedVariant : 'default';

    const rawColor = String(color ?? 'auto').trim();
    const isAutoColor = !rawColor
        || rawColor.toLowerCase() === 'auto'
        || rawColor.toLowerCase() === 'default';
    const resolvedColor = isAutoColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(rawColor, COLORS[rawColor.toLowerCase()] ? rawColor.toLowerCase() : 'default');

    const isNeutralSurface = hasVariant && isAutoColor && ['auto', 'default'].includes(safeVariant);
    const effectiveVariant = isNeutralSurface
        ? 'default'
        : (['auto', 'default'].includes(safeVariant) ? 'filled' : safeVariant);

    const solidVariants = ['filled', 'flat', 'gradient', '3d', 'duotone', 'holographic'];
    const isSolidSurface = hasVariant && solidVariants.includes(effectiveVariant);

    let surfaceStyle = {};
    if (hasVariant) {
        if (effectiveVariant === 'transparent') {
            surfaceStyle = { backgroundColor: 'transparent' };
        } else if (effectiveVariant === 'image') {
            const safeImage = typeof image === 'string' ? image.trim() : '';
            const parsedOverlay = Number(imageOverlay);
            const alpha = Number.isFinite(parsedOverlay) ? Math.max(0, Math.min(0.95, parsedOverlay)) : 0.5;
            const overlayBaseHex = isAutoColor ? '#090D16' : resolvedColor;
            const overlayColor = hexToRgba(overlayBaseHex, alpha);
            const readableText = isAutoColor
                ? '#FFFFFF'
                : (alpha >= 0.45 ? getReadableTextColor(resolvedColor) : '#FFFFFF');

            surfaceStyle = safeImage
                ? {
                    backgroundColor: overlayBaseHex,
                    backgroundImage: `linear-gradient(${overlayColor}, ${overlayColor}), url("${safeImage}")`,
                    backgroundSize: imageFit || 'cover',
                    backgroundPosition: imagePosition || 'center',
                    backgroundRepeat: 'no-repeat',
                    color: readableText,
                }
                : {
                    backgroundColor: '#0F172A',
                    backgroundImage: 'linear-gradient(135deg, #1E293B 0%, #090D16 100%)',
                    color: '#FFFFFF',
                };
        } else if (!isNeutralSurface) {
            const generatedVariantStyle = getVariantColorStyle({
                variant: effectiveVariant,
                color: resolvedColor,
                gradientDirection,
                threeDSides,
                threeDDepth,
                threeDBevel,
            });

            if (isAutoColor && isSolidSurface && ['filled', 'flat'].includes(effectiveVariant)) {
                surfaceStyle = {
                    backgroundColor: 'var(--primary)',
                    backgroundImage: 'none',
                    borderColor: 'var(--primary)',
                    color: 'var(--primary-foreground)',
                };
            } else if (isSolidSurface) {
                const readableText = isAutoColor ? '#FFFFFF' : getReadableTextColor(resolvedColor);
                surfaceStyle = {
                    ...generatedVariantStyle,
                    color: readableText,
                };
            } else if (effectiveVariant === 'glass') {
                surfaceStyle = {
                    ...generatedVariantStyle,
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    color: 'var(--foreground)',
                };
            } else {
                surfaceStyle = {
                    ...generatedVariantStyle,
                    color: 'var(--foreground)',
                };
            }
        }
    }

    const shapeStyle = radius !== undefined && radius !== null && radius !== ''
        ? getShapeStyle('default', false, false, Number(radius))
        : {};

    const resolvedBorderColor = borderColor
        || (hasVariant && effectiveVariant === 'outlined' ? resolvedColor : undefined);
    const borderStyle = getBorderStyle({ borderColor: resolvedBorderColor, borderWidth });

    const heightClass = resolvePreset(height, SECTION_HEIGHTS, SECTION_HEIGHTS.auto);
    const widthClass = resolvePreset(width, SECTION_WIDTHS, SECTION_WIDTHS.full);
    const hasAnimatedBg = Boolean(bg && String(bg).trim() !== '');
    const overflowClass = hasAnimatedBg
        ? 'overflow-hidden'
        : (isPartialBleed
            ? 'overflow-x-clip'
            : resolvePreset(overflow, SECTION_OVERFLOW, SECTION_OVERFLOW.visible));

    const maxTrackWidth = resolveMaxWidthValue({
        size: containerSize,
        fluid: containerFluid,
        isFullBoth: false,
    });

    const { stylePatch: positionStyle } = resolveContainerPositionStyle({
        padding: horizontalPadding ? containerPadding : 0,
        px: horizontalPadding ? containerPx : 0,
        py: containerPy,
        offsetX: containerOffsetX,
        offsetY: containerOffsetY,
        shift: containerShift,
        mobileSafeShift,
        mobileSafePadding,
        mobileMaxPx,
        mobileSafePy,
        mobileMaxPy,
        isMobile,
        viewportWidth,
        size: containerSize,
    });

    const sectionStyle = {
        ...(fullHeight ? { minHeight: '100dvh' } : {}),
        paddingTop: spacingValue,
        paddingBottom: spacingValue,
        ...(isPartialBleed ? { paddingLeft: 0, paddingRight: 0 } : {}),
        ...legacyBackgroundStyle,
        ...surfaceStyle,
        ...shapeStyle,
        ...borderStyle,
        ...(effectiveZIndex !== undefined ? { zIndex: effectiveZIndex } : {}),
        ...style,
    };

    const innerGapStyle = {
        gap: gapValue,
        ...contentStyle,
    };

    const bodyNode = isCardMode ? (
        <CustomCard
            {...restCardProps}
            contentClassName={cn(
                contentClassName,
                customCardContentClassName
            )}
            style={{
                ...(customCardStyle || {}),
            }}
        >
            {children}
        </CustomCard>
    ) : children;

    let content;
    if (multiItems) {
        content = (
            <div
                data-slot="section-multi-containers"
                className={cn('flex w-full min-w-0 flex-col', alignClass, contentClassName)}
                style={{ ...innerGapStyle, zIndex: contentLayerZIndex }}
            >
                {multiItems.map((cfg, idx) => {
                    const {
                        key,
                        content: itemContent,
                        children: itemChildren,
                        size: itemSize,
                        padding: itemPadding = (horizontalPadding ? containerPadding : 0),
                        px: itemPx = (horizontalPadding ? containerPx : 0),
                        py: itemPy = containerPy,
                        offsetX: itemOffsetX = containerOffsetX,
                        offsetY: itemOffsetY = containerOffsetY,
                        shift: itemShift = containerShift,
                        overlay: itemOverlay,
                        overlayPosition: itemOverlayPosition,
                        overlayOffset: itemOverlayOffset,
                        fluid: itemFluid = containerFluid,
                        centered: itemCentered = centered,
                        className: itemClassName = '',
                        ...restItemProps
                    } = cfg || {};

                    const isItemOverlay = Boolean(
                        (itemOverlay && itemOverlay !== 'none')
                        || (itemOverlayPosition && itemOverlayPosition !== 'none')
                    );

                    return (
                        <Container
                            key={key ?? idx}
                            size={itemSize ?? (isItemOverlay ? undefined : containerSize)}
                            padding={itemPadding}
                            px={itemPx}
                            py={itemPy}
                            offsetX={itemOffsetX}
                            offsetY={itemOffsetY}
                            shift={itemShift}
                            overlay={itemOverlay}
                            overlayPosition={itemOverlayPosition}
                            overlayOffset={itemOverlayOffset}
                            mobileSafeShift={mobileSafeShift}
                            mobileSafePadding={mobileSafePadding}
                            mobileMaxPx={mobileMaxPx}
                            mobileSafePy={mobileSafePy}
                            mobileMaxPy={mobileMaxPy}
                            fluid={itemFluid}
                            centered={itemCentered}
                            className={cn(containerClassName, itemClassName)}
                            {...restItemProps}
                        >
                            {itemContent ?? itemChildren}
                        </Container>
                    );
                })}
                {bodyNode}
            </div>
        );
    } else if (isLeftBleed) {
        content = (
            <div
                data-slot="section-bleed-left"
                className={cn(
                    'relative flex w-full min-w-0',
                    centered ? 'justify-center' : 'justify-start'
                )}
                style={{ zIndex: contentLayerZIndex }}
            >
                <div
                    className={cn(
                        'flex w-full min-w-0 flex-col',
                        alignClass,
                        contentClassName,
                        containerClassName
                    )}
                    style={{
                        maxWidth: `min(100%, calc(${maxTrackWidth} + ((100vw - ${maxTrackWidth}) / 2)))`,
                        ...positionStyle,
                        ...innerGapStyle,
                    }}
                >
                    {bodyNode}
                </div>
            </div>
        );
    } else if (isRightBleed) {
        content = (
            <div
                data-slot="section-bleed-right"
                className={cn(
                    'relative flex w-full min-w-0',
                    centered ? 'justify-center' : 'justify-end'
                )}
                style={{ zIndex: contentLayerZIndex }}
            >
                <div
                    className={cn(
                        'flex w-full min-w-0 flex-col',
                        alignClass,
                        contentClassName,
                        containerClassName
                    )}
                    style={{
                        maxWidth: `min(100%, calc(${maxTrackWidth} + ((100vw - ${maxTrackWidth}) / 2)))`,
                        ...positionStyle,
                        ...innerGapStyle,
                    }}
                >
                    {bodyNode}
                </div>
            </div>
        );
    } else if (container) {
        const inheritedEdge = ['full', 'both', 'left', 'right'].includes(edgeMode) ? edgeMode : 'default';
        content = (
            <Container
                edge={inheritedEdge}
                size={containerSize}
                padding={horizontalPadding ? containerPadding : 0}
                px={horizontalPadding ? containerPx : 0}
                py={containerPy}
                offsetX={containerOffsetX}
                offsetY={containerOffsetY}
                shift={containerShift}
                mobileSafeShift={mobileSafeShift}
                mobileSafePadding={mobileSafePadding}
                mobileMaxPx={mobileMaxPx}
                mobileSafePy={mobileSafePy}
                mobileMaxPy={mobileMaxPy}
                fluid={containerFluid}
                centered={centered}
                className={cn('relative flex flex-col', alignClass, contentClassName, containerClassName)}
                style={{ ...innerGapStyle, zIndex: contentLayerZIndex }}
            >
                {bodyNode}
            </Container>
        );
    } else {
        content = (
            <div
                className={cn('flex w-full min-w-0 flex-col', alignClass, contentClassName)}
                style={{ ...innerGapStyle, zIndex: contentLayerZIndex }}
            >
                {bodyNode}
            </div>
        );
    }

    return (
        <Component
            {...props}
            ref={ref}
            id={id}
            data-slot="section"
            data-type={edgeMode}
            data-layout={edgeMode}
            data-layer={effectiveLayer}
            data-spacing={spacingValue}
            data-variant={hasVariant ? effectiveVariant : undefined}
            data-background={hasVariant ? effectiveVariant : background}
            className={cn(
                'relative isolate w-full min-w-0 transition-colors',
                fullHeight && 'min-h-screen supports-[height:100dvh]:min-h-dvh',
                legacyBackgroundClass,
                isNeutralSurface && 'border-neutral-200 bg-white text-neutral-900 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100',
                heightClass,
                widthClass,
                overflowClass,
                className
            )}
            style={sectionStyle}
        >
            {hasAnimatedBg && (
                <CustomCard
                    as="div"
                    variant="flat"
                    bg={bg}
                    bgProps={bgProps}
                    bgOpacity={bgOpacity}
                    bgClassName={bgClassName}
                    bgStyle={bgStyle}
                    width="full"
                    padding="p-0"
                    gap="gap-0"
                    className={cn(
                        'pointer-events-none absolute inset-0 z-0',
                        '!h-full !w-full !overflow-hidden',
                        '!rounded-none !border-0 !p-0 !shadow-none'
                    )}
                    contentClassName="!hidden"
                    aria-hidden="true"
                />
            )}
            {content}
        </Component>
    );
});

Section.displayName = 'Section';

export {
    Container,
    Section,
    DEFAULT_CONTAINER_SIZE_PX,
    DEFAULT_CONTAINER_PADDING_PX,
    DEFAULT_SECTION_SPACING_PX,
    DEFAULT_SECTION_GAP_PX,
    EDGE_MODES,
};

export default Container;
