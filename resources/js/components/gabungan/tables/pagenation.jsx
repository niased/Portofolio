import React, { useEffect, useMemo, useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import { Input } from '@/components/gabungan/inputs/Input';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';

const DEFAULT_OPTIONS = [10, 25, 50, 100];
const VARIANTS = ['numbered', 'compact', 'numbered-actions', 'goto', 'pill'];

/** Universal pagination control. State and data slicing stay in the parent. */
export default function Pagination({
    pageIndex = 0,
    pageSize = 10,
    pageCount = 1,
    totalRows = 0,
    pageSizeOptions = DEFAULT_OPTIONS,
    onPageChange,
    onPageSizeChange,
    disabled = false,
    className = '',
    showPageSize = true,
    showSummary = true,
    variant = 'numbered',
    radius = 6,
    borderColor = '',
    backgroundColor = '',
    textColor = '',
    hoverColor = '',
    activeColor = '#62615c',
    activeTextColor = '#ffffff',
    labels = {},
    itemLabel = 'data',
    pageSizeLabel = 'Baris',
}) {
    const [pageSizeDraft, setPageSizeDraft] = useState(String(pageSize));
    const [goToDraft, setGoToDraft] = useState(String(pageIndex + 1));

    useEffect(() => setPageSizeDraft(String(pageSize)), [pageSize]);
    useEffect(() => setGoToDraft(String(pageIndex + 1)), [pageIndex]);

    const commitPageSize = () => {
        const next = Number(pageSizeDraft);
        if (Number.isFinite(next) && next >= 1) onPageSizeChange?.(Math.floor(next));
        else setPageSizeDraft(String(pageSize));
    };

    const pages = Math.max(1, Number(pageCount) || 1);
    const currentPage = Math.min(Math.max(0, Number(pageIndex) || 0), pages - 1);
    const start = totalRows === 0 ? 0 : currentPage * pageSize + 1;
    const end = Math.min((currentPage + 1) * pageSize, totalRows);
    const selectedVariant = VARIANTS.includes(variant) ? variant : 'numbered';
    const safeRadius = `${Math.max(0, Math.min(32, Number(radius) || 0))}px`;

    const baseStyle = {
        borderRadius: safeRadius,
        borderColor: borderColor || undefined,
        backgroundColor: backgroundColor || undefined,
        color: textColor || undefined,
    };
    const activeStyle = {
        ...baseStyle,
        backgroundColor: activeColor,
        borderColor: activeColor,
        color: activeTextColor,
    };
    const buttonClass = 'inline-flex h-8 min-w-8 items-center justify-center border px-2 text-xs transition disabled:cursor-not-allowed disabled:opacity-40';
    const plainClass = 'inline-flex h-8 min-w-8 items-center justify-center px-2 text-xs transition disabled:cursor-not-allowed disabled:opacity-40';
    const handleMouseEnter = event => {
        if (hoverColor && !event.currentTarget.dataset.active) event.currentTarget.style.backgroundColor = hoverColor;
    };
    const handleMouseLeave = event => {
        if (!event.currentTarget.dataset.active) event.currentTarget.style.backgroundColor = backgroundColor || '';
    };
    const pageItems = useMemo(() => {
        if (pages <= 7) return Array.from({ length: pages }, (_, index) => index);
        const values = new Set([0, pages - 1, currentPage - 1, currentPage, currentPage + 1]);
        return [...values].filter(value => value >= 0 && value < pages).sort((a, b) => a - b);
    }, [pages, currentPage]);

    const button = (label, action, isDisabled = false, ariaLabel, active = false, plain = false) => (
        <button
            key={ariaLabel || label}
            type="button"
            className={plain ? plainClass : buttonClass}
            style={active ? activeStyle : baseStyle}
            data-active={active ? 'true' : undefined}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={action}
            disabled={disabled || isDisabled}
            aria-label={ariaLabel}
            aria-current={active ? 'page' : undefined}
        >
            {label}
        </button>
    );

    const arrow = (direction, action, isDisabled, double = false) => button(
        <Icon name={double ? (direction === 'left' ? 'ph:caret-double-left' : 'ph:caret-double-right') : (direction === 'left' ? 'chevronLeft' : 'chevronRight')} iconLibrary={double ? 'phosphor' : undefined} size={15} fill="currentColor" />,
        action,
        isDisabled,
        direction === 'left' ? (double ? 'Halaman pertama' : 'Halaman sebelumnya') : (double ? 'Halaman terakhir' : 'Halaman berikutnya'),
        false,
        selectedVariant === 'goto' || selectedVariant === 'pill'
    );

    const renderNumbered = (withLabels = false, pill = false) => (
        <div className={`flex items-center gap-1.5 ${pill ? 'rounded-full p-1' : ''}`} style={pill ? { backgroundColor: backgroundColor || '#f1f2f2', borderRadius: '999px' } : undefined}>
            {withLabels && button('Previous', () => onPageChange?.(currentPage - 1), currentPage === 0, 'Halaman sebelumnya', false, true)}
            {!withLabels && !pill && arrow('left', () => onPageChange?.(0), currentPage === 0, true)}
            {pageItems.map((page, index) => (
                <React.Fragment key={page}>
                    {index > 0 && pageItems[index - 1] !== page - 1 && <Typography variant="caption" color="inherit" inherit className="px-1">…</Typography>}
                    {button(pill ? page + 1 : page + 1, () => onPageChange?.(page), false, `Halaman ${page + 1}`, currentPage === page, pill)}
                </React.Fragment>
            ))}
            {withLabels && button('Next', () => onPageChange?.(currentPage + 1), currentPage >= pages - 1, 'Halaman berikutnya', false, true)}
            {!withLabels && !pill && arrow('right', () => onPageChange?.(pages - 1), currentPage >= pages - 1, true)}
        </div>
    );

    const commitGoTo = () => {
        const value = Number(goToDraft);
        if (Number.isFinite(value) && value >= 1) onPageChange?.(Math.min(pages, Math.floor(value)) - 1);
        else setGoToDraft(String(currentPage + 1));
    };

    return (
        <div className={`flex flex-col gap-3 bg-transparent p-2 sm:flex-row sm:items-center sm:justify-between ${className}`}>
            {(showPageSize || showSummary) && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    {showPageSize && (
                        <label className="flex items-center gap-1.5">
                            <Typography variant="caption" color="inherit" inherit>{labels.pageSize ?? pageSizeLabel}</Typography>
                            <div className="w-10">
                                <Input type="number" min={1} value={pageSizeDraft} disabled={disabled} onChange={event => setPageSizeDraft(event.currentTarget.value)} onBlur={commitPageSize} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }} size="xs" radius="1" inputClassName="!h-6 !w-10 !min-h-5 !px-1 !text-xs" />
                            </div>
                        </label>
                    )}
                    {showSummary && (
                        <Typography variant="caption" color="inherit" inherit>
                            {labels.showing ?? 'Menampilkan'} <Typography component="strong" variant="span" size={12} weight="semibold" color="inherit" inherit>{start} – {end}</Typography> {labels.from ?? 'dari'} <Typography component="strong" variant="span" size={12} weight="semibold" color="inherit" inherit>{totalRows.toLocaleString('id-ID')}</Typography> {labels.items ?? itemLabel}
                        </Typography>
                    )}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2">
                {selectedVariant === 'numbered' && renderNumbered()}
                {selectedVariant === 'compact' && (
                    <div className="flex items-center gap-2">
                        {arrow('left', () => onPageChange?.(currentPage - 1), currentPage === 0)}
                        <Typography variant="caption" color="inherit" inherit>{labels.page ?? 'Page'}</Typography>
                        <div className="w-14"><Input type="number" min={1} max={pages} value={goToDraft} disabled={disabled} onChange={event => setGoToDraft(event.currentTarget.value)} onBlur={commitGoTo} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }} size="xs" radius={String(radius)} inputClassName="!h-7 !w-full !min-h-6 !px-2 !text-xs" /></div>
                        <Typography variant="caption" color="inherit" inherit>{labels.of ?? 'of'} {pages}</Typography>
                        {arrow('right', () => onPageChange?.(currentPage + 1), currentPage >= pages - 1)}
                    </div>
                )}
                {selectedVariant === 'numbered-actions' && (
                    <div className="flex items-center gap-2">
                        {renderNumbered(true)}
                        <Typography variant="caption" color="inherit" inherit>{labels.page ?? 'Page'}</Typography>
                        <HybridDropdown
                            mode="menu"
                            value={String(currentPage + 1)}
                            options={Array.from({ length: pages }, (_, index) => ({ value: String(index + 1), label: String(index + 1) }))}
                            onChange={value => onPageChange?.(Number(value) - 1)}
                            disabled={disabled}
                            variant="auto"
                            size={32}
                            radius={radius}
                            placeholder="Pilih halaman"
                            className="shrink-0"
                            triggerClassName="!h-8 !min-w-[3rem] !px-2 !text-xs"
                            menuClassName="min-w-[4rem]"
                            optionClassName="!text-neutral-900 dark:!text-neutral-100"
                            activeOptionClassName="!bg-neutral-200 dark:!bg-neutral-700"
                            renderOption={(option, selected) => (
                                <span className={`block min-w-0 flex-1 !text-neutral-900 dark:!text-neutral-100 ${selected ? 'font-semibold' : ''}`}>
                                    {option?.label ?? option?.name ?? option?.value ?? ''}
                                </span>
                            )}
                        />
                        <Typography variant="caption" color="inherit" inherit>{labels.of ?? 'of'} {pages}</Typography>
                    </div>
                )}
                {selectedVariant === 'goto' && (
                    <div className="flex items-center gap-2">
                        {arrow('left', () => onPageChange?.(currentPage - 1), currentPage === 0)}
                        {pageItems.map((page, index) => <React.Fragment key={page}>{index > 0 && pageItems[index - 1] !== page - 1 && <Typography variant="caption" color="inherit" inherit>…</Typography>}{button(page + 1, () => onPageChange?.(page), false, `Halaman ${page + 1}`, currentPage === page, true)}</React.Fragment>)}
                        {arrow('right', () => onPageChange?.(currentPage + 1), currentPage >= pages - 1)}
                        <Typography variant="caption" color="inherit" inherit className="ml-3">{labels.goTo ?? 'Go to:'}</Typography>
                        <div className="w-16"><Input type="number" min={1} max={pages} value={goToDraft} disabled={disabled} onChange={event => setGoToDraft(event.currentTarget.value)} onKeyDown={event => { if (event.key === 'Enter') commitGoTo(); }} size="xs" radius={String(radius)} inputClassName="!h-7 !w-full !min-h-6 !px-2 !text-xs" /></div>
                    </div>
                )}
                {selectedVariant === 'pill' && (
                    <div className="flex items-center gap-2">
                        {arrow('left', () => onPageChange?.(currentPage - 1), currentPage === 0)}
                        {renderNumbered(false, true)}
                        {arrow('right', () => onPageChange?.(currentPage + 1), currentPage >= pages - 1)}
                        <Typography variant="caption" color="inherit" inherit className="ml-3">{labels.goToPage ?? 'Go to page:'}</Typography>
                        <HybridDropdown
                            mode="menu"
                            value={String(currentPage + 1)}
                            options={Array.from({ length: pages }, (_, index) => ({ value: String(index + 1), label: String(index + 1) }))}
                            onChange={value => onPageChange?.(Number(value) - 1)}
                            disabled={disabled}
                            variant="auto"
                            size={32}
                            radius={Math.max(0, Math.min(32, Number(radius) || 6))}
                            placeholder="Pilih halaman"
                            className="shrink-0"
                            triggerClassName="!h-8 !min-w-[4rem] !rounded-full !px-3 !text-xs"
                            menuClassName="!min-w-[4rem]"
                            optionClassName="!text-neutral-900 dark:!text-neutral-100"
                            activeOptionClassName="!bg-neutral-200 dark:!bg-neutral-700"
                            renderOption={(option, selected) => (
                                <span className={`block min-w-0 flex-1 !text-neutral-900 dark:!text-neutral-100 ${selected ? 'font-semibold' : ''}`}>
                                    {option?.label ?? option?.name ?? option?.value ?? ''}
                                </span>
                            )}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
