import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import Checkbox from '@/components/gabungan/inputs/Checkbox';
import Search from '@/components/gabungan/inputs/Search';
import { getColumnId, readColumnValue, useTabelLogic } from './TabelLogic';
import Pagination from './pagenation';
import Filter from './filter';
import Toolbar from './Toolbar';

const EMPTY_ARRAY = [];
const defaultGetItemId = item => item?.id;
const tableScrollbarStyles = `
.table-scroll-area::-webkit-scrollbar-button,
.table-scroll-area::-webkit-scrollbar-button:single-button,
.table-scroll-area::-webkit-scrollbar-button:horizontal:decrement,
.table-scroll-area::-webkit-scrollbar-button:horizontal:increment,
.table-scroll-area::-webkit-scrollbar-button:vertical:decrement,
.table-scroll-area::-webkit-scrollbar-button:vertical:increment {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
    background: transparent !important;
}
.table-scroll-area::-webkit-scrollbar-corner {
    display: none !important;
}
`;
const getColumnAlignment = column => {
    const explicitAlign = String(column?.headerAlign ?? column?.align ?? '').toLowerCase();
    if (['left', 'center', 'right'].includes(explicitAlign)) return explicitAlign;

    const cellClassName = Array.isArray(column?.cellClassName)
        ? column.cellClassName.join(' ')
        : typeof column?.cellClassName === 'string'
            ? column.cellClassName
            : '';

    // Read alignment utility classes from the body cell so header and body
    // share the same alignment. Use a real whitespace boundary (\s), not
    // an escaped backslash sequence.
    if (/(^|\s)(text-right|text-end)(\s|$)/.test(cellClassName)) return 'right';
    if (/(^|\s)(text-center)(\s|$)/.test(cellClassName)) return 'center';
    return 'left';
};

