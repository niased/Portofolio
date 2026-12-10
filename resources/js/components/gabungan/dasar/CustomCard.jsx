// CustomCard.jsx
// Flexible shared card surface with optional animated background, border animations,
// stack layers, shape presets, corner-frame decoration, visual effects, overlay anchoring, and automatic content containment.

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { CARD_WIDTHS, getCardLogic } from './CardLogic';
import { resolveOverlayPlacement } from '../theme/OverlayPosition';
import {
    getShadowEffectStyle,
    getShapeStyle,
    normalizeCornerFrame,
    getCornerFramePositionStyle,
    getCornerFrameLineStyle,
} from '../theme/Style';
import Icon from '@/components/gabungan/dasar/Icon';
import { BackgroundLayer, getBackgroundComponent } from '@/components/reactbit/backgrounds/BackgroundRegistry';
import { AnimationLayer, getAnimationComponent } from '@/components/reactbit/animasi/AnimationRegistry';
import { Container } from '@/components/gabungan/layouts/Layout';

const toFiniteNumber = (value, fallback = 0) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
};

function resolveShift(shift) {
    if (!shift || typeof shift !== 'object') {
        return { x: 0, y: 0 };
    }
    return {
        x: toFiniteNumber(shift.x, 0),
        y: toFiniteNumber(shift.y, 0),
    };
}

function useIsMobileViewport(breakpoint = 768) {
    const [isMobile, setIsMobile] = useState(() => {
        if (typeof window === 'undefined') return false;
        return window.innerWidth < breakpoint;
    });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const handleResize = () => {
            setIsMobile(window.innerWidth < breakpoint);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [breakpoint]);

    return isMobile;
}

function combineTranslateTransform(existingTransform, shiftTransform) {
    if (!shiftTransform) return existingTransform;
    return existingTransform ? `${shiftTransform} ${existingTransform}` : shiftTransform;
}

const SMOOTH_EDGE_STYLE = {
    backgroundClip: 'padding-box',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
};

