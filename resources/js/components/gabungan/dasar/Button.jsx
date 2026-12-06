import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getButtonLogic } from './ButtonLogic';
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
    hover = false,
    selected = false,
    disabled = false,
    loading = false,
    loadingLabel = 'Loading',
    typographyProps = {},
    className = '',
    style = {},
    cornerFrame = false,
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
    const cornerFrameConfig = normalizeCornerFrame(cornerFrame);
    const isUnavailable = disabled || loading;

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
    }, [layer, children, className]);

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
        width,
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

    const renderButtonContent = (node) => {
        if (typeof node === 'string' || typeof node === 'number') {
            return (
                <Typography
                    as="span"
                    variant="span"
                    color="inherit"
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

        if (React.isValidElement(node) && node.type === Typography && node.props.color === undefined) {
            return React.cloneElement(node, {
                as: node.props.as || 'span',
                variant: node.props.variant || 'span',
                color: 'inherit',
            });
        }

        return node;
    };

    const hasShadowEffect = Boolean(shadowEffectStyle.boxShadow);
    const buttonClassName = [
        (hasShadowEffect || isAnimatedBackground || cornerFrameConfig.enabled) && 'relative isolate',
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

    const compositeTransform = style?.transform
        ? `${style.transform} translateZ(0)`
        : 'translateZ(0)';

    const buttonElement = (
        <Component
            type={Component === 'button' ? type : undefined}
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

            <span className="relative z-20 inline-flex items-center justify-center gap-2">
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
            fullWidth={width === 'full'}
            className={[widthClass, layerClass, animClassName].filter(Boolean).join(' ')}
            style={animStyle}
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