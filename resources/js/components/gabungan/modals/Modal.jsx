'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
    getShapeStyle,
    getShadowEffectStyle,
    normalizeCornerFrame,
    getCornerFramePositionStyle,
    getCornerFrameLineStyle,
} from '../theme/Style';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import Button from '@/components/gabungan/dasar/Button';
import Divider from '@/components/gabungan/layouts/Divider';
import { Grid, GridItem } from '@/components/gabungan/layouts/Grid';
import {
    Dialog,
    DialogTrigger,
    DialogClose,
    DialogContent,
    DialogTitle,
    DialogDescription,
} from './dialog';
import {
    MODAL_DENSITIES,
    resolveModalSize,
    getModalSurfaceLogic,
    getModalContentClass,
    getModalOverlayClass,
    getModalHeaderClass,
    getModalBodyClass,
    getModalFooterClass,
    getModalPanelClass,
    getModalLayoutDividerProps,
} from './ModalLogic';

const ModalStyleContext = React.createContext({
    variant: 'auto',
    color: 'auto',
    density: 'comfortable',
    layoutDivider: 'visible',
    isSolidSurface: false,
});

const SMOOTH_EDGE_STYLE = {
    backgroundClip: 'padding-box',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
};

function expandBorderRadius(borderRadius, offset) {
    if (!borderRadius || offset <= 0) return borderRadius;

    const values = borderRadius.trim().split(/\s+/);
    const corners = values.length === 1
        ? [values[0], values[0], values[0], values[0]]
        : values.length === 2
            ? [values[0], values[1], values[0], values[1]]
            : values.length === 3
                ? [values[0], values[1], values[2], values[1]]
                : values.slice(0, 4);

    return corners.map((radius) => {
        if (/^0(?:\.0+)?(?:px|rem|em|%)?$/.test(radius)) return '0';

        const match = radius.match(/^(-?\d*\.?\d+)(px|rem|em|%)$/);
        if (!match) return radius;

        const [, value, unit] = match;
        return unit === 'px'
            ? `${Number(value) + offset}px`
            : `calc(${value}${unit} + ${offset}px)`;
    }).join(' ');
}

function toFiniteNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
}

function Modal(props) {
    return <Dialog data-slot="modal-root" {...props} />;
}

function ModalTrigger(props) {
    return <DialogTrigger data-slot="modal-trigger" {...props} />;
}

function ModalClose(props) {
    return <DialogClose data-slot="modal-close" {...props} />;
}

function ModalDivider({
    className = '',
    variant,
    orientation = 'horizontal',
    thickness = 1,
    spacing = 0,
    ...props
}) {
    const context = React.useContext(ModalStyleContext);
    const effectiveVariant = variant ?? context.layoutDivider ?? 'visible';
    const dividerProps = getModalLayoutDividerProps({
        variant: effectiveVariant,
        isSolidSurface: context.isSolidSurface,
        className,
    });

    if (dividerProps.hidden) return null;

    return (
        <Divider
            data-slot="modal-divider"
            data-variant={effectiveVariant}
            mode="line"
            orientation={orientation}
            lineStyle={dividerProps.lineStyle}
            color={dividerProps.color}
            thickness={thickness}
            spacing={spacing}
            className={dividerProps.className}
            {...props}
        />
    );
}

