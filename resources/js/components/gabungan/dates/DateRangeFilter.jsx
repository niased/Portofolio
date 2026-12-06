import React, { useEffect, useMemo, useState } from 'react';
import { DatePicker } from '@mantine/dates';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import Button from '@/components/gabungan/dasar/Button';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import 'dayjs/locale/id';

const PRESETS = [
    { id: 'today', label: 'Hari Ini' },
    { id: 'yesterday', label: 'Kemarin' },
    { id: 'last7', label: '7 Hari Terakhir' },
    { id: 'last30', label: '30 Hari Terakhir' },
    { id: 'thisMonth', label: 'Bulan Ini' },
    { id: 'lastMonth', label: 'Bulan Lalu' },
    { id: 'custom', label: 'Kustom' },
];

const pad = (value) => String(value).padStart(2, '0');

function toISODate(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function normalizeDateValue(value) {
    if (!value) return null;
    if (value instanceof Date) return toISODate(value);
    if (typeof value === 'string') {
        const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
        return match?.[1] ?? null;
    }
    return null;
}

function parseISODate(value) {
    if (!value || typeof value !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return Number.isNaN(date.getTime()) ? null : date;
}

function formatDisplay(value) {
    const date = parseISODate(normalizeDateValue(value));
    return date ? `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}` : '';
}

function getTodayISO() {
    return toISODate(new Date());
}

function getPresetRange(type) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let start = new Date(today);
    let end = new Date(today);

    switch (type) {
        case 'yesterday':
            start.setDate(start.getDate() - 1);
            end = new Date(start);
            break;
        case 'last7':
            start.setDate(start.getDate() - 6);
            break;
        case 'last30':
            start.setDate(start.getDate() - 29);
            break;
        case 'thisMonth':
            start = new Date(today.getFullYear(), today.getMonth(), 1);
            break;
        case 'lastMonth':
            start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            end = new Date(today.getFullYear(), today.getMonth(), 0);
            break;
        case 'today':
        default:
            break;
    }

    return [toISODate(start), toISODate(end)];
}

function getActivePreset(startDate, endDate) {
    if (!startDate || !endDate) return 'custom';
    const match = PRESETS.find((preset) => {
        if (preset.id === 'custom') return false;
        const [start, end] = getPresetRange(preset.id);
        return start === startDate && end === endDate;
    });
    return match?.id ?? 'custom';
}

export default function DateRangeFilter({
    startDate,
    endDate,
    onApply,
    onReset,
    isProcessing = false,
    className = '',
    disabled = false,
    label = 'Tanggal',
    placeholder = 'Tanggal',
    maxDate = getTodayISO(),
    buttonClassName = '',
    menuWidth = 680,
    size = 36,
    radius = 8,
}) {
    const [tempRange, setTempRange] = useState([
        normalizeDateValue(startDate),
        normalizeDateValue(endDate),
    ]);
    const [activePreset, setActivePreset] = useState(() => getActivePreset(
        normalizeDateValue(startDate),
        normalizeDateValue(endDate)
    ));

    useEffect(() => {
        const nextStart = normalizeDateValue(startDate);
        const nextEnd = normalizeDateValue(endDate);
        setTempRange([nextStart, nextEnd]);
        setActivePreset(getActivePreset(nextStart, nextEnd));
    }, [startDate, endDate]);

    const hasActiveFilter = Boolean(startDate && endDate);
    const rangeSummary = tempRange[0] && tempRange[1]
        ? `${formatDisplay(tempRange[0])} – ${formatDisplay(tempRange[1])}`
        : 'Pilih tanggal awal dan akhir';

    const handlePreset = (preset, event) => {
        event?.preventDefault?.();
        setActivePreset(preset);
        setTempRange(preset === 'custom' ? [null, null] : getPresetRange(preset));
    };

    const handleRangeChange = (range) => {
        const nextRange = Array.isArray(range)
            ? [normalizeDateValue(range[0]), normalizeDateValue(range[1])]
            : [null, null];
        setTempRange(nextRange);
        setActivePreset('custom');
    };

    const handleApply = (close) => {
        const [start, end] = tempRange;
        if (!start || !end || isProcessing || disabled) return;
        onApply?.(start, end);
        close?.();
    };

    const handleReset = (close) => {
        setTempRange([null, null]);
        setActivePreset('custom');
        onReset?.();
        close?.();
    };

    const handleCancel = (close) => {
        setTempRange([normalizeDateValue(startDate), normalizeDateValue(endDate)]);
        setActivePreset(getActivePreset(normalizeDateValue(startDate), normalizeDateValue(endDate)));
        close?.();
    };

    const calendarStyles = useMemo(() => ({
        calendarHeader: { marginBottom: 8 },
        calendarHeaderLevel: {
            color: 'var(--foreground)',
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            boxShadow: 'none',
            fontWeight: 600,
        },
        calendarHeaderControl: {
            color: 'var(--foreground)',
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            borderRadius: 8,
            boxShadow: 'none',
        },
        monthsListControl: {
            color: 'var(--foreground)',
            backgroundColor: 'transparent',
        },
        yearsListControl: {
            color: 'var(--foreground)',
            backgroundColor: 'transparent',
        },
        day: { fontSize: 12, color: 'var(--foreground)', borderRadius: 8 },
        weekday: { fontSize: 11, color: 'var(--foreground)', opacity: 0.78 },
    }), []);

    const triggerLabel = label || placeholder || 'Tanggal';
    const resolvedClassName = className ? `w-full ${className}` : 'w-full';

    return (
        <HybridDropdown
            mode="menu"
            value=""
            options={[]}
            onChange={() => {}}
            allowCustom={false}
            triggerLeadingIcon={(
                <Icon
                    name="ph:calendar-blank"
                    iconLibrary="phosphor"
                    size={15}
                    color="auto"
                    className="shrink-0"
                />
            )}
            triggerLabel={triggerLabel}
            triggerIcon
            variant="auto"
            accentColor="auto"
            size={size}
            radius={radius}
            menuWidth={menuWidth}
            align="start"
            direction="auto"
            showTriangle={false}
            className={resolvedClassName}
            triggerClassName={`!w-full !min-w-0 !justify-between !gap-2 !px-3 !text-xs ${buttonClassName}`}
            menuClassName="!overflow-hidden !rounded-xl !border-[var(--border)] !bg-[var(--popover)] !p-0 !shadow-xl"
            menuContent={({ close }) => (
                <div className="max-h-[min(560px,calc(100vh-24px))] w-full min-w-0 overflow-y-auto bg-[var(--popover)] text-[var(--popover-foreground)]">
                    <div className="grid min-w-0 grid-cols-1 sm:grid-cols-[132px_minmax(0,1fr)]">
                        <aside className="grid grid-cols-2 gap-1 border-b border-[var(--border)] bg-[var(--muted)]/35 p-2 sm:block sm:space-y-1 sm:border-b-0 sm:border-r">
                            {PRESETS.map((preset) => {
                                const isActive = activePreset === preset.id;
                                return (
                                    <Button
                                        key={preset.id}
                                        type="button"
                                        variant={isActive ? 'soft' : 'ghost'}
                                        color="auto"
                                        size={30}
                                        radius={7}
                                        width="full"
                                        hover
                                        onClick={(event) => handlePreset(preset.id, event)}
                                        className={`!h-[30px] !min-h-[30px] !justify-start !px-2.5 !text-left !text-xs ${isActive ? '!border-[var(--ring)] !bg-[var(--accent)] !text-[var(--accent-foreground)]' : '!border-transparent'}`}
                                    >
                                        <Typography variant="span" component="span" size={12} weight={isActive ? 'semibold' : 'medium'} color="inherit" truncate>
                                            {preset.label}
                                        </Typography>
                                    </Button>
                                );
                            })}
                        </aside>

                        <section className="min-w-0 p-3 sm:p-4">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                <Typography variant="label" size={12} weight="semibold" color="auto">
                                    Pilih rentang tanggal
                                </Typography>
                                <Typography variant="caption" size={11} color="auto" className="tabular-nums">
                                    {rangeSummary}
                                </Typography>
                            </div>
                            <div className="flex min-w-0 justify-center overflow-x-auto">
                                <style>{`
                                    .date-range-filter-calendar .date-range-filter-calendar__day {
                                        color: var(--foreground);
                                        border-radius: 8px;
                                        transition: background-color 120ms ease, color 120ms ease;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__day[data-in-range] {
                                        background: color-mix(in srgb, var(--primary, var(--mantine-primary-color-filled, #2563eb)) 13%, var(--background)) !important;
                                        color: var(--foreground) !important;
                                        border-radius: 0;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__day[data-first-in-range],
                                    .date-range-filter-calendar .date-range-filter-calendar__day[data-last-in-range],
                                    .date-range-filter-calendar .date-range-filter-calendar__day[data-selected] {
                                        background: var(--primary, var(--mantine-primary-color-filled, #2563eb)) !important;
                                        color: var(--primary-foreground, #ffffff) !important;
                                        border-radius: 8px !important;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__day:hover:not(:disabled):not([data-selected]):not([data-first-in-range]):not([data-last-in-range]) {
                                        background: var(--accent, var(--muted)) !important;
                                        color: var(--accent-foreground, var(--foreground)) !important;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__day[data-outside] {
                                        color: var(--muted-foreground, #888888) !important;
                                        opacity: 0.55;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__weekday {
                                        color: var(--foreground) !important;
                                        opacity: 0.78;
                                    }
                                    /* Month/year level control: keep the label readable and never paint a white button surface. */
                                    .date-range-filter-calendar .date-range-filter-calendar__header-level {
                                        color: var(--foreground, #111827) !important;
                                        -webkit-text-fill-color: currentColor !important;
                                        background: transparent !important;
                                        border-color: transparent !important;
                                        box-shadow: none !important;
                                        opacity: 1 !important;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__header-level:hover,
                                    .date-range-filter-calendar .date-range-filter-calendar__header-level:focus,
                                    .date-range-filter-calendar .date-range-filter-calendar__header-level:active {
                                        color: var(--foreground, #111827) !important;
                                        -webkit-text-fill-color: currentColor !important;
                                        background: transparent !important;
                                        border-color: transparent !important;
                                        box-shadow: none !important;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__header-level:focus-visible {
                                        outline: 2px solid var(--ring, var(--primary));
                                        outline-offset: 2px;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__header-control {
                                        color: var(--foreground, #111827) !important;
                                        background: transparent !important;
                                        border-color: transparent !important;
                                        box-shadow: none !important;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__header-control:hover {
                                        background: color-mix(in srgb, var(--accent, var(--muted)) 72%, transparent) !important;
                                        color: var(--accent-foreground, var(--foreground)) !important;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__months-list-control,
                                    .date-range-filter-calendar .date-range-filter-calendar__years-list-control {
                                        color: var(--foreground, #111827) !important;
                                        -webkit-text-fill-color: currentColor !important;
                                        background: transparent !important;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__months-list-control:hover,
                                    .date-range-filter-calendar .date-range-filter-calendar__years-list-control:hover {
                                        color: var(--accent-foreground, var(--foreground)) !important;
                                        background: var(--accent, var(--muted)) !important;
                                    }
                                    .date-range-filter-calendar .date-range-filter-calendar__months-list-control[data-selected],
                                    .date-range-filter-calendar .date-range-filter-calendar__years-list-control[data-selected] {
                                        color: var(--primary-foreground, #ffffff) !important;
                                        background: var(--primary) !important;
                                    }
                                `}</style>
                                <DatePicker
                                    type="range"
                                    value={tempRange}
                                    onChange={handleRangeChange}
                                    maxDate={maxDate}
                                    locale="id"
                                    firstDayOfWeek={0}
                                    numberOfColumns={2}
                                    columnsToScroll={1}
                                    allowSingleDateInRange
                                    size="xs"
                                    className="date-range-filter-calendar"
                                    classNames={{
                                        day: 'date-range-filter-calendar__day',
                                        weekday: 'date-range-filter-calendar__weekday',
                                        calendarHeaderLevel: 'date-range-filter-calendar__header-level',
                                        calendarHeaderControl: 'date-range-filter-calendar__header-control',
                                        monthsListControl: 'date-range-filter-calendar__months-list-control',
                                        yearsListControl: 'date-range-filter-calendar__years-list-control',
                                    }}
                                    styles={calendarStyles}
                                />
                            </div>
                        </section>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--muted)]/30 px-3 py-2.5 sm:px-4">
                        <div className="flex min-w-0 items-center gap-1.5">
                            <Icon name="ph:calendar-check" iconLibrary="phosphor" size={14} color="auto" className="shrink-0" />
                            <Typography variant="caption" size={11} color="auto" truncate>
                                {rangeSummary}
                            </Typography>
                        </div>
                        <div className="ml-auto flex shrink-0 items-center gap-1.5">
                            {hasActiveFilter && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    color="auto"
                                    size={32}
                                    radius={8}
                                    width="auto"
                                    disabled={isProcessing || disabled}
                                    onClick={() => handleReset(close)}
                                    className="!h-8 !min-h-8 !w-auto !min-w-0 !px-2.5 !text-xs"
                                >
                                    <Typography variant="span" component="span" size={12} color="inherit">Reset</Typography>
                                </Button>
                            )}
                            <Button
                                type="button"
                                variant="ghost"
                                color="auto"
                                size={32}
                                radius={8}
                                width="auto"
                                disabled={isProcessing || disabled}
                                onClick={() => handleCancel(close)}
                                className="!h-8 !min-h-8 !w-auto !min-w-0 !px-2.5 !text-xs"
                            >
                                <Typography variant="span" component="span" size={12} color="inherit">Batal</Typography>
                            </Button>
                            <Button
                                type="button"
                                variant="filled"
                                color="auto"
                                size={32}
                                radius={8}
                                width="auto"
                                disabled={isProcessing || disabled || !tempRange[0] || !tempRange[1]}
                                loading={isProcessing}
                                onClick={() => handleApply(close)}
                                className="!h-8 !min-h-8 !w-auto !min-w-0 !px-3 !text-xs"
                            >
                                <Typography variant="span" component="span" size={12} weight="semibold" color="inherit">
                                    {isProcessing ? 'Memproses...' : 'Terapkan'}
                                </Typography>
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        />
    );
}
