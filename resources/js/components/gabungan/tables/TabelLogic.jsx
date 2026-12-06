import { useCallback, useMemo, useRef, useState } from 'react';

const EMPTY_ARRAY = [];
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export const getColumnId = column => {
    const id = column?.id ?? column?.key ?? column?.accessorKey;
    return id == null ? null : String(id);
};

export const readColumnValue = (row, column) => {
    if (typeof column?.accessorFn === 'function') return column.accessorFn(row);
    if (typeof column?.getValue === 'function') return column.getValue(row);
    if (typeof column?.accessor === 'function') return column.accessor(row);
    const path = column?.accessorKey ?? column?.key;
    if (typeof path !== 'string' || !path.includes('.')) return row?.[path];
    return path.split('.').reduce((value, part) => value?.[part], row);
};

const normalize = value => String(value ?? '').toLocaleLowerCase('id-ID').trim();
const isEmpty = value => value == null || String(value).trim() === '';

const compareValues = (a, b) => {
    if (a == null && b == null) return 0;
    if (a == null) return -1;
    if (b == null) return 1;
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
    const dateA = a instanceof Date ? a.getTime() : null;
    const dateB = b instanceof Date ? b.getTime() : null;
    if (dateA !== null && dateB !== null) return dateA - dateB;
    return String(a).localeCompare(String(b), 'id-ID', { numeric: true, sensitivity: 'base' });
};

const applyFilter = (value, filter) => {
    const { mode = 'contains', value: rawTarget } = filter ?? {};
    if (mode === 'isEmpty') return isEmpty(value);
    if (mode === 'isNotEmpty') return !isEmpty(value);
    const actual = normalize(value);
    if (Array.isArray(rawTarget)) {
        const targets = rawTarget.map(normalize).filter(Boolean);
        return targets.length === 0 || targets.includes(actual);
    }
    const target = normalize(rawTarget);
    if (['greaterThan', 'greaterThanOrEqual', 'lessThan', 'lessThanOrEqual'].includes(mode)) {
        if (isEmpty(value) || isEmpty(rawTarget)) return false;
        const left = Number(value);
        const right = Number(rawTarget);
        if (!Number.isFinite(left) || !Number.isFinite(right)) return false;
        if (mode === 'greaterThan') return left > right;
        if (mode === 'greaterThanOrEqual') return left >= right;
        if (mode === 'lessThan') return left < right;
        return left <= right;
    }
    switch (mode) {
        case 'equals': return actual === target;
        case 'notEquals': return actual !== target;
        case 'startsWith': return actual.startsWith(target);
        case 'endsWith': return actual.endsWith(target);
        case 'contains':
        default: return actual.includes(target);
    }
};

