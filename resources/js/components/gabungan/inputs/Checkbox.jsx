import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import {
    COLORS,
    COMPONENT_SIZES,
    getStyleColorValue,
    getVariantColorStyle,
    getBorderStyle,
    getShapeStyle,
    normalizeVariantName,
    normalizeThreeDSides,
} from '../theme/Style';

function getReadableTextColor(color) {
    if (typeof color !== 'string' || !color.startsWith('#')) return '#FFFFFF';
    let hex = color.slice(1);
    if (hex.length === 3) hex = hex.split('').map((part) => part + part).join('');
    if (!/^[\da-f]{6}$/i.test(hex)) return '#FFFFFF';

    const red = parseInt(hex.slice(0, 2), 16);
    const green = parseInt(hex.slice(2, 4), 16);
    const blue = parseInt(hex.slice(4, 6), 16);
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
    return brightness > 155 ? '#111827' : '#FFFFFF';
}

/**
 * Universal Checkbox.
 * type="checkbox" renders a standard square checkbox.
 * type="switch" renders a toggle switch.
 * color="auto" uses --primary and --primary-foreground, preserving contrast
 * in both light and dark themes. A HEX value can be passed to `color`.
 */
export const Checkbox = forwardRef(function Checkbox({
    label,
    description,
    error,
    checked,
    defaultChecked = false,
    onChange,
    indeterminate = false,
    disabled = false,
    required = false,
    size = 18,
    radius = 4,
    type = 'checkbox',
    variant = 'auto',
    color = 'auto',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    className,
    inputClassName,
    labelClassName,
    descriptionClassName,
    errorClassName,
    classNames,
    styles,
    style,
    id,
    ...props
}, forwardedRef) {
    const inputRef = useRef(null);
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(Boolean(defaultChecked));
    const isChecked = isControlled ? Boolean(checked) : internalChecked;
    const isSwitch = String(type).toLowerCase() === 'switch';

    const sizePreset = typeof size === 'string' ? COMPONENT_SIZES[size] : null;
    const safeSize = sizePreset?.iconSize
        ? Math.max(12, Math.min(32, parseFloat(sizePreset.iconSize) * 16))
        : Math.max(12, Math.min(32, Number(size) || 18));
    const safeRadius = Math.max(0, Math.min(16, Number(radius) || 0));

    const safeVariant = normalizeVariantName(variant, 'auto');
    const isAutoColor = String(color ?? 'auto').toLowerCase() === 'auto';
    const resolvedColor = isAutoColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(color, COLORS[color] ? color : 'blue');

    const styleVariant = ['auto', 'default', 'filled', 'unstyled'].includes(safeVariant)
        ? 'filled'
        : safeVariant;
    const generatedActiveStyle = getVariantColorStyle({
        variant: styleVariant,
        color: resolvedColor,
        gradientDirection,
        threeDSides: normalizeThreeDSides(threeDSides),
        threeDDepth: Number(threeDDepth ?? 4) || 4,
        threeDBevel: Boolean(threeDBevel),
    });

    // Use the theme's paired foreground token for automatic filled states,
    // so a light primary in dark mode never hides the check mark.
    const activeStyle = isAutoColor && ['auto', 'default', 'filled'].includes(safeVariant)
        ? {
            backgroundColor: 'var(--primary)',
            backgroundImage: 'none',
            borderColor: 'var(--primary)',
            color: 'var(--primary-foreground)',
        }
        : {
            ...generatedActiveStyle,
            color: ['soft', 'outlined', 'unstyled'].includes(safeVariant)
                ? resolvedColor
                : getReadableTextColor(resolvedColor),
        };

    const checkedMarkColor = isAutoColor
        ? (['soft', 'outlined', 'unstyled'].includes(safeVariant) ? 'var(--primary)' : 'var(--primary-foreground)')
        : (['soft', 'outlined', 'unstyled'].includes(safeVariant) ? resolvedColor : getReadableTextColor(resolvedColor));

    const uncheckedBorder = getBorderStyle({
        borderColor: isAutoColor ? 'var(--border)' : resolvedColor,
        borderWidth: 1,
    });
    const squareShape = getShapeStyle('default', false, false, safeRadius);
    const switchWidth = Math.round(safeSize * 2.45);
    const switchHeight = Math.round(safeSize * 1.35);
    const switchPadding = Math.max(2, Math.round((switchHeight - safeSize) / 2));
    const switchTravel = switchWidth - safeSize - (switchPadding * 2);

    const setInputRef = (node) => {
        inputRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
    };

    useEffect(() => {
        if (inputRef.current) inputRef.current.indeterminate = Boolean(indeterminate);
    }, [indeterminate]);

    const handleChange = (event) => {
        const nextChecked = event.currentTarget.checked;
        if (!isControlled) setInternalChecked(nextChecked);
        onChange?.(event);
    };

    const wrapperStyle = { ...styles?.root, ...style };
    const squareStyle = {
        display: 'grid',
        placeItems: 'center',
        width: safeSize,
        height: safeSize,
        minWidth: safeSize,
        boxSizing: 'border-box',
        borderRadius: safeRadius,
        backgroundColor: safeVariant === 'unstyled' ? 'transparent' : getStyleColorValue('var(--background)'),
        ...uncheckedBorder,
        ...squareShape,
        ...(isChecked || indeterminate ? activeStyle : {}),
        ...styles?.control,
        ...styles?.input,
    };

    const switchTrackStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        width: switchWidth,
        height: switchHeight,
        padding: switchPadding,
        boxSizing: 'border-box',
        borderRadius: 999,
        backgroundColor: isChecked ? activeStyle.backgroundColor : getStyleColorValue('var(--muted)'),
        backgroundImage: isChecked ? activeStyle.backgroundImage : 'none',
        border: `1px solid ${isChecked ? (activeStyle.borderColor || resolvedColor) : getStyleColorValue('var(--border)')}`,
        ...(isChecked && activeStyle.boxShadow ? { boxShadow: activeStyle.boxShadow } : {}),
        ...styles?.track,
    };

    const switchThumbStyle = {
        display: 'block',
        flexShrink: 0,
        width: safeSize,
        height: safeSize,
        borderRadius: '999px',
        backgroundColor: isChecked
            ? (isAutoColor ? 'var(--primary-foreground)' : getReadableTextColor(resolvedColor))
            : getStyleColorValue('var(--background)'),
        transform: isChecked ? `translateX(${switchTravel}px)` : 'translateX(0)',
        transition: 'transform 180ms ease, background-color 180ms ease',
        boxShadow: '0 1px 3px rgb(0 0 0 / 0.2)',
        ...styles?.thumb,
    };

    const control = isSwitch ? (
        <span
            aria-hidden="true"
            className={cn('relative inline-flex shrink-0 items-center transition-colors', disabled && 'opacity-50', classNames?.track)}
            style={switchTrackStyle}
        >
            <span className={cn('shrink-0', classNames?.thumb)} style={switchThumbStyle} />
        </span>
    ) : (
        <span
            aria-hidden="true"
            className={cn(
                'relative grid shrink-0 place-items-center border transition-colors',
                'peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500/25 dark:peer-focus-visible:ring-neutral-400/30',
                disabled && 'opacity-50',
                classNames?.control
            )}
            style={squareStyle}
        >
            {indeterminate ? (
                <svg viewBox="0 0 16 16" className="pointer-events-none h-[78%] w-[78%]" fill="none">
                    <path d="M3.5 8h9" stroke={checkedMarkColor} strokeWidth="2" strokeLinecap="round" />
                </svg>
            ) : isChecked ? (
                <svg viewBox="0 0 16 16" className="pointer-events-none h-[82%] w-[82%]" fill="none">
                    <path d="m3.2 8.2 3.1 3.1 6.5-6.6" stroke={checkedMarkColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            ) : null}
        </span>
    );

    return (
        <div className={cn('min-w-0', className)} style={wrapperStyle}>
            <label
                htmlFor={id}
                className={cn(
                    'inline-flex min-w-0 items-center gap-3',
                    disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                    classNames?.root
                )}
            >
                <span className="relative inline-flex shrink-0 items-center justify-center">
                    <input
                        ref={setInputRef}
                        id={id}
                        type="checkbox"
                        role={isSwitch ? 'switch' : undefined}
                        checked={isControlled ? Boolean(checked) : undefined}
                        defaultChecked={isControlled ? undefined : Boolean(defaultChecked)}
                        onChange={handleChange}
                        disabled={disabled}
                        required={required}
                        aria-checked={indeterminate ? 'mixed' : (isSwitch ? isChecked : undefined)}
                        aria-invalid={Boolean(error) || undefined}
                        className={cn(
                            'peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed',
                            inputClassName,
                            classNames?.input
                        )}
                        {...props}
                    />
                    {control}
                </span>

                {(label || description) && (
                    <span className="flex min-w-0 flex-col">
                        {label && (
                            <span className={cn('text-sm font-medium leading-5 text-neutral-800 dark:text-neutral-100', labelClassName, classNames?.label)}>
                                {label}
                                {required && <span className="ml-1 text-red-500">*</span>}
                            </span>
                        )}
                        {description && (
                            <span className={cn('mt-0.5 text-xs leading-5 text-neutral-500 dark:text-neutral-400', descriptionClassName, classNames?.description)}>
                                {description}
                            </span>
                        )}
                    </span>
                )}
            </label>

            {error && (
                <p className={cn('mt-1 text-xs text-red-600 dark:text-red-400', errorClassName, classNames?.error)} role="alert">
                    {error}
                </p>
            )}
        </div>
    );
});

Checkbox.displayName = 'Checkbox';
export default Checkbox;
