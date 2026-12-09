import React, { useMemo } from 'react';
import Badge from '@/components/gabungan/dasar/Badge';
import Button from '@/components/gabungan/dasar/Button';
import Icon from '@/components/gabungan/dasar/Icon';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import DateRangeFilter from '@/components/gabungan/dates/DateRangeFilter';
import { normalizeVariantName } from '@/components/gabungan/theme/StyleColor';

const EMPTY_ARRAY = [];

const normalizeValues = value => (
    Array.isArray(value)
        ? value.map(String)
        : value == null || value === ''
            ? []
            : [String(value)]
);

const getOptionValue = option => (
    option && typeof option === 'object'
        ? String(option.value ?? option.id ?? '')
        : String(option ?? '')
);

const getOptionLabel = option => (
    option && typeof option === 'object'
        ? String(option.label ?? option.name ?? option.value ?? option.id ?? '')
        : String(option ?? '')
);

const isDateRangeFilter = filter => (
    ['daterange', 'date-range', 'date_range'].includes(String(filter?.type ?? '').toLowerCase())
);

const getDateRangeValue = filter => {
    const value = filter?.value && typeof filter.value === 'object' && !Array.isArray(filter.value)
        ? filter.value
        : {};

    return {
        startDate: value.startDate ?? value.start ?? filter?.startDate ?? '',
        endDate: value.endDate ?? value.end ?? filter?.endDate ?? '',
    };
};

const formatDateValue = value => {
    if (typeof value !== 'string') return '';
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
};

/**
 * Universal Filter UI.
 *
 * This component is responsible only for filter controls and active filter
 * chips. Search is intentionally a separate component.
 *
 * filters:
 * [{ id, label, options, value, multiple, mode, placeholder }]
 * Date range fields use: { id, type: 'dateRange', label, value: { startDate, endDate } }.
 *
 * onFilterChange(id, nextValue, mode) is generic and can be connected to any
 * parent state (table, list, catalog, dashboard, etc.). Date range values are
 * returned as { startDate: 'YYYY-MM-DD', endDate: 'YYYY-MM-DD' }.
 */
