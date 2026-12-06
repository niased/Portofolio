import React, { useEffect, useId, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Filter } from 'lucide-react';

import Search from '@/components/gabungan/inputs/Search';
import DateRangeFilter from '@/components/gabungan/dates/DateRangeFilter';
import Button from '@/components/gabungan/dasar/Button';
import FilterPanelLayout from '@/components/gabungan/modals/FilterPanelLayout';
import { FilterPanelAlphabetOptions } from '@/components/gabungan/modals/FilterPanelMenu';

const normalizeOptions = options =>
    (options || [])
        .map(item => {
            if (typeof item === 'string' || typeof item === 'number') {
                return { value: String(item), label: String(item) };
            }

            return {
                value: String(item?.value ?? item?.id ?? item?.kode ?? item?.code ?? ''),
                label: String(item?.label ?? item?.name ?? item?.nama ?? item?.kode ?? item?.code ?? ''),
            };
        })
        .filter(item => item.value !== '' && item.label !== '');

const normalizeSelected = value => {
    if (Array.isArray(value)) return value.map(String);
    if (value === '' || value === null || value === undefined || value === 'ALL') return [];
    return [String(value)];
};

const getInitialValue = filter => {
    if (filter.type === 'date-range' || filter.type === 'dateRange') {
        return {
            startDate: filter.startDate || filter.value?.startDate || '',
            endDate: filter.endDate || filter.value?.endDate || '',
        };
    }

    return normalizeSelected(filter.value ?? filter.defaultValue);
};

const isDateFilter = filter => filter.type === 'date-range' || filter.type === 'dateRange';
const isMultiFilter = filter => ['multi-select', 'multiselect', 'checkbox'].includes(filter.type);

