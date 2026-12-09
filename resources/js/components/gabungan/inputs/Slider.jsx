import React, { forwardRef, useState } from 'react';
import { Slider as MantineSlider, RangeSlider as MantineRangeSlider } from '@mantine/core';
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

const SLIDER_TYPES = ['basic', 'underline', 'range'];

function getReadableTextColor(color) {
    if (typeof color !== 'string' || !color.startsWith('#')) return 'var(--primary-foreground)';
    let hex = color.slice(1);
    if (hex.length === 3) hex = hex.split('').map((part) => part + part).join('');
    if (!/^[\\da-f]{6}$/i.test(hex)) return 'var(--primary-foreground)';

    const red = parseInt(hex.slice(0, 2), 16);
    const green = parseInt(hex.slice(2, 4), 16);
    const blue = parseInt(hex.slice(4, 6), 16);
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
    return brightness > 155 ? '#111827' : '#FFFFFF';
}

function clamp(value, min, max) {
    const number = Number(value);
    return Math.min(max, Math.max(min, Number.isFinite(number) ? number : min));
}

function getTrackSize(size) {
    const presets = { xs: 3, sm: 4, md: 6, lg: 8, xl: 10 };
    if (typeof size === 'string' && COMPONENT_SIZES[size]) return presets[size] ?? 6;
    return Math.max(2, Math.min(20, Number(size) || 6));
}

function getThumbSize(size) {
    if (typeof size === 'string' && COMPONENT_SIZES[size]) {
        return Math.max(10, Math.min(36, parseFloat(COMPONENT_SIZES[size].iconSize) * 16));
    }
    return Math.max(10, Math.min(36, Number(size) || 18));
}

/**
 * Universal Slider with three display types:
 * - basic: standard track with one value label above the thumb.
 * - underline: standard track with fixed tick marks rendered below it.
 * - range: two thumbs for selecting a lower and upper value.
 *
 * For `range`, value/defaultValue and onChange use [start, end].
 * For the other types, value/defaultValue and onChange use a number.
 */