function ModalContent({
    children,
    size = 580,
    variant = 'auto',
    color = 'auto',
    gradientDirection = 'br',
    borderEnabled,
    borderColor,
    borderWidth,
    borderStyle = 'solid',
    shape = 'default',
    radius = 16,
    flipHorizontal = false,
    flipVertical = false,
    placement = 'center',
    density = 'comfortable',
    layoutDivider = 'visible',
    overlay = 'default',
    overlayClassName = '',
    className = '',
    surfaceClassName: surfaceClassNameOverride = '',
    style,
    cornerFrame = false,
    stack = false,
    stackShape = shape,
    stackDepth = 1,
    stackOffset = 6,
    stackRotate = 0,
    stackTranslateX = 0,
    stackTranslateY = 0,
    stackColor,
    stackBorderColor,
    stackBorderWidth = 1,
    stackOpacity = 0.85,
    stackFlipHorizontal,
    stackFlipVertical,
    effect = 'none',
    effectColor,
    effectOpacity,
    effectOffsetX,
    effectOffsetY,
    effectBlur,
    effectSpread,
    ...props
}) {
    const safeDensity = MODAL_DENSITIES[density] ? density : 'comfortable';
    const { isFullscreen, widthStyle } = resolveModalSize(size);
    const contentClassName = getModalContentClass({ size, placement, className });

    const {
        safeVariant,
        isSolidSurface,
        surfaceClassName,
        contentColorClassName,
        surfaceStyle,
        contentStyle,
    } = getModalSurfaceLogic({
        variant,
        color,
        gradientDirection,
        borderEnabled,
        borderColor,
        borderWidth,
        borderStyle,
        isOuterSurface: true,
    });

    const effectiveRadius = isFullscreen ? 0 : (shape === 'default' ? radius : undefined);
    const shapeStyle = getShapeStyle(shape, flipHorizontal, flipVertical, effectiveRadius);
    const contentShapeStyle = shapeStyle.borderRadius ? { borderRadius: shapeStyle.borderRadius } : {};

    const offset = Math.max(0, toFiniteNumber(stackOffset, 6));
    const depth = stack ? Math.min(5, Math.max(1, Math.floor(toFiniteNumber(stackDepth, 1)))) : 0;
    const safeBorderWidth = Math.max(0, toFiniteNumber(stackBorderWidth, 1));
    const safeStackRotate = toFiniteNumber(stackRotate, 0);
    const safeStackTranslateX = toFiniteNumber(stackTranslateX, 0);
    const safeStackTranslateY = toFiniteNumber(stackTranslateY, 0);
    const safeStackOpacity = Math.max(0.15, Math.min(1, toFiniteNumber(stackOpacity, 0.85)));
    const stackTransform = safeStackRotate !== 0 || safeStackTranslateX !== 0 || safeStackTranslateY !== 0
        ? `translate(${safeStackTranslateX}px, ${safeStackTranslateY}px) rotate(${safeStackRotate}deg)`
        : undefined;

    const stackBaseShapeStyle = getShapeStyle(
        stackShape,
        stackFlipHorizontal ?? flipHorizontal,
        stackFlipVertical ?? flipVertical,
        shape === 'default' && stackShape === 'default' ? effectiveRadius : undefined,
    );

    const shadowEffectStyle = getShadowEffectStyle({
        effect,
        effectColor,
        effectOpacity,
        effectOffsetX,
        effectOffsetY,
        effectBlur,
        effectSpread,
    });
    const cornerFrameConfig = normalizeCornerFrame(cornerFrame);

    const getStackShapeStyle = (distance) => ({
        ...stackBaseShapeStyle,
        ...(stackBaseShapeStyle.borderRadius
            ? { borderRadius: expandBorderRadius(stackBaseShapeStyle.borderRadius, distance) }
            : {}),
    });

    return (
        <DialogContent
            data-slot="modal-content"
            data-variant={safeVariant}
            data-color={typeof color === 'string' ? color : 'auto'}
            className={cn(contentClassName, contentColorClassName, 'relative')}
            overlayClassName={getModalOverlayClass(overlay, overlayClassName)}
            style={{ ...widthStyle, ...contentStyle }}
            {...props}
        >
            <ModalStyleContext.Provider
                value={{
                    variant: safeVariant,
                    color,
                    density: safeDensity,
                    layoutDivider,
                    isSolidSurface,
                }}
            >
                {depth > 0 && Array.from({ length: depth }, (_, index) => {
                    const distance = (depth - index) * offset;
                    const layerOpacity = Math.max(0.25, Math.min(1, safeStackOpacity - index * 0.12));

                    return (
                        <div
                            key={`modal-stack-${index}`}
                            data-slot="modal-stack"
                            aria-hidden="true"
                            className={cn('pointer-events-none absolute border', surfaceClassName)}
                            style={{
                                ...SMOOTH_EDGE_STYLE,
                                ...getStackShapeStyle(distance),
                                ...surfaceStyle,
                                top: -distance,
                                right: -distance,
                                bottom: -distance,
                                left: -distance,
                                transform: stackTransform,
                                transformOrigin: stackTransform ? 'center' : undefined,
                                ...(stackColor !== undefined ? { backgroundColor: stackColor, backgroundImage: 'none' } : {}),
                                ...(stackBorderColor !== undefined ? { borderColor: stackBorderColor } : {}),
                                borderWidth: `${safeBorderWidth}px`,
                                borderStyle: safeBorderWidth > 0 ? 'solid' : 'none',
                                opacity: layerOpacity,
                                zIndex: 1,
                            }}
                        />
                    );
                })}

                {Object.keys(shadowEffectStyle).length > 0 && (
                    <div
                        data-slot="modal-shadow-effect"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[4] bg-transparent"
                        style={{ ...shapeStyle, ...shadowEffectStyle }}
                    />
                )}

                <div
                    data-slot="modal-surface"
                    aria-hidden="true"
                    className={cn(
                        'pointer-events-none absolute inset-0 z-[5]',
                        surfaceClassName,
                        surfaceClassNameOverride,
                    )}
                    style={{
                        ...SMOOTH_EDGE_STYLE,
                        ...surfaceStyle,
                        ...shapeStyle,
                        ...style,
                    }}
                />

                {cornerFrameConfig.enabled && cornerFrameConfig.positions.length > 0 && (
                    <div
                        data-slot="modal-corner-frame"
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0 z-20 overflow-visible',
                            cornerFrameConfig.className,
                        )}
                    >
                        {cornerFrameConfig.positions.map((position) => {
                            const custom = cornerFrameConfig.positionOptions?.[position] || {};
                            const marker = custom.marker ?? cornerFrameConfig.marker;
                            const frameColor = custom.color ?? cornerFrameConfig.color;
                            const markerSize = custom.size ?? cornerFrameConfig.size;
                            const frameIcon = custom.icon ?? cornerFrameConfig.icon;
                            const showLine = custom.line ?? cornerFrameConfig.line;
                            const lineLength = custom.lineLength ?? cornerFrameConfig.lineLength;
                            const thickness = custom.thickness ?? cornerFrameConfig.thickness;

                            const positionStyle = getCornerFramePositionStyle(
                                position,
                                custom.offset ?? cornerFrameConfig.offset,
                                cornerFrameConfig.positionOptions,
                            );

                            const lineStyle = getCornerFrameLineStyle(position, {
                                style: cornerFrameConfig.style,
                                color: frameColor,
                                thickness,
                                lineLength,
                            });

                            const isCorner =
                                position.includes('-') &&
                                !position.endsWith('-center') &&
                                !position.startsWith('left-') &&
                                !position.startsWith('right-');

                            return (
                                <React.Fragment key={`modal-corner-frame-${position}`}>
                                    {showLine && (
                                        <span
                                            style={{
                                                ...positionStyle,
                                                ...(isCorner
                                                    ? {
                                                        position: 'absolute',
                                                        width: `${lineLength}px`,
                                                        height: `${lineLength}px`,
                                                        backgroundColor: 'transparent',
                                                        borderTop: position.startsWith('top-')
                                                            ? `${thickness}px solid ${frameColor}`
                                                            : 'none',
                                                        borderBottom: position.startsWith('bottom-')
                                                            ? `${thickness}px solid ${frameColor}`
                                                            : 'none',
                                                        borderLeft: position.endsWith('-left')
                                                            ? `${thickness}px solid ${frameColor}`
                                                            : 'none',
                                                        borderRight: position.endsWith('-right')
                                                            ? `${thickness}px solid ${frameColor}`
                                                            : 'none',
                                                        boxSizing: 'border-box',
                                                    }
                                                    : {
                                                        ...lineStyle,
                                                        transform: 'translate(-50%, -50%)',
                                                    }),
                                                opacity: custom.opacity ?? 1,
                                                pointerEvents: 'none',
                                            }}
                                        />
                                    )}

                                    {marker !== 'none' && (
                                        <span
                                            style={{
                                                ...positionStyle,
                                                position: 'absolute',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                width: marker === 'icon'
                                                    ? `${markerSize}px`
                                                    : `${Math.max(4, markerSize / 3)}px`,
                                                height: marker === 'icon'
                                                    ? `${markerSize}px`
                                                    : `${Math.max(4, markerSize / 3)}px`,
                                                color: frameColor,
                                                backgroundColor: marker === 'dot'
                                                    ? frameColor
                                                    : 'transparent',
                                                borderRadius: marker === 'dot' ? '9999px' : 0,
                                                transform: `${positionStyle.transform || ''}${marker === 'diamond' ? ' rotate(45deg)' : ''}`,
                                                opacity: custom.opacity ?? 1,
                                                pointerEvents: 'none',
                                            }}
                                        >
                                            {marker === 'icon' && frameIcon && (
                                                <Icon
                                                    name={frameIcon}
                                                    size={markerSize}
                                                    color={frameColor}
                                                />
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
                        'relative z-10 flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden',
                        contentColorClassName,
                    )}
                    style={{ ...contentShapeStyle, ...contentStyle }}
                >
                    {children}
                </div>
            </ModalStyleContext.Provider>
        </DialogContent>
    );
}

function ModalHeader({
    title,
    description,
    eyebrow,
    actions,
    showCloseButton = false,
    onClose,
    variant = 'inherit',
    color,
    borderColor,
    borderWidth,
    density,
    divider = true,
    layoutDivider,
    className = '',
    titleClassName = '',
    descriptionClassName = '',
    style,
    children,
    ...props
}) {
    const context = React.useContext(ModalStyleContext);
    const effectiveDensity = MODAL_DENSITIES[density] ? density : context.density;
    const effectiveColor = color ?? context.color;
    const effectiveLayoutDivider = layoutDivider ?? context.layoutDivider ?? 'visible';
    const effectiveDivider = divider && effectiveLayoutDivider !== 'hidden';

    const { surfaceClassName, surfaceStyle, contentStyle } = getModalSurfaceLogic({
        variant,
        color: effectiveColor,
        borderColor,
        borderWidth,
        isOuterSurface: false,
        allowInherit: true,
    });

    return (
        <>
            <header
                data-slot="modal-header"
                className={cn(
                    getModalHeaderClass({ density: effectiveDensity }),
                    surfaceClassName,
                    className,
                )}
                style={{ ...surfaceStyle, ...contentStyle, ...style }}
                {...props}
            >
                {(eyebrow || title || description || actions || showCloseButton) && (
                    <div className="flex min-w-0 items-start gap-3">
                        <div className="min-w-0 flex-1 space-y-1">
                            {eyebrow && (
                                <Typography
                                    as="span"
                                    variant="caption"
                                    color="auto"
                                    className="block text-[10px] font-semibold uppercase tracking-[0.16em] !text-current opacity-65"
                                >
                                    {eyebrow}
                                </Typography>
                            )}

                            {title && (
                                <DialogTitle
                                    className={cn(
                                        'text-base font-semibold leading-tight tracking-tight !text-current sm:text-lg',
                                        titleClassName,
                                    )}
                                >
                                    {title}
                                </DialogTitle>
                            )}

                            {description && (
                                <DialogDescription
                                    className={cn(
                                        'max-w-2xl text-xs leading-relaxed !text-current opacity-75 sm:text-sm',
                                        descriptionClassName,
                                    )}
                                >
                                    {description}
                                </DialogDescription>
                            )}
                        </div>

                        {(actions || showCloseButton) && (
                            <div className="ml-auto flex shrink-0 items-center gap-1.5">
                                {actions}
                                {showCloseButton && (
                                    <DialogClose asChild>
                                        <Button
                                            type="button"
                                            variant="soft"
                                            color="currentColor"
                                            size="xs"
                                            width="fit"
                                            aria-label="Tutup modal"
                                            onClick={onClose}
                                            className="size-8 rounded-lg p-0 opacity-85 hover:opacity-100"
                                        >
                                            <Icon name="close" size={16} color="currentColor" />
                                        </Button>
                                    </DialogClose>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {children}
            </header>

            {effectiveDivider && <ModalDivider variant={effectiveLayoutDivider} />}
        </>
    );
}

function ModalBody({
    children,
    density,
    layout = 'default',
    gridColumns,
    minItemWidth,
    gridGap,
    variant = 'inherit',
    color,
    borderColor,
    borderWidth,
    scrollable = true,
    className = '',
    gridClassName = '',
    style,
    ...props
}) {
    const context = React.useContext(ModalStyleContext);
    const effectiveDensity = MODAL_DENSITIES[density] ? density : context.density;
    const effectiveColor = color ?? context.color;
    const densityConfig = MODAL_DENSITIES[effectiveDensity] || MODAL_DENSITIES.comfortable;

    const { surfaceClassName, surfaceStyle, contentStyle } = getModalSurfaceLogic({
        variant,
        color: effectiveColor,
        borderColor,
        borderWidth,
        isOuterSurface: false,
        allowInherit: true,
    });

    const isGridLayout = layout === 'grid-2' || layout === 'grid-3' || layout === 'split';
    const defaultMinWidth = layout === 'split' ? 220 : layout === 'grid-3' ? 180 : 210;
    const resolvedGap = gridGap !== undefined ? gridGap : (layout === 'split' ? 0 : densityConfig.gridGap);

    return (
        <div
            data-slot="modal-body"
            data-variant={variant}
            data-layout={layout}
            className={cn(
                getModalBodyClass({
                    density: effectiveDensity,
                    layout,
                    scrollable,
                }),
                surfaceClassName,
                className,
            )}
            style={{ ...surfaceStyle, ...contentStyle, ...style }}
            {...props}
        >
            {isGridLayout ? (
                <Grid
                    mode={gridColumns !== undefined ? 'fixed' : 'adaptive'}
                    columns={gridColumns}
                    minItemWidth={minItemWidth ?? defaultMinWidth}
                    gap={resolvedGap}
                    align="stretch"
                    className={gridClassName}
                >
                    {children}
                </Grid>
            ) : children}
        </div>
    );
}

function ModalFooter({
    children,
    density,
    align = 'end',
    divider = true,
    layoutDivider,
    variant = 'inherit',
    color,
    borderColor,
    borderWidth,
    className = '',
    style,
    ...props
}) {
    const context = React.useContext(ModalStyleContext);
    const effectiveDensity = MODAL_DENSITIES[density] ? density : context.density;
    const effectiveColor = color ?? context.color;
    const effectiveLayoutDivider = layoutDivider ?? context.layoutDivider ?? 'visible';
    const effectiveDivider = divider && effectiveLayoutDivider !== 'hidden';

    const { surfaceClassName, surfaceStyle, contentStyle } = getModalSurfaceLogic({
        variant,
        color: effectiveColor,
        borderColor,
        borderWidth,
        isOuterSurface: false,
        allowInherit: true,
    });

    return (
        <>
            {effectiveDivider && <ModalDivider variant={effectiveLayoutDivider} />}

            <footer
                data-slot="modal-footer"
                className={cn(
                    getModalFooterClass({
                        density: effectiveDensity,
                        align,
                    }),
                    surfaceClassName,
                    className,
                )}
                style={{ ...surfaceStyle, ...contentStyle, ...style }}
                {...props}
            >
                {children}
            </footer>
        </>
    );
}

function ModalSection({
    title,
    description,
    actions,
    columns = 1,
    minItemWidth,
    gap,
    density,
    children,
    className = '',
    contentClassName = '',
    ...props
}) {
    const context = React.useContext(ModalStyleContext);
    const effectiveDensity = MODAL_DENSITIES[density] ? density : context.density;
    const densityConfig = MODAL_DENSITIES[effectiveDensity] || MODAL_DENSITIES.comfortable;
    const hasHeading = Boolean(title || description || actions);
    const numericColumns = Math.max(1, Math.round(Number(columns) || 1));
    const resolvedGap = gap !== undefined ? gap : densityConfig.gridGap;
    const defaultAdaptiveWidth = numericColumns === 2 ? 210 : numericColumns === 3 ? 180 : 150;

    return (
        <section
            data-slot="modal-section"
            className={cn('min-w-0', densityConfig.section, className)}
            {...props}
        >
            {hasHeading && (
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                        {title && (
                            typeof title === 'string' || typeof title === 'number' ? (
                                <Typography
                                    as="h3"
                                    variant="subtitle2"
                                    color="auto"
                                    className="text-sm font-semibold tracking-tight !text-current"
                                >
                                    {title}
                                </Typography>
                            ) : title
                        )}

                        {description && (
                            typeof description === 'string' || typeof description === 'number' ? (
                                <Typography
                                    as="p"
                                    variant="body2"
                                    color="auto"
                                    className="text-xs leading-relaxed !text-current opacity-75 sm:text-sm"
                                >
                                    {description}
                                </Typography>
                            ) : description
                        )}
                    </div>

                    {actions && <div className="shrink-0">{actions}</div>}
                </div>
            )}

            <Grid
                mode={numericColumns === 1 && minItemWidth === undefined ? 'fixed' : 'adaptive'}
                columns={numericColumns === 1 && minItemWidth === undefined ? 1 : undefined}
                minItemWidth={numericColumns === 1 && minItemWidth === undefined ? undefined : (minItemWidth ?? defaultAdaptiveWidth)}
                gap={resolvedGap}
                align="stretch"
                className={contentClassName}
            >
                {children}
            </Grid>
        </section>
    );
}

function ModalPanel({
    children,
    variant = 'soft',
    color,
    borderColor,
    borderWidth,
    density,
    className = '',
    style,
    ...props
}) {
    const context = React.useContext(ModalStyleContext);
    const effectiveColor = color ?? context.color;
    const effectiveDensity = MODAL_DENSITIES[density] ? density : context.density;

    const densityPanelPadding = {
        compact: 'p-3 sm:p-3.5',
        comfortable: 'p-4 sm:p-5',
        spacious: 'p-5 sm:p-6',
    };

    const { surfaceClassName, surfaceStyle, contentStyle } = getModalSurfaceLogic({
        variant,
        color: effectiveColor,
        borderColor,
        borderWidth,
        isOuterSurface: false,
        allowInherit: true,
    });

    return (
        <div
            data-slot="modal-panel"
            className={cn(
                getModalPanelClass({ variant }),
                densityPanelPadding[effectiveDensity],
                surfaceClassName,
                className,
            )}
            style={{ ...surfaceStyle, ...contentStyle, ...style }}
            {...props}
        >
            {children}
        </div>
    );
}

export {
    Modal,
    ModalTrigger,
    ModalClose,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    ModalSection,
    ModalPanel,
    ModalDivider,
    ModalDivider as ModalLayoutDivider,
    Grid as ModalGrid,
    GridItem as ModalGridItem,
    ModalStyleContext,
};

export default Modal;