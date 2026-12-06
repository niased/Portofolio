import React, { useMemo } from 'react';
import Filter from './filter';
import { getColumnId, readColumnValue } from './TabelLogic';

const EMPTY_ARRAY = [];
const normalizeValues = value => Array.isArray(value) ? value.map(String) : value == null || value === '' ? [] : [String(value)];

/** @deprecated Prefer the universal Filter component with filter definitions. */
export default function TabelFilters({
    columns = EMPTY_ARRAY,
    data = EMPTY_ARRAY,
    globalFilter = '',
    onGlobalFilterChange,
    columnFilters = {},
    onFilterChange,
    onClear,
    enableGlobalSearch = true,
    enableColumnFilters = true,
    className = '',
    labels = {},
}) {
    const filters = useMemo(() => columns
        .filter(column => column.hidden !== true && column.enableColumnFilter !== false && column.filterable !== false)
        .map(column => {
            const id = getColumnId(column);
            if (id == null) return null;
            const source = Array.isArray(column.filterOptions) ? column.filterOptions : data.map(row => readColumnValue(row, column));
            const options = [...new Map(source
                .filter(value => value != null && String(value).trim() !== '')
                .map(value => [String(value), { value: String(value), label: String(value) }])).values()]
                .sort((a, b) => a.label.localeCompare(b.label, 'id-ID', { numeric: true, sensitivity: 'base' }));
            return {
                id,
                label: column.label ?? id,
                options,
                value: normalizeValues(columnFilters[id]?.value),
                multiple: true,
                mode: 'equals',
                closeOnSelect: false,
                showSelectionCount: true,
            };
        }).filter(Boolean), [columns, data, columnFilters]);

    return (
        <Filter
            searchValue={globalFilter}
            onSearchChange={onGlobalFilterChange}
            showSearch={enableGlobalSearch}
            filters={enableColumnFilters ? filters : EMPTY_ARRAY}
            onFilterChange={onFilterChange}
            onClear={onClear}
            showFilters={enableColumnFilters}
            className={className}
            labels={labels}
        />
    );
}