export const Slider = forwardRef(function Slider({
    type = 'basic',
    label,
    description,
    error,
    value,
    defaultValue,
    onChange,
    onChangeEnd,
    min = 0,
    max = 100,
    step = 1,
    size = 6,
    thumbSize = 18,
    radius = 999,
    color = 'auto',
    variant = 'auto',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    showValue = true,
    showMinMax = true,
    markStep = 5,
    valuePrefix = '',
    valueSuffix = '',
    formatValue,
    disabled = false,
    className,
    labelClassName,
    descriptionClassName,
    errorClassName,
    classNames,
    styles,
    style,
    id,
    ...props
}, ref) {
    const safeMin = Number.isFinite(Number(min)) ? Number(min) : 0;
    const safeMax = Number.isFinite(Number(max)) ? Math.max(safeMin, Number(max)) : Math.max(safeMin, 100);
    const safeStep = Math.max(0.000001, Number(step) || 1);
    const safeType = SLIDER_TYPES.includes(String(type).toLowerCase()) ? String(type).toLowerCase() : 'basic';
    const isRange = safeType === 'range';

    const isAutoColor = String(color ?? 'auto').toLowerCase() === 'auto';
    const isHexColor = typeof color === 'string' && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color.trim());

    // Auto follows the active theme's primary color (light/dark CSS token).
    // Custom HEX remains fixed and is not affected by the current theme.
    const resolvedColor = isAutoColor
        ? getStyleColorValue('auto')
        : isHexColor
            ? color.trim()
            : getStyleColorValue(color, COLORS[color] ? color : 'blue');

    const safeVariant = normalizeVariantName(variant, 'auto');
    const styleVariant = ['auto', 'default', 'unstyled'].includes(safeVariant) ? 'filled' : safeVariant;

    const generatedActiveStyle = getVariantColorStyle({
        variant: styleVariant,
        color: resolvedColor,
        gradientDirection,
        threeDSides: normalizeThreeDSides(threeDSides),
        threeDDepth: Number(threeDDepth ?? 4) || 4,
        threeDBevel: Boolean(threeDBevel),
    });

    // Variant changes the treatment (filled, soft, outlined, etc.), while
    // Auto/Custom determines the hue. Auto therefore never switches to
    // theme-dependent --primary when the user changes the appearance variant.
    const activeStyle = {
        ...generatedActiveStyle,
        color: ['soft', 'outlined', 'unstyled'].includes(safeVariant)
            ? resolvedColor
            : getReadableTextColor(resolvedColor),
    };

    const trackColor = safeVariant === 'unstyled'
        ? 'transparent'
        : getStyleColorValue('var(--muted)');

    const safeTrackSize = getTrackSize(size);
    const safeThumbSize = getThumbSize(thumbSize);
    const safeRadius = Math.max(0, Number(radius) || 0);
    // Apply the same radius prop to the thumb, capped at half its size
    // so 999px still produces a circle while smaller values shape its corners.
    const safeThumbRadius = Math.min(safeRadius, safeThumbSize / 2);
    const safeMarkStep = Math.max(0.000001, Number(markStep) || 5);
    const tickCount = safeMax > safeMin
        ? Math.min(201, Math.floor((safeMax - safeMin) / safeMarkStep) + 1)
        : 1;
    const underlineTicks = Array.from({ length: tickCount }, (_, index) =>
        Math.min(safeMin + (index * safeMarkStep), safeMax)
    );
    if (underlineTicks[underlineTicks.length - 1] < safeMax) underlineTicks.push(safeMax);

    const handleUnderlineTickPointerDown = (event) => {
        if (disabled || safeMax <= safeMin || event.button !== 0) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width) return;

        const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        const rawValue = safeMin + (ratio * (safeMax - safeMin));
        const steppedValue = safeMin + (Math.round((rawValue - safeMin) / safeStep) * safeStep);
        const nextValue = clamp(Number(steppedValue.toFixed(6)), safeMin, safeMax);

        handleSingleChange(nextValue);
        onChangeEnd?.(nextValue);
    };

    const trackShape = getShapeStyle('default', false, false, safeRadius);
    const thumbShape = getShapeStyle('default', false, false, safeThumbRadius);
    const thumbBorder = getBorderStyle({
        borderColor: resolvedColor,
        borderWidth: 2,
    });
    const valueBubbleTextColor = activeStyle.color || getReadableTextColor(resolvedColor);
    const valueBubbleStyle = {
        ...activeStyle,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        width: 'max-content',
        minWidth: 42,
        minHeight: 34,
        whiteSpace: 'nowrap',
        textAlign: 'center',
        color: valueBubbleTextColor,
        borderColor: activeStyle.borderColor || resolvedColor,
        ...getShapeStyle('default', false, false, safeRadius),
        padding: '7px 11px',
        fontSize: 15,
        fontWeight: 600,
        lineHeight: 1,
        boxShadow: '0 3px 10px rgb(0 0 0 / 0.2)',
        zIndex: 5,
        ...styles?.label,
    };

    const bubblePointerColor = activeStyle.backgroundColor || resolvedColor;

    const sliderStyles = {
        ...styles,
        track: {
            height: safeTrackSize,
            backgroundColor: trackColor,
            ...trackShape,
            ...styles?.track,
        },
        bar: {
            ...activeStyle,
            borderRadius: safeRadius,
            ...styles?.bar,
        },
        thumb: {
            width: safeThumbSize,
            height: safeThumbSize,
            ...thumbBorder,
            ...thumbShape,
            backgroundColor: getStyleColorValue('var(--background)'),
            boxShadow: '0 1px 3px rgb(0 0 0 / 0.16)',
            ...styles?.thumb,
        },
        mark: {
            width: 2,
            height: safeTrackSize + (safeType === 'basic' ? 8 : 4),
            border: 0,
            backgroundColor: getStyleColorValue('var(--muted-foreground)'),
            ...styles?.mark,
        },
        markLabel: {
            color: getStyleColorValue('var(--muted-foreground)'),
            fontSize: 10,
            ...styles?.markLabel,
        },
        label: {
            position: 'absolute',
            left: '50%',
            top: '-42px',
            transform: 'translateX(-50%)',
            margin: 0,
            ...valueBubbleStyle,
            '&::before': {
                content: '""',
                position: 'absolute',
                left: '50%',
                bottom: '-6px',
                width: 0,
                height: 0,
                borderLeft: '6px solid transparent',
                borderRight: '6px solid transparent',
                borderTop: `6px solid ${bubblePointerColor}`,
                transform: 'translateX(-50%)',
            },
            ...styles?.label,
        },
    };

    const isControlled = value !== undefined && value !== null;
    const singleInitial = defaultValue !== undefined
        ? Number(defaultValue)
        : safeMin;
    const rangeInitial = Array.isArray(defaultValue)
        ? defaultValue
        : [safeMin, safeMin + ((safeMax - safeMin) * 0.65)];

    const [internalValue, setInternalValue] = useState(singleInitial);
    const [internalRangeValue, setInternalRangeValue] = useState(rangeInitial);

    const currentValue = clamp(isControlled ? value : internalValue, safeMin, safeMax);
    const rawRange = isControlled && isRange
        ? value
        : internalRangeValue;
    const currentRange = Array.isArray(rawRange)
        ? [
            clamp(Math.min(Number(rawRange[0]), Number(rawRange[1])), safeMin, safeMax),
            clamp(Math.max(Number(rawRange[0]), Number(rawRange[1])), safeMin, safeMax),
        ]
        : rangeInitial.map((item) => clamp(item, safeMin, safeMax));

    const formatNumber = (number) => {
        if (typeof formatValue === 'function') return formatValue(number);
        return `${valuePrefix}${number}${valueSuffix}`;
    };

    const displayValue = formatNumber(currentValue);
    const handleSingleChange = (nextValue) => {
        if (!isControlled) setInternalValue(nextValue);
        onChange?.(nextValue);
    };

    const handleRangeChange = (nextRange) => {
        if (!isControlled) setInternalRangeValue(nextRange);
        onChange?.(nextRange);
    };

    const sharedSliderProps = {
        min: safeMin,
        max: safeMax,
        step: safeStep,
        disabled: disabled || safeMax <= safeMin,
        size: 'sm',
        classNames: {
            root: cn('w-full', classNames?.root),
            track: cn('cursor-pointer', classNames?.track),
            bar: classNames?.bar,
            thumb: cn(
                'transition-shadow focus-visible:ring-2 focus-visible:ring-blue-500/25 dark:focus-visible:ring-neutral-400/25',
                classNames?.thumb
            ),
            mark: classNames?.mark,
            markLabel: cn('text-[10px] text-neutral-500 dark:text-neutral-400', classNames?.markLabel),
        },
        styles: sliderStyles,
        ...props,
    };

    return (
        <div className={cn('w-full min-w-0 space-y-2', className)} style={style}>
            <>
                    {label && safeType !== 'basic' && (
                        <label htmlFor={id} className={cn('block min-w-0 text-sm font-medium text-neutral-700 dark:text-neutral-200', labelClassName)}>
                            {label}
                        </label>
                    )}

                    {safeType === 'basic' && (
                        <div className="space-y-0.5">
                            {label && (
                                <label htmlFor={id} className={cn('mb-0 block text-sm font-medium text-neutral-700 dark:text-neutral-200', labelClassName)}>
                                    {label}
                                </label>
                            )}
                            <div className="px-1 pb-1 pt-3">
                                <MantineSlider
                                    ref={ref}
                                    id={id}
                                    value={currentValue}
                                    label={showValue ? (nextValue) => formatNumber(nextValue) : null}
                                    labelAlwaysOn={false}
                                    onChange={handleSingleChange}
                                    onChangeEnd={onChangeEnd}
                                    {...sharedSliderProps}
                                />
                            </div>
                            {showMinMax && (
                                <div className="flex justify-between px-1 text-[10px] tabular-nums text-neutral-400 dark:text-neutral-500">
                                    <span>{formatNumber(safeMin)}</span>
                                    <span>{formatNumber(safeMax)}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {safeType === 'underline' && (
                        <div className="space-y-0.5">
                            <div className="px-1 pb-1 pt-3">
                                <MantineSlider
                                    ref={ref}
                                    id={id}
                                    value={currentValue}
                                    label={showValue ? (nextValue) => formatNumber(nextValue) : null}
                                    labelAlwaysOn={false}
                                    onChange={handleSingleChange}
                                    onChangeEnd={onChangeEnd}
                                    {...sharedSliderProps}
                                />
                            </div>

                            <div
                                role="presentation"
                                onPointerDown={handleUnderlineTickPointerDown}
                                className={cn(
                                    'flex h-4 cursor-pointer select-none items-start justify-between px-1',
                                    disabled && 'pointer-events-none opacity-50'
                                )}
                                style={{ touchAction: 'pan-y' }}
                            >
                                {underlineTicks.map((tick, index) => (
                                    <span
                                        key={`${tick}-${index}`}
                                        className="pointer-events-none block h-[8px] w-px shrink-0 bg-neutral-400/70 dark:bg-neutral-500/70"
                                    />
                                ))}
                            </div>

                            {showMinMax && (
                                <div className="flex justify-between px-1 text-[10px] tabular-nums text-neutral-400 dark:text-neutral-500">
                                    <span>{formatNumber(safeMin)}</span>
                                    <span>{formatNumber(safeMax)}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {isRange && (
                        <div className="space-y-1">
                            <div className="px-1 pb-1 pt-3">
                                <MantineRangeSlider
                                    ref={ref}
                                    id={id}
                                    value={currentRange}
                                    label={showValue ? (nextValue) => formatNumber(nextValue) : null}
                                    labelAlwaysOn={false}
                                    onChange={handleRangeChange}
                                    onChangeEnd={onChangeEnd}
                                    minRange={0}
                                    {...sharedSliderProps}
                                />
                            </div>
                            {showMinMax && (
                                <div className="flex justify-between px-1 text-[10px] tabular-nums text-neutral-400 dark:text-neutral-500">
                                    <span>{formatNumber(safeMin)}</span>
                                    <span>{formatNumber(safeMax)}</span>
                                </div>
                            )}
                        </div>
                    )}

                </>

            {description && (
                <p className={cn('text-xs leading-5 text-neutral-500 dark:text-neutral-400', descriptionClassName)}>
                    {description}
                </p>
            )}
            {error && (
                <p className={cn('text-xs text-red-600 dark:text-red-400', errorClassName)} role="alert">
                    {error}
                </p>
            )}
        </div>
    );
});

Slider.displayName = 'Slider';
export default Slider;
