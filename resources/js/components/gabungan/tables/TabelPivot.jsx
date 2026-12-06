import React, { forwardRef, useImperativeHandle, useMemo, useState } from 'react';
import Button from '@/components/gabungan/dasar/Button';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';

const DEFAULT_INDENTATION = 24;
const EMPTY_ARRAY = [];
const EMPTY_OBJECT = {};



const defaultFormatNumber = value => Number(value || 0).toLocaleString('id-ID');

const defaultFormatCurrency = value => {
    const amount = Number(value || 0);
    if (!amount) return 'Rp -';
    return `Rp ${amount.toLocaleString('id-ID')}`;
};

const getAccessorValue = (row, config) => {
    if (typeof config?.getValue === 'function') return config.getValue(row);
    if (config?.key) return row?.[config.key];
    return null;
};

const formatValue = (value, config) => {
    if (typeof config?.format === 'function') return config.format(value);
    if (config?.format === 'currency') return defaultFormatCurrency(value);
    if (config?.format === 'number') return defaultFormatNumber(value);
    return value ?? '-';
};

const aggregateValues = (rows, config) => {
    if (typeof config?.aggregate === 'function') return config.aggregate(rows);

    if (config?.aggregate === 'count') return rows.length;

    const values = rows.map(row => {
        const value = Number(getAccessorValue(row, config));
        return Number.isFinite(value) ? value : 0;
    });

    switch (config?.aggregate) {
        case 'count':
            return rows.length;
        case 'avg':
            return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
        case 'min':
            return values.length ? values.reduce((min, value) => Math.min(min, value), Infinity) : 0;
        case 'max':
            return values.length ? values.reduce((max, value) => Math.max(max, value), -Infinity) : 0;
        case 'sum':
        default:
            return values.reduce((sum, value) => sum + value, 0);
    }
};

const normalizeGroupValue = (value, config) => {
    if (value === undefined || value === null || value === '') return config?.emptyLabel || '-';
    return String(value);
};

const buildTree = (rows, levels, levelIndex = 0, parentKey = '') => {
    if (levelIndex >= levels.length) return [];

    const level = levels[levelIndex];
    const groups = new Map();

    rows.forEach(row => {
        const rawValue = getAccessorValue(row, level);
        const value = normalizeGroupValue(rawValue, level);

        if (!groups.has(value)) groups.set(value, []);
        groups.get(value).push(row);
    });

    return [...groups.entries()].map(([value, groupRows]) => {
        const key = `${parentKey}${JSON.stringify([level.key, value])}::`;
        const children = buildTree(groupRows, levels, levelIndex + 1, `${key}::`);

        return {
            type: level.type || 'group',
            level: levelIndex,
            key,
            value,
            label: typeof level.format === 'function' ? level.format(value, groupRows) : value,
            rows: groupRows,
            children,
        };
    });
};

const collectExpandableKeys = nodes => {
    const keys = new Set();

    const walk = items => {
        items.forEach(node => {
            if (node.children?.length) {
                keys.add(node.key);
                walk(node.children);
            }
        });
    };

    walk(nodes);
    return keys;
};

const resolveAlign = align => {
    if (align === 'left') return 'left';
    if (align === 'center') return 'center';
    return 'right';
};

const getRowStyles = (node, levels) => {
    const levelConfig = levels[node.level] || {};

    if (typeof levelConfig.rowClassName === 'function') return levelConfig.rowClassName(node);
    if (levelConfig.rowClassName) return levelConfig.rowClassName;

    const defaults = [
        'bg-muted/60 font-bold',
        'bg-card font-semibold',
        'bg-card',
        'bg-card',
    ];

    return defaults[Math.min(node.level, defaults.length - 1)];
};

const getLabelStyles = (node, levels) => {
    const levelConfig = levels[node.level] || {};

    if (typeof levelConfig.labelClassName === 'function') return levelConfig.labelClassName(node);
    if (levelConfig.labelClassName) return levelConfig.labelClassName;

    const defaults = [
        'text-foreground',
        'text-foreground',
        'font-mono font-semibold text-primary',
        'font-mono text-muted-foreground',
    ];

    return defaults[Math.min(node.level, defaults.length - 1)];
};

