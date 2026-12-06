import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Grid.jsx
 *
 * Universal cross-platform Grid & GridItem primitives.
 * - mode="fixed" + columns (angka) -> GridView.count / GridCells.Fixed / numColumns
 * - mode="adaptive" + minItemWidth (px/dp) -> MaxCrossAxisExtent / GridCells.Adaptive
 * - gap, rowGap, columnGap dalam angka (px/dp)
 */

const GRID_GAPS = {
    none: '0px',
    xs: '0.5rem',
    sm: '0.75rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '2.5rem',
};

const GRID_ALIGN_ITEMS = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
};

const GRID_JUSTIFY_ITEMS = {
    start: 'justify-items-start',
    center: 'justify-items-center',
    end: 'justify-items-end',
    stretch: 'justify-items-stretch',
};

const GRID_AUTO_FLOW = {
    row: 'grid-flow-row',
    column: 'grid-flow-col',
    dense: 'grid-flow-dense',
    'row-dense': 'grid-flow-row-dense',
};

const isNumericValue = (value) => (
    (typeof value === 'number' && Number.isFinite(value))
    || (typeof value === 'string' && value.trim() !== '' && /^-?(?:\d+\.?\d*|\.\d+)$/.test(value.trim()))
);

const resolveGapValue = (value) => {
    if (value === undefined || value === null || value === false) return undefined;
    if (isNumericValue(value)) return `${Math.max(0, Number(value))}px`;
    if (typeof value === 'string') {
        const trimmed = value.trim();
        if (Object.prototype.hasOwnProperty.call(GRID_GAPS, trimmed)) {
            return GRID_GAPS[trimmed];
        }
        return trimmed;
    }
    return undefined;
};

const Grid = React.forwardRef(function Grid(
    {
        children,
        as: Component = 'div',
        mode,
        columns = 3,
        minItemWidth = 220,
        gap = 16,
        rowGap,
        columnGap,
        align = 'stretch',
        justify = 'stretch',
        autoFlow = 'row',
        className = '',
        style,
        ...props
    },
    ref
) {
    const resolvedMode = mode || (minItemWidth !== undefined && columns === undefined ? 'adaptive' : 'fixed');
    const safeColumns = Math.max(1, Math.min(12, Math.round(Number(columns) || 1)));
    const safeMinItemWidth = Math.max(60, Number(minItemWidth) || 220);

    const gridTemplateColumns = resolvedMode === 'adaptive'
        ? `repeat(auto-fit, minmax(min(100%, ${safeMinItemWidth}px), 1fr))`
        : `repeat(${safeColumns}, minmax(0, 1fr))`;

    const resolvedGap = resolveGapValue(gap);
    const resolvedRowGap = resolveGapValue(rowGap);
    const resolvedColumnGap = resolveGapValue(columnGap);

    const alignClass = GRID_ALIGN_ITEMS[align] || GRID_ALIGN_ITEMS.stretch;
    const justifyClass = GRID_JUSTIFY_ITEMS[justify] || GRID_JUSTIFY_ITEMS.stretch;
    const flowClass = GRID_AUTO_FLOW[autoFlow] || GRID_AUTO_FLOW.row;

    return (
        <Component
            {...props}
            ref={ref}
            data-slot="grid"
            data-mode={resolvedMode}
            data-columns={resolvedMode === 'fixed' ? safeColumns : undefined}
            className={cn(
                'grid w-full min-w-0',
                alignClass,
                justifyClass,
                flowClass,
                className
            )}
            style={{
                gridTemplateColumns,
                ...(resolvedGap !== undefined ? { gap: resolvedGap } : {}),
                ...(resolvedRowGap !== undefined ? { rowGap: resolvedRowGap } : {}),
                ...(resolvedColumnGap !== undefined ? { columnGap: resolvedColumnGap } : {}),
                ...style,
            }}
        >
            {children}
        </Component>
    );
});

Grid.displayName = 'Grid';

const GridItem = React.forwardRef(function GridItem(
    {
        children,
        as: Component = 'div',
        colSpan = 1,
        rowSpan = 1,
        alignSelf,
        justifySelf,
        className = '',
        style,
        ...props
    },
    ref
) {
    let gridColumn;
    if (colSpan === 'full') {
        gridColumn = '1 / -1';
    } else if (isNumericValue(colSpan) && Number(colSpan) > 1) {
        const span = Math.max(1, Math.round(Number(colSpan)));
        gridColumn = `span ${span} / span ${span}`;
    }

    let gridRow;
    if (isNumericValue(rowSpan) && Number(rowSpan) > 1) {
        const span = Math.max(1, Math.round(Number(rowSpan)));
        gridRow = `span ${span} / span ${span}`;
    }

    return (
        <Component
            {...props}
            ref={ref}
            data-slot="grid-item"
            className={cn('min-w-0', className)}
            style={{
                ...(gridColumn ? { gridColumn } : {}),
                ...(gridRow ? { gridRow } : {}),
                ...(alignSelf ? { alignSelf } : {}),
                ...(justifySelf ? { justifySelf } : {}),
                ...style,
            }}
        >
            {children}
        </Component>
    );
});

GridItem.displayName = 'GridItem';

export { Grid, GridItem, GRID_GAPS };
export default Grid;