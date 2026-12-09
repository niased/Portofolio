import React, { forwardRef, useCallback, useEffect, useRef } from 'react';
import {
    TextInput as MantineTextInput,
    Textarea as MantineTextarea,
} from '@mantine/core';
import { cn } from '@/lib/utils';
import { getStyleColorValue, normalizeVariantName, normalizeThreeDSides } from '../theme/Style';

const BASE_CLASS_NAMES = {
    root: 'w-full',
    label: 'mb-1.5 text-sm font-medium text-foreground',
    input: [
        'w-full box-border transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
    ].join(' '),
    description: 'mt-1 text-xs text-muted-foreground',
    error: 'mt-1 text-xs',
};



const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function normalizeHexColor(color) {
    if (typeof color !== 'string' || !HEX_COLOR_PATTERN.test(color.trim())) return null;
    return color.trim();
}

function getReadableTextColor(hexColor) {
    const value = normalizeHexColor(hexColor);
    if (!value) return 'var(--foreground)';

    let hex = value.replace('#', '').slice(0, 6);
    if (hex.length === 3) hex = hex.split('').map((part) => part + part).join('');
    if (!/^[\da-f]{6}$/i.test(hex)) return 'var(--foreground)';

    const red = parseInt(hex.slice(0, 2), 16);
    const green = parseInt(hex.slice(2, 4), 16);
    const blue = parseInt(hex.slice(4, 6), 16);
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;

    return brightness > 155 ? '#111827' : '#FFFFFF';
}

// Mirrors HybridDropdown's variant treatment. Auto uses --primary and follows
// the active theme; custom HEX colors stay fixed in both light and dark themes.
const INPUT_GRADIENT_DIRECTIONS = {
    r: 'to right',
    l: 'to left',
    t: 'to top',
    b: 'to bottom',
    tr: 'to top right',
    tl: 'to top left',
    br: 'to bottom right',
    bl: 'to bottom left',
};

function getInputVariantStyle(variant, color, filledColor, {
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
} = {}) {
    const dir = INPUT_GRADIENT_DIRECTIONS[gradientDirection] || INPUT_GRADIENT_DIRECTIONS.br;
    const sides = normalizeThreeDSides(threeDSides);
    const sideSet = new Set(sides);
    const depth = Math.max(1, Math.min(12, Number(threeDDepth) || 4));
    const lipX = (sideSet.has('right') ? depth : 0) - (sideSet.has('left') ? depth : 0);
    const lipY = (sideSet.has('bottom') ? depth : 0) - (sideSet.has('top') ? depth : 0);
    const lipShadow = (lipX !== 0 || lipY !== 0)
        ? `${lipX}px ${lipY}px 0px 0px color-mix(in srgb, ${color} 42%, transparent)`
        : 'none';

    switch (variant) {
        case 'filled':
            return filledColor
                ? {
                    backgroundColor: filledColor,
                    backgroundImage: 'none',
                    borderColor: filledColor,
                    color: getReadableTextColor(filledColor),
                }
                : {
                    backgroundColor: `color-mix(in srgb, ${color} 10%, var(--background))`,
                    backgroundImage: 'none',
                    borderColor: `color-mix(in srgb, ${color} 34%, var(--border))`,
                    color: 'var(--foreground)',
                };
        case 'soft':
            return {
                backgroundColor: `color-mix(in srgb, ${color} 8%, var(--background))`,
                backgroundImage: 'none',
                borderColor: `color-mix(in srgb, ${color} 24%, var(--border))`,
                color: 'var(--foreground)',
            };
        case 'outlined':
            return {
                backgroundColor: 'transparent',
                backgroundImage: 'none',
                borderColor: color,
                color: 'var(--foreground)',
            };
        case 'glass':
            return {
                backgroundColor: `color-mix(in srgb, ${color} 8%, transparent)`,
                backgroundImage: 'none',
                borderColor: `color-mix(in srgb, ${color} 30%, var(--border))`,
                backdropFilter: 'blur(10px)',
                color: 'var(--foreground)',
            };
        case 'gradient':
            return {
                backgroundColor: 'var(--background)',
                backgroundImage: `linear-gradient(${dir}, color-mix(in srgb, ${color} 16%, var(--background)), var(--background))`,
                borderColor: `color-mix(in srgb, ${color} 38%, var(--border))`,
                color: 'var(--foreground)',
            };
        case '3d':
            return {
                backgroundColor: `color-mix(in srgb, ${color} 8%, var(--background))`,
                backgroundImage: 'none',
                borderColor: `color-mix(in srgb, ${color} 42%, var(--border))`,
                boxShadow: lipShadow,
                color: 'var(--foreground)',
            };
        case 'duotone':
            return {
                backgroundColor: `color-mix(in srgb, ${color} 14%, var(--background))`,
                backgroundImage: 'none',
                borderColor: `color-mix(in srgb, ${color} 38%, var(--border))`,
                color: 'var(--foreground)',
            };
        case 'holographic':
            return {
                backgroundColor: 'var(--background)',
                backgroundImage: `linear-gradient(115deg, color-mix(in srgb, ${color} 12%, var(--background)), color-mix(in srgb, #8B5CF6 8%, var(--background)), color-mix(in srgb, ${color} 10%, var(--background)))`,
                borderColor: `color-mix(in srgb, ${color} 32%, var(--border))`,
                color: 'var(--foreground)',
            };
        case 'unstyled':
            return {
                backgroundColor: 'transparent',
                backgroundImage: 'none',
                borderColor: 'transparent',
                boxShadow: 'none',
                color: 'var(--foreground)',
            };
        case 'flat':
        case 'default':
        default:
            return {
                backgroundColor: 'var(--background)',
                backgroundImage: 'none',
                borderColor: 'var(--border)',
                color: 'var(--foreground)',
            };
    }
}

