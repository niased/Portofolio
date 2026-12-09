import React from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import Button from '@/components/gabungan/dasar/Button';
import Tooltip, { TooltipGroup } from '@/components/gabungan/dasar/Tooltip';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import TabelColumnManager from './TabelColumnManager';

function ToolbarButton({
    children,
    onClick,
    disabled = false,
    variant = 'outlined',
    className = '',
    title,
    tooltipSide = 'top',
    ...props
}) {
    const button = (
        <Button
            type="button"
            variant={variant}
            color="default"
            width="auto"
            size={32}
            shape="default"
            radius={8}
            hover
            onClick={onClick}
            disabled={disabled}
            aria-label={props['aria-label'] ?? title}
            className={[
                'inline-flex !h-8 !min-h-8 !w-8 !min-w-8 items-center justify-center !gap-0 !p-1.5',
                'border border-transparent bg-transparent text-muted-foreground shadow-none transition-colors',
                'hover:!border-border hover:!bg-muted hover:!text-foreground',
                'disabled:cursor-not-allowed disabled:opacity-40',
                className,
            ].join(' ')}
            {...props}
        >
            {children}
        </Button>
    );

    if (!title) return button;

    return (
        <Tooltip content={title} side={tooltipSide}>
            {button}
        </Tooltip>
    );
}

function MenuAction({ icon, label, detail, onClick, disabled = false }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-40"
        >
            <Icon name={icon} iconLibrary="phosphor" size={16} color="currentColor" className="shrink-0" />
            <span className="min-w-0 flex-1 truncate">{label}</span>
            {detail && <span className="shrink-0 text-[11px] text-[var(--muted-foreground)]">{detail}</span>}
        </button>
    );
}

/**
 * Universal toolbar for tables, dashboards, reports, and other pages.
 * Reset, Export and Column Manager stay directly accessible. Sorting, Zoom
 * and Fullscreen are grouped into the More options HybridDropdown menu.
 */