export default function Filter({
    filters = EMPTY_ARRAY,
    onFilterChange,
    onClear,
    showActiveChips = true,
    showActiveBadge = true,
    showFilterButton = true,
    menuWidth = 352,
    columns = 2,
    className = '',
    triggerLabel,
    showIcon = true,
    triggerIcon = false,
    variant = 'auto',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    color = 'auto',
    size = 36,
    radius = 7,
    triggerClassName = '',
    menuClassName = '',
    filterButtonProps = {},
    badgeVariant = 'filled',
    badgeColor,
    badgeMax = 99,
    badgeProps = {},
    chipVariant = 'filled',
    chipColor = '#171717',
    chipProps = {},
    labels = {},
}) {
    const safeFilters = Array.isArray(filters)
        ? filters.filter(filter => filter && filter.id != null)
        : EMPTY_ARRAY;

    const activeEntries = useMemo(() => safeFilters.flatMap(filter => {
        const label = filter.label ?? String(filter.id);

        if (isDateRangeFilter(filter)) {
            const { startDate, endDate } = getDateRangeValue(filter);
            if (!startDate && !endDate) return [];

            const rangeLabel = startDate && endDate
                ? `${formatDateValue(startDate)} - ${formatDateValue(endDate)}`
                : [formatDateValue(startDate), formatDateValue(endDate)].filter(Boolean).join(' - ');

            return [{
                id: String(filter.id),
                value: { startDate, endDate },
                type: 'dateRange',
                label,
                displayValue: rangeLabel || 'Rentang tanggal',
                mode: filter.mode ?? 'between',
            }];
        }

        const values = normalizeValues(filter.value);
        return values.map(value => {
            const matched = (Array.isArray(filter.options) ? filter.options : [])
                .find(option => getOptionValue(option) === value);
            return {
                id: String(filter.id),
                value,
                type: 'option',
                label,
                displayValue: matched ? getOptionLabel(matched) : value,
                mode: filter.mode ?? 'equals',
            };
        });
    }), [safeFilters]);

    const hasActiveFilters = activeEntries.length > 0;
    const hasAnyFilter = safeFilters.length > 0;

    const updateFilter = (filter, nextValues) => {
        const next = filter.multiple === false
            ? (normalizeValues(nextValues)[0] ?? '')
            : normalizeValues(nextValues);
        onFilterChange?.(filter.id, next, filter.mode ?? 'equals');
    };

    const updateDateRange = (filter, startDate = '', endDate = '') => {
        onFilterChange?.(
            filter.id,
            { startDate: startDate || '', endDate: endDate || '' },
            filter.mode ?? 'between'
        );
    };

    const removeValue = (id, value) => {
        const filter = safeFilters.find(item => String(item.id) === String(id));
        if (!filter) return;

        if (isDateRangeFilter(filter)) {
            updateDateRange(filter, '', '');
            return;
        }

        const next = normalizeValues(filter.value).filter(item => item !== value);
        updateFilter(filter, next);
    };

    const hasTriggerLabel = typeof triggerLabel === 'string'
        ? triggerLabel.trim().length > 0
        : Boolean(triggerLabel);
    const safeSize = Math.max(28, Math.min(48, Number(size) || 36));
    const isIconOnly = showIcon && !hasTriggerLabel && !triggerIcon;
    const resolvedTriggerLabel = hasTriggerLabel
        ? (typeof triggerLabel === 'string' ? triggerLabel.trim() : triggerLabel)
        : showIcon
            ? ''
            : (labels.filterButton ?? 'Filter');
    const resolvedLeadingIcon = showIcon
        ? <Icon name="filter" size={16} color="currentColor" className="shrink-0" />
        : null;

    const triggerLayoutClass = isIconOnly
        ? '!w-[var(--filter-trigger-size)] !min-w-0 !justify-center !gap-0 !px-0'
        : '!w-auto !min-w-0 !justify-center !gap-2 !px-3';

    const useDefaultDarkChipBorder = chipVariant === 'filled' && chipColor === '#171717';

    return (
        <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
            {showFilterButton && hasAnyFilter && (
                <div
                    className="relative inline-flex w-fit max-w-full items-start overflow-visible"
                    style={{ '--filter-trigger-size': `${safeSize}px` }}
                >
                    <HybridDropdown
                        mode="menu"
                        value=""
                        options={EMPTY_ARRAY}
                        onChange={() => {}}
                        allowCustom={false}
                        triggerLeadingIcon={resolvedLeadingIcon}
                        triggerLabel={resolvedTriggerLabel}
                        triggerIcon={triggerIcon}
                        preserveEmptyTriggerLabel
                        placeholder={labels.filterButton ?? 'Filter'}
                        accentColor={color}
                        variant={variant === 'auto' ? 'auto' : normalizeVariantName(variant)}
                        gradientDirection={gradientDirection}
                        threeDSides={threeDSides}
                        threeDDepth={threeDDepth}
                        threeDBevel={threeDBevel}
                        size={safeSize}
                        radius={radius}
                        menuWidth={menuWidth}
                        align="end"
                        className="relative z-[120] shrink-0 overflow-visible"
                        triggerClassName={`relative !z-[130] !overflow-visible !h-[var(--filter-trigger-size)] !min-h-[var(--filter-trigger-size)] !text-xs !flex-row !gap-2 ${triggerLayoutClass} ${triggerClassName} ${filterButtonProps.triggerClassName ?? ''}`}
                        menuClassName={`!rounded-xl !p-3 ${menuClassName} ${filterButtonProps.menuClassName ?? ''}`}
                        menuContent={() => (
                        <div className="w-full">
                            <div
                                className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2"
                                style={{
                                    gridTemplateColumns: `repeat(${Math.max(1, Math.min(3, Number(columns) || 2))}, minmax(0, 1fr))`,
                                }}
                            >
                                {safeFilters.map(filter => {
                                    const label = filter.label ?? filter.id;

                                    if (isDateRangeFilter(filter)) {
                                        const { startDate, endDate } = getDateRangeValue(filter);
                                        const rangeLabel = startDate && endDate
                                            ? `${formatDateValue(startDate)} - ${formatDateValue(endDate)}`
                                            : [formatDateValue(startDate), formatDateValue(endDate)].filter(Boolean).join(' - ');

                                        return (
                                            <div key={String(filter.id)} className={`min-w-0 ${filter.className ?? ''}`}>
                                                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                                                    {label}
                                                </label>
                                                <DateRangeFilter
                                                    startDate={startDate || ''}
                                                    endDate={endDate || ''}
                                                    onApply={(nextStart, nextEnd) => updateDateRange(filter, nextStart, nextEnd)}
                                                    onReset={() => updateDateRange(filter, '', '')}
                                                    isProcessing={Boolean(filter.isProcessing)}
                                                    disabled={Boolean(filter.disabled)}
                                                    label={rangeLabel || filter.placeholder || 'Rentang Tanggal'}
                                                    placeholder={filter.placeholder ?? 'Rentang Tanggal'}
                                                    maxDate={filter.maxDate}
                                                    size={filter.size ?? size}
                                                    radius={filter.radius ?? radius}
                                                    className="w-full"
                                                    buttonClassName={`!w-full !min-w-0 !justify-between ${filter.triggerClassName ?? ''}`}
                                                />
                                            </div>
                                        );
                                    }

                                    const selected = normalizeValues(filter.value);
                                    const multiple = filter.multiple !== false;

                                    return (
                                        <div key={String(filter.id)} className={`min-w-0 ${filter.className ?? ''}`}>
                                            <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                                                {label}
                                            </label>
                                            <HybridDropdown
                                                mode="menu"
                                                value={multiple ? selected : (selected[0] ?? '')}
                                                options={filter.options ?? EMPTY_ARRAY}
                                                onChange={values => updateFilter(filter, values)}
                                                multiple={multiple}
                                                allowCustom={filter.allowCustom ?? false}
                                                closeOnSelect={filter.closeOnSelect ?? !multiple}
                                                placeholder={filter.placeholder ?? `Pilih ${label}`}
                                                searchPlaceholder={filter.searchPlaceholder ?? 'Cari opsi...'}
                                                triggerIcon={filter.triggerIcon ?? true}
                                                accentColor={filter.color ?? 'auto'}
                                                variant={filter.variant ?? 'auto'}
                                                showSelectedBackground={filter.showSelectedBackground ?? true}
                                                showSelectionCount={filter.showSelectionCount ?? multiple}
                                                size={filter.size ?? size}
                                                radius={filter.radius ?? radius}
                                                className="w-full"
                                                triggerClassName={`!w-full !min-w-0 ${filter.triggerClassName ?? ''}`}
                                                menuClassName={`!max-w-[calc(100vw-2rem)] ${filter.menuClassName ?? ''}`}
                                            />
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="-mx-3 mt-3 flex items-center justify-between border-t border-slate-100 px-3 pt-3 dark:border-slate-800">
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {labels.activeCount
                                        ? labels.activeCount(activeEntries.length)
                                        : `${activeEntries.length} ${labels.activeSuffix ?? 'pilihan aktif'}`}
                                </span>
                                <button
                                    type="button"
                                    onClick={onClear}
                                    disabled={!hasActiveFilters}
                                    className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    {labels.reset ?? 'Reset filter'}
                                </button>
                            </div>
                        </div>
                        )}
                    />
                    {showActiveBadge && (
                        <Badge
                            count={activeEntries.length}
                            max={badgeMax}
                            variant={badgeVariant}
                            color={badgeColor ?? color}
                            size={20}
                            shape="pill"
                            borderEnabled
                            borderColor="var(--background)"
                            borderWidth={1}
                            aria-label={`${activeEntries.length} filter aktif`}
                            className="pointer-events-none absolute -right-2 -top-2 z-[150] shadow-md"
                            {...badgeProps}
                        />
                    )}
                </div>
            )}

            {showActiveChips && hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-1.5">
                    {activeEntries.map((item, index) => (
                        <Badge
                            key={`${item.id}-${item.value}-${index}`}
                            label={item.displayValue}
                            variant={chipVariant}
                            color={chipColor}
                            size={28}
                            shape="pill"
                            borderEnabled={useDefaultDarkChipBorder}
                            borderColor={useDefaultDarkChipBorder ? '#404040' : undefined}
                            borderWidth={1}
                            removable
                            onRemove={() => removeValue(item.id, item.value)}
                            removeLabel={`Hapus filter ${item.label} ${item.displayValue}`}
                            title={`${item.label}: ${item.displayValue}`}
                            contentClassName="max-w-40"
                            className="shadow-xs"
                            {...chipProps}
                        />
                    ))}
                    <Button
                        variant="ghost"
                        color="default"
                        size={28}
                        width="fit"
                        hover
                        onClick={onClear}
                        className="!h-7 !min-h-7 !w-auto !min-w-0 !px-1.5 !text-[11px] !font-medium !text-slate-500 dark:!text-slate-400"
                    >
                        {labels.clearAll ?? 'Hapus semua'}
                    </Button>
                </div>
            )}
        </div>
    );
}