function resolveInputAppearance(variant, color, filledColor, extra = {}) {
    const normalized = normalizeVariantName(variant, 'default');
    const safeVariant = normalized === 'auto' ? 'default' : normalized;
    const rawColor = color ?? 'auto';
    const isAutoColor = ['auto', 'theme'].includes(String(rawColor).trim().toLowerCase());
    const customHex = normalizeHexColor(rawColor);
    const resolvedColor = isAutoColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(customHex || rawColor, 'blue');

    const normalizedFilledColor = normalizeHexColor(filledColor);
    const surfaceStyle = getInputVariantStyle(safeVariant, resolvedColor, normalizedFilledColor, extra);

    return { safeVariant, resolvedColor, surfaceStyle };
}

function mergeClassNames({
    classNames,
    fullWidth,
    containerClassName,
    labelClassName,
    inputClassName,
    descriptionClassName,
    errorClassName,
    variant = 'default',
}) {
    const normalizedVariant = String(variant ?? 'default').toLowerCase();
    const variantInputClass = normalizedVariant === 'unstyled'
        ? '!border-transparent !bg-transparent placeholder:!text-muted-foreground'
        : 'placeholder:!text-muted-foreground focus:!border-[var(--input-accent)] focus:!outline-none';

    return {
        ...classNames,
        root: cn(fullWidth && BASE_CLASS_NAMES.root, containerClassName, classNames?.root),
        label: cn(BASE_CLASS_NAMES.label, labelClassName, classNames?.label),
        input: cn(variantInputClass, BASE_CLASS_NAMES.input, inputClassName, classNames?.input),
        description: cn(BASE_CLASS_NAMES.description, descriptionClassName, classNames?.description),
        error: cn(BASE_CLASS_NAMES.error, errorClassName, classNames?.error),
    };
}

/**
 * Universal text input based on Mantine TextInput.
 *
 * Supports Mantine props plus convenience aliases:
 * helperText -> description
 * leadingIcon/trailingIcon -> leftSection/rightSection
 *
 * Note: `success` displays a small success message beneath the field.
 */
export const Input = forwardRef(function Input({
    label,
    description,
    helperText,
    error,
    success,
    required = false,
    disabled = false,
    readOnly = false,
    variant = 'default',
    color = 'auto',
    filledColor,
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    size = 'md',
    radius = 'md',
    fullWidth = true,
    leftSection,
    rightSection,
    leadingIcon,
    trailingIcon,
    className,
    containerClassName,
    inputClassName,
    labelClassName,
    descriptionClassName,
    errorClassName,
    successClassName,
    classNames,
    styles,
    id,
    ...props
}, ref) {
    const resolvedError = error || undefined;
    const resolvedDescription = description ?? helperText;
    const { safeVariant, resolvedColor, surfaceStyle } = resolveInputAppearance(variant, color, filledColor, { gradientDirection, threeDSides, threeDDepth });
    const mantineVariant = safeVariant === 'unstyled' ? 'unstyled' : 'default';
    const mergedClassNames = mergeClassNames({
        classNames,
        fullWidth,
        containerClassName,
        labelClassName,
        inputClassName,
        descriptionClassName,
        errorClassName,
        variant,
    });

    return (
        <div className={cn(fullWidth && 'w-full', className)}>
            <MantineTextInput
                ref={ref}
                id={id}
                label={label}
                description={resolvedDescription}
                error={resolvedError}
                required={required}
                disabled={disabled}
                readOnly={readOnly}
                variant={mantineVariant}
                size={size}
                radius={radius}
                styles={{
                    ...styles,
                    input: {
                        minHeight: 40,
                        height: 40,
                        boxSizing: 'border-box',
                        ...(typeof radius === 'number' ? { borderRadius: `${radius}px` } : {}),
                        ...surfaceStyle,
                        ...(safeVariant !== 'unstyled' ? { '--input-accent': resolvedColor } : {}),
                        ...styles?.input,
                    },
                }}
                leftSection={leftSection ?? leadingIcon}
                rightSection={rightSection ?? trailingIcon}
                classNames={mergedClassNames}
                {...props}
                aria-label={props['aria-label'] ?? (!label && !props['aria-labelledby'] ? (props.name ? String(props.name) : undefined) : undefined)}
            />
            {success && !resolvedError && (
                <p className={cn('mt-1 text-xs text-emerald-600 dark:text-emerald-400', successClassName)} role="status">
                    {typeof success === 'string' ? success : 'Looks good'}
                </p>
            )}
        </div>
    );
});
Input.displayName = 'Input';