export function useTabelLogic({
    data = EMPTY_ARRAY,
    columns = EMPTY_ARRAY,
    initialPageSize = 10,
    initialSorting = null,
    initialColumnVisibility = {},
    initialColumnOrder = null,
    initialColumnWidths = {},
    manualPagination = false,
    manualSorting = false,
    manualFiltering = false,
    pageCount: controlledPageCount,
    totalRows,
    onPaginationChange,
    onSortingChange,
    onColumnVisibilityChange,
    onColumnOrderChange,
    onColumnWidthsChange,
} = {}) {
    const safeData = Array.isArray(data) ? data : EMPTY_ARRAY;
    const safeColumns = Array.isArray(columns) ? columns : EMPTY_ARRAY;
    const [globalFilter, setGlobalFilter] = useState('');
    const [columnFilters, setColumnFilters] = useState({});
    const [sorting, setSortingState] = useState(initialSorting);
    const [pageIndex, setPageIndexState] = useState(0);
    const [pageSize, setPageSizeState] = useState(Math.max(1, Number(initialPageSize) || 10));
    const [columnVisibility, setColumnVisibilityState] = useState(initialColumnVisibility || {});
    const [columnOrder, setColumnOrderState] = useState(initialColumnOrder || safeColumns.map(getColumnId).filter(Boolean));
    const [columnWidths, setColumnWidthsState] = useState(initialColumnWidths || {});
    const columnWidthsRef = useRef(initialColumnWidths || {});
    columnWidthsRef.current = columnWidths;

    const columnById = useMemo(() => new Map(safeColumns.map(column => [getColumnId(column), column]).filter(([id]) => id != null)), [safeColumns]);
    const normalizedOrder = useMemo(() => {
        const known = columnOrder.filter(id => columnById.has(String(id))).map(String);
        const missing = safeColumns.map(getColumnId).filter(id => id != null && !known.includes(id));
        return [...known, ...missing];
    }, [columnOrder, columnById, safeColumns]);
    const orderedColumns = useMemo(() => normalizedOrder.map(id => columnById.get(String(id))).filter(Boolean), [normalizedOrder, columnById]);
    const visibleColumns = useMemo(() => orderedColumns.filter(column => columnVisibility[getColumnId(column)] !== false && column.hidden !== true), [orderedColumns, columnVisibility]);

    const filteredData = useMemo(() => {
        if (manualFiltering) return safeData;
        let result = safeData;
        const query = normalize(globalFilter);
        if (query) result = result.filter(row => safeColumns.some(column => column.enableGlobalFilter !== false && column.hidden !== true && normalize(readColumnValue(row, column)).includes(query)));
        const activeFilters = Object.entries(columnFilters).filter(([, filter]) => {
            if (!filter) return false;
            if (Array.isArray(filter.value)) return filter.value.length > 0;
            return filter.mode === 'isEmpty' || filter.mode === 'isNotEmpty' || !isEmpty(filter.value);
        });
        if (activeFilters.length) result = result.filter(row => activeFilters.every(([id, filter]) => {
            const column = columnById.get(String(id));
            return !column || applyFilter(readColumnValue(row, column), filter);
        }));
        return result;
    }, [safeData, safeColumns, globalFilter, columnFilters, columnById, manualFiltering]);

    const sortedData = useMemo(() => {
        if (manualSorting || !sorting?.id || !sorting?.direction) return filteredData;
        const column = columnById.get(String(sorting.id));
        if (!column) return filteredData;
        const multiplier = sorting.direction === 'desc' ? -1 : 1;
        return filteredData.map((row, index) => ({ row, index })).sort((a, b) => compareValues(readColumnValue(a.row, column), readColumnValue(b.row, column)) * multiplier || a.index - b.index).map(item => item.row);
    }, [filteredData, sorting, columnById, manualSorting]);

    const effectiveTotalRows = Number.isFinite(Number(totalRows)) ? Math.max(0, Number(totalRows)) : (manualPagination ? safeData.length : sortedData.length);
    const computedPageCount = manualPagination && Number.isFinite(Number(controlledPageCount))
        ? Math.max(1, Number(controlledPageCount))
        : Math.max(1, Math.ceil((manualPagination ? effectiveTotalRows : sortedData.length) / pageSize));
    const safePageIndex = Math.min(pageIndex, computedPageCount - 1);
    const paginatedData = useMemo(() => {
        if (manualPagination) return sortedData;
        const start = safePageIndex * pageSize;
        return sortedData.slice(start, start + pageSize);
    }, [manualPagination, sortedData, safePageIndex, pageSize]);

    const setGlobalSearch = useCallback(value => { setGlobalFilter(String(value ?? '')); setPageIndexState(0); }, []);
    const setFilter = useCallback((id, value, mode = 'contains') => {
        setColumnFilters(previous => ({ ...previous, [String(id)]: { value, mode } }));
        setPageIndexState(0);
    }, []);
    const clearColumnFilters = useCallback(() => { setColumnFilters({}); setPageIndexState(0); }, []);
    const clearGlobalFilter = useCallback(() => { setGlobalFilter(''); setPageIndexState(0); }, []);
    const clearFilters = useCallback(() => { setGlobalFilter(''); setColumnFilters({}); setPageIndexState(0); }, []);
    const setSorting = useCallback(next => {
        const value = typeof next === 'function' ? next(sorting) : next;
        setSortingState(value ?? null);
        setPageIndexState(0);
        onSortingChange?.(value ?? null);
    }, [sorting, onSortingChange]);
    const setPageIndex = useCallback(next => {
        const value = Math.min(computedPageCount - 1, Math.max(0, Number(typeof next === 'function' ? next(pageIndex) : next) || 0));
        setPageIndexState(value);
        onPaginationChange?.({ pageIndex: value, pageSize });
    }, [computedPageCount, pageIndex, pageSize, onPaginationChange]);
    const setPageSize = useCallback(next => {
        const value = Math.max(1, Number(next) || 10);
        setPageSizeState(value);
        setPageIndexState(0);
        onPaginationChange?.({ pageIndex: 0, pageSize: value });
    }, [onPaginationChange]);
    const toggleColumnVisibility = useCallback((id, visible) => {
        const next = { ...columnVisibility, [String(id)]: Boolean(visible) };
        setColumnVisibilityState(next);
        onColumnVisibilityChange?.(next);
    }, [columnVisibility, onColumnVisibilityChange]);
    const setColumnOrder = useCallback(next => {
        const value = typeof next === 'function' ? next(columnOrder) : next;
        setColumnOrderState(Array.isArray(value) ? value : []);
        onColumnOrderChange?.(Array.isArray(value) ? value : []);
    }, [columnOrder, onColumnOrderChange]);
    // Apply several column widths atomically. Used by paired resizing so the
    // two adjacent columns always keep their combined width in sync.
    const setColumnWidths = useCallback((updates) => {
        const next = { ...columnWidthsRef.current };
        Object.entries(updates || {}).forEach(([id, width]) => {
            next[String(id)] = Math.max(48, Math.min(800, Number(width) || 48));
        });
        columnWidthsRef.current = next;
        setColumnWidthsState(next);
        onColumnWidthsChange?.(next);
    }, [onColumnWidthsChange]);
    const setColumnWidth = useCallback((id, width) => {
        setColumnWidths({ [String(id)]: width });
    }, [setColumnWidths]);
    const resetColumnWidths = useCallback((ids = []) => {
        const next = { ...columnWidthsRef.current };
        ids.forEach(id => { if (id != null) delete next[String(id)]; });
        columnWidthsRef.current = next;
        setColumnWidthsState(next);
        onColumnWidthsChange?.(next);
    }, [onColumnWidthsChange]);
    const toggleSorting = useCallback(id => setSorting(previous => previous?.id === id
        ? { id: String(id), direction: previous.direction === 'asc' ? 'desc' : previous.direction === 'desc' ? null : 'asc' }
        : { id: String(id), direction: 'asc' }), [setSorting]);
    const reorderColumn = useCallback((sourceId, targetId) => {
        const source = String(sourceId);
        const target = String(targetId);
        if (source === target) return;
        const next = [...normalizedOrder];
        const from = next.indexOf(source);
        const to = next.indexOf(target);
        if (from < 0 || to < 0) return;
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        setColumnOrder(next);
    }, [normalizedOrder, setColumnOrder]);
    const resetColumns = useCallback(() => {
        const visibility = Object.fromEntries(safeColumns.map(column => [getColumnId(column), column.hidden !== true]).filter(([id]) => id != null));
        const order = safeColumns.map(getColumnId).filter(Boolean);
        const widths = {};
        setColumnVisibilityState(visibility);
        setColumnOrderState(order);
        columnWidthsRef.current = widths;
        setColumnWidthsState(widths);
        onColumnVisibilityChange?.(visibility);
        onColumnOrderChange?.(order);
        onColumnWidthsChange?.(widths);
    }, [safeColumns, onColumnVisibilityChange, onColumnOrderChange, onColumnWidthsChange]);

    return {
        globalFilter, setGlobalFilter: setGlobalSearch, columnFilters, setFilter, clearFilters, clearColumnFilters, clearGlobalFilter,
        sorting, setSorting, toggleSorting, pageIndex: safePageIndex, pageSize, pageCount: computedPageCount,
        totalRows: effectiveTotalRows, filteredData, sortedData, paginatedData, columnVisibility,
        columnOrder: normalizedOrder, orderedColumns, visibleColumns, columnWidths,
        toggleColumnVisibility, setColumnOrder, setColumnWidth, setColumnWidths, resetColumnWidths, reorderColumn, resetColumns, setPageIndex, setPageSize,
    };
}
