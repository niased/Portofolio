import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getButtonLogic } from './ButtonLogic';
import { resolveOverlayPlacement } from '../theme/OverlayPosition';
import {
    getShadowEffectStyle,
    normalizeCornerFrame,
    getCornerFramePositionStyle,
    getCornerFrameLineStyle,
} from '../theme/Style';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import { BackgroundLayer, getBackgroundComponent } from '@/components/reactbit/backgrounds/BackgroundRegistry';
import { AnimationLayer, getAnimationComponent } from '@/components/reactbit/animasi/AnimationRegistry';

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

export default function Button({
    children,
    variant = 'auto',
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
    textColor,
    gradient = false,
    gradientDirection = 'b',
    size = 40,
    shape = 'default',
    radius,
    borderEnabled = false,
    borderColor = '#FFFFFF',
    borderWidth = 1,
    borderStyle = 'solid',
    flipHorizontal = false,
    flipVertical = false,
    width = 'full',
    layer = 'normal',
    attached = 'none',
    shift,
    overlay,
    overlayPosition = 'none',
    overlayOffset = 16,
    hover = false,
    selected = false,
    disabled = false,
    loading = false,
    loadingLabel = 'Loading',
    typographyProps = {},
    className = '',
    style = {},
    cornerFrame = false,
    frameStyle,
    frameLine,
    framePositions,
    frameMarker,
    frameIcon,
    frameSize,
    frameOffset,
    frameLineLength,
    frameThickness,
    frameColor,
    frameOpacity,
    onClick,
    type = 'button',
    as: Component = 'button',
    tabIndex,
    ...props
}) {
    const wrapperRef = useRef(null);
    const [hitbox, setHitbox] = useState(null);
    const isAnimatedBackground = Boolean(getBackgroundComponent(bg));
    const isAnimatedBorder = Boolean(getAnimationComponent(anim)) && anim !== 'none';

    const mergedCornerFrameInput = (() => {
        if (!cornerFrame) return false;
        const baseObj = typeof cornerFrame === 'object' ? { ...cornerFrame } : {};
        if (frameStyle !== undefined && baseObj.style === undefined) baseObj.style = frameStyle;
        if (frameLine !== undefined && baseObj.line === undefined) baseObj.line = frameLine;
        if (framePositions !== undefined && baseObj.positions === undefined) baseObj.positions = framePositions;
        if (frameMarker !== undefined && baseObj.marker === undefined) baseObj.marker = frameMarker;
        if (frameIcon !== undefined && baseObj.icon === undefined) baseObj.icon = frameIcon;
        if (frameSize !== undefined && baseObj.size === undefined) baseObj.size = frameSize;
        if (frameOffset !== undefined && baseObj.offset === undefined) baseObj.offset = frameOffset;
        if (frameLineLength !== undefined && baseObj.lineLength === undefined) baseObj.lineLength = frameLineLength;
        if (frameThickness !== undefined && baseObj.thickness === undefined) baseObj.thickness = frameThickness;
        if (frameColor !== undefined && baseObj.color === undefined) baseObj.color = frameColor;
        if (frameOpacity !== undefined && baseObj.opacity === undefined) baseObj.opacity = frameOpacity;
        if (baseObj.frameColor !== undefined && baseObj.color === undefined) baseObj.color = baseObj.frameColor;
        if (baseObj.frameIcon !== undefined && baseObj.icon === undefined) baseObj.icon = baseObj.frameIcon;
        if (baseObj.frameMarker !== undefined && baseObj.marker === undefined) baseObj.marker = baseObj.frameMarker;
        if (baseObj.frameSize !== undefined && baseObj.size === undefined) baseObj.size = baseObj.frameSize;
        if (baseObj.frameOffset !== undefined && baseObj.offset === undefined) baseObj.offset = baseObj.frameOffset;
        if (baseObj.frameLine !== undefined && baseObj.line === undefined) baseObj.line = baseObj.frameLine;
        if (baseObj.frameLineLength !== undefined && baseObj.lineLength === undefined) baseObj.lineLength = baseObj.frameLineLength;
        if (baseObj.frameThickness !== undefined && baseObj.thickness === undefined) baseObj.thickness = baseObj.frameThickness;
        if (baseObj.frameStyle !== undefined && baseObj.style === undefined) baseObj.style = baseObj.frameStyle;
        if (baseObj.framePositions !== undefined && baseObj.positions === undefined) baseObj.positions = baseObj.framePositions;
        if (baseObj.frameOpacity !== undefined && baseObj.opacity === undefined) baseObj.opacity = baseObj.frameOpacity;
        return Object.keys(baseObj).length > 0 ? baseObj : true;
    })();

    const cornerFrameConfig = normalizeCornerFrame(mergedCornerFrameInput);
    const isUnavailable = disabled || loading;
    const { x: shiftX, y: shiftY } = resolveShift(shift);
    const overlayPlacement = resolveOverlayPlacement({
        overlay,
        overlayPosition,
        overlayOffset,
        shiftX,
        shiftY,
    });

    useEffect(() => {
        if (layer !== 'behind' || typeof window === 'undefined') {
            setHitbox(null);
            return undefined;
        }

        const updateHitbox = () => {
            const element = wrapperRef.current;
            if (!element) return;
            const rect = element.getBoundingClientRect();
            setHitbox({ top: rect.top, left: rect.left, width: rect.width, height: rect.height });
        };

        updateHitbox();
        window.addEventListener('resize', updateHitbox);
        window.addEventListener('scroll', updateHitbox, true);
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateHitbox) : null;
        if (observer && wrapperRef.current) observer.observe(wrapperRef.current);

        return () => {
            window.removeEventListener('resize', updateHitbox);
            window.removeEventListener('scroll', updateHitbox, true);
            observer?.disconnect();
        };
    }, [layer, children, className, shiftX, shiftY, overlayPlacement.enabled, overlayPlacement.position]);

    const logic = getButtonLogic({
        variant,
        effect,
        effectColor,
        color,
        gradient,
        gradientDirection,
        size,
        shape,
        radius,
        flipHorizontal,
        flipVertical,
        width: overlayPlacement.enabled && width === 'full' ? 'fit' : width,
        layer,
        attached,
        hover,
        selected,
        disabled,
        loading,
        isAnimatedBackground,
        onClick,
    });

    const shadowEffectStyle = getShadowEffectStyle({
        effect,
        effectColor,
        effectOpacity,
        effectOffsetX,
        effectOffsetY,
        effectBlur,
        effectSpread,
    });

    const normalizedBorderWidth = Math.max(0, Number(borderWidth) || 0);
    const customBorderStyle = borderEnabled ? {
        borderColor: borderColor || '#FFFFFF',
        borderWidth: `${normalizedBorderWidth}px`,
        borderStyle: normalizedBorderWidth === 0 ? 'none' : borderStyle,
        boxSizing: 'border-box',
    } : {};

    const {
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
        cursorClass,
        contentClass,
        shapeStyle,
        customEffectStyle,
        variantColorStyle,
    } = logic;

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

    const hasExplicitTypographyScale = Boolean(
        typographyProps?.fontFamily ||
        typographyProps?.size ||
        typographyProps?.weight ||
        typographyProps?.leading
    );

    const resolvedTextColor = textColor ?? typographyProps?.color;

    const renderButtonContent = (node) => {
        if (typeof node === 'string' || typeof node === 'number') {
            return (
                <Typography
                    as="span"
                    variant="span"
                    color={resolvedTextColor ?? 'inherit'}
                    inherit={!hasExplicitTypographyScale}
                    {...typographyProps}
                >
                    {node}
                </Typography>
            );
        }

        if (Array.isArray(node)) {
            return node.map((child, index) => (
                <React.Fragment key={`btn-content-${index}`}>
                    {renderButtonContent(child)}
                </React.Fragment>
            ));
        }

        if (React.isValidElement(node)) {
            if (node.type === Typography) {
                return React.cloneElement(node, {
                    as: node.props.as || 'span',
                    variant: node.props.variant || 'span',
                    color: node.props.color ?? resolvedTextColor ?? 'inherit',
                });
            }

            if (node.props?.children !== undefined) {
                return React.cloneElement(node, {
                    style: resolvedTextColor ? { color: resolvedTextColor, ...node.props.style } : node.props.style,
                    children: renderButtonContent(node.props.children),
                });
            }
        }

        return node;
    };

    const hasShadowEffect = Boolean(shadowEffectStyle.boxShadow);
    const buttonClassName = [
        (hasShadowEffect || isAnimatedBackground || cornerFrameConfig.enabled) && 'relative isolate',
        overlayPlacement.enabled && !isAnimatedBorder && 'z-30',
        isAnimatedBorder ? 'w-full' : widthClass,
        variantClass,
        effectClass,
        colorClass,
        effectColorClass,
        customEffectClass,
        sizeClass,
        attachedClass,
        isAnimatedBorder ? '' : layerClass,
        interactiveClass,
        selectedClass,
        disabledClass,
        cursorClass,
        contentClass,
        className,
    ].filter(Boolean).join(' ');

    const shiftTransform = overlayPlacement.enabled
        ? overlayPlacement.translateTransform
        : ((shiftX || shiftY) ? `translate3d(${shiftX}px, ${shiftY}px, 0)` : '');
    const compositeTransform = [shiftTransform, style?.transform, 'translateZ(0)'].filter(Boolean).join(' ');

    const buttonElement = (
        <Component
            type={Component === 'button' ? type : undefined}
            data-overlay-position={overlayPlacement.enabled ? overlayPlacement.position : undefined}
            onClick={isUnavailable ? undefined : onClick}
            disabled={Component === 'button' ? isUnavailable : undefined}
            aria-disabled={isUnavailable || undefined}
            aria-busy={loading || undefined}
            aria-label={loading ? loadingLabel : props['aria-label']}
            tabIndex={isUnavailable && Component !== 'button' ? -1 : tabIndex}
            style={{
                backgroundClip: 'padding-box',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                ...sizeStyle,
                ...shapeStyle,
                ...customEffectStyle,
                ...variantColorStyle,
                ...customBorderStyle,
                ...(resolvedTextColor ? { color: resolvedTextColor } : {}),
                ...(overlayPlacement.enabled && !isAnimatedBorder ? overlayPlacement.style : {}),
                ...style,
                transform: compositeTransform,
                ...(isAnimatedBackground ? {
                    backgroundColor: 'transparent',
                    backgroundImage: 'none',
                    ...(borderEnabled ? {} : { borderWidth: 0 }),
                } : {}),
            }}
            className={buttonClassName}
            {...props}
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

            {cornerFrameConfig.enabled && cornerFrameConfig.positions.length > 0 && (
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-[15] ${cornerFrameConfig.className || ''}`}
                    style={{ ...shapeStyle, overflow: 'visible' }}
                >
                    {cornerFrameConfig.positions.map(position => {
                        const positionOptions = cornerFrameConfig.positionOptions?.[position] || {};
                        const positionConfig = {
                            ...cornerFrameConfig,
                            ...positionOptions,
                            color: positionOptions.color ?? cornerFrameConfig.color,
                            size: positionOptions.size ?? cornerFrameConfig.size,
                            marker: positionOptions.marker ?? cornerFrameConfig.marker,
                            icon: positionOptions.icon ?? cornerFrameConfig.icon,
                            line: positionOptions.line ?? cornerFrameConfig.line,
                            thickness: positionOptions.thickness ?? cornerFrameConfig.thickness,
                            lineLength: positionOptions.lineLength ?? cornerFrameConfig.lineLength,
                        };
                        const positionStyle = getCornerFramePositionStyle(
                            position,
                            positionOptions.offset ?? cornerFrameConfig.offset,
                            cornerFrameConfig.positionOptions,
                        );
                        const isCorner = position.includes('-') && !position.endsWith('-center') && !position.startsWith('left-') && !position.startsWith('right-');
                        const lineStyle = getCornerFrameLineStyle(position, {
                            style: positionConfig.style,
                            color: positionConfig.color,
                            thickness: positionConfig.thickness,
                            lineLength: positionConfig.lineLength,
                        });

                        return (
                            <React.Fragment key={`button-corner-frame-${position}`}>
                                {positionConfig.line && (
                                    isCorner ? (
                                        <span
                                            style={{
                                                ...positionStyle,
                                                position: 'absolute',
                                                width: `${positionConfig.lineLength}px`,
                                                height: `${positionConfig.lineLength}px`,
                                                borderTop: position.startsWith('top-') ? `${positionConfig.thickness}px solid ${positionConfig.color}` : 'none',
                                                borderBottom: position.startsWith('bottom-') ? `${positionConfig.thickness}px solid ${positionConfig.color}` : 'none',
                                                borderLeft: position.endsWith('-left') ? `${positionConfig.thickness}px solid ${positionConfig.color}` : 'none',
                                                borderRight: position.endsWith('-right') ? `${positionConfig.thickness}px solid ${positionConfig.color}` : 'none',
                                                boxSizing: 'border-box',
                                                opacity: positionConfig.opacity ?? 1,
                                                pointerEvents: 'none',
                                            }}
                                        />
                                    ) : (
                                        <span
                                            style={{
                                                ...positionStyle,
                                                ...lineStyle,
                                                transform: 'translate(-50%, -50%)',
                                                opacity: positionConfig.opacity ?? 1,
                                            }}
                                        />
                                    )
                                )}
                                {positionConfig.marker !== 'none' && (
                                    <span
                                        style={{
                                            ...positionStyle,
                                            position: 'absolute',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: positionConfig.marker === 'icon' ? `${positionConfig.size}px` : `${Math.max(4, positionConfig.size / 3)}px`,
                                            height: positionConfig.marker === 'icon' ? `${positionConfig.size}px` : `${Math.max(4, positionConfig.size / 3)}px`,
                                            color: positionConfig.color,
                                            backgroundColor: positionConfig.marker === 'dot' ? positionConfig.color : 'transparent',
                                            borderRadius: positionConfig.marker === 'dot' ? '9999px' : '0',
                                            transform: `${positionStyle.transform || ''}${positionConfig.marker === 'diamond' ? ' rotate(45deg)' : ''}`,
                                            opacity: positionConfig.opacity ?? 1,
                                            pointerEvents: 'none',
                                        }}
                                    >
                                        {positionConfig.marker === 'icon' && positionConfig.icon && (
                                            <Icon name={positionConfig.icon} size={positionConfig.size} fill={positionConfig.color} />
                                        )}
                                    </span>
                                )}
                            </React.Fragment>
                        );
                    })}
                </span>
            )}

            {hasShadowEffect && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-transparent"
                    style={{ ...shapeStyle, ...shadowEffectStyle }}
                />
            )}

            <span
                className="relative z-20 inline-flex items-center justify-center gap-2"
                style={resolvedTextColor ? { color: resolvedTextColor } : undefined}
            >
                {loading && (
                    <span
                        aria-hidden="true"
                        title={loadingLabel}
                        className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent"
                    />
                )}
                {renderButtonContent(children)}
            </span>
        </Component>
    );

    const animatedButton = isAnimatedBorder ? (
        <AnimationLayer
            animation={anim}
            animProps={animProps}
            opacity={animOpacity}
            borderRadius={parsedBorderRadius}
            fullWidth={!overlayPlacement.enabled && width === 'full'}
            className={[
                overlayPlacement.enabled && 'z-30',
                widthClass,
                layerClass,
                animClassName,
            ].filter(Boolean).join(' ')}
            style={{
                ...(overlayPlacement.enabled ? overlayPlacement.style : {}),
                ...animStyle,
            }}
        >
            {buttonElement}
        </AnimationLayer>
    ) : buttonElement;

    const wrappedButton = layer === 'behind'
        ? <span ref={wrapperRef} className="relative isolate z-[-1] inline-flex">{animatedButton}</span>
        : animatedButton;

    return (
        <>
            {wrappedButton}
            {layer === 'behind' && hitbox && !isUnavailable && typeof document !== 'undefined' && createPortal(
                <button
                    type="button"
                    aria-label={typeof children === 'string' ? children : 'Button'}
                    onClick={onClick}
                    className="fixed z-[9998] cursor-pointer border-0 bg-transparent p-0"
                    style={{
                        top: hitbox.top,
                        left: hitbox.left,
                        width: hitbox.width,
                        height: hitbox.height,
                        pointerEvents: 'auto',
                    }}
                />,
                document.body
            )}
        </>
    );
}
