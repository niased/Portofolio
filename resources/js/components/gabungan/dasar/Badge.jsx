import React from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import { getShadowEffectStyle } from '../theme/Style';
import AnimationLayer from '@/components/reactbit/animasi/AnimationRegistry';
import { getBadgeLogic } from './BadgeLogic';

export default function Badge({
    children,
    label,
    count,
    max = 99,
    showZero = false,
    dot = false,
    pulse = false,
    dotColor,
    leftIcon,
    rightIcon,
    removable = false,
    onRemove,
    removeLabel = 'Hapus',
    variant = 'auto',
    anim = 'none',
    animProps = {},
    animOpacity = 1,
    effect = 'none',
    effectColor,
    effectOpacity,
    effectOffsetX,
    effectOffsetY,
    effectBlur,
    effectSpread,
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
    disabled = false,
    onClick,
    className = '',
    contentClassName = '',
    style = {},
    ...props
}) {
    const hasCount = count !== undefined && count !== null && count !== '';
    const numericCount = hasCount ? Number(count) : null;

    // Jika mode counter aktif dan count === 0 serta showZero === false, jangan render apa pun
    if (hasCount && Number.isFinite(numericCount) && numericCount <= 0 && !showZero && !children && !label) {
        return null;
    }

    const formattedCount = hasCount
        ? (Number.isFinite(numericCount) && Number.isFinite(Number(max)) && numericCount > Number(max)
            ? `${Number(max)}+`
            : String(count))
        : null;

    const textContent = children ?? label ?? formattedCount;
    const hasText = textContent !== undefined && textContent !== null && textContent !== '';
    const isCountOnly = hasCount && !children && !label && !leftIcon && !rightIcon && !removable && !dot;
    const isDotOnly = dot && !hasText && !leftIcon && !rightIcon && !removable;

    const logic = getBadgeLogic({
        variant,
        effect,
        effectColor,
        color,
        gradient,
        gradientDirection,
        size,
        shape,
        radius,
        borderEnabled,
        borderColor,
        borderWidth,
        borderStyle,
        flipHorizontal,
        flipVertical,
        layer,
        isCountOnly,
        isDotOnly,
        interactive: Boolean(onClick),
        disabled,
    });

    const shadowEffectStyle = getShadowEffectStyle({
        effect,
        effectColor: effectColor || '#000000',
        effectOpacity,
        effectOffsetX,
        effectOffsetY,
        effectBlur,
        effectSpread,
    });

    const hasAnimation = Boolean(anim && anim !== 'none');
    const resolvedAnimRadius = shape === 'pill'
        ? Math.round(logic.metrics.height / 2)
        : (shape === 'default' ? Number(radius ?? 6) : 12);

    const renderIcon = (iconProp) => {
        if (!iconProp) return null;
        if (React.isValidElement(iconProp)) return iconProp;
        if (typeof iconProp === 'string') {
            return <Icon name={iconProp} size={logic.metrics.iconSize} color="currentColor" className="shrink-0" />;
        }
        return null;
    };

    const badgeNode = (
        <span
            role={onClick ? 'button' : undefined}
            tabIndex={onClick && !disabled ? 0 : undefined}
            onClick={disabled ? undefined : onClick}
            onKeyDown={onClick && !disabled ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onClick(event);
                }
            } : undefined}
            style={{
                ...logic.sizeStyle,
                ...logic.shapeStyle,
                ...logic.variantColorStyle,
                ...logic.customEffectStyle,
                ...shadowEffectStyle,
                ...style,
            }}
            className={[
                logic.variantClass,
                logic.colorClass,
                logic.effectClass,
                logic.customEffectClass,
                !hasAnimation ? logic.layerClass : '',
                logic.interactiveClass,
                !hasAnimation ? logic.disabledClass : '',
                className,
            ].filter(Boolean).join(' ')}
            {...props}
        >
            {dot && (
                <span
                    aria-hidden="true"
                    className="relative inline-flex shrink-0 items-center justify-center"
                    style={{ width: `${logic.metrics.dotSize}px`, height: `${logic.metrics.dotSize}px` }}
                >
                    {pulse && (
                        <span
                            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                            style={{ backgroundColor: dotColor || 'currentColor' }}
                        />
                    )}
                    <span
                        className="relative inline-flex h-full w-full rounded-full"
                        style={{ backgroundColor: dotColor || 'currentColor' }}
                    />
                </span>
            )}

            {renderIcon(leftIcon)}

            {hasText && (
                <span className={`min-w-0 truncate ${isCountOnly ? 'font-bold tabular-nums' : ''} ${contentClassName}`}>
                    {textContent}
                </span>
            )}

            {renderIcon(rightIcon)}

            {removable && (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={(event) => {
                        event.stopPropagation();
                        onRemove?.(event);
                    }}
                    aria-label={removeLabel}
                    className="-mr-1 inline-flex size-4 shrink-0 items-center justify-center rounded-full opacity-75 transition hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/15"
                >
                    <Icon name="close" size={Math.max(10, logic.metrics.iconSize - 1)} color="currentColor" />
                </button>
            )}
        </span>
    );

    if (!hasAnimation) {
        return badgeNode;
    }

    return (
        <AnimationLayer
            animation={anim}
            animProps={animProps}
            opacity={animOpacity}
            borderRadius={resolvedAnimRadius}
            className={[logic.layerClass, logic.disabledClass].filter(Boolean).join(' ')}
        >
            {badgeNode}
        </AnimationLayer>
    );
}