export default function Tabel({
    data = EMPTY_ARRAY, columns = EMPTY_ARRAY, selectedIds = EMPTY_ARRAY, onSelectAll, onSelectRow, onEditRow,
    getItemId = defaultGetItemId, getRowNumber, emptyMessage = 'Tidak ada data ditemukan.', zoomLevel = 100,
    enableSearch = false, enableSorting = false, enableFiltering = false, enablePagination = false,
    enableColumnVisibility = false, enableColumnReordering = false, enableColumnResizing = false,
    enableClickToCopy = false, enableDensity = false, enableFullscreen = false,
    pageSize: initialPageSize = 10, pageSizeOptions = [10, 25, 50, 100], showToolbar = false, toolbarProps = {},
    manualPagination = false, manualSorting = false, manualFiltering = false, pageCount, totalRows,
    onPaginationChange, onSortingChange, onColumnVisibilityChange, onColumnOrderChange, onColumnWidthsChange,
    initialSorting = null, initialColumnVisibility = {}, initialColumnOrder = null, initialColumnWidths = {},
    className = '', tableClassName = '', density: controlledDensity, onDensityChange, isProcessing = false,
    variant = 'default', headerVariant = 'solid', headerColor = '#092b5c', headerGradientTo = '#0752c9', headerTextColor = '#ffffff',
    rowColor = '#ffffff', stripedRowColor = '#f8fafc', hoverColor = '#f1f5f9', borderColor = '#e2e8f0', radius = 12,
    bodyTextColor = '', bodyFontSize = 12, cellPaddingX = 12, cellPaddingY = null, rowHeight = null,
    paginationVariant = 'numbered', paginationRadius = 6, paginationColor = '', paginationBackgroundColor = '',
    paginationTextColor = '', paginationHoverColor = '', paginationActiveColor = '#62615c',
    paginationActiveTextColor = '#ffffff', paginationLabels = {},
}) {
    const safeData = Array.isArray(data) ? data : EMPTY_ARRAY;
    const safeColumns = Array.isArray(columns) ? columns : EMPTY_ARRAY;
    const safeSelectedIds = Array.isArray(selectedIds) ? selectedIds : EMPTY_ARRAY;
    const safeVariant = ['default', 'striped', 'minimal'].includes(variant) ? variant : 'default';
    const [densityState, setDensityState] = useState('normal');
    const [fullscreen, setFullscreen] = useState(false);
    const resizeDragRef = useRef(null);
    const tableScrollRef = useRef(null);
    const [scrollViewportWidth, setScrollViewportWidth] = useState(0);
    const [zoomState, setZoomState] = useState(() => Math.max(50, Math.min(150, Number(zoomLevel) || 100)));
    useEffect(() => { setZoomState(Math.max(50, Math.min(150, Number(zoomLevel) || 100))); }, [zoomLevel]);
    useEffect(() => {
        const element = tableScrollRef.current;
        if (!element) return undefined;

        const updateWidth = () => {
            const nextWidth = Math.max(0, Math.round(element.clientWidth));
            setScrollViewportWidth(current => current === nextWidth ? current : nextWidth);
        };

        updateWidth();
        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', updateWidth);
            return () => window.removeEventListener('resize', updateWidth);
        }

        const observer = new ResizeObserver(updateWidth);
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    const density = controlledDensity ?? densityState;
    const setDensity = useCallback(value => { setDensityState(value); onDensityChange?.(value); }, [onDensityChange]);
    const logic = useTabelLogic({ data: safeData, columns: safeColumns, initialPageSize, initialSorting, initialColumnVisibility, initialColumnOrder, initialColumnWidths, manualPagination, manualSorting, manualFiltering, pageCount, totalRows, onPaginationChange, onSortingChange, onColumnVisibilityChange, onColumnOrderChange, onColumnWidthsChange });
    const hasColumnManager = enableColumnVisibility || enableColumnReordering || enableColumnResizing;
    const filterDefinitions = useMemo(() => safeColumns
        .filter(column => column.hidden !== true && column.enableColumnFilter !== false && column.filterable !== false)
        .map(column => {
            const id = getColumnId(column);
            if (id == null) return null;

            const rawOptions = Array.isArray(column.filterOptions)
                ? column.filterOptions
                : safeData.map(row => readColumnValue(row, column));
            const options = [...new Map(rawOptions
                .filter(option => option !== null && option !== undefined && String(option?.value ?? option?.label ?? option).trim() !== '')
                .map(option => {
                    const value = option && typeof option === 'object'
                        ? String(option.value ?? option.id ?? option.label ?? option.name ?? '')
                        : String(option);
                    const label = option && typeof option === 'object'
                        ? String(option.label ?? option.name ?? option.value ?? option.id ?? value)
                        : value;
                    return [value, { value, label }];
                })).values()]
                .sort((a, b) => a.label.localeCompare(b.label, 'id-ID', { numeric: true, sensitivity: 'base' }));

            return {
                id,
                label: column.label ?? id,
                options,
                value: logic.columnFilters[id]?.value ?? [],
                mode: 'equals',
                multiple: true,
                allowCustom: false,
                closeOnSelect: false,
                showSelectedBackground: true,
                showSelectionCount: true,
            };
        })
        .filter(Boolean), [safeColumns, safeData, logic.columnFilters]);
    const displayColumns = hasColumnManager ? logic.orderedColumns.filter(column => !enableColumnVisibility || logic.columnVisibility[getColumnId(column)] !== false).filter(column => column.hidden !== true) : safeColumns.filter(column => column.hidden !== true);
    const rows = enablePagination ? logic.paginatedData : (enableSearch || enableFiltering || enableSorting ? logic.sortedData : safeData);
    const selectedSet = useMemo(() => new Set(safeSelectedIds), [safeSelectedIds]);
    const selectableRows = rows.filter(item => item?.status !== 'CANCELLED');
    const selectedVisibleCount = selectableRows.reduce((count, item) => count + Number(selectedSet.has(getItemId(item))), 0);
    const selectedRowsForToolbar = safeData.filter(item => item?.status !== 'CANCELLED' && selectedSet.has(getItemId(item)));
    const cancelSelectedRows = () => {
        if (typeof toolbarProps.onCancelSelected === 'function') {
            toolbarProps.onCancelSelected(selectedRowsForToolbar);
            return;
        }
        if (typeof onSelectAll === 'function') {
            onSelectAll(false, selectedRowsForToolbar);
            return;
        }
        selectedRowsForToolbar.forEach(item => onSelectRow?.(getItemId(item), item));
    };
    const editSelectedRows = () => {
        if (typeof toolbarProps.onEditSelected === 'function') {
            toolbarProps.onEditSelected(selectedRowsForToolbar);
            return;
        }
        if (selectedRowsForToolbar.length === 1) onEditRow?.(selectedRowsForToolbar[0]);
    };
    const editSelectedDisabled = !toolbarProps.onEditSelected && selectedRowsForToolbar.length !== 1;
    const isAllSelected = selectableRows.length > 0 && selectedVisibleCount === selectableRows.length;
    const isIndeterminate = selectedVisibleCount > 0 && !isAllSelected;
    const hasActions = Boolean(onSelectAll || onSelectRow || onEditRow);
    const safeZoom = Number.isFinite(Number(zoomState)) ? Math.max(50, Math.min(150, Number(zoomState))) : 100;
    const changeZoom = useCallback((amount) => setZoomState(current => Math.max(50, Math.min(150, current + amount))), []);
    const densityClasses = density === 'compact' ? 'py-1.5' : density === 'comfortable' ? 'py-4' : 'py-2.5';
    const tableRadius = `${Math.max(0, Math.min(32, Number(radius) || 0))}px`;
    // Only Solid and Gradient are supported. Legacy values such as Pattern
    // intentionally fall back to Solid.
    const safeHeaderVariant = headerVariant === 'gradient' ? 'gradient' : 'solid';
    const headerStyle = {
        backgroundColor: headerColor,
        color: headerTextColor,
        backgroundImage: safeHeaderVariant === 'gradient'
            ? `linear-gradient(120deg, ${headerColor}, ${headerGradientTo})`
            : 'none',
    };
    const tableShellStyle = { borderRadius: tableRadius, borderColor: borderColor || undefined };
    const bodyBorderStyle = { borderColor: borderColor || undefined, color: bodyTextColor || undefined, fontSize: `${Math.max(10, Math.min(20, Number(bodyFontSize) || 12))}px` };
    const bodyCellStyle = {
        paddingLeft: `${Math.max(0, Math.min(32, Number(cellPaddingX) || 0))}px`,
        paddingRight: `${Math.max(0, Math.min(32, Number(cellPaddingX) || 0))}px`,
        ...(cellPaddingY != null ? {
            paddingTop: `${Math.max(0, Math.min(24, Number(cellPaddingY) || 0))}px`,
            paddingBottom: `${Math.max(0, Math.min(24, Number(cellPaddingY) || 0))}px`,
        } : {}),
        ...(rowHeight != null ? { height: `${Math.max(28, Math.min(100, Number(rowHeight) || 28))}px` } : {}),
        fontSize: `${Math.max(10, Math.min(20, Number(bodyFontSize) || 12))}px`,
        color: bodyTextColor || undefined,
    };

    const handleCopy = useCallback(async value => {
        if (value == null || typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return;
        try { await navigator.clipboard.writeText(String(value)); } catch (error) { console.warn('Gagal menyalin isi sel.', error); }
    }, []);
    const resetAll = useCallback(() => { logic.clearFilters(); logic.setSorting(null); logic.setPageIndex(0); toolbarProps.onReset?.(); }, [logic.clearFilters, logic.setSorting, logic.setPageIndex, toolbarProps.onReset]);
    const handleSelectAll = checked => onSelectAll?.(checked, selectableRows);
    const colSpan = Math.max(1, displayColumns.length + Number(hasActions) + Number(Boolean(getRowNumber)));

    // One explicit width map drives every cell through <colgroup>.
    // The last data column may absorb a small amount of free space so the
    // table fills its viewport without the browser redistributing widths.
    const getColumnResizeWidth = (column, columnId) => {
        const minWidth = Math.max(50, Number(column.minWidth) || 50);
        const maxWidth = Math.max(minWidth, Number(column.maxWidth) || 800);
        const savedWidth = Number(logic.columnWidths[columnId]);
        const configuredWidth = typeof column.width === 'number'
            ? column.width
            : (/^\s*\d+(?:\.\d+)?(?:px)?\s*$/.test(String(column.width ?? ''))
                ? Number.parseFloat(column.width)
                : NaN);
        const baseWidth = Number.isFinite(savedWidth) && savedWidth > 0
            ? savedWidth
            : Number.isFinite(configuredWidth) && configuredWidth > 0
                ? configuredWidth
                : 160;
        return Math.max(minWidth, Math.min(maxWidth, baseWidth));
    };

    const baseColumnWidths = enableColumnResizing
        ? displayColumns.map(column => {
            const id = getColumnId(column);
            return id == null ? 0 : getColumnResizeWidth(column, id);
        })
        : [];
    const fixedLeadingWidth = (hasActions ? 64 : 0) + (getRowNumber ? 48 : 0);
    const baseTableWidth = fixedLeadingWidth + baseColumnWidths.reduce((total, width) => total + width, 0);
    // Remaining viewport space is represented by its own empty spacer column.
    // This prevents the browser from distributing extra width across data
    // columns, which could make header and body cells drift apart.
    const resizeSpacerWidth = enableColumnResizing
        ? Math.max(0, scrollViewportWidth - baseTableWidth)
        : 0;
    const resizeTableWidth = enableColumnResizing
        ? baseTableWidth + resizeSpacerWidth
        : null;
    const getEffectiveColumnResizeWidth = (column) => {
        const id = getColumnId(column);
        return id == null ? 0 : getColumnResizeWidth(column, id);
    };
    const getColumnResizeCellStyle = (column) => {
        const width = getEffectiveColumnResizeWidth(column);
        const minWidth = Math.max(50, Number(column.minWidth) || 50);
        const maxWidth = Math.max(minWidth, Number(column.maxWidth) || 800);
        return {
            width: `${width}px`,
            minWidth: `${minWidth}px`,
            maxWidth: `${maxWidth}px`,
            boxSizing: 'border-box',
        };
    };

    const finishColumnResize = event => {
        const drag = resizeDragRef.current;
        if (!drag || (event?.pointerId != null && drag.pointerId !== event.pointerId)) return;
        window.removeEventListener('pointermove', drag.onMove);
        window.removeEventListener('pointerup', drag.onEnd);
        window.removeEventListener('pointercancel', drag.onEnd);
        resizeDragRef.current = null;
    };

    // Mantine-style paired resizing: a divider sits between two columns.
    // Dragging it grows the left column while shrinking the right column
    // (or vice versa), keeping their combined width and table width stable.
    const getResizePairLimits = (leftColumn, rightColumn, leftWidth, rightWidth) => {
        const leftMin = Math.max(50, Number(leftColumn?.minWidth) || 50);
        const leftMax = Math.max(leftMin, Number(leftColumn?.maxWidth) || 800);
        const rightMin = Math.max(50, Number(rightColumn?.minWidth) || 50);
        const rightMax = Math.max(rightMin, Number(rightColumn?.maxWidth) || 800);

        return {
            minDelta: Math.max(leftMin - leftWidth, rightWidth - rightMax),
            maxDelta: Math.min(leftMax - leftWidth, rightWidth - rightMin),
        };
    };

    const applyResizePairDelta = (leftColumn, rightColumn, delta) => {
        const leftId = getColumnId(leftColumn);
        const rightId = getColumnId(rightColumn);
        if (!leftId || !rightId) return;

        const leftWidth = getEffectiveColumnResizeWidth(leftColumn);
        const rightWidth = getEffectiveColumnResizeWidth(rightColumn);
        const { minDelta, maxDelta } = getResizePairLimits(leftColumn, rightColumn, leftWidth, rightWidth);
        const safeDelta = Math.max(minDelta, Math.min(maxDelta, delta));

        const pairWidth = leftWidth + rightWidth;
        const nextLeftWidth = leftWidth + safeDelta;
        logic.setColumnWidths({
            [leftId]: Number(nextLeftWidth.toFixed(2)),
            [rightId]: Number((pairWidth - nextLeftWidth).toFixed(2)),
        });
    };

    const startColumnResize = (event, leftColumn, rightColumn) => {
        if (!enableColumnResizing || isProcessing || !leftColumn || !rightColumn) return;
        event.preventDefault();
        event.stopPropagation();

        const leftId = getColumnId(leftColumn);
        const rightId = getColumnId(rightColumn);
        if (!leftId || !rightId) return;

        const startLeftWidth = getEffectiveColumnResizeWidth(leftColumn);
        const startRightWidth = getEffectiveColumnResizeWidth(rightColumn);
        const { minDelta, maxDelta } = getResizePairLimits(
            leftColumn,
            rightColumn,
            startLeftWidth,
            startRightWidth,
        );
        const pointerId = event.pointerId;
        const startX = event.clientX;
        const drag = {
            pointerId,
            leftId,
            rightId,
            startX,
            startLeftWidth,
            startRightWidth,
            minDelta,
            maxDelta,
            onMove: null,
            onEnd: null,
        };

        drag.onMove = moveEvent => {
            if (moveEvent.pointerId !== pointerId || resizeDragRef.current !== drag) return;
            moveEvent.preventDefault();
            const delta = Math.max(
                drag.minDelta,
                Math.min(drag.maxDelta, moveEvent.clientX - drag.startX),
            );

            // Update both widths in one state change to prevent header/body drift.
            const pairWidth = drag.startLeftWidth + drag.startRightWidth;
            const nextLeftWidth = Math.max(
                drag.startLeftWidth + drag.minDelta,
                Math.min(drag.startLeftWidth + drag.maxDelta, drag.startLeftWidth + delta),
            );
            const nextRightWidth = pairWidth - nextLeftWidth;
            logic.setColumnWidths({
                [drag.leftId]: Number(nextLeftWidth.toFixed(2)),
                [drag.rightId]: Number(nextRightWidth.toFixed(2)),
            });
        };
        drag.onEnd = endEvent => {
            if (endEvent.pointerId !== pointerId || resizeDragRef.current !== drag) return;
            finishColumnResize(endEvent);
        };

        resizeDragRef.current = drag;
        window.addEventListener('pointermove', drag.onMove, { passive: false });
        window.addEventListener('pointerup', drag.onEnd);
        window.addEventListener('pointercancel', drag.onEnd);
    };

    useEffect(() => () => {
        const drag = resizeDragRef.current;
        if (!drag) return;
        window.removeEventListener('pointermove', drag.onMove);
        window.removeEventListener('pointerup', drag.onEnd);
        window.removeEventListener('pointercancel', drag.onEnd);
        resizeDragRef.current = null;
    }, []);

    const tableContent = <div className="mb-3 w-full min-w-0 text-left transition-all duration-200 ease-out" style={{ zoom: `${safeZoom}%` }}>
        {showToolbar && <div className="mb-3 w-full min-w-0 bg-transparent">
            <Toolbar
                {...toolbarProps}
                variant="plain"
                showDivider={false}
                className="w-full bg-transparent p-0"
                isProcessing={isProcessing || toolbarProps.isProcessing}
                columns={safeColumns}
                columnVisibility={logic.columnVisibility}
                onToggleColumn={logic.toggleColumnVisibility}
                columnOrder={logic.columnOrder}
                onReorderColumn={logic.reorderColumn}
                onResetColumns={logic.resetColumns}
                onReset={toolbarProps.onReset ?? resetAll}
                showColumnManager={hasColumnManager}
                showDensity={enableDensity}
                density={density}
                onDensityChange={setDensity}
                zoomLevel={safeZoom}
                showZoom={toolbarProps.showZoom ?? true}
                showMoreOptions={toolbarProps.showMoreOptions ?? true}
                onZoomIn={() => changeZoom(10)}
                onZoomOut={() => changeZoom(-10)}
                onResetZoom={() => setZoomState(100)}
                onFitZoom={() => setZoomState(100)}
                showFullscreen={enableFullscreen}
                isFullscreen={fullscreen}
                onToggleFullscreen={() => setFullscreen(value => !value)}
                selectedCount={toolbarProps.selectedCount ?? selectedRowsForToolbar.length}
                showSelectionActions={toolbarProps.showSelectionActions ?? true}
                onEditSelected={toolbarProps.onEditSelected ?? (onEditRow ? editSelectedRows : undefined)}
                editDisabled={toolbarProps.editDisabled ?? editSelectedDisabled}
                onDeleteSelected={toolbarProps.onDeleteSelected}
                onCancelSelected={toolbarProps.onCancelSelected ?? cancelSelectedRows}
            />
        </div>}
        {(enableSearch || enableFiltering) && (
            <div className="mb-3 flex w-full min-w-0 flex-col gap-2 bg-transparent">
                <div className="flex w-full min-w-0 flex-wrap items-start justify-end gap-2">
                    {enableSearch && (
                        <div className="w-full min-w-0 max-w-[320px]">
                            <Search
                                value={logic.globalFilter}
                                onChange={logic.setGlobalFilter}
                                placeholder="Cari semua kolom..."
                                ariaLabel="Cari semua kolom"
                                variant="leading"
                                color="auto"
                                size={36}
                                radius={7}
                                clearable
                                className="w-full"
                                inputClassName="!text-xs"
                            />
                        </div>
                    )}
                    {enableFiltering && (
                        <Filter
                            filters={filterDefinitions}
                            onFilterChange={logic.setFilter}
                            onClear={logic.clearColumnFilters}
                            showFilterButton
                            showActiveChips={false}
                            menuWidth={352}
                            columns={2}
                        />
                    )}
                </div>

                {enableFiltering && (
                    <Filter
                        filters={filterDefinitions}
                        onFilterChange={logic.setFilter}
                        onClear={logic.clearColumnFilters}
                        showFilterButton={false}
                        showActiveChips
                        className="w-full items-start"
                        menuWidth={352}
                        columns={2}
                    />
                )}
            </div>
        )}
        <div className={`w-full min-w-0 overflow-hidden border bg-white text-left dark:bg-slate-950 ${className}`} style={tableShellStyle}>
        <style>{tableScrollbarStyles}</style>
        <div ref={tableScrollRef} className="table-scroll-area w-full overflow-auto">
        <table
            className={`${enableColumnResizing ? 'table-fixed' : 'w-full'} border-collapse text-left text-xs ${safeVariant === 'minimal' ? 'border-separate border-spacing-0' : ''} ${tableClassName}`}
            style={enableColumnResizing ? { width: `${Math.max(scrollViewportWidth, resizeTableWidth)}px`, minWidth: `${Math.max(scrollViewportWidth, resizeTableWidth)}px`, tableLayout: 'fixed' } : { width: '100%' }}
        >
            {enableColumnResizing && (
                <colgroup>
                    {hasActions && <col style={{ width: '64px' }} />}
                    {getRowNumber && <col style={{ width: '48px' }} />}
                    {displayColumns.map((column, columnIndex) => {
                        const id = getColumnId(column);
                        return id == null ? null : <col key={id} style={{ width: `${getEffectiveColumnResizeWidth(column)}px` }} />;
                    })}
                    <col style={{ width: `${resizeSpacerWidth}px` }} />
                </colgroup>
            )}
            <thead>
                <tr
                    className={`select-none border-b text-[11px] font-bold uppercase tracking-wider ${safeVariant === 'minimal' ? 'normal-case tracking-normal' : ''}`}
                    style={{ ...headerStyle, borderColor }}
                >
                    {hasActions && (
                        <th className="w-16 whitespace-nowrap border-0 px-3 py-3 text-center" style={{ width: '64px', minWidth: '64px', maxWidth: '64px', boxSizing: 'border-box', border: 'none' }}>
                            <div className="flex items-center justify-center gap-1.5">
                                {onSelectAll && (
                                    <Checkbox
                                        checked={isAllSelected}
                                        indeterminate={isIndeterminate}
                                        onChange={event => handleSelectAll(event.currentTarget.checked)}
                                        disabled={selectableRows.length === 0 || isProcessing}
                                        aria-label="Pilih semua baris"
                                        size={18}
                                        radius={4}
                                        color="auto"
                                        variant="auto"
                                        className="inline-flex items-center justify-center"
                                    />
                                )}
                                {onEditRow && <Typography variant="span" size={11} weight="bold" color="inherit" inherit>Aksi</Typography>}
                            </div>
                        </th>
                    )}
                    {getRowNumber && (
                        <th className="w-12 whitespace-nowrap border-0 px-3 py-3 text-center" style={{ width: '48px', minWidth: '48px', maxWidth: '48px', boxSizing: 'border-box', border: 'none' }}>
                            <Typography variant="span" size={11} weight="bold" color="inherit" inherit>No</Typography>
                        </th>
                    )}
                    {displayColumns.map((column, columnIndex) => {
                        const id = getColumnId(column);
                        if (id == null) return null;
                        const sorted = logic.sorting?.id === id ? logic.sorting.direction : null;
                        return (
                            <th
                                key={id}
                                draggable={enableColumnReordering}
                                onDragStart={event => {
                                    if (enableColumnReordering) event.dataTransfer.setData('text/plain', id);
                                }}
                                onDragOver={event => {
                                    if (enableColumnReordering) event.preventDefault();
                                }}
                                onDrop={event => {
                                    if (enableColumnReordering) {
                                        event.preventDefault();
                                        logic.reorderColumn(event.dataTransfer.getData('text/plain'), id);
                                    }
                                }}
                                className={`group/header relative whitespace-nowrap border-0 px-3 py-3 ${enableColumnReordering ? 'cursor-grab' : ''} ${column.className || ''}`}
                                style={{
                                    ...(enableColumnResizing
                                        ? getColumnResizeCellStyle(column)
                                        : {
                                            width: logic.columnWidths[id] ?? column.width,
                                            minWidth: column.minWidth,
                                            maxWidth: column.maxWidth,
                                        }),
                                    borderLeft: 'none',
                                    borderRight: 'none',
                                    borderTop: 'none',
                                    textAlign: getColumnAlignment(column),
                                }}
                            >
                                <div
                                    className="flex w-full min-w-0 items-center gap-1 pr-1"
                                    style={{
                                        justifyContent: getColumnAlignment(column) === 'right'
                                            ? 'flex-end'
                                            : getColumnAlignment(column) === 'center'
                                                ? 'center'
                                                : 'flex-start',
                                    }}
                                >
                                    {enableSorting && column.enableSorting !== false ? (
                                        <button
                                            type="button"
                                            disabled={isProcessing}
                                            onClick={() => logic.toggleSorting(id)}
                                            className="inline-flex w-full min-w-0 items-center gap-1 overflow-hidden hover:text-blue-100 disabled:opacity-60"
                                            style={{
                                                justifyContent: getColumnAlignment(column) === 'right'
                                                    ? 'flex-end'
                                                    : getColumnAlignment(column) === 'center'
                                                        ? 'center'
                                                        : 'flex-start',
                                                textAlign: getColumnAlignment(column),
                                            }}
                                        >
                                            <Typography
                                                variant="span"
                                                size={11}
                                                weight="semibold"
                                                color="inherit"
                                                inherit
                                                className="block min-w-0 flex-1 truncate"
                                                title={String(column.label ?? id)}
                                                style={{ textAlign: getColumnAlignment(column) }}
                                            >
                                                {column.label ?? id}
                                            </Typography>
                                            <Icon
                                                name={sorted === 'asc' ? 'Up' : sorted === 'desc' ? 'Down' : 'Sort-two'}
                                                size={12}
                                                fill="currentColor"
                                            />
                                        </button>
                                    ) : (
                                        <Typography
                                            variant="span"
                                            size={11}
                                            weight="semibold"
                                            color="inherit"
                                            inherit
                                            className="block w-full min-w-0 truncate"
                                            title={String(column.label ?? id)}
                                            style={{ textAlign: getColumnAlignment(column) }}
                                        >
                                            {column.label ?? id}
                                        </Typography>
                                    )}
                                </div>

                                {enableColumnResizing && column.resizable !== false && columnIndex < displayColumns.length - 1 && (() => {
                                    const nextColumn = displayColumns[columnIndex + 1];
                                    const nextColumnId = getColumnId(nextColumn);
                                    if (!nextColumn || !nextColumnId) return null;
                                    const resizePairByKey = event => {
                                        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                                        event.preventDefault();
                                        event.stopPropagation();
                                        const delta = event.key === 'ArrowRight' ? 16 : -16;
                                        applyResizePairDelta(column, nextColumn, delta);
                                    };
                                    return (
                                        <button
                                            type="button"
                                            tabIndex={0}
                                            aria-label={`Ubah lebar ${column.label ?? getColumnId(column)} dan ${nextColumn.label ?? nextColumnId}`}
                                            aria-orientation="vertical"
                                            disabled={isProcessing}
                                            onPointerDown={event => startColumnResize(event, column, nextColumn)}
                                            onDoubleClick={event => {
                                                event.preventDefault();
                                                event.stopPropagation();
                                                logic.resetColumnWidths([getColumnId(column), nextColumnId]);
                                            }}
                                            onKeyDown={resizePairByKey}
                                            onClick={event => event.stopPropagation()}
                                            className="group/resize absolute -right-1.5 top-0 z-20 h-full w-3 cursor-col-resize touch-none select-none bg-transparent outline-none disabled:cursor-not-allowed"
                                        >
                                            <span className="pointer-events-none absolute left-1/2 top-1/2 h-7 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-300 opacity-0 transition-opacity duration-150 group-hover/resize:opacity-100 group-focus-visible/resize:opacity-100" />
                                            <span className="sr-only">Drag to resize both adjacent columns. Double-click to reset.</span>
                                        </button>
                                    );
                                })()}
                            </th>
                        );
                    })}
                    {enableColumnResizing && (
                        <th aria-hidden="true" className="border-0 bg-transparent p-0" style={{ width: `${resizeSpacerWidth}px`, minWidth: 0, border: 'none', background: 'transparent' }} />
                    )}
                </tr>
            </thead>
            <tbody className="text-slate-700 dark:text-slate-300" style={bodyBorderStyle}>
                {rows.length === 0 ? <tr><td colSpan={colSpan + Number(enableColumnResizing)} className="px-3 py-10 text-center text-xs text-slate-400"><Typography variant="muted" size={12} inherit>{emptyMessage}</Typography></td></tr> : rows.map((item, index) => {
                    const id = getItemId(item);
                    const isSelected = selectedSet.has(id);
                    const isCancelled = item?.status === 'CANCELLED';
                    const rowIndex = enablePagination && !manualPagination ? logic.pageIndex * logic.pageSize + index : index;
                    const striped = safeVariant === 'striped' && rowIndex % 2 === 1;
                    const rowStyle = {
                        backgroundColor: isCancelled || isSelected ? undefined : (striped ? (stripedRowColor || undefined) : (rowColor || undefined)),
                        borderBottom: borderColor ? `1px solid ${borderColor}` : undefined,
                    };
                    return <tr key={id ?? `row-${rowIndex}`} style={rowStyle} className={`group bg-white text-slate-700 transition-colors hover:bg-slate-50/80 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/50 ${striped && !stripedRowColor ? 'bg-slate-50 dark:bg-slate-900' : ''} ${isCancelled ? 'bg-rose-50/20 opacity-60 dark:bg-rose-950/10' : isSelected ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''}`} onMouseEnter={event => { if (!isSelected && !isCancelled && hoverColor) event.currentTarget.style.backgroundColor = hoverColor; }} onMouseLeave={event => { if (!isSelected && !isCancelled) event.currentTarget.style.backgroundColor = striped ? (stripedRowColor || '') : (rowColor || ''); }}>
                        {hasActions && <td style={{ ...bodyCellStyle, width: '64px', minWidth: '64px', maxWidth: '64px', boxSizing: 'border-box', borderLeft: 'none', borderRight: 'none' }} className={`${densityClasses} border-l-0 border-r-0 text-center`}><div className="flex items-center justify-center gap-2">{onSelectRow && <Checkbox checked={isSelected} onChange={() => onSelectRow(id, item)} disabled={isCancelled || isProcessing} aria-label={`Pilih baris ${rowIndex + 1}`} size={18} radius={4} color="auto" variant="auto" className="inline-flex items-center justify-center" />}{onEditRow && <button type="button" onClick={() => onEditRow(item)} disabled={isCancelled || isProcessing} className="cursor-pointer rounded p-1 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-blue-950/30 dark:hover:text-blue-400" title="Edit data" aria-label={`Edit baris ${rowIndex + 1}`}><Icon name="edit" size={16} fill="currentColor" /></button>}</div></td>}
                        {getRowNumber && <td style={{ ...bodyCellStyle, width: '48px', minWidth: '48px', maxWidth: '48px', boxSizing: 'border-box', borderLeft: 'none', borderRight: 'none' }} className={`${densityClasses} border-l-0 border-r-0 text-center font-mono text-slate-400`}><Typography variant="caption" size={11} color="inherit" inherit>{getRowNumber(rowIndex)}</Typography></td>}
                        {displayColumns.map(column => {
                            const key = getColumnId(column);
                            if (key == null) return null;
                            const value = readColumnValue(item, column);
                            const content = typeof column.render === 'function'
                                ? column.render(item, rowIndex, value)
                                : (value ?? '-');
                            const resizeCellStyle = enableColumnResizing ? getColumnResizeCellStyle(column) : {};

                            return (
                                <td
                                    key={key}
                                    style={{ ...bodyCellStyle, ...resizeCellStyle }}
                                    className={`${densityClasses} min-w-0 overflow-hidden whitespace-nowrap ${column.cellClassName || ''} ${isCancelled ? 'line-through text-slate-400' : ''}`}
                                >
                                    <div className="flex w-full min-w-0 items-center gap-1 overflow-hidden">
                                        {typeof content === 'string' || typeof content === 'number'
                                            ? (
                                                <Typography
                                                    variant="span"
                                                    size={bodyFontSize}
                                                    color="inherit"
                                                    inherit
                                                    className="block min-w-0 flex-1 truncate"
                                                    title={String(content)}
                                                >
                                                    {content}
                                                </Typography>
                                            )
                                            : (
                                                <div
                                                    className="min-w-0 max-w-full flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
                                                    title={value == null ? undefined : String(value)}
                                                >
                                                    {content}
                                                </div>
                                            )}
                                        {enableClickToCopy && (
                                            <button
                                                type="button"
                                                onClick={() => handleCopy(value)}
                                                disabled={value == null}
                                                title="Salin isi sel"
                                                aria-label={`Salin ${column.label ?? key}`}
                                                className="shrink-0 rounded p-0.5 text-slate-300 opacity-0 transition hover:bg-slate-100 hover:text-green-600 focus:opacity-100 group-hover:opacity-100 disabled:hidden dark:hover:bg-slate-700"
                                            >
                                                <Icon name="Copy-one" size={12} fill="currentColor" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            );
                        })}
                        {enableColumnResizing && <td aria-hidden="true" className="border-0 p-0" style={{ width: `${resizeSpacerWidth}px`, minWidth: 0, border: 'none', padding: 0, background: 'transparent' }} />}
                    </tr>;
                })}
            </tbody>
        </table></div>
        </div>
        {enablePagination && <Pagination
            pageIndex={logic.pageIndex}
            pageSize={logic.pageSize}
            pageCount={logic.pageCount}
            totalRows={logic.totalRows}
            pageSizeOptions={pageSizeOptions}
            onPageChange={logic.setPageIndex}
            onPageSizeChange={logic.setPageSize}
            disabled={isProcessing}
            variant={paginationVariant}
            radius={paginationRadius}
            borderColor={paginationColor}
            backgroundColor={paginationBackgroundColor}
            textColor={paginationTextColor}
            hoverColor={paginationHoverColor}
            activeColor={paginationActiveColor}
            activeTextColor={paginationActiveTextColor}
            labels={paginationLabels}
        />}
    </div>;
    return enableFullscreen && fullscreen ? <div className="fixed inset-0 z-[100] overflow-auto bg-white p-3 dark:bg-slate-950">{tableContent}<button type="button" onClick={() => setFullscreen(false)} className="fixed right-4 top-4 z-[101] rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white shadow-lg">Tutup layar penuh</button></div> : tableContent;
}