function PivotRow({ node, levels, valueColumns, expandedKeys, onToggle, indentation, aggregateCache, cellPaddingX, cellPaddingY, bodyFontSize, bodyTextColor, rowColor, stripedRowColor, hoverColor, borderColor, rowVariant, rowHeight, rowCounter }) {
    const hasChildren = node.children?.length > 0;
    const isExpanded = expandedKeys.has(node.key);
    const rowClassName = getRowStyles(node, levels);
    const labelClassName = getLabelStyles(node, levels);
    const showValues = levels[node.level]?.showValues !== false;
    const visibleRowIndex = rowCounter.current++;
    const isStriped = rowVariant === 'striped' && visibleRowIndex % 2 === 1;
    const rowBackground = isStriped ? (stripedRowColor || undefined) : (rowColor || undefined);

    return (
        <>
            <tr
                className={`${rowClassName} border-b transition-colors ${rowVariant === 'minimal' ? 'border-transparent' : ''} ${!rowBackground ? (isStriped ? 'bg-muted/50' : 'bg-card') : ''} ${!hoverColor ? 'hover:bg-muted/70' : ''}`}
                style={{
                    backgroundColor: rowBackground,
                    borderColor: borderColor || undefined,
                    '--pivot-hover-color': hoverColor || undefined,
                    fontSize: `${bodyFontSize}px`,
                    color: bodyTextColor || undefined,
                    ...(rowHeight != null ? { height: `${rowHeight}px` } : {}),
                }}
                onMouseEnter={event => { if (hoverColor) event.currentTarget.style.backgroundColor = hoverColor; }}
                onMouseLeave={event => { event.currentTarget.style.backgroundColor = rowBackground || ''; }}
            >
                <td className="overflow-hidden" style={{ paddingLeft: `${cellPaddingX}px`, paddingRight: `${cellPaddingX}px`, paddingTop: `${cellPaddingY}px`, paddingBottom: `${cellPaddingY}px`, ...(rowHeight != null ? { height: `${rowHeight}px` } : {}) }}>
                    <div className="flex items-center min-w-0" style={{ paddingLeft: `${node.level * indentation}px` }}>
                        {hasChildren ? (
                            <Button
                                type="button"
                                variant="ghost"
                                color="blue"
                                size={20}
                                width="auto"
                                radius={6}
                                onClick={() => onToggle(node.key)}
                                aria-expanded={isExpanded}
                                aria-label={`${isExpanded ? 'Tutup' : 'Buka'} rincian ${node.label}`}
                                className="!h-5 !w-5 !min-w-0 !shrink-0 !p-0 !rounded-md !bg-transparent !text-slate-400 hover:!bg-blue-50 hover:!text-blue-600 dark:hover:!bg-blue-950/30 dark:hover:!text-blue-400"
                            >
                                <Icon name={isExpanded ? 'chevronDown' : 'chevronRight'} size={13} color="currentColor" />
                            </Button>
                        ) : (
                            <span className="w-5 mr-1.5 shrink-0" />
                        )}

                        <div className="min-w-0">
                            <Typography
                                as="span"
                                variant="span"
                                size={bodyFontSize}
                                weight={node.level === 0 ? 'bold' : node.level === 1 ? 'semibold' : 'medium'}
                                color="inherit"
                                className={`${labelClassName} block truncate text-[11px] sm:text-xs`}
                                style={{ color: bodyTextColor || undefined }}
                                title={String(node.label)}
                            >
                                {node.label}
                            </Typography>

                            {levels[node.level]?.subLabel && (
                                <Typography variant="caption" size={9} color="muted" className="mt-0.5 block truncate">
                                    {typeof levels[node.level].subLabel === 'function'
                                        ? levels[node.level].subLabel(node)
                                        : levels[node.level].subLabel}
                                </Typography>
                            )}
                        </div>
                    </div>
                </td>

                {valueColumns.map(column => {
                    const value = aggregateCache.get(node.key)?.[valueColumns.indexOf(column)] ?? 0;

                    return (
                        <td
                            key={column.key}
                            className={`font-mono font-semibold ${column.cellClassName || 'text-foreground'}`}
                            style={{ textAlign: resolveAlign(column.align), padding: `${cellPaddingY}px ${cellPaddingX}px`, borderColor: borderColor || undefined, color: bodyTextColor || undefined, ...(rowHeight != null ? { height: `${rowHeight}px` } : {}) }}
                        >
                            {showValues ? (
                                <Typography as="span" variant="span" size={bodyFontSize} weight="semibold" color="inherit" className={column.cellClassName || ''}
                                    style={{ color: bodyTextColor || undefined }}>
                                    {formatValue(value, column)}
                                </Typography>
                            ) : ''}
                        </td>
                    );
                })}
            </tr>

            {hasChildren && isExpanded && node.children.map(child => (
                <PivotRow
                    key={child.key}
                    node={child}
                    levels={levels}
                    valueColumns={valueColumns}
                    expandedKeys={expandedKeys}
                    onToggle={onToggle}
                    indentation={indentation}
                    aggregateCache={aggregateCache}
                    cellPaddingX={cellPaddingX}
                    cellPaddingY={cellPaddingY}
                    bodyFontSize={bodyFontSize}
                    rowColor={rowColor}
                    stripedRowColor={stripedRowColor}
                    hoverColor={hoverColor}
                    borderColor={borderColor}
                    rowVariant={rowVariant}
                    bodyTextColor={bodyTextColor}
                    rowHeight={rowHeight}
                    rowCounter={rowCounter}
                />
            ))}
        </>
    );
}

