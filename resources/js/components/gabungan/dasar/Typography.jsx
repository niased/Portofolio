import React from 'react';
import { Anchor, Blockquote, Code, Text, Title } from '@mantine/core';
import { cn } from '@/lib/utils';
import { resolveOverlayPlacement } from '@/components/gabungan/theme/OverlayPosition';

/** Font stacks: web fonts require the matching font to be loaded by the app. */
const FONT_FAMILIES = {
    default: 'var(--font-sans, "Geist Variable", ui-sans-serif, system-ui, sans-serif)',
    inherit: 'inherit',
    sans: 'var(--font-sans, "Geist Variable", ui-sans-serif, system-ui, sans-serif)',
    serif: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    system: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    times: '"Times New Roman", Times, serif',
    'times-new-roman': '"Times New Roman", Times, serif',
    georgia: 'Georgia, "Times New Roman", serif',
    garamond: 'Garamond, "Times New Roman", serif',
    palatino: '"Palatino Linotype", Palatino, "Book Antiqua", serif',
    arial: 'Arial, Helvetica, sans-serif',
    helvetica: 'Helvetica, Arial, sans-serif',
    verdana: 'Verdana, Geneva, sans-serif',
    tahoma: 'Tahoma, Geneva, sans-serif',
    'trebuchet-ms': '"Trebuchet MS", Helvetica, sans-serif',
    impact: 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif',
    'courier-new': '"Courier New", Courier, monospace',
    'comic-sans': '"Comic Sans MS", "Comic Sans", cursive',
    geist: '"Geist Variable", var(--font-sans, ui-sans-serif), sans-serif',
    inter: '"Inter", Inter, ui-sans-serif, system-ui, sans-serif',
    manrope: '"Manrope Variable", Manrope, ui-sans-serif, system-ui, sans-serif',
    poppins: '"Poppins", ui-sans-serif, system-ui, sans-serif',
    roboto: '"Roboto", ui-sans-serif, system-ui, sans-serif',
    'open-sans': '"Open Sans", ui-sans-serif, system-ui, sans-serif',
    lato: '"Lato", ui-sans-serif, system-ui, sans-serif',
    montserrat: '"Montserrat", ui-sans-serif, system-ui, sans-serif',
    nunito: '"Nunito", ui-sans-serif, system-ui, sans-serif',
    'playfair-display': '"Playfair Display", Georgia, serif',
    merriweather: '"Merriweather", Georgia, serif',
    'source-code-pro': '"Source Code Pro", ui-monospace, monospace',
    'jetbrains-mono': '"JetBrains Mono", ui-monospace, monospace',
    'fira-code': '"Fira Code", ui-monospace, monospace',
};

const TITLE_VARIANTS = {
    h1: { order: 1, className: 'scroll-m-20 tracking-tight' },
    h2: { order: 2, className: 'scroll-m-20 tracking-tight' },
    h3: { order: 3, className: 'scroll-m-20 tracking-tight' },
    h4: { order: 4, className: 'scroll-m-20 tracking-tight' },
    h5: { order: 5, className: 'tracking-tight' },
    h6: { order: 6, className: 'tracking-tight' },
};

const TEXT_VARIANTS = {
    body: { component: 'p', className: 'text-base leading-7' },
    paragraph: { component: 'p', className: 'text-base leading-7' },
    lead: { component: 'p', className: 'text-lg leading-8 sm:text-xl' },
    muted: { component: 'p', className: 'text-sm leading-6 text-muted-foreground' },
    small: { component: 'small', className: 'text-sm leading-5 font-medium' },
    caption: { component: 'span', className: 'text-xs leading-5 text-muted-foreground' },
    label: { component: 'label', className: 'text-sm leading-5 font-medium' },
    overline: { component: 'p', className: 'text-xs font-semibold uppercase tracking-[0.16em]' },
    span: { component: 'span', className: '' },
};

const SIZE_CLASSES = {
    xs: 'text-xs', sm: 'text-sm', base: 'text-base', md: 'text-base', lg: 'text-lg', xl: 'text-xl',
    '2xl': 'text-2xl', '3xl': 'text-3xl', '4xl': 'text-4xl', '5xl': 'text-5xl', '6xl': 'text-6xl',
    '7xl': 'text-7xl', '8xl': 'text-8xl', '9xl': 'text-9xl',
};

const WEIGHT_CLASSES = {
    thin: 'font-thin', extralight: 'font-extralight', light: 'font-light', normal: 'font-normal',
    medium: 'font-medium', semibold: 'font-semibold', bold: 'font-bold', extrabold: 'font-extrabold', black: 'font-black',
};

const COLOR_CLASSES = {
    auto: 'text-foreground',
    theme: 'text-primary',
    default: 'text-foreground',
    foreground: 'text-foreground',
    muted: 'text-muted-foreground',
    primary: 'text-primary',
    'primary-foreground': 'text-primary-foreground',
    secondary: 'text-secondary-foreground',
    accent: 'text-accent-foreground',
    destructive: 'text-destructive',
    success: 'text-emerald-600 dark:text-emerald-400',
    warning: 'text-amber-600 dark:text-amber-400',
    info: 'text-sky-600 dark:text-sky-400',
    white: 'text-white',
    black: 'text-black',
    inherit: 'text-inherit',
};

const ALIGNMENT_CLASSES = { left: 'text-left', center: 'text-center', right: 'text-right', justify: 'text-justify', start: 'text-start', end: 'text-end' };
const LEADING_CLASSES = { none: 'leading-none', tight: 'leading-tight', snug: 'leading-snug', normal: 'leading-normal', relaxed: 'leading-relaxed', loose: 'leading-loose' };
const TRACKING_CLASSES = { tighter: 'tracking-tighter', tight: 'tracking-tight', normal: 'tracking-normal', wide: 'tracking-wide', wider: 'tracking-wider', widest: 'tracking-widest' };
const LINE_CLAMP_CLASSES = { 1: 'line-clamp-1', 2: 'line-clamp-2', 3: 'line-clamp-3', 4: 'line-clamp-4', 5: 'line-clamp-5', 6: 'line-clamp-6' };

const isCustomCssColor = value => typeof value === 'string' && (
    /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value.trim()) ||
    /^(?:rgb|rgba|hsl|hsla|hwb|oklch|oklab|lab|lch)\(/i.test(value.trim()) ||
    /^var\(--[\w-]+(?:,\s*.+)?\)$/.test(value.trim())
);
const resolveClass = (value, map) => {
    if (value === undefined || value === null || value === false) return '';
    const key = typeof value === 'string' ? value.trim().toLowerCase() : value;
    return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : '';
};
const isTitleVariant = variant => Object.prototype.hasOwnProperty.call(TITLE_VARIANTS, variant);

function resolveFontSize(size) {
    if (typeof size === 'number' && Number.isFinite(size)) return `${size}px`;
    if (typeof size !== 'string') return undefined;
    const value = size.trim();
    if (!value) return undefined;
    if (/^-?\d+(?:\.\d+)?$/.test(value)) return `${value}px`;
    if (/^-?\d+(?:\.\d+)?(?:px|rem|em|%)$/i.test(value)) return value;
    return undefined;
}

function applyChangeCase(value, mode = 'none') {
    const text = String(value ?? '');
    switch (mode) {
        case 'sentence':
            return text.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/gi, (match, prefix, letter) => `${prefix}${letter.toUpperCase()}`);
        case 'lowercase': return text.toLowerCase();
        case 'uppercase': return text.toUpperCase();
        case 'toggle':
            return Array.from(text, character => character === character.toLowerCase() ? character.toUpperCase() : character.toLowerCase()).join('');
        case 'capitalize':
            return text.toLowerCase().replace(/\b([a-z])/gi, letter => letter.toUpperCase());
        default: return text;
    }
}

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

const Typography = React.forwardRef(function Typography(
    {
        children,
        variant = 'body',
        as,
        component,
        fontFamily = 'default',
        size,
        weight,
        color = 'auto',
        align,
        leading,
        tracking,
        lineHeight,
        letterSpacing,
        highlight = false,
        highlightColor = '#FFF176',
        highlightTextColor = '#111827',
        listStyle = 'none',
        changeCase = 'none',
        truncate = false,
        lineClamp,
        italic = false,
        underline = false,
        strikethrough = false,
        uppercase = false,
        lowercase = false,
        capitalize = false,
        nowrap = false,
        balance = false,
        pretty = false,
        inline = false,
        display,
        shift,
        overlay,
        overlayPosition = 'none',
        overlayOffset = 16,
        className = '',
        style,
        id,
        title,
        htmlFor,
        href,
        target,
        rel,
        order,
        inherit = false,
        ...props
    },
    ref
) {
    const { x: shiftX, y: shiftY } = resolveShift(shift);
    const overlayPlacement = resolveOverlayPlacement({
        overlay,
        overlayPosition,
        overlayOffset,
        shiftX,
        shiftY,
    });

    const variantExists = isTitleVariant(variant) || Object.prototype.hasOwnProperty.call(TEXT_VARIANTS, variant) || ['link', 'code', 'quote'].includes(variant);
    const safeVariant = variantExists ? variant : 'body';
    const isTitle = isTitleVariant(safeVariant);
    const textPreset = TEXT_VARIANTS[safeVariant] || TEXT_VARIANTS.body;
    const customColor = isCustomCssColor(color) ? color.trim() : null;
    const colorClass = customColor ? '' : resolveClass(color, COLOR_CLASSES);
    const normalizedFontFamily = typeof fontFamily === 'string' ? fontFamily.trim() : 'default';
    const resolvedFontFamily = Object.prototype.hasOwnProperty.call(FONT_FAMILIES, normalizedFontFamily) ? FONT_FAMILIES[normalizedFontFamily] : normalizedFontFamily || FONT_FAMILIES.default;
    const numericSize = resolveFontSize(size);

    const resolvedTransform = overlayPlacement.enabled
        ? overlayPlacement.translateTransform
        : ((shiftX || shiftY) ? `translate3d(${shiftX}px, ${shiftY}px, 0)` : '');
    const combinedTransform = [resolvedTransform, style?.transform].filter(Boolean).join(' ');

    const typographyClassName = cn(
        isTitle ? TITLE_VARIANTS[safeVariant].className : textPreset.className,
        resolveClass(numericSize ? undefined : size, SIZE_CLASSES),
        resolveClass(weight, WEIGHT_CLASSES),
        colorClass,
        resolveClass(align, ALIGNMENT_CLASSES),
        resolveClass(leading, LEADING_CLASSES),
        resolveClass(tracking, TRACKING_CLASSES),
        overlayPlacement.enabled && 'z-30 max-w-full',
        italic && 'italic', underline && 'underline', strikethrough && 'line-through',
        uppercase && 'uppercase', lowercase && 'lowercase', capitalize && 'capitalize',
        nowrap && 'whitespace-nowrap', balance && 'text-balance', pretty && 'text-pretty', inline && 'inline',
        display === 'block' && 'block', display === 'inline-block' && 'inline-block', display === 'flex' && 'flex', display === 'inline-flex' && 'inline-flex',
        (truncate === true || lineClamp) && (LINE_CLAMP_CLASSES[lineClamp] || (truncate === true && !lineClamp ? 'truncate' : '')),
        typeof truncate === 'string' && 'truncate',
        listStyle === 'none' && typeof children === 'string' && children.includes('\n') && 'whitespace-pre-wrap',
        className
    );

    const mergedStyle = {
        fontFamily: inherit ? 'inherit' : resolvedFontFamily,
        ...(numericSize ? { fontSize: numericSize } : {}),
        ...(lineHeight !== undefined && lineHeight !== null && lineHeight !== '' ? { lineHeight: Number.isFinite(Number(lineHeight)) ? Number(lineHeight) : lineHeight } : {}),
        ...(letterSpacing !== undefined && letterSpacing !== null && letterSpacing !== '' ? { letterSpacing: Number.isFinite(Number(letterSpacing)) ? `${Number(letterSpacing)}px` : letterSpacing } : {}),
        ...(inherit ? { fontSize: 'inherit', fontWeight: 'inherit', lineHeight: 'inherit' } : {}),
        ...(customColor ? { color: customColor } : {}),
        ...(overlayPlacement.enabled ? overlayPlacement.style : {}),
        ...style,
        ...(combinedTransform ? { transform: combinedTransform } : {}),
    };

    const requestedComponent = component || as;
    const mantineLeading = { none: '1', tight: '1.25', snug: '1.375', normal: '1.5', relaxed: '1.625', loose: '2' }[leading] || leading;
    const mantineTracking = { tighter: '-0.05em', tight: '-0.025em', normal: '0em', wide: '0.025em', wider: '0.05em', widest: '0.1em' }[tracking] || tracking;

    const commonProps = {
        ...props,
        'data-overlay-position': overlayPlacement.enabled ? overlayPlacement.position : undefined,
        className: typographyClassName,
        style: mergedStyle,
        ...(align ? { ta: align } : {}),
        ...(weight ? { fw: weight } : {}),
        ...(leading ? { lh: mantineLeading } : {}),
        ...(tracking ? { lts: mantineTracking } : {}),
        ...(truncate ? { truncate: true } : {}),
        ...(lineClamp ? { lineClamp: Number(lineClamp) } : {}),
        ...(italic ? { fs: 'italic' } : {}),
        ...(underline || strikethrough ? { td: underline && strikethrough ? 'underline line-through' : underline ? 'underline' : 'line-through' } : {}),
        ...(uppercase ? { tt: 'uppercase' } : {}),
        ...(lowercase ? { tt: 'lowercase' } : {}),
        ...(capitalize ? { tt: 'capitalize' } : {}),
    };

    const prepareContent = value => highlight && (typeof value === 'string' || typeof value === 'number')
        ? <mark style={{ backgroundColor: highlightColor, color: highlightTextColor || "inherit", borderRadius: '0.15em', paddingInline: '0.12em' }}>{value}</mark>
        : value;

    const renderNode = (content, nodeRef = undefined, nodeId = undefined, nodeTitle = undefined) => {
        const nodeProps = { ...commonProps, ref: nodeRef, id: nodeId, title: nodeTitle };
        if (isTitle) {
            return <Title {...nodeProps} component={requestedComponent || `h${order || TITLE_VARIANTS[safeVariant].order}`} order={order || TITLE_VARIANTS[safeVariant].order} size={numericSize ? undefined : (size && !SIZE_CLASSES[size] ? size : undefined)}>{content}</Title>;
        }
        if (safeVariant === 'link') {
            return <Anchor {...nodeProps} component={requestedComponent || 'a'} href={href} target={target} rel={rel || (target === '_blank' ? 'noopener noreferrer' : undefined)} underline={underline ? 'always' : 'hover'} td={strikethrough ? 'line-through' : undefined}>{content}</Anchor>;
        }
        if (safeVariant === 'code') {
            return <Code {...nodeProps} component={requestedComponent || 'code'} block={display === 'block'}>{content}</Code>;
        }
        if (safeVariant === 'quote') {
            return <Blockquote {...nodeProps} component={requestedComponent || 'blockquote'}>{content}</Blockquote>;
        }
        return <Text {...nodeProps} component={requestedComponent || textPreset.component} size={numericSize ? undefined : (size && !SIZE_CLASSES[size] ? size : undefined)} htmlFor={textPreset.component === 'label' ? htmlFor : undefined} span={inline}>{content}</Text>;
    };

    if (listStyle === 'bullets' || listStyle === 'numbering') {
        const sourceLines = typeof children === 'string' || typeof children === 'number' ? String(children).split(/\r?\n/).map(line => line.trim()).filter(Boolean) : [children];
        const List = listStyle === 'numbering' ? 'ol' : 'ul';
        return (
            <List
                ref={ref}
                id={id}
                title={title}
                data-overlay-position={overlayPlacement.enabled ? overlayPlacement.position : undefined}
                className={cn(
                    listStyle === 'numbering' ? 'my-1 list-decimal pl-6' : 'my-1 list-disc pl-6',
                    colorClass,
                    resolveClass(align, ALIGNMENT_CLASSES),
                    overlayPlacement.enabled && 'z-30 max-w-full'
                )}
                style={{
                    color: customColor || undefined,
                    ...(overlayPlacement.enabled ? overlayPlacement.style : {}),
                    ...(combinedTransform ? { transform: combinedTransform } : {}),
                }}
            >
                {sourceLines.map((line, index) => {
                    const transformedLine = typeof line === 'string' || typeof line === 'number' ? applyChangeCase(line, changeCase) : line;
                    return <li key={`typography-list-${index}`} className="pl-1">{renderNode(prepareContent(transformedLine))}</li>;
                })}
            </List>
        );
    }

    const sourceContent = typeof children === 'string' || typeof children === 'number' ? applyChangeCase(children, changeCase) : children;
    return renderNode(prepareContent(sourceContent), ref, id, title);
});

Typography.displayName = 'Typography';
export default Typography;
export {
    Typography,
    TITLE_VARIANTS,
    TEXT_VARIANTS,
    SIZE_CLASSES as TYPOGRAPHY_SIZES,
    WEIGHT_CLASSES as TYPOGRAPHY_WEIGHTS,
    COLOR_CLASSES as TYPOGRAPHY_COLORS,
    FONT_FAMILIES as TYPOGRAPHY_FONT_FAMILIES,
};