export default function FilterPanel({
    filters,
    activeCount,
    title = 'Filter',
    panelTitle = 'Filter Data',
    applyLabel = 'Terapkan',
    resetLabel = 'Reset',
    cancelLabel,
    onApply,
    onApplyError,
    onReset,
    onCancel,
    isProcessing = false,
    searchVariant = 'classic',
    searchColor = '#FF8A00',
    searchSize = 'sm',
    searchClassName = 'w-full shrink-0 sm:w-[260px]',
    emptyOptionsLabel = 'Tidak ada pilihan.',
    description,
    buttonProps = {},
    // Props lama tetap didukung agar penggunaan FilterPanel yang sudah ada tidak rusak.
    activeTab = 'PROYEK',
    projectOptions = [],
    departmentOptions = [],
    project = '',
    department = '',
    startDate = '',
    endDate = '',
}) {
    const generatedId = useId();
    const triggerId = `filter-panel-trigger-${generatedId.replace(/:/g, '')}`;
    const isLegacyMode = !Array.isArray(filters);

    const resolvedFilters = useMemo(() => {
        if (Array.isArray(filters)) {
            return filters.map((filter, index) => ({
                type: 'multi-select',
                ...filter,
                key: String(filter.key ?? filter.name ?? `filter-${index + 1}`),
                label: filter.label ?? filter.title ?? filter.key ?? `Filter ${index + 1}`,
            }));
        }

        const isProject = activeTab === 'PROYEK';
        const legacyFilters = [{
            key: isProject ? 'project' : 'department',
            label: isProject ? 'Project' : 'Departemen',
            type: 'multi-select',
            options: isProject ? projectOptions : departmentOptions,
            value: isProject ? project : department,
        }];

        {
            legacyFilters.push({
                key: 'periode',
                label: 'Periode',
                type: 'date-range',
                startDate,
                endDate,
            });
        }

        return legacyFilters;
    }, [filters, activeTab, projectOptions, departmentOptions, project, department, startDate, endDate]);

    const [isOpen, setIsOpen] = useState(false);
    const [isApplying, setIsApplying] = useState(false);
    const [applyError, setApplyError] = useState('');
    const isBusy = isProcessing || isApplying;
    const [activeCategory, setActiveCategory] = useState(resolvedFilters[0]?.key || '');
    const [searchTerm, setSearchTerm] = useState('');
    const [draftValues, setDraftValues] = useState(() => Object.fromEntries(resolvedFilters.map(filter => [filter.key, getInitialValue(filter)])));
    const [triggerRect, setTriggerRect] = useState(null);

    // layer='behind' menempatkan visual Button di belakang layer halaman.
    // Hitbox transparan di portal tetap menerima klik tanpa mengubah tampilan/posisi Button.
    useEffect(() => {
        const updateTriggerPosition = () => {
            const trigger = document.getElementById(triggerId);
            if (!trigger) {
                setTriggerRect(null);
                return;
            }

            const rect = trigger.getBoundingClientRect();
            setTriggerRect({ top: rect.top, left: rect.left, width: rect.width, height: rect.height });
        };

        updateTriggerPosition();
        window.addEventListener('resize', updateTriggerPosition);
        window.addEventListener('scroll', updateTriggerPosition, true);
        const trigger = document.getElementById(triggerId);
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateTriggerPosition) : null;
        if (trigger && observer) observer.observe(trigger);

        return () => {
            window.removeEventListener('resize', updateTriggerPosition);
            window.removeEventListener('scroll', updateTriggerPosition, true);
            observer?.disconnect();
        };
    }, [triggerId]);

    const menuItems = useMemo(() => resolvedFilters.map(filter => {
        const value = draftValues[filter.key];
        const count = isDateFilter(filter)
            ? (value?.startDate || value?.endDate ? 1 : 0)
            : normalizeSelected(value).length;

        return { value: filter.key, label: filter.label, count };
    }), [resolvedFilters, draftValues]);

    const activeFilter = resolvedFilters.find(filter => filter.key === activeCategory) || resolvedFilters[0];

    const resolvedActiveCount = useMemo(() => {
        if (Number.isFinite(activeCount)) return activeCount;

        return resolvedFilters.reduce((total, filter) => {
            const value = draftValues[filter.key];
            if (isDateFilter(filter)) return total + (value?.startDate || value?.endDate ? 1 : 0);
            return total + (normalizeSelected(value).length ? 1 : 0);
        }, 0);
    }, [activeCount, resolvedFilters, draftValues]);

    // Reset draft hanya ketika panel baru dibuka.
    // Jangan bergantung pada resolvedFilters: parent bisa membuat array filters baru
    // setiap render, sehingga pilihan pengguna terus ter-reset dan tampak berkedip.
    useEffect(() => {
        if (!isOpen) return;
        setDraftValues(Object.fromEntries(resolvedFilters.map(filter => [filter.key, getInitialValue(filter)])));
        setActiveCategory(resolvedFilters[0]?.key || '');
        setSearchTerm('');
    }, [isOpen]);

    useEffect(() => {
        if (!resolvedFilters.some(filter => filter.key === activeCategory)) {
            setActiveCategory(resolvedFilters[0]?.key || '');
        }
    }, [resolvedFilters, activeCategory]);

    const updateFilterValue = (key, value) => {
        setDraftValues(previous => ({ ...previous, [key]: value }));
    };

    const handleReset = async () => {
        if (isBusy) return;
        const nextValues = Object.fromEntries(resolvedFilters.map(filter => {
            if (isDateFilter(filter)) return [filter.key, { startDate: '', endDate: '' }];
            return [filter.key, []];
        }));

        setDraftValues(nextValues);
        setSearchTerm('');
        setApplyError('');

        try {
            await onReset?.();
        } catch (error) {
            setApplyError(error?.message || 'Filter gagal direset. Silakan coba lagi.');
        }
    };

    const handleApply = async () => {
        if (isBusy) return;
        const values = {};
        const dateFilters = resolvedFilters.filter(isDateFilter);

        resolvedFilters.forEach(filter => {
            const value = draftValues[filter.key];
            if (isDateFilter(filter)) {
                const dateValue = value || { startDate: '', endDate: '' };
                values[filter.key] = dateValue;
                // Alias dipertahankan untuk satu date-range agar kompatibel dengan pemanggil lama.
                if (dateFilters.length === 1) {
                    values.start_date = dateValue.startDate || '';
                    values.end_date = dateValue.endDate || '';
                }
            } else {
                const selected = normalizeSelected(value);
                values[filter.key] = isMultiFilter(filter) ? selected : (selected[0] || '');
            }
        });

        // Format kompatibilitas untuk pemanggil lama (TabelRincianAset, dll.).
        if (isLegacyMode) {
            const selectedKey = activeTab === 'PROYEK' ? 'project' : 'department';
            const selected = normalizeSelected(draftValues[selectedKey]);
            values.project = activeTab === 'PROYEK' ? (selected.length === 1 ? selected[0] : selected) : '';
            values.department = activeTab !== 'PROYEK' ? (selected.length === 1 ? selected[0] : selected) : '';
            const dateValue = draftValues.periode || {};
            values.start_date = dateValue.startDate || '';
            values.end_date = dateValue.endDate || '';
        }

        setApplyError('');
        setIsApplying(true);
        try {
            const result = await onApply?.(values);
            if (result === false) return;
            setIsOpen(false);
        } catch (error) {
            const message = error?.message || 'Filter gagal diterapkan. Silakan coba lagi.';
            setApplyError(message);
            onApplyError?.(error);
        } finally {
            setIsApplying(false);
        }
    };

    const renderFilterContent = filter => {
        const value = draftValues[filter.key];
        const options = normalizeOptions(filter.options);
        if (isDateFilter(filter)) {
            return (
                <div className="min-h-0 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                    <DateRangeFilter
                        startDate={value?.startDate || ''}
                        endDate={value?.endDate || ''}
                        onApply={(start, end) => updateFilterValue(filter.key, { startDate: start, endDate: end })}
                        onReset={() => updateFilterValue(filter.key, { startDate: '', endDate: '' })}
                        isProcessing={isBusy}
                    />
                </div>
            );
        }

        if (filter.type === 'custom' && typeof filter.render === 'function') {
            return filter.render({ value, onChange: nextValue => updateFilterValue(filter.key, nextValue), isProcessing: isBusy });
        }

        if (['select', 'single-select', 'radio'].includes(filter.type)) {
            return (
                <div className="min-h-0 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
                    <select
                        value={normalizeSelected(value)[0] || ''}
                        onChange={event => updateFilterValue(filter.key, event.target.value ? [event.target.value] : [])}
                        disabled={isBusy}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                        <option value="">Semua {filter.label}</option>
                        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    {!options.length && <p className="mt-2 text-xs text-slate-500">{emptyOptionsLabel}</p>}
                </div>
            );
        }

        return (
            <div className="min-h-0 flex-1">
                <FilterPanelAlphabetOptions
                    options={options}
                    selected={normalizeSelected(value)}
                    onChange={nextValue => updateFilterValue(filter.key, nextValue)}
                    searchTerm={searchTerm}
                />
                {!options.length && <p className="py-6 text-center text-xs text-slate-500">{filter.emptyLabel || emptyOptionsLabel}</p>}
            </div>
        );
    };

    return (
        <>
            <Button
                shape="kiri-atas-kanan-bawah"
                flipHorizontal={false}
                flipVertical={false}
                variant="ghost"
                effect="neon"
                effectColor="#22D3EE"
                decoration="none"
                decorationColor="#FFF000"
                color="blue"
                size="none"
                width="fit"
                edge="none"
                {...buttonProps}
                id={triggerId}
                layer={buttonProps.layer ?? 'behind'}
                type="button"
                onClick={() => {
                    if (isBusy || buttonProps.disabled) return;
                    buttonProps.onClick?.();
                    setApplyError('');
                    setIsOpen(true);
                }}
                disabled={isBusy || Boolean(buttonProps.disabled)}
                className={`!w-[170px] h-12 shrink-0 gap-2 px-4 sm:px-6 ${buttonProps.className || ''} ${isBusy ? 'opacity-50' : ''}`}
            >
                <Filter className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap text-sm font-bold">{title}</span>
                {resolvedActiveCount > 0 && (
                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[10px] font-bold text-white">
                        {resolvedActiveCount}
                    </span>
                )}
            </Button>

            {typeof document !== 'undefined' && triggerRect && !isBusy && !buttonProps.disabled && !isOpen && createPortal(
                <button
                    type="button"
                    aria-label={title}
                    onClick={() => {
                        buttonProps.onClick?.();
                        setApplyError('');
                        setIsOpen(true);
                    }}
                    style={{
                        position: 'fixed',
                        top: triggerRect.top,
                        left: triggerRect.left,
                        width: triggerRect.width,
                        height: triggerRect.height,
                        zIndex: 9998,
                    }}
                    className="cursor-pointer opacity-0"
                />,
                document.body
            )}

            <FilterPanelLayout
                open={isOpen}
                onOpenChange={setIsOpen}
                isProcessing={isBusy}
                title={panelTitle}
                menuItems={menuItems}
                activeItem={activeCategory}
                onMenuChange={value => { setActiveCategory(value); setSearchTerm(''); }}
                resetLabel={resetLabel}
                applyLabel={applyLabel}
                cancelLabel={cancelLabel}
                onReset={handleReset}
                onCancel={() => { if (!isBusy) { setApplyError(''); onCancel?.(); setIsOpen(false); } }}
                onApply={handleApply}
            >
                {activeFilter ? (
                    <div className="flex h-full min-h-0 flex-col">
                        {applyError && (
                            <div role="alert" className="mb-3 shrink-0 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                                {applyError}
                            </div>
                        )}
                        <div className="mb-3 shrink-0">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                                <div className="min-w-0">
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white">{activeFilter.label}</h3>
                                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{description || activeFilter.description || (isDateFilter(activeFilter) ? 'Tentukan rentang tanggal.' : `Pilih ${activeFilter.label.toLowerCase()}.`)}</p>
                                </div>
                                {!isDateFilter(activeFilter) && !['select', 'single-select', 'radio', 'custom'].includes(activeFilter.type) && (
                                    <Search
                                        value={searchTerm}
                                        onChange={setSearchTerm}
                                        onSearch={setSearchTerm}
                                        placeholder={activeFilter.searchPlaceholder || `Cari ${activeFilter.label.toLowerCase()}...`}
                                        disabled={isBusy}
                                        variant={searchVariant}
                                        color={searchColor}
                                        size={searchSize}
                                        className={searchClassName}
                                    />
                                )}
                            </div>
                        </div>
                        {renderFilterContent(activeFilter)}
                    </div>
                ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-500">Belum ada filter yang dikonfigurasi.</div>
                )}
            </FilterPanelLayout>
        </>
    );
}