/**
 * Universal multi-line input based on Mantine Textarea.
 *
 * Supports Mantine props plus convenience alias:
 * helperText -> description
 */
export const Textarea = forwardRef(function Textarea({
    label,
    description,
    helperText,
    error,
    required = false,
    disabled = false,
    readOnly = false,
    variant = 'default',
    color = 'auto',
    filledColor,
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    size = 'md',
    radius = 'md',
    minRows = 1,
    maxRows = 5,
    autosize = true,
    fullWidth = true,
    className,
    containerClassName,
    inputClassName,
    labelClassName,
    descriptionClassName,
    errorClassName,
    classNames,
    styles,
    id,
    onInput,
    ...props
}, ref) {
    const textareaRef = useRef(null);
    const safeMinRows = Math.max(1, Number(minRows) || 1);
    const safeMaxRows = Math.max(safeMinRows, Number(maxRows) || 5);
    const { safeVariant, resolvedColor, surfaceStyle } = resolveInputAppearance(variant, color, filledColor, { gradientDirection, threeDSides, threeDDepth });
    const mantineVariant = safeVariant === 'unstyled' ? 'unstyled' : 'default';

    const mergedClassNames = mergeClassNames({
        classNames,
        fullWidth,
        containerClassName,
        labelClassName,
        inputClassName,
        descriptionClassName,
        errorClassName,
        variant,
    });

    const resizeTextarea = useCallback((element = textareaRef.current) => {
        if (!autosize || !element || typeof window === 'undefined') return;

        const computed = window.getComputedStyle(element);
        const lineHeight = parseFloat(computed.lineHeight) || (parseFloat(computed.fontSize) * 1.5) || 20;
        const paddingY = (parseFloat(computed.paddingTop) || 0) + (parseFloat(computed.paddingBottom) || 0);
        const borderY = (parseFloat(computed.borderTopWidth) || 0) + (parseFloat(computed.borderBottomWidth) || 0);
        const minHeight = (lineHeight * safeMinRows) + paddingY + borderY;
        const maxHeight = (lineHeight * safeMaxRows) + paddingY + borderY;

        // Reset first so scrollHeight reflects the full content, including a
        // newline typed at the end of the current last visible row.
        element.style.height = 'auto';
        const contentHeight = element.scrollHeight;
        const nextHeight = Math.min(Math.max(contentHeight, minHeight), maxHeight);

        element.style.height = `${nextHeight}px`;
        element.style.overflowY = contentHeight > maxHeight + 1 ? 'auto' : 'hidden';
    }, [autosize, safeMaxRows, safeMinRows]);

    const setTextareaRef = useCallback((node) => {
        textareaRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
    }, [ref]);

    useEffect(() => {
        resizeTextarea();
    }, [resizeTextarea, props.value, props.defaultValue]);

    return (
        <div className={cn(fullWidth && 'w-full', className)}>
            <MantineTextarea
                ref={setTextareaRef}
                id={id}
                label={label}
                description={description ?? helperText}
                error={error || undefined}
                required={required}
                disabled={disabled}
                readOnly={readOnly}
                variant={mantineVariant}
                size={size}
                radius={radius}
                rows={safeMinRows}
                autosize={false}
                classNames={mergedClassNames}
                styles={{
                    ...styles,
                    input: {
                        boxSizing: 'border-box',
                        resize: 'none',
                        ...(typeof radius === 'number' ? { borderRadius: `${radius}px` } : {}),
                        ...surfaceStyle,
                        ...(safeVariant !== 'unstyled' ? { '--input-accent': resolvedColor } : {}),
                        ...styles?.input,
                    },
                }}
                {...props}
                onInput={(event) => {
                    resizeTextarea(event.currentTarget);
                    onInput?.(event);
                }}
                aria-label={props['aria-label'] ?? (!label && !props['aria-labelledby'] ? (props.name ? String(props.name) : undefined) : undefined)}
            />
        </div>
    );
});
Textarea.displayName = 'Textarea';

export default Input;
