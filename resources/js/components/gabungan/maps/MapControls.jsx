import React, { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import Button from '@/components/gabungan/dasar/Button';
import Badge from '@/components/gabungan/dasar/Badge';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import { MAP_STYLES } from './MapLogic';

export {
    MAP_STYLES,
    DEFAULT_INDONESIA_CENTER,
    DEFAULT_INDONESIA_ZOOM,
    parseCoordinates,
} from './MapLogic';

export default function MapControls({
    currentStyle = 'dark',
    onChangeStyle,
    onResetView,
    bearing = 0,
    pitch = 0,
    onChangeBearing,
    onResetNorth,
    isClustered = true,
    onToggleCluster,
    selectedStatus = 'ALL',
    onSelectStatus,
    statusCounts = {},
    statusConfig = {},
    noLocationCount = 0,
    showStyleControl = true,
    showResetControl = true,
    showClusterControl = true,
    showStatusFilter = true,
    showNoLocationCount = true,
    showZoomControl = true,
    showCompassControl = true,
    showCurrentLocationControl = true,
    isLocatingUser = false,
    onLocateUser,
    showTrackingMenu = true,
    activePanelMode = '',
    onSelectPanelMode,
    historyCount = 0,
    showAttribution = true,
    onZoomIn,
    onZoomOut,
    selectedCoordinate = null,
}) {
    const [moreMenuOpen, setMoreMenuOpen] = useState(false);
    const [statusMenuOpen, setStatusMenuOpen] = useState(false);
    const [copiedCoordinate, setCopiedCoordinate] = useState(false);
    const moreContainerRef = useRef(null);
    const statusContainerRef = useRef(null);
    const compassDragRef = useRef({ active: false, moved: false, startX: 0, startBearing: 0 });

    const styleOptions = useMemo(
        () => Object.entries(MAP_STYLES).map(([value, config]) => ({ value, label: config.name })),
        [],
    );
    const selectedStyle = MAP_STYLES[currentStyle]?.name || MAP_STYLES.dark.name;

    const trackingMenuOptions = useMemo(() => ([
        {
            value: 'tracking',
            label: 'Tracking',
            subLabel: 'Atur rute & mulai tracking',
        },
        {
            value: 'history',
            label: historyCount > 0 ? `History (${historyCount})` : 'History',
            subLabel: historyCount > 0
                ? `${historyCount} riwayat tracking selesai`
                : 'Belum ada tracking selesai',
        },
    ]), [historyCount]);

    const statuses = useMemo(() => Object.entries(statusConfig || {}).filter(([key]) => (
        !['#N/A', 'N/A', 'NA'].includes(String(key).toUpperCase())
    )), [statusConfig]);

    const selectedStatusEntry = statuses.find(([key]) => String(key).toUpperCase() === String(selectedStatus).toUpperCase());
    const selectedStatusCount = selectedStatus === 'ALL'
        ? (statusCounts.ALL || 0)
        : (statusCounts[String(selectedStatus).toUpperCase()] || 0);

    const coordinateLabel = selectedCoordinate
        ? `${Number(selectedCoordinate.lng).toFixed(5)}, ${Number(selectedCoordinate.lat).toFixed(5)}`
        : '';

    const normalizedBearing = ((Math.round(Number(bearing) || 0) % 360) + 360) % 360;
    const isRotated = Math.abs(Number(bearing) || 0) > 0.5 || Math.abs(Number(pitch) || 0) > 0.5;

    const handleCopyCoordinate = async () => {
        if (!coordinateLabel) return;
        try {
            if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(coordinateLabel);
            }
            setCopiedCoordinate(true);
            window.setTimeout(() => setCopiedCoordinate(false), 1600);
        } catch {
            // Abaikan jika izin clipboard dibatasi browser.
        }
    };

    const moreOptions = useMemo(() => {
        const items = [];
        if (showResetControl) {
            items.push({ value: 'reset-view', label: 'Reset tampilan peta', icon: 'refresh' });
        }
        if (showClusterControl) {
            items.push({
                value: 'toggle-cluster',
                label: isClustered ? 'Matikan clustering' : 'Aktifkan clustering',
                icon: 'layers',
            });
        }
        if (selectedCoordinate) {
            items.push({ value: 'copy-coordinate', label: 'Salin koordinat', icon: 'link' });
        }
        return items;
    }, [showResetControl, showClusterControl, isClustered, selectedCoordinate]);

    const handleMoreOption = (value) => {
        if (value === 'reset-view') onResetView?.();
        if (value === 'toggle-cluster') onToggleCluster?.();
        if (value === 'copy-coordinate') handleCopyCoordinate();
        setMoreMenuOpen(false);
    };

    useEffect(() => {
        if (!statusMenuOpen && !moreMenuOpen) return undefined;

        const handleOutsideClick = (event) => {
            if (statusContainerRef.current && !statusContainerRef.current.contains(event.target)) {
                setStatusMenuOpen(false);
            }
            if (moreContainerRef.current && !moreContainerRef.current.contains(event.target)) {
                setMoreMenuOpen(false);
            }
        };
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setStatusMenuOpen(false);
                setMoreMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [statusMenuOpen, moreMenuOpen]);

    const handleCompassPointerDown = (event) => {
        if (!onChangeBearing && !onResetNorth) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        compassDragRef.current = {
            active: true,
            moved: false,
            startX: event.clientX,
            startBearing: Number(bearing) || 0,
        };
    };

    const handleCompassPointerMove = (event) => {
        const state = compassDragRef.current;
        if (!state.active) return;
        const deltaX = event.clientX - state.startX;
        if (Math.abs(deltaX) > 3) state.moved = true;
        if (state.moved) {
            onChangeBearing?.(state.startBearing + deltaX * 0.8);
        }
    };

    const handleCompassPointerUp = (event) => {
        const state = compassDragRef.current;
        if (!state.active) return;
        event.currentTarget.releasePointerCapture?.(event.pointerId);
        const wasMoved = state.moved;
        compassDragRef.current.active = false;
        if (!wasMoved) {
            onResetNorth?.();
        }
    };

    const attributionLabel = currentStyle === 'satellite'
        ? '© Esri'
        : currentStyle === 'dark'
            ? '© Esri · DeLorme · NAVTEQ'
            : '© OpenStreetMap contributors';

    const activeMenuLabel = activePanelMode === 'history'
        ? 'History'
        : activePanelMode === 'tracking'
            ? 'Tracking'
            : 'Tracking';

    return (
        <>
            {/* Kiri Atas: Basemap selector & More Options */}
            <div className="pointer-events-none absolute left-3 top-3 z-[950] flex max-w-[calc(100%-156px)] flex-nowrap items-center gap-2 sm:left-4 sm:top-4 [&>*]:pointer-events-auto">
                {showStyleControl && (
                    <HybridDropdown
                        mode="menu"
                        value={currentStyle}
                        options={styleOptions}
                        onChange={onChangeStyle}
                        allowCustom={false}
                        triggerLabel={selectedStyle}
                        triggerLeadingIcon={<Icon name="map-draw" size={15} color="auto" />}
                        triggerIcon
                        variant="unstyled"
                        accentColor="auto"
                        size={36}
                        radius={10}
                        menuWidth={168}
                        align="start"
                        showTriangle={false}
                        className="!inline-flex !w-auto !min-w-0 !max-w-none !shrink-0"
                        triggerClassName="!h-9 !min-h-9 !w-auto !min-w-[104px] !justify-between !gap-2 !rounded-xl !border !border-border/60 !bg-background/75 !px-3 !text-xs !shadow-sm !backdrop-blur-md transition-colors hover:!bg-background/90"
                        menuClassName="!z-[1150] !rounded-xl !border-border/80 !bg-popover/95 !p-1 !text-popover-foreground !shadow-xl !backdrop-blur-md"
                    />
                )}

                {moreOptions.length > 0 && (
                    <div ref={moreContainerRef} className="relative shrink-0">
                        <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={moreMenuOpen}
                            aria-label="Opsi lainnya"
                            title="Opsi lainnya"
                            onClick={() => setMoreMenuOpen((prev) => !prev)}
                            className="relative grid h-9 w-9 place-items-center rounded-xl border border-border/60 bg-background/75 text-foreground shadow-sm backdrop-blur-md transition-colors hover:bg-background/90"
                        >
                            <Icon name="more" size={18} color="auto" />
                            {!isClustered && showClusterControl && (
                                <span
                                    aria-hidden="true"
                                    className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-amber-400"
                                />
                            )}
                        </button>

                        {moreMenuOpen && (
                            <div
                                role="menu"
                                aria-label="Opsi peta"
                                className="absolute left-0 top-full z-[1150] mt-2 flex w-[216px] flex-col gap-1 rounded-xl border border-border/80 bg-popover/95 p-1.5 text-popover-foreground shadow-xl backdrop-blur-md"
                            >
                                {moreOptions.map((option) => (
                                    <Button
                                        key={option.value}
                                        type="button"
                                        variant="ghost"
                                        color="auto"
                                        width="full"
                                        size={32}
                                        radius={8}
                                        onClick={() => handleMoreOption(option.value)}
                                        className="!h-8 !min-h-8 !w-full !justify-start !px-2.5 !shadow-none"
                                    >
                                        <span className="flex w-full min-w-0 items-center justify-between gap-2">
                                            <span className="inline-flex min-w-0 items-center gap-2">
                                                <Icon name={option.icon || 'settings'} size={14} color="auto" />
                                                <Typography
                                                    variant="span"
                                                    component="span"
                                                    size={12}
                                                    weight="medium"
                                                    color="auto"
                                                    truncate
                                                >
                                                    {option.label}
                                                </Typography>
                                            </span>
                                            {option.value === 'toggle-cluster' && (
                                                <Badge variant="soft" color="auto" size="xs">
                                                    {isClustered ? 'ON' : 'OFF'}
                                                </Badge>
                                            )}
                                        </span>
                                    </Button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Pojok Kanan Atas: Menu Dropdown Tracking & History (HybridDropdown) */}
            {showTrackingMenu && (
                <div className="pointer-events-auto absolute right-3 top-3 z-[950] flex items-center gap-2 sm:right-4 sm:top-4">
                    <div className="relative inline-flex items-center">
                        <HybridDropdown
                            mode="menu"
                            value={activePanelMode}
                            options={trackingMenuOptions}
                            onChange={(val) => onSelectPanelMode?.(val)}
                            allowCustom={false}
                            triggerLabel={activeMenuLabel}
                            triggerLeadingIcon={
                                <Icon
                                    name={activePanelMode === 'history' ? 'clock' : 'navigation'}
                                    size={14}
                                    color="auto"
                                />
                            }
                            triggerIcon
                            variant="unstyled"
                            accentColor="auto"
                            size={36}
                            radius={10}
                            menuWidth={236}
                            align="end"
                            showTriangle
                            className="!inline-flex !w-auto !min-w-0 !max-w-none !shrink-0"
                            triggerClassName="!h-9 !min-h-9 !w-auto !min-w-[114px] !justify-between !gap-2 !rounded-xl !border !border-border/60 !bg-background/80 !px-3 !text-xs !font-medium !shadow-sm !backdrop-blur-md transition-colors hover:!bg-background/95"
                            menuClassName="!z-[1150] !rounded-xl !border-border/80 !bg-popover/95 !p-1.5 !text-popover-foreground !shadow-xl !backdrop-blur-md"
                        />
                        {historyCount > 0 && (
                            <Badge
                                count={historyCount}
                                variant="filled"
                                color="blue"
                                size={18}
                                shape="pill"
                                borderEnabled
                                borderColor="var(--background)"
                                borderWidth={1}
                                aria-label={`${historyCount} riwayat tracking`}
                                className="pointer-events-none absolute -right-1.5 -top-1.5 z-40 shadow-sm"
                            />
                        )}
                    </div>
                </div>
            )}

            {/* Tengah Atas: Card transparan koordinat */}
            {selectedCoordinate && (
                <div className="pointer-events-none absolute left-1/2 top-14 z-[900] max-w-[calc(100%-24px)] -translate-x-1/2 sm:top-4">
                    <button
                        type="button"
                        onClick={handleCopyCoordinate}
                        title="Koordinat tengah peta — klik untuk menyalin"
                        aria-label={`Koordinat ${coordinateLabel}. Klik untuk menyalin`}
                        className="pointer-events-auto inline-flex h-8 max-w-full items-center gap-2 rounded-full border border-border/55 bg-background/55 px-3.5 text-foreground shadow-sm backdrop-blur-md transition-all hover:border-border/80 hover:bg-background/80 active:scale-[0.99]"
                    >
                        <Icon
                            name={copiedCoordinate ? 'check' : 'Aiming'}
                            size={13}
                            color={copiedCoordinate ? 'green' : 'auto'}
                        />
                        <Typography
                            variant="caption"
                            size={11}
                            weight="medium"
                            color="auto"
                            truncate
                            className="font-mono tabular-nums tracking-tight opacity-90"
                        >
                            {copiedCoordinate ? 'Koordinat tersalin' : coordinateLabel}
                        </Typography>
                    </button>
                </div>
            )}

            {/* Kiri Bawah: Filter Status */}
            {showStatusFilter && statuses.length > 0 && (
                <div
                    ref={statusContainerRef}
                    className="absolute bottom-3 left-3 z-[950] sm:bottom-4 sm:left-4"
                >
                    {statusMenuOpen && (
                        <div
                            role="menu"
                            aria-label="Filter status lokasi"
                            className="absolute bottom-full left-0 z-[1150] mb-2 flex w-[min(92vw,320px)] flex-col gap-1.5 rounded-xl border border-border/80 bg-popover/95 p-2.5 text-popover-foreground shadow-xl backdrop-blur-md"
                        >
                            <div className="flex items-center justify-between px-2 pb-1">
                                <Typography variant="label" size={12} weight="semibold" color="auto">
                                    Filter status
                                </Typography>
                                <Typography variant="caption" size={10} color="muted">
                                    {statusCounts.ALL || 0} lokasi
                                </Typography>
                            </div>

                            <Button
                                type="button"
                                variant={selectedStatus === 'ALL' ? 'soft' : 'ghost'}
                                color="auto"
                                width="full"
                                size={32}
                                radius={8}
                                onClick={() => {
                                    onSelectStatus?.('ALL');
                                    setStatusMenuOpen(false);
                                }}
                                className="!h-8 !min-h-8 !w-full !justify-start !px-2.5 !shadow-none"
                            >
                                <span className="flex w-full items-center justify-between gap-3">
                                    <Typography
                                        variant="span"
                                        component="span"
                                        size={12}
                                        weight={selectedStatus === 'ALL' ? 'semibold' : 'medium'}
                                        color="auto"
                                    >
                                        Semua status
                                    </Typography>
                                    <Badge variant="soft" color="auto" size="xs">{statusCounts.ALL || 0}</Badge>
                                </span>
                            </Button>

                            {statuses.map(([key, config]) => {
                                const normalizedKey = String(key).toUpperCase();
                                const isSelected = String(selectedStatus).toUpperCase() === normalizedKey;
                                const dotColor = config?.color || '#64748b';
                                return (
                                    <Button
                                        key={key}
                                        type="button"
                                        variant={isSelected ? 'soft' : 'ghost'}
                                        color="auto"
                                        width="full"
                                        size={32}
                                        radius={8}
                                        onClick={() => {
                                            onSelectStatus?.(isSelected ? 'ALL' : normalizedKey);
                                            setStatusMenuOpen(false);
                                        }}
                                        className="!h-8 !min-h-8 !w-full !justify-start !px-2.5 !shadow-none"
                                    >
                                        <span className="flex w-full items-center justify-between gap-3">
                                            <span className="inline-flex min-w-0 items-center gap-2">
                                                <span
                                                    className="size-2 shrink-0 rounded-full"
                                                    style={{ backgroundColor: dotColor }}
                                                />
                                                <Typography
                                                    variant="span"
                                                    component="span"
                                                    size={12}
                                                    weight={isSelected ? 'semibold' : 'medium'}
                                                    color="auto"
                                                    truncate
                                                >
                                                    {config?.label || key}
                                                </Typography>
                                            </span>
                                            <Badge variant="soft" color="auto" size="xs">
                                                {statusCounts[normalizedKey] || 0}
                                            </Badge>
                                        </span>
                                    </Button>
                                );
                            })}

                            {showNoLocationCount && noLocationCount > 0 && (
                                <div className="mt-1 flex items-center justify-between border-t border-border/70 px-2 pt-2">
                                    <span className="inline-flex items-center gap-2">
                                        <Icon name="location" size={13} color="auto" />
                                        <Typography variant="caption" size={11} color="muted">
                                            Tanpa koordinat
                                        </Typography>
                                    </span>
                                    <Badge variant="soft" color="auto" size="xs">{noLocationCount}</Badge>
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={statusMenuOpen}
                        onClick={() => setStatusMenuOpen((prev) => !prev)}
                        className="inline-flex h-9 min-w-[116px] items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/75 px-3 text-xs text-foreground shadow-sm backdrop-blur-md transition-colors hover:bg-background/90"
                    >
                        <span className="inline-flex min-w-0 items-center gap-2">
                            {selectedStatusEntry ? (
                                <span
                                    className="size-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: selectedStatusEntry[1]?.color || '#64748b' }}
                                />
                            ) : (
                                <Icon name="filter" size={14} color="auto" />
                            )}
                            <Typography variant="span" component="span" size={12} weight="semibold" color="auto" truncate>
                                {selectedStatusEntry ? (selectedStatusEntry[1]?.label || selectedStatusEntry[0]) : 'Status'}
                            </Typography>
                            <Badge variant="soft" color="auto" size="xs">{selectedStatusCount}</Badge>
                        </span>
                        <Icon
                            name={statusMenuOpen ? 'chevronDown' : 'chevronUp'}
                            size={14}
                            color="auto"
                        />
                    </button>
                </div>
            )}

            {/* Kanan Bawah: Tombol Lokasi Terkini + Zoom & Kompas (memanjang ke samping pada layar sm+) */}
            {(showCurrentLocationControl || showZoomControl || showCompassControl) && (
                <div className="absolute bottom-3 right-3 z-[950] flex flex-col items-end gap-2 sm:bottom-4 sm:right-4 sm:flex-row sm:items-center">
                    {showCurrentLocationControl && (
                        <Button
                            type="button"
                            variant="outlined"
                            color="auto"
                            width="auto"
                            size={36}
                            radius={12}
                            onClick={onLocateUser}
                            disabled={isLocatingUser}
                            aria-label="Lokasi terkini saya"
                            title="Lokasi terkini saya (GPS)"
                            className="!h-9 !w-9 !min-w-9 !border-border/60 !bg-background/85 !p-0 !text-foreground !shadow-sm !backdrop-blur-md hover:!bg-accent/90 active:!bg-accent"
                        >
                            <Icon
                                name="Aiming"
                                size={17}
                                color={isLocatingUser ? 'blue' : 'auto'}
                                className={isLocatingUser ? 'animate-spin' : ''}
                            />
                        </Button>
                    )}

                    {(showZoomControl || showCompassControl) && (
                        <div className="flex flex-col divide-y divide-border/50 overflow-hidden rounded-xl border border-border/60 bg-background/75 shadow-sm backdrop-blur-md sm:flex-row sm:divide-x sm:divide-y-0">
                            {showZoomControl && (
                                <>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        color="auto"
                                        width="auto"
                                        size={36}
                                        radius={0}
                                        onClick={onZoomIn}
                                        aria-label="Perbesar peta"
                                        title="Zoom in"
                                        className="!h-9 !w-9 !min-w-9 !rounded-none !p-0 !text-foreground hover:!bg-accent/80 active:!bg-accent"
                                    >
                                        <Icon name="Plus" size={16} color="auto" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        color="auto"
                                        width="auto"
                                        size={36}
                                        radius={0}
                                        onClick={onZoomOut}
                                        aria-label="Perkecil peta"
                                        title="Zoom out"
                                        className="!h-9 !w-9 !min-w-9 !rounded-none !p-0 !text-foreground hover:!bg-accent/80 active:!bg-accent"
                                    >
                                        <Icon name="Minus" size={16} color="auto" />
                                    </Button>
                                </>
                            )}
                            {showCompassControl && (
                                <button
                                    type="button"
                                    onPointerDown={handleCompassPointerDown}
                                    onPointerMove={handleCompassPointerMove}
                                    onPointerUp={handleCompassPointerUp}
                                    onPointerCancel={handleCompassPointerUp}
                                    aria-label={`Kompas rotasi peta ${normalizedBearing} derajat`}
                                    title={
                                        isRotated
                                            ? `Rotasi ${normalizedBearing}° — Klik untuk reset ke Utara, geser untuk memutar`
                                            : 'Kompas (0°) — Klik untuk putar 45°, geser untuk memutar derajat'
                                    }
                                    className="grid h-9 w-9 cursor-grab place-items-center text-foreground transition-colors hover:bg-accent/80 active:cursor-grabbing active:bg-accent touch-none"
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        className="h-4 w-4 transition-transform duration-75"
                                        style={{ transform: `rotate(${-Number(bearing || 0)}deg)` }}
                                        aria-hidden="true"
                                    >
                                        <polygon points="12,2.5 15.2,12 12,10.5 8.8,12" fill="#EF4444" />
                                        <polygon points="12,21.5 15.2,12 12,13.5 8.8,12" fill="currentColor" fillOpacity="0.4" />
                                        <circle cx="12" cy="12" r="1.2" fill="currentColor" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Tengah Bawah: Attribution */}
            {showAttribution && (
                <div className="pointer-events-none absolute bottom-2.5 left-1/2 z-[850] hidden -translate-x-1/2 whitespace-nowrap sm:block">
                    <div className="rounded-full bg-background/45 px-2.5 py-0.5 backdrop-blur-sm">
                        <Typography variant="caption" size={9} color="muted" className="opacity-85">
                            {attributionLabel}
                        </Typography>
                    </div>
                </div>
            )}
        </>
    );
}