export default function CustomCard({
    children,
    variant = 'auto',
    threeDSides,
    threeDDepth = 4,
    threeDBevel = false,
    effect = 'none',
    effectColor,
    effectOpacity,
    effectOffsetX,
    effectOffsetY,
    effectBlur,
    effectSpread,
    bg = 'none',
    bgProps = {},
    bgOpacity = 1,
    bgClassName = '',
    bgStyle = {},
    anim = 'none',
    animProps = {},
    animOpacity = 1,
    animClassName = '',
    animStyle = {},
    color = 'auto',
    gradientDirection = 'b',
    shape = 'default',
    radius = 16,
    borderEnabled,
    borderColor = 'var(--border)',
    borderWidth = 1,
    borderStyle = 'solid',
    image,
    imageAlt = '',
    imageEnabled = false,
    imagePosition = 'top',
    imageFit = 'cover',
    imageSize = 180,
    flipHorizontal = false,
    flipVertical = false,
    stackShape = shape,
    stackFlipHorizontal,
    stackFlipVertical,
    stackColor,
    stackBorderColor,
    stackBorderWidth,
    width = 'full',
    layer = 'normal',
    overflow = 'hidden',
    mobileAutoContainer = true,
    mobileContainerProps = {},
    escapeContainer = false,
    portalTarget,
    stack = false,
    stackDepth = 3,
    stackOffset = 8,
    stackRotate = 0,
    stackTranslateX = 0,
    stackTranslateY = 0,
    stackOpacity = 0.75,
    shift,
    overlay,
    overlayPosition = 'none',
    overlayOffset = 16,
    padding = 20,
    gap = 12,
    className = '',
    contentClassName = '',
    surfaceClassName: surfaceClassNameOverride = '',
    stackClassName = '',
    cornerFrame = false,
    style,
    as: Component = 'div',
    ...props
}) {
    const isMobile = useIsMobileViewport(768);
    const { x: rawShiftX, y: rawShiftY } = resolveShift(shift);
    const overlayPlacement = resolveOverlayPlacement({
        overlay,
        overlayPosition,
        overlayOffset,
        shiftX: rawShiftX,
        shiftY: rawShiftY,
    });

    // Jika mode overlay aktif, jangan bungkus ulang dengan Container mobile penuh
    // agar kartu tetap mengambang sesuai posisi overlay di dalam kotak pembungkusnya.
    const shouldWrapMobileContainer = Boolean(
        mobileAutoContainer && isMobile && !escapeContainer && !overlayPlacement.enabled
    );

    const isAnimatedBackground = Boolean(getBackgroundComponent(bg));
    const isAnimatedBorder = Boolean(getAnimationComponent(anim)) && anim !== 'none';
    const isVisibleOverflow = overflow === 'visible';
    const showImage = Boolean(imageEnabled || image);
    const safeImagePosition = ['top', 'left', 'right'].includes(imagePosition) ? imagePosition : 'top';
    const safeImageSize = Math.min(320, Math.max(80, toFiniteNumber(imageSize, 180)));
    const safeImageFit = ['cover', 'contain', 'fill'].includes(imageFit) ? imageFit : 'cover';
    const imageBorderRadius = shape === 'default' ? `${Math.max(0, toFiniteNumber(radius, 16))}px` : '12px';
    const imageElement = showImage ? (
        <div
            className={cn('shrink-0 overflow-hidden', safeImagePosition === 'top' ? 'w-full' : 'max-w-full self-start')}
            style={{
                ...SMOOTH_EDGE_STYLE,
                transform: 'translateZ(0)',
                height: `${safeImageSize}px`,
                width: safeImagePosition === 'top' ? '100%' : `${Math.min(220, safeImageSize)}px`,
                borderRadius: imageBorderRadius,
            }}
        >
            {image ? (
                <img src={image} alt={imageAlt || ''} loading="lazy" className="block h-full w-full" style={{ objectFit: safeImageFit }} />
            ) : (
                <div className="grid h-full w-full place-items-center bg-neutral-100 px-4 text-center text-xs text-neutral-500 dark:bg-white/[0.06] dark:text-neutral-400">
                    Tambahkan URL gambar di Customize component
                </div>
            )}
        </div>
    ) : null;

    const {
        surfaceClassName,
        contentColorClassName,
        surfaceStyle,
        contentStyle,
        shapeStyle,
        contentPaddingStyle,
        contentPaddingClassName,
        contentGapStyle,
        contentGapClassName,
        effectStyle,
        layerClassName,
    } = getCardLogic({
        variant,
        color,
        gradientDirection,
        threeDSides,
        threeDDepth,
        threeDBevel,
        shape,
        radius: shape === 'default' ? radius : undefined,
        borderEnabled,
        borderColor,
        borderWidth,
        borderStyle,
        flipHorizontal,
        flipVertical,
        effect,
        effectColor,
        layer,
        padding,
        gap,
    });

    const parsedBorderRadius = (() => {
        if (typeof radius === 'number' && Number.isFinite(radius)) return radius;
        if (typeof shapeStyle?.borderRadius === 'string') {
            const firstToken = shapeStyle.borderRadius.trim().split(/\s+/)[0];
            const numeric = parseFloat(firstToken);
            if (Number.isFinite(numeric)) {
                return firstToken.endsWith('rem') || firstToken.endsWith('em') ? numeric * 16 : numeric;
            }
        }
        return 16;
    })();

    const stackShapeStyle = getShapeStyle(
        stackShape,
        stackFlipHorizontal ?? flipHorizontal,
        stackFlipVertical ?? flipVertical,
        shape === 'default' && stackShape === 'default' ? radius : undefined
    );
    const effectiveWidth = overlayPlacement.enabled && width === 'full' ? 'fit' : width;
    const widthClass = CARD_WIDTHS[effectiveWidth] || CARD_WIDTHS.full;
    const minWidthClass = effectiveWidth === 'auto' || effectiveWidth === 'fit'
        ? 'min-w-[min(100%,180px)]'
        : 'min-w-0';
    const depth = stack ? Math.min(5, Math.max(1, Math.floor(toFiniteNumber(stackDepth, 1)))) : 0;
    const offset = Math.max(0, toFiniteNumber(stackOffset, 0));
    const rotate = toFiniteNumber(stackRotate, 0);
    const translateX = toFiniteNumber(stackTranslateX, 0);
    const translateY = toFiniteNumber(stackTranslateY, 0);
    const opacityBase = Math.max(0, Math.min(1, toFiniteNumber(stackOpacity, 0.75)));
    const shiftX = shouldWrapMobileContainer ? 0 : rawShiftX;
    const shiftY = shouldWrapMobileContainer ? Math.max(-80, Math.min(80, rawShiftY)) : rawShiftY;
    const cornerFrameConfig = normalizeCornerFrame(cornerFrame);
    const shadowEffectStyle = getShadowEffectStyle({
        effect,
        effectColor,
        effectOpacity,
        effectOffsetX,
        effectOffsetY,
        effectBlur,
        effectSpread,
    });

    const rootShapeStyle = shapeStyle?.borderRadius
        ? { borderRadius: shapeStyle.borderRadius }
        : {};

    const resolvedTransform = overlayPlacement.enabled
        ? overlayPlacement.translateTransform
        : ((shiftX || shiftY) ? `translate3d(${shiftX}px, ${shiftY}px, 0)` : '');

    const mergedRootStyle = {
        ...rootShapeStyle,
        ...contentStyle,
        ...(overlayPlacement.enabled && !isAnimatedBorder ? overlayPlacement.style : {}),
        ...style,
        ...(shouldWrapMobileContainer ? { width: '100%', maxWidth: '100%' } : {}),
        transform: combineTranslateTransform(style?.transform, resolvedTransform),
    };

    const contentWrapperStyle = isVisibleOverflow
        ? contentPaddingStyle
        : {
            ...shapeStyle,
            ...contentPaddingStyle,
        };

    const cardElement = (
        <Component
            {...props}
            data-slot="custom-card"
            data-variant={variant}
            data-color={typeof color === 'string' ? color : 'auto'}
            data-stacked={stack ? 'true' : 'false'}
            data-escaped={escapeContainer ? 'true' : 'false'}
            data-mobile-contained={shouldWrapMobileContainer ? 'true' : 'false'}
            data-overlay-position={overlayPlacement.enabled ? overlayPlacement.position : undefined}
            className={cn(
                'relative isolate flex min-w-0 max-w-full flex-col antialiased',
                overlayPlacement.enabled && !isAnimatedBorder && 'z-30',
                isVisibleOverflow && 'overflow-visible',
                minWidthClass,
                shouldWrapMobileContainer ? 'w-full' : (isAnimatedBorder ? 'w-full' : widthClass),
                contentColorClassName,
                isAnimatedBorder ? '' : layerClassName,
                className
            )}
            style={mergedRootStyle}
        >
            {isAnimatedBackground && (
                <BackgroundLayer
                    bg={bg}
                    bgProps={bgProps}
                    opacity={bgOpacity}
                    className={bgClassName}
                    style={bgStyle}
                    shapeStyle={shapeStyle}
                />
            )}

            {depth > 0 && Array.from({ length: depth }, (_, index) => {
                const distance = (depth - index) * offset;
                const opacity = Math.max(0.2, Math.min(1, opacityBase - index * 0.12));

                return (
                    <div
                        key={`card-layer-${index}`}
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0 z-[-1] border shadow-none',
                            surfaceClassName,
                            stackClassName
                        )}
                        style={{
                            ...SMOOTH_EDGE_STYLE,
                            ...stackShapeStyle,
                            ...surfaceStyle,
                            ...(stackColor !== undefined ? { backgroundColor: stackColor, backgroundImage: 'none' } : {}),
                            ...(stackBorderColor !== undefined ? { borderColor: stackBorderColor } : {}),
                            ...(stackBorderWidth !== undefined ? {
                                borderWidth: `${Math.max(0, toFiniteNumber(stackBorderWidth, 0))}px`,
                                borderStyle: toFiniteNumber(stackBorderWidth, 0) > 0 ? 'solid' : 'none',
                            } : {}),
                            transform: `translate3d(${distance + translateX}px, ${distance + translateY}px, 0) rotate(${rotate}deg)`,
                            transformOrigin: 'center center',
                            opacity,
                        }}
                    />
                );
            })}

            <div
                aria-hidden="true"
                className={cn(
                    'pointer-events-none absolute inset-0 z-[1]',
                    surfaceClassName,
                    surfaceClassNameOverride
                )}
                style={isAnimatedBackground
                    ? {
                        ...SMOOTH_EDGE_STYLE,
                        ...shapeStyle,
                        ...surfaceStyle,
                        backgroundColor: 'transparent',
                        backgroundImage: 'none',
                        ...(borderEnabled === true ? {} : { borderWidth: '0px', borderStyle: 'none' }),
                        transform: 'translateZ(0)',
                    }
                    : {
                        ...SMOOTH_EDGE_STYLE,
                        ...shapeStyle,
                        ...surfaceStyle,
                        transform: 'translateZ(0)',
                    }
                }
            />

            {cornerFrameConfig.enabled && cornerFrameConfig.positions.length > 0 && (
                <div
                    aria-hidden="true"
                    className={cn('pointer-events-none absolute inset-0 z-[3]', cornerFrameConfig.className)}
                    style={{ ...shapeStyle, overflow: 'visible' }}
                >
                    {cornerFrameConfig.positions.map(position => {
                        const positionOptions = cornerFrameConfig.positionOptions?.[position] || {};
                        const marker = positionOptions.marker ?? cornerFrameConfig.marker;
                        const icon = positionOptions.icon ?? cornerFrameConfig.icon;
                        const frameColor = positionOptions.color ?? cornerFrameConfig.color;
                        const size = positionOptions.size ?? cornerFrameConfig.size;
                        const opacity = positionOptions.opacity ?? 1;
                        const lineEnabled = cornerFrameConfig.line && positionOptions.line !== false;
                        const lineLength = positionOptions.lineLength ?? cornerFrameConfig.lineLength;
                        const thickness = positionOptions.thickness ?? cornerFrameConfig.thickness;
                        const positionStyle = getCornerFramePositionStyle(
                            position,
                            positionOptions.offset ?? cornerFrameConfig.offset,
                            cornerFrameConfig.positionOptions
                        );
                        const isCorner =
                            position.includes('-') &&
                            !position.endsWith('-center') &&
                            !position.startsWith('left-') &&
                            !position.startsWith('right-');
                        const lineStyle = getCornerFrameLineStyle(position, {
                            style: cornerFrameConfig.style,
                            color: frameColor,
                            thickness,
                            lineLength,
                        });
                        const markerStyle = {
                            position: 'absolute',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: marker === 'icon' ? `${size}px` : marker === 'none' ? '0px' : `${Math.max(4, size / 3)}px`,
                            height: marker === 'icon' ? `${size}px` : marker === 'none' ? '0px' : `${Math.max(4, size / 3)}px`,
                            color: frameColor,
                            opacity,
                            backgroundColor: marker === 'dot' ? frameColor : 'transparent',
                            pointerEvents: 'none',
                        };

                        return (
                            <React.Fragment key={`corner-frame-${position}`}>
                                {lineEnabled && (
                                    isCorner ? (
                                        <span
                                            style={{
                                                ...positionStyle,
                                                position: 'absolute',
                                                width: `${lineLength}px`,
                                                height: `${lineLength}px`,
                                                borderTop: position.startsWith('top-') ? `${thickness}px solid ${frameColor}` : 'none',
                                                borderBottom: position.startsWith('bottom-') ? `${thickness}px solid ${frameColor}` : 'none',
                                                borderLeft: position.endsWith('-left') ? `${thickness}px solid ${frameColor}` : 'none',
                                                borderRight: position.endsWith('-right') ? `${thickness}px solid ${frameColor}` : 'none',
                                                boxSizing: 'border-box',
                                                opacity,
                                                pointerEvents: 'none',
                                            }}
                                        />
                                    ) : (
                                        <span
                                            style={{
                                                ...positionStyle,
                                                ...lineStyle,
                                                opacity,
                                                transform: 'translate(-50%, -50%)',
                                            }}
                                        />
                                    )
                                )}
                                {marker !== 'none' && (
                                    <span
                                        style={{
                                            ...positionStyle,
                                            ...markerStyle,
                                            borderRadius: marker === 'dot' ? '9999px' : '0',
                                            transform: `${positionStyle.transform || ''}${marker === 'diamond' ? ' rotate(45deg)' : ''}`,
                                        }}
                                    >
                                        {marker === 'icon' && icon && (
                                            <Icon name={icon} size={size} fill={frameColor} />
                                        )}
                                    </span>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            )}

            <div
                className={cn(
                    'relative z-10 flex w-full min-w-0 max-w-full flex-1 flex-col',
                    isVisibleOverflow ? 'overflow-visible' : 'overflow-hidden',
                    contentPaddingClassName
                )}
                style={contentWrapperStyle}
            >
                <div
                    className={cn(
                        'flex w-full min-w-0 max-w-full flex-1 flex-col break-normal [&_[data-slot=icon]]:shrink-0 [&_svg]:shrink-0',
                        showImage && safeImagePosition !== 'top' ? 'flex-row items-start' : 'flex-col',
                        contentGapClassName,
                        contentClassName
                    )}
                    style={{
                        ...contentStyle,
                        ...contentGapStyle,
                    }}
                >
                    {showImage && safeImagePosition === 'top' && imageElement}
                    {showImage && safeImagePosition === 'left' && imageElement}
                    {showImage ? (
                        <div
                            className={cn(
                                'flex w-full min-w-0 max-w-full flex-1 flex-col break-normal',
                                contentGapClassName
                            )}
                            style={contentGapStyle}
                        >
                            {children}
                        </div>
                    ) : children}
                    {showImage && safeImagePosition === 'right' && imageElement}
                </div>
            </div>

            {effect !== 'none' && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20"
                    style={{
                        ...SMOOTH_EDGE_STYLE,
                        transform: 'translateZ(0)',
                        ...shapeStyle,
                        ...effectStyle,
                        ...shadowEffectStyle,
                    }}
                />
            )}
        </Component>
    );

    const renderedCard = isAnimatedBorder ? (
        <AnimationLayer
            animation={anim}
            animProps={animProps}
            opacity={animOpacity}
            borderRadius={parsedBorderRadius}
            fullWidth={shouldWrapMobileContainer ? true : effectiveWidth === 'full'}
            className={cn(
                overlayPlacement.enabled && 'z-30',
                shouldWrapMobileContainer ? 'w-full max-w-full' : widthClass,
                layerClassName,
                className,
                animClassName
            )}
            style={{
                ...(overlayPlacement.enabled ? overlayPlacement.style : {}),
                ...animStyle,
            }}
        >
            {cardElement}
        </AnimationLayer>
    ) : cardElement;

    const mobileWrappedCard = shouldWrapMobileContainer ? (
        <Container
            padding={12}
            mobileSafeShift
            {...mobileContainerProps}
            className={cn('w-full max-w-full min-w-0', mobileContainerProps?.className)}
        >
            {renderedCard}
        </Container>
    ) : renderedCard;

    if (escapeContainer && typeof document !== 'undefined') {
        const target = portalTarget || document.body;
        if (target) {
            return createPortal(mobileWrappedCard, target);
        }
    }

    return mobileWrappedCard;
}