export default function Toolbar({
    // General layout
    title,
    subtitle,
    variant = 'default',
    className = '',
    leftContent = null,
    rightContent = null,
    children,
    showDivider = true,
    tooltipSide = 'top',
    // Sort / selection actions
    sortOrder = 'desc',
    onToggleSort,
    selectedCount = 0,
    onDeleteSelected,
    onEditSelected,
    editDisabled = false,
    onCancelSelected,
    onReset,
    onExport,
    isProcessing = false,
    // Zoom controls
    zoomLevel = 100,
    onZoomIn,
    onZoomOut,
    onResetZoom,
    onFitZoom,
    // Column manager
    columns = [],
    columnVisibility = {},
    onToggleColumn,
    columnOrder = [],
    onReorderColumn,
    onResetColumns,
    showColumnManager = false,
    // Fullscreen
    isFullscreen = false,
    onToggleFullscreen,
    showFullscreen = false,
    // Visibility
    showSort = Boolean(onToggleSort),
    showExport = Boolean(onExport),
    showReset = Boolean(onReset),
    showZoom = Boolean(onZoomIn && onZoomOut),
    showMoreOptions = true,
    showSelectionActions = true,
    align = 'left',
}) {
    const hasSortAction = showSort && Boolean(onToggleSort);
    const hasZoomAction = showZoom && Boolean(onZoomIn && onZoomOut);
    const hasFullscreenAction = showFullscreen && Boolean(onToggleFullscreen);
    const hasMoreActions = showMoreOptions && (hasSortAction || hasZoomAction || hasFullscreenAction);
    const safeSelectedCount = Math.max(0, Number(selectedCount) || 0);
    const showSelectedActions = showSelectionActions && safeSelectedCount > 0;
    const hasLeadingContent = Boolean(title || subtitle || leftContent || children);
    const safeAlign = ['left', 'center', 'right'].includes(String(align).toLowerCase())
        ? String(align).toLowerCase()
        : 'left';
    const alignmentClass = { left: 'justify-start', center: 'justify-center', right: 'justify-end' }[safeAlign];

    const shellClass = variant === 'plain'
        ? 'flex w-full min-w-0 flex-wrap items-center justify-between gap-2'
        : variant === 'compact'
            ? 'flex w-full min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-2.5 py-2 text-card-foreground'
            : 'flex w-full min-w-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-3 py-3 text-foreground md:px-4';

    const renderMoreOptions = ({ close }) => (
        <div className="w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)] p-2 text-[var(--foreground)] shadow-xl">
            <div className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                More options
            </div>

            {hasSortAction && (
                <MenuAction
                    icon="ph:arrows-down-up"
                    label="Sorting"
                    detail={sortOrder === 'asc' ? 'Menaik' : 'Menurun'}
                    onClick={() => { onToggleSort(); close(); }}
                    disabled={isProcessing}
                />
            )}

            {hasZoomAction && (
                <div className="mt-1 rounded-lg border border-[var(--border)] px-2.5 py-2">
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[var(--foreground)]">Zoom</span>
                        <span className="font-mono text-[11px] tabular-nums text-[var(--muted-foreground)]">{zoomLevel}%</span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                        <Tooltip content="Zoom out" side={tooltipSide}>
                            <button
                                type="button"
                                onClick={onZoomOut}
                                disabled={Number(zoomLevel) <= 50 || isProcessing}
                                aria-label="Zoom out"
                                className="grid size-8 shrink-0 place-items-center rounded-md text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-35"
                            >
                                <Icon name="ph:magnifying-glass-minus" iconLibrary="phosphor" size={15} />
                            </button>
                        </Tooltip>

                        <Tooltip content="Reset zoom" side={tooltipSide} className="min-w-0 flex-1">
                            <button
                                type="button"
                                onClick={onResetZoom}
                                disabled={!onResetZoom || isProcessing}
                                aria-label="Reset zoom"
                                className="w-full min-w-0 rounded-md px-2 py-1.5 text-center text-xs font-semibold tabular-nums text-[var(--foreground)] transition-colors hover:bg-[var(--muted)] disabled:opacity-40"
                            >
                                {zoomLevel}%
                            </button>
                        </Tooltip>

                        <Tooltip content="Zoom in" side={tooltipSide}>
                            <button
                                type="button"
                                onClick={onZoomIn}
                                disabled={Number(zoomLevel) >= 150 || isProcessing}
                                aria-label="Zoom in"
                                className="grid size-8 shrink-0 place-items-center rounded-md text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-35"
                            >
                                <Icon name="ph:magnifying-glass-plus" iconLibrary="phosphor" size={15} />
                            </button>
                        </Tooltip>

                        {onFitZoom && (
                            <Tooltip content="Fit to screen" side={tooltipSide}>
                                <button
                                    type="button"
                                    onClick={onFitZoom}
                                    disabled={isProcessing}
                                    aria-label="Fit to screen"
                                    className="grid size-8 shrink-0 place-items-center rounded-md border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-35"
                                >
                                    <Icon name="ph:corners-out" iconLibrary="phosphor" size={15} />
                                </button>
                            </Tooltip>
                        )}
                    </div>
                </div>
            )}

            {hasFullscreenAction && (
                <div className="mt-1">
                    <MenuAction
                        icon={isFullscreen ? 'ph:corners-in' : 'ph:corners-out'}
                        label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
                        onClick={() => { onToggleFullscreen(); close(); }}
                        disabled={isProcessing}
                    />
                </div>
            )}
        </div>
    );

    const selectionActions = showSelectedActions && (
        <div className="inline-flex min-w-0 shrink-0 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--muted)]/55 p-1">
            <span className="whitespace-nowrap px-2 text-[11px] font-medium tabular-nums text-[var(--muted-foreground)]">
                {safeSelectedCount} dipilih
            </span>
            {onEditSelected && (
                <ToolbarButton
                    onClick={onEditSelected}
                    disabled={isProcessing || editDisabled}
                    title={editDisabled ? 'Pilih satu baris untuk diedit' : 'Edit data terpilih'}
                    aria-label="Edit data terpilih"
                    tooltipSide={tooltipSide}
                    className="!text-muted-foreground hover:!bg-background hover:!text-foreground"
                >
                    <Icon name="ph:pencil-simple" iconLibrary="phosphor" size={16} />
                </ToolbarButton>
            )}
            {onDeleteSelected && (
                <ToolbarButton
                    onClick={onDeleteSelected}
                    disabled={isProcessing}
                    title={`Hapus ${safeSelectedCount} data`}
                    tooltipSide={tooltipSide}
                    className="!text-destructive hover:!bg-destructive/10"
                >
                    <Icon name="ph:trash" iconLibrary="phosphor" size={16} />
                </ToolbarButton>
            )}
            {onCancelSelected && (
                <ToolbarButton
                    onClick={onCancelSelected}
                    disabled={isProcessing}
                    title={`Batalkan pilihan (${safeSelectedCount})`}
                    tooltipSide={tooltipSide}
                    className="!text-muted-foreground hover:!bg-background hover:!text-foreground"
                >
                    <Icon name="ph:x" iconLibrary="phosphor" size={16} />
                </ToolbarButton>
            )}
        </div>
    );

    const regularActions = (
        <div className="inline-flex min-w-0 flex-wrap items-center gap-1.5">
            {rightContent}

            {showColumnManager && (
                <TabelColumnManager
                    columns={columns}
                    columnVisibility={columnVisibility}
                    onToggleColumn={onToggleColumn}
                    columnOrder={columnOrder}
                    onReorderColumn={onReorderColumn}
                    onReset={onResetColumns}
                />
            )}

            {showReset && onReset && (
                <ToolbarButton
                    onClick={onReset}
                    disabled={isProcessing}
                    title="Reset toolbar"
                    tooltipSide={tooltipSide}
                    className="!text-destructive hover:!bg-destructive/10"
                >
                    <Icon name="ph:arrow-counter-clockwise" iconLibrary="phosphor" size={16} />
                </ToolbarButton>
            )}

            {showExport && onExport && (
                <Tooltip content="Export data" side={tooltipSide}>
                    <Button
                        type="button"
                        variant="outlined"
                        color="default"
                        width="auto"
                        size={32}
                        radius={8}
                        hover
                        onClick={onExport}
                        disabled={isProcessing}
                        aria-label="Export data"
                        className="!h-8 !min-h-8 !w-auto !min-w-0 !gap-2 !rounded-lg !border-border !bg-background !px-3 !text-foreground hover:!bg-muted"
                    >
                        <Icon name="ph:download-simple" iconLibrary="phosphor" size={16} />
                        <span className="text-xs font-medium">Export</span>
                    </Button>
                </Tooltip>
            )}

            {hasMoreActions && (
                <Tooltip content="More options" side={tooltipSide} className="shrink-0">
                    <HybridDropdown
                        mode="menu"
                        value=""
                        options={[]}
                        allowCustom={false}
                        triggerLabel={<span className="sr-only">More options</span>}
                        triggerLeadingIcon={<Icon name="ph:dots-three-vertical" iconLibrary="phosphor" size={17} />}
                        triggerIcon={false}
                        preserveEmptyTriggerLabel={false}
                        variant="default"
                        color="auto"
                        size={32}
                        radius={8}
                        showTriangle={false}
                        menuWidth={272}
                        menuClassName="!overflow-visible !border-0 !bg-transparent !p-0 !shadow-none"
                        className="!w-8 !min-w-8 !max-w-8 shrink-0"
                        triggerClassName="!h-8 !min-h-8 !w-8 !min-w-[32px] !max-w-8 !justify-center !gap-0 !px-0 !text-[var(--foreground)] [&>span:first-child]:!flex-none [&>span:first-child]:!w-full [&>span:first-child]:!justify-center [&>span:first-child]:!gap-0"
                        menuContent={renderMoreOptions}
                    />
                </Tooltip>
            )}
        </div>
    );

    return (
        <TooltipGroup>
            <div className={`${shellClass} ${showDivider && variant === 'plain' ? 'border-b border-border pb-3' : ''} ${className}`}>
                {hasLeadingContent && (
                    <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-2">
                        {(title || subtitle) && (
                            <div className="min-w-0">
                                {title && <Typography variant="h6" weight="semibold" color="default" truncate>{title}</Typography>}
                                {subtitle && <Typography variant="caption" color="muted" className="mt-0.5">{subtitle}</Typography>}
                            </div>
                        )}
                        {leftContent}
                        {children}
                    </div>
                )}

                <div className={`${hasLeadingContent ? 'min-w-0 flex-1 basis-full sm:basis-0' : 'w-full'} min-w-0`}>
                    <div className={`flex w-full min-w-0 flex-wrap items-center gap-2 ${alignmentClass}`}>
                        {safeAlign === 'right' && selectionActions}
                        {regularActions}
                        {safeAlign !== 'right' && selectionActions}
                    </div>
                </div>
            </div>
        </TooltipGroup>
    );
}