const TabelPivot = forwardRef(function TabelPivot({
    data = EMPTY_ARRAY,
    levels = EMPTY_ARRAY,
    valueColumns = EMPTY_ARRAY,
    rowLabelHeader = 'Row Labels',
    grandTotalLabel = 'Grand Total',
    emptyMessage = 'Tidak ada data.',
    emptySubMessage = 'Coba ubah filter atau periode yang digunakan.',
    indentation = DEFAULT_INDENTATION,
    defaultExpanded = false,
    showGrandTotal = true,
    headerClassName = '',
    headerStyle = EMPTY_OBJECT,
    labelColumnWidth = 360,
    variant = 'default',
    headerVariant = 'solid',
    headerColor = '',
    headerGradientTo = '',
    headerTextColor = '',
    rowColor = '',
    stripedRowColor = '',
    hoverColor = '',
    borderColor = '',
    radius = 12,
    bodyTextColor = '',
    bodyFontSize,
    fontSize = 12,
    cellPaddingX = 12,
    cellPaddingY = 10,
    rowHeight = null,
    // Backward-compatible alias for earlier Pivot styling controls.
    rowVariant, 
    stickyHeader = false,
    showExpandControls = true,
    grandTotalBackground = '',
    grandTotalTextColor = '',
    grandTotalClassName = 'border-t border-border bg-muted/70 text-foreground',
    grandTotalLabelClassName = 'text-foreground',
    grandTotalCellClassName = 'text-foreground',
}, ref) {
    const safeData = Array.isArray(data) ? data : EMPTY_ARRAY;

    const tree = useMemo(() => buildTree(safeData, levels), [safeData, levels]);
    const allExpandableKeys = useMemo(() => collectExpandableKeys(tree), [tree]);

    const [expansionState, setExpansionState] = useState(() => ({
        mode: defaultExpanded ? 'all' : 'manual',
        keys: new Set(),
    }));
    const expandedKeys = useMemo(() => expansionState.mode === 'all'
        ? new Set([...allExpandableKeys].filter(key => !expansionState.keys.has(key)))
        : new Set([...expansionState.keys].filter(key => allExpandableKeys.has(key))),
    [expansionState, allExpandableKeys]);

    useImperativeHandle(ref, () => ({
        expandAll: () => setExpansionState({ mode: 'all', keys: new Set() }),
        collapseAll: () => setExpansionState({ mode: 'manual', keys: new Set() }),
    }), [allExpandableKeys]);

    const grandTotals = useMemo(() => {
        return valueColumns.map(column => ({
            ...column,
            value: aggregateValues(safeData, column),
        }));
    }, [safeData, valueColumns]);

    const handleToggle = key => {
        setExpansionState(prev => {
            const next = new Set(prev.keys);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return { ...prev, keys: next };
        });
    };

    const aggregateCache = useMemo(() => {
        const cache = new Map();
        const walk = nodes => nodes.forEach(node => {
            cache.set(node.key, valueColumns.map(column => aggregateValues(node.rows, column)));
            walk(node.children);
        });
        walk(tree);
        return cache;
    }, [tree, valueColumns]);

    const safeRadius = `${Math.max(0, Math.min(32, Number(radius) || 0))}px`;
    const safeFontSize = Math.max(10, Math.min(20, Number(bodyFontSize ?? fontSize) || 12));
    const safePaddingX = Math.max(0, Math.min(32, Number(cellPaddingX) || 0));
    const safePaddingY = Math.max(0, Math.min(24, Number(cellPaddingY) || 0));
    const safeRowHeight = rowHeight == null ? null : Math.max(28, Math.min(100, Number(rowHeight) || 28));
    const requestedRowVariant = rowVariant ?? variant;
    const resolvedRowVariant = ['default', 'striped', 'minimal'].includes(requestedRowVariant) ? requestedRowVariant : 'default';
    const resolvedHeaderColor = headerColor || 'var(--primary)';
    const resolvedHeaderTextColor = headerTextColor || 'var(--primary-foreground)';
    const resolvedHeaderVariant = headerVariant === 'gradient' ? 'gradient' : 'solid';
    const rowCounter = { current: 0 };
    const headerBackgroundImage = resolvedHeaderVariant === 'gradient'
        ? `linear-gradient(120deg, ${resolvedHeaderColor}, ${headerGradientTo || 'color-mix(in srgb, var(--primary) 72%, var(--background))'})`
        : 'none';

    return (
        <div className="w-full overflow-hidden border border-border bg-card text-card-foreground transition-all duration-200 ease-out" style={{ borderRadius: safeRadius, borderColor: borderColor || 'var(--border)' }}>
            {showExpandControls && allExpandableKeys.size > 0 && (
                <div className="flex items-center justify-end gap-1.5 border-b px-3 py-2 dark:border-slate-800" style={{ borderColor: borderColor || undefined }}>
                    <Button
                        type="button"
                        variant="ghost"
                        color="blue"
                        size={28}
                        width="auto"
                        radius={6}
                        onClick={() => setExpansionState({ mode: 'all', keys: new Set() })}
                        className="!h-7 !w-auto !min-w-0 !px-2.5 !py-0 !text-blue-700 hover:!bg-blue-50 dark:!text-blue-300 dark:hover:!bg-blue-950/40"
                    >
                        <Typography as="span" variant="span" size={11} weight="medium" color="inherit">Expand all</Typography>
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        color="slate"
                        size={28}
                        width="auto"
                        radius={6}
                        onClick={() => setExpansionState({ mode: 'manual', keys: new Set() })}
                        className="!h-7 !w-auto !min-w-0 !px-2.5 !py-0 !text-slate-600 hover:!bg-slate-100 dark:!text-slate-300 dark:hover:!bg-slate-800"
                    >
                        <Typography as="span" variant="span" size={11} weight="medium" color="inherit">Collapse all</Typography>
                    </Button>
                </div>
            )}
            <div className="w-full overflow-x-auto">
            <table className={`w-full table-fixed border-collapse text-left text-xs ${resolvedRowVariant === 'minimal' ? 'border-separate border-spacing-0' : ''}`} style={{ fontSize: `${safeFontSize}px` }}>
                <colgroup>
                    <col style={{ width: `${labelColumnWidth}px` }} />

                    {valueColumns.map(column => (
                        <col
                            key={column.key}
                            style={{ width: column.width ? `${column.width}px` : undefined }}
                        />
                    ))}
                </colgroup>

                <thead>
                    <tr
                        className={`border-b font-bold uppercase tracking-wider text-[10px] select-none ${resolvedRowVariant === 'minimal' ? 'normal-case tracking-normal' : ''} ${headerClassName} ${stickyHeader ? 'sticky top-0 z-10' : ''}`}
                        style={{
                            backgroundColor: resolvedHeaderColor,
                            color: resolvedHeaderTextColor,
                            borderColor: borderColor || 'var(--border)',
                            backgroundImage: headerBackgroundImage,
                            backgroundSize: '100% 100%',
                            backgroundPosition: 'center',
                            backgroundRepeat: 'no-repeat',
                            ...headerStyle,
                        }}
                    >
                        <th className="px-3 py-3 text-left" style={{ borderColor: borderColor || undefined }}>
                            <Typography as="span" variant="span" size={10} weight="bold" color="inherit">
                                {rowLabelHeader}
                            </Typography>
                        </th>

                        {valueColumns.map(column => (
                            <th
                                key={column.key}
                                className="px-3 py-3 whitespace-nowrap"
                                style={{ textAlign: resolveAlign(column.align), borderColor: borderColor || undefined }}
                            >
                                <Typography as="span" variant="span" size={10} weight="bold" color="inherit">
                                    {column.label}
                                </Typography>
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="text-foreground" style={{ color: bodyTextColor || undefined }}>
                    {tree.length ? (
                        tree.map(node => (
                            <PivotRow
                                key={node.key}
                                node={node}
                                levels={levels}
                                valueColumns={valueColumns}
                                expandedKeys={expandedKeys}
                                onToggle={handleToggle}
                                indentation={indentation}
                                aggregateCache={aggregateCache}
                                cellPaddingX={safePaddingX}
                                cellPaddingY={safePaddingY}
                                bodyFontSize={safeFontSize}
                                rowColor={rowColor}
                                stripedRowColor={stripedRowColor}
                                hoverColor={hoverColor}
                                borderColor={borderColor}
                                rowVariant={resolvedRowVariant}
                                rowHeight={safeRowHeight}
                                rowCounter={rowCounter}
                                bodyTextColor={bodyTextColor}
                            />
                        ))
                    ) : (
                        <tr>
                            <td colSpan={valueColumns.length + 1} className="py-10 text-center text-xs text-slate-400">
                                <Typography as="div" variant="span" size={12} weight="semibold" color="inherit">{emptyMessage}</Typography>
                                <Typography as="div" variant="span" size={10} color="muted" className="mt-1">{emptySubMessage}</Typography>
                            </td>
                        </tr>
                    )}

                    {showGrandTotal && (
                        <tr className={`${grandTotalClassName} font-black`} style={{ backgroundColor: grandTotalBackground || undefined, color: grandTotalTextColor || undefined, borderColor: borderColor || 'var(--border)', fontSize: `${safeFontSize}px`, ...(safeRowHeight != null ? { height: `${safeRowHeight}px` } : {}) }}>
                            <td className={`px-3 py-2.5 text-[11px] ${grandTotalLabelClassName}`} style={{ color: grandTotalTextColor || undefined, paddingLeft: `${safePaddingX}px`, paddingRight: `${safePaddingX}px`, paddingTop: `${safePaddingY}px`, paddingBottom: `${safePaddingY}px` }}>
                                <Typography as="span" variant="span" size={11} weight="black" color="inherit" style={{ color: grandTotalTextColor || undefined }}>{grandTotalLabel}</Typography>
                            </td>

                            {grandTotals.map(column => (
                                <td
                                    key={column.key}
                                    className={`px-3 py-2.5 text-[11px] font-black font-mono ${grandTotalCellClassName}`} style={{ textAlign: resolveAlign(column.grandTotalAlign ?? column.align), padding: `${safePaddingY}px ${safePaddingX}px`, color: grandTotalTextColor || undefined }}
                                >
                                    <Typography as="span" variant="span" size={11} weight="black" color="inherit" style={{ color: grandTotalTextColor || undefined }}>{formatValue(column.value, column)}</Typography>
                                </td>
                            ))}
                        </tr>
                    )}
                </tbody>
            </table>

            </div>

        </div>
    );
});

export default TabelPivot;