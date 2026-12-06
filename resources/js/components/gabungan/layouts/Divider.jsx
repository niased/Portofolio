import React, { useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import { getStyleColorValue } from '@/components/gabungan/theme/Style';
import { cn } from '@/lib/utils';

const LINE_STYLES = new Set(['solid', 'dashed', 'dotted', 'double', 'fade', 'gradient']);
const FRAME_VARIANTS = new Set(['header', 'box', 'fieldset']);
const LABEL_ALIGNMENTS = new Set(['left', 'center', 'right']);

function isAutoColorToken(color) {
    const normalized = String(color ?? 'auto').trim().toLowerCase();
    return !normalized || normalized === 'auto' || normalized === 'default';
}

function resolveDividerColor(color) {
    if (isAutoColorToken(color)) {
        return 'var(--border)';
    }
    const normalized = String(color).trim().toLowerCase();
    if (normalized === 'theme' || normalized === 'primary') {
        return 'var(--primary)';
    }
    return getStyleColorValue(color, 'default');
}

function buildFrameSurface({ surface, color, surfaceColor }) {
    const normalizedSurface = String(surface ?? 'subtle').trim().toLowerCase();

    if (normalizedSurface === 'transparent') {
        return { className: 'bg-transparent', style: {} };
    }

    const activeFillColor = !isAutoColorToken(surfaceColor)
        ? resolveDividerColor(surfaceColor)
        : (!isAutoColorToken(color) ? resolveDividerColor(color) : null);

    if (normalizedSurface === 'filled') {
        if (activeFillColor) {
            return {
                className: '',
                style: { backgroundColor: activeFillColor },
            };
        }
        return {
            className: 'bg-neutral-100/95 dark:bg-neutral-900',
            style: {},
        };
    }

    if (normalizedSurface === 'tinted' || normalizedSurface === 'soft') {
        if (activeFillColor) {
            return {
                className: '',
                style: {
                    backgroundColor: `color-mix(in srgb, ${activeFillColor} 18%, transparent)`,
                },
            };
        }
        return {
            className: 'bg-neutral-100/80 dark:bg-white/[0.035]',
            style: {},
        };
    }

    // Default: 'subtle' — memakai dark:bg-black/35 agar frame bersarang terlihat lebih gelap & dalam
    if (activeFillColor) {
        return {
            className: '',
            style: {
                backgroundColor: `color-mix(in srgb, ${activeFillColor} 10%, transparent)`,
            },
        };
    }

    return {
        className: 'bg-neutral-50/80 dark:bg-black/35',
        style: {},
    };
}

function buildHorizontalLineStyle({ lineStyle, color, thickness }) {
    const safeThickness = Math.max(1, Math.min(12, Number(thickness) || 1));

    if (lineStyle === 'fade') {
        return {
            height: `${safeThickness}px`,
            backgroundImage: `linear-gradient(to right, transparent, ${color} 18%, ${color} 82%, transparent)`,
        };
    }

    if (lineStyle === 'gradient') {
        return {
            height: `${safeThickness}px`,
            backgroundImage: `linear-gradient(to right, ${color}, color-mix(in srgb, ${color} 22%, transparent))`,
        };
    }

    return {
        height: 0,
        borderTopWidth: `${safeThickness}px`,
        borderTopStyle: lineStyle,
        borderTopColor: color,
    };
}

function buildVerticalLineStyle({ lineStyle, color, thickness }) {
    const safeThickness = Math.max(1, Math.min(12, Number(thickness) || 1));

    if (lineStyle === 'fade') {
        return {
            width: `${safeThickness}px`,
            backgroundImage: `linear-gradient(to bottom, transparent, ${color} 18%, ${color} 82%, transparent)`,
        };
    }

    if (lineStyle === 'gradient') {
        return {
            width: `${safeThickness}px`,
            backgroundImage: `linear-gradient(to bottom, ${color}, color-mix(in srgb, ${color} 22%, transparent))`,
        };
    }

    return {
        width: 0,
        borderLeftWidth: `${safeThickness}px`,
        borderLeftStyle: lineStyle,
        borderLeftColor: color,
    };
}

/**
 * Universal Divider & Framed Section Wrapper.
 * - Tanpa `children` (atau `mode="line"`): garis pemisah horizontal / vertical.
 * - Dengan `children` (atau `mode="frame"`): pembungkus berbingkai dengan header,
 *   opsional garis pemisah penuh (`headerDivider`), dan permukaan dalam yang mengikuti `color` / `surfaceColor`.
 */
export default function Divider({
    children,
    mode = 'auto',
    frameVariant = 'header',
    headerDivider = true,
    orientation = 'horizontal',
    title,
    label,
    subtitle,
    icon,
    actions = null,
    labelAlign = 'center',
    lineStyle = 'solid',
    thickness = 1,
    color = 'auto',
    surface = 'subtle',
    surfaceColor = 'auto',
    radius = 16,
    padding = 20,
    headerPaddingX,
    headerPaddingY = 14,
    gap = 16,
    spacing = 0,
    collapsible = false,
    defaultOpen = true,
    open: controlledOpen,
    onOpenChange,
    className = '',
    headerClassName = '',
    bodyClassName = '',
    lineClassName = '',
    style,
    ...props
}) {
    const hasChildren = React.Children.count(children) > 0;
    const resolvedMode = mode === 'line' || mode === 'frame'
        ? mode
        : (hasChildren ? 'frame' : 'line');

    const safeFrameVariant = FRAME_VARIANTS.has(frameVariant) ? frameVariant : 'header';
    const safeLineStyle = LINE_STYLES.has(lineStyle) ? lineStyle : 'solid';
    const safeAlign = LABEL_ALIGNMENTS.has(labelAlign) ? labelAlign : 'center';
    const safeThickness = Math.max(1, Math.min(12, Number(thickness) || 1));
    const safeRadius = Math.max(0, Math.min(40, Number(radius) ?? 16));
    const safePadding = Math.max(0, Math.min(64, Number(padding) ?? 20));
    const safeHeaderPaddingX = headerPaddingX !== undefined
        ? Math.max(0, Math.min(64, Number(headerPaddingX) || 0))
        : safePadding;
    const safeHeaderPaddingY = Math.max(6, Math.min(40, Number(headerPaddingY) || 14));
    const safeGap = Math.max(0, Math.min(48, Number(gap) ?? 16));
    const safeSpacing = Math.max(0, Math.min(64, Number(spacing) || 0));

    const resolvedColor = resolveDividerColor(color);
    const displayTitle = title ?? label;

    const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
    const isControlledOpen = controlledOpen !== undefined;
    const isOpen = isControlledOpen ? Boolean(controlledOpen) : internalOpen;

    const handleToggleOpen = () => {
        if (!collapsible) return;
        const next = !isOpen;
        if (!isControlledOpen) setInternalOpen(next);
        onOpenChange?.(next);
    };

    const renderHeadingBadge = (compact = false) => {
        if (!displayTitle && !icon) return null;

        return (
            <span className="inline-flex min-w-0 items-center gap-2">
                {icon && (
                    React.isValidElement(icon)
                        ? icon
                        : <Icon name={icon} size={compact ? 14 : 16} color="currentColor" className="shrink-0 opacity-80" />
                )}
                {displayTitle && (
                    <Typography
                        variant="span"
                        component="span"
                        size={compact ? 12 : 14}
                        weight="semibold"
                        color="auto"
                        className="truncate"
                    >
                        {displayTitle}
                    </Typography>
                )}
            </span>
        );
    };

    if (resolvedMode === 'line') {
        if (orientation === 'vertical') {
            const verticalStyle = buildVerticalLineStyle({
                lineStyle: safeLineStyle,
                color: resolvedColor,
                thickness: safeThickness,
            });

            return (
                <div
                    role="separator"
                    aria-orientation="vertical"
                    style={{
                        alignSelf: 'stretch',
                        minHeight: '20px',
                        marginInline: safeSpacing ? `${safeSpacing}px` : undefined,
                        ...verticalStyle,
                        ...style,
                    }}
                    className={cn('inline-block shrink-0', lineClassName, className)}
                    {...props}
                />
            );
        }

        const horizontalStyle = buildHorizontalLineStyle({
            lineStyle: safeLineStyle,
            color: resolvedColor,
            thickness: safeThickness,
        });

        const hasInlineLabel = Boolean(displayTitle || icon);

        if (!hasInlineLabel) {
            return (
                <div
                    role="separator"
                    aria-orientation="horizontal"
                    style={{
                        marginBlock: safeSpacing ? `${safeSpacing}px` : undefined,
                        ...horizontalStyle,
                        ...style,
                    }}
                    className={cn('w-full shrink-0', lineClassName, className)}
                    {...props}
                />
            );
        }

        return (
            <div
                role="separator"
                aria-orientation="horizontal"
                style={{
                    marginBlock: safeSpacing ? `${safeSpacing}px` : undefined,
                    ...style,
                }}
                className={cn('flex w-full min-w-0 items-center gap-3', className)}
                {...props}
            >
                {safeAlign !== 'left' && (
                    <span
                        aria-hidden="true"
                        style={horizontalStyle}
                        className={cn('min-w-[16px] flex-1', lineClassName)}
                    />
                )}
                <div className="inline-flex max-w-full shrink-0 items-center gap-2 text-muted-foreground">
                    {renderHeadingBadge(true)}
                </div>
                {safeAlign !== 'right' && (
                    <span
                        aria-hidden="true"
                        style={horizontalStyle}
                        className={cn('min-w-[16px] flex-1', lineClassName)}
                    />
                )}
            </div>
        );
    }

    const frameBorderStyle = {
        borderColor: resolvedColor,
        borderWidth: `${safeThickness}px`,
        borderStyle: ['dashed', 'dotted', 'double'].includes(safeLineStyle) ? safeLineStyle : 'solid',
        borderRadius: `${safeRadius}px`,
    };

    const frameSurface = buildFrameSurface({ surface, color, surfaceColor });

    if (safeFrameVariant === 'fieldset') {
        return (
            <fieldset
                style={{
                    ...frameBorderStyle,
                    ...frameSurface.style,
                    padding: `${safePadding}px`,
                    marginBlock: safeSpacing ? `${safeSpacing}px` : undefined,
                    ...style,
                }}
                className={cn('min-w-0 w-full transition-colors', frameSurface.className, className)}
                {...props}
            >
                {(displayTitle || icon || actions) && (
                    <legend className={cn('ml-1 inline-flex max-w-full items-center gap-2.5 px-2 text-foreground', headerClassName)}>
                        {renderHeadingBadge(true)}
                        {actions && <span className="inline-flex items-center gap-1.5">{actions}</span>}
                    </legend>
                )}
                <div style={{ gap: `${safeGap}px` }} className={cn('flex min-w-0 flex-col', bodyClassName)}>
                    {children}
                </div>
            </fieldset>
        );
    }

    if (safeFrameVariant === 'box') {
        return (
            <div
                style={{
                    ...frameBorderStyle,
                    ...frameSurface.style,
                    padding: `${safePadding}px`,
                    marginBlock: safeSpacing ? `${safeSpacing}px` : undefined,
                    ...style,
                }}
                className={cn('min-w-0 w-full transition-colors', frameSurface.className, className)}
                {...props}
            >
                {(displayTitle || icon || subtitle || actions) && (
                    <div
                        style={{ marginBottom: `${Math.max(8, Math.round(safeGap * 0.75))}px` }}
                        className={cn('flex min-w-0 flex-wrap items-center justify-between gap-2', headerClassName)}
                    >
                        <div className="min-w-0">
                            {renderHeadingBadge(true)}
                            {subtitle && (
                                <Typography variant="caption" size={12} color="muted" className="mt-0.5 block">
                                    {subtitle}
                                </Typography>
                            )}
                        </div>
                        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
                    </div>
                )}
                <div style={{ gap: `${safeGap}px` }} className={cn('flex min-w-0 flex-col', bodyClassName)}>
                    {children}
                </div>
            </div>
        );
    }

    const hasHeader = Boolean(displayTitle || icon || subtitle || actions || collapsible);
    const showHeaderDivider = hasHeader && Boolean(headerDivider);
    const headerDividerStyle = buildHorizontalLineStyle({
        lineStyle: safeLineStyle,
        color: resolvedColor,
        thickness: safeThickness,
    });
    const innerRadius = Math.max(0, safeRadius - safeThickness);
    const headerRadiusStyle = {
        borderTopLeftRadius: `${innerRadius}px`,
        borderTopRightRadius: `${innerRadius}px`,
        ...(!isOpen ? {
            borderBottomLeftRadius: `${innerRadius}px`,
            borderBottomRightRadius: `${innerRadius}px`,
        } : {}),
    };

    return (
        <section
            style={{
                ...frameBorderStyle,
                ...frameSurface.style,
                marginBlock: safeSpacing ? `${safeSpacing}px` : undefined,
                ...style,
            }}
            className={cn('min-w-0 w-full transition-colors', frameSurface.className, className)}
            {...props}
        >
            {hasHeader && (
                <>
                    <div
                        onClick={collapsible ? handleToggleOpen : undefined}
                        role={collapsible ? 'button' : undefined}
                        tabIndex={collapsible ? 0 : undefined}
                        aria-expanded={collapsible ? isOpen : undefined}
                        onKeyDown={collapsible ? (event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                handleToggleOpen();
                            }
                        } : undefined}
                        style={{
                            paddingInline: `${safeHeaderPaddingX}px`,
                            paddingBlock: `${safeHeaderPaddingY}px`,
                            ...headerRadiusStyle,
                        }}
                        className={cn(
                            'flex min-w-0 flex-wrap items-center justify-between gap-3',
                            collapsible && 'cursor-pointer select-none transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]',
                            headerClassName,
                        )}
                    >
                        <div className="min-w-0 flex-1">
                            {renderHeadingBadge(false)}
                            {subtitle && (
                                <Typography variant="caption" size={12} color="muted" className="mt-0.5 block">
                                    {subtitle}
                                </Typography>
                            )}
                        </div>

                        {(actions || collapsible) && (
                            <div
                                className="flex shrink-0 flex-wrap items-center gap-2"
                                onClick={(event) => event.stopPropagation()}
                            >
                                {actions}
                                {collapsible && (
                                    <button
                                        type="button"
                                        onClick={handleToggleOpen}
                                        aria-label={isOpen ? 'Tutup bagian' : 'Buka bagian'}
                                        className="grid size-7 place-items-center rounded-md text-muted-foreground transition hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
                                    >
                                        <Icon
                                            name={isOpen ? 'chevronUp' : 'chevronDown'}
                                            size={15}
                                            color="currentColor"
                                        />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {isOpen && showHeaderDivider && (
                        <div
                            role="separator"
                            aria-orientation="horizontal"
                            style={headerDividerStyle}
                            className={cn('w-full', lineClassName)}
                        />
                    )}
                </>
            )}

            {isOpen && (
                <div
                    style={{
                        paddingInline: `${safePadding}px`,
                        paddingBottom: `${safePadding}px`,
                        paddingTop: showHeaderDivider || !hasHeader ? `${safePadding}px` : '0px',
                        gap: `${safeGap}px`,
                    }}
                    className={cn('flex min-w-0 flex-col', bodyClassName)}
                >
                    {children}
                </div>
            )}
        </section>
    );
}