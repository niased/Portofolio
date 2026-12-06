import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import Badge from '@/components/gabungan/dasar/Badge';
import Button from '@/components/gabungan/dasar/Button';
import CustomCard from '@/components/gabungan/dasar/CustomCard';
import Slider from '@/components/gabungan/inputs/Slider';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import MapControls from './MapControls';
import {
    createClusterDivIcon, createEndpointDivIcon, createTrackerDivIcon,
    DEFAULT_INDONESIA_CENTER, DEFAULT_INDONESIA_ZOOM, GENERIC_DEFAULT_CONFIG,
    GENERIC_POPUP_RENDERER, isValidCoordinate, MAP_STYLES, parseCoordinates, useMapLogic,
} from './MapLogic';

const VALID_MARKER_SHAPES = ['dot', 'pin', 'pulse', 'diamond'];
const LOCATION_SOURCE_OPTIONS = [{ value: 'current', label: 'Lokasi Terkini' }, { value: 'pick-map', label: 'Pilih di Peta' }];
const WORLD_BOUNDS = L.latLngBounds(L.latLng(-85.05112878, -180), L.latLng(85.05112878, 180));

const formatLatLngString = (coord) => {
    if (!Array.isArray(coord) || coord.length < 2) return '';
    const [lng, lat] = [Number(coord[0]), Number(coord[1])];
    return Number.isFinite(lng) && Number.isFinite(lat) ? `${lat.toFixed(5)}, ${lng.toFixed(5)}` : '';
};

function createPointDivIcon(node, markerShape) {
    const shape = VALID_MARKER_SHAPES.includes(markerShape) ? markerShape : 'dot';
    const [color, type] = [node.color || '#38bdf8', node.markerType || 'normal'];
    const shapeHtml = shape === 'pin'
        ? `<span aria-hidden="true" class="map-universal-marker-pin" style="background-color:${color};"></span>`
        : shape === 'diamond'
            ? `<span aria-hidden="true" class="map-universal-marker-diamond" style="background-color:${color};"></span>`
            : `<span aria-hidden="true" class="map-universal-marker-dot" style="background-color:${color};"></span>`;
    const pulseHtml = shape === 'pulse' ? `<span aria-hidden="true" class="map-universal-marker-pulse-ring" style="background-color:${color};"></span>` : '';
    const haloHtml = shape !== 'pin' && shape !== 'pulse' && type !== 'normal' ? `<span aria-hidden="true" class="map-universal-marker-halo" style="background-color:${color};"></span>` : '';

    return L.divIcon({
        className: 'leaflet-custom-div-icon', iconSize: [28, 28], iconAnchor: [14, 14],
        html: `<span class="map-universal-marker shape-${shape} is-${type}">${pulseHtml}${haloHtml}${shapeHtml}</span>`,
    });
}

function LeafletBridge({ registerMapInstance, onMoveEnd, onClickEvent, center, zoom, bearing = 0 }) {
    const map = useMap();
    const prevViewportRef = useRef({ centerKey: '', zoomVal: null });

    useEffect(() => {
        registerMapInstance(map);
        const timer = window.setTimeout(() => map.invalidateSize(), 60);
        return () => window.clearTimeout(timer);
    }, [map, registerMapInstance]);

    useEffect(() => {
        if (!Array.isArray(center) || center.length < 2) return;
        const [lng, lat] = [Number(center[0]), Number(center[1])];
        if (!isValidCoordinate(lng, lat)) return;
        const nextZoom = Number(zoom) || map.getZoom();
        const centerKey = `${lng.toFixed(5)},${lat.toFixed(5)}`;
        if (prevViewportRef.current.centerKey === centerKey && prevViewportRef.current.zoomVal === nextZoom) return;
        prevViewportRef.current = { centerKey, zoomVal: nextZoom };
        map.setView([lat, lng], nextZoom, { animate: true });
    }, [map, center, zoom]);

    useEffect(() => {
        const container = map.getContainer();
        const pane = container?.querySelector('.leaflet-map-pane');
        if (!pane) return;
        const deg = Number(bearing) || 0;
        if (Math.abs(deg) < 0.01) { pane.style.transformOrigin = ''; pane.style.transform = ''; return; }
        const rect = container.getBoundingClientRect();
        const rad = (deg * Math.PI) / 180;
        const scale = Math.max(Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad)), 1.15);
        pane.style.transformOrigin = `${rect.width / 2}px ${rect.height / 2}px`;
        pane.style.transform = `rotate(${deg}deg) scale(${scale.toFixed(3)})`;
    }, [map, bearing]);

    useMapEvents({ moveend() { onMoveEnd(map); }, zoomend() { onMoveEnd(map); }, click(e) { onClickEvent(e.latlng, e.originalEvent); } });
    return null;
}

function MarkerDetailCard({ node, getPopupData, onSelectMarker, onClose }) {
    const [copied, setCopied] = useState(false);
    const popupData = useMemo(() => {
        try { return getPopupData?.(node.item, node.lat, node.lng) || GENERIC_POPUP_RENDERER(node.item, node.lat, node.lng); }
        catch { return GENERIC_POPUP_RENDERER(node.item, node.lat, node.lng); }
    }, [getPopupData, node]);

    const title = String(popupData?.title || node.item?.title || node.item?.name || 'Detail Lokasi');
    const details = Array.isArray(popupData?.details) ? popupData.details : [];
    const statusText = String(popupData?.statusText || node.status || 'UNKNOWN');
    const coordinateText = `${Number(node.lat).toFixed(5)}, ${Number(node.lng).toFixed(5)}`;

    const handleCopyCoordinate = async (e) => {
        e.stopPropagation();
        try { await navigator?.clipboard?.writeText?.(coordinateText); setCopied(true); window.setTimeout(() => setCopied(false), 1500); } catch {}
    };

    return (
        <CustomCard variant="outlined" color="neutral" radius={12} padding={12} gap={10} width="auto" onClick={(e) => { e.stopPropagation(); onSelectMarker(node); }} surfaceClassName="!bg-popover/95 !border-border/80 !backdrop-blur-md" className="!pointer-events-auto !absolute !bottom-16 !left-3 !z-[1050] !w-[min(92vw,310px)] !rounded-xl !text-popover-foreground !shadow-2xl sm:!left-4">
            <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2">
                <div className="flex min-w-0 items-center gap-2">
                    <span aria-hidden="true" className="mt-1 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: node.color }} />
                    <Typography variant="span" component="div" size={13} weight="bold" color="auto" className="min-w-0 break-words leading-snug">{title}</Typography>
                </div>
                <Button type="button" variant="ghost" color="auto" width="auto" size={24} radius={8} aria-label="Tutup detail lokasi" title="Tutup" onClick={(e) => { e.stopPropagation(); onClose(); }} className="!h-6 !w-6 !min-w-6 !p-0 !text-muted-foreground hover:!bg-accent hover:!text-foreground">
                    <Icon name="close" size={14} color="auto" />
                </Button>
            </div>

            {details.length > 0 && (
                <div className="flex flex-col gap-1.5">
                    {details.map((d, idx) => (
                        <div key={`${d?.label ?? 'detail'}-${idx}`} className="flex items-baseline justify-between gap-3 text-xs leading-relaxed">
                            <Typography variant="caption" size={11} color="muted" className="shrink-0">{String(d?.label ?? '')}</Typography>
                            <Typography variant="span" component="span" size={11} weight="medium" color="auto" className={`min-w-0 break-words text-right ${d?.isMonospace ? 'font-mono tabular-nums text-primary' : ''}`}>{String(d?.value ?? '—')}</Typography>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2">
                <Badge variant="soft" color="auto" size="xs">
                    <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="size-1.5 rounded-full" style={{ backgroundColor: node.color }} /><span>{statusText}</span></span>
                </Badge>
                <Button type="button" variant="outlined" color="auto" width="auto" size={24} radius={6} onClick={handleCopyCoordinate} title="Salin koordinat lokasi" className="!h-6 !min-h-6 !border-border/60 !bg-background/60 !px-2 !text-[10px] !font-medium !text-muted-foreground hover:!bg-accent hover:!text-foreground">
                    <span className="inline-flex items-center gap-1"><Icon name={copied ? 'check' : 'link'} size={11} color={copied ? 'green' : 'auto'} /><span>{copied ? 'Tersalin' : 'Salin'}</span></span>
                </Button>
            </div>
        </CustomCard>
    );
}

function TrackingPlaybackBar({ historyList = [], selectedHistoryId, onHistoryChange, isPlaying, progress, speed, trackerState, onTogglePlay, onRestart, onCycleSpeed, onSeek, onClose }) {
    const historyOptions = useMemo(() => historyList.map((item) => ({ value: item.id, label: item.name })), [historyList]);

    return (
        <CustomCard variant="outlined" color="neutral" radius={12} padding={10} gap={8} width="auto" onClick={(e) => e.stopPropagation()} surfaceClassName="!bg-popover/95 !border-border/80 !backdrop-blur-md" className="!pointer-events-auto !absolute !bottom-16 !left-1/2 !z-[1000] !w-[min(94%,540px)] !-translate-x-1/2 !rounded-xl !text-foreground !shadow-xl sm:!bottom-20">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-nowrap items-center gap-1.5">
                    <Button type="button" variant="filled" color="auto" width="auto" size={28} radius={8} onClick={onTogglePlay} title={isPlaying ? 'Jeda tracking' : 'Mulai simulasi tracking'} className="!px-2.5 !text-[11px] !font-semibold">{isPlaying ? 'Pause' : 'Play'}</Button>
                    <Button type="button" variant="outlined" color="auto" width="auto" size={28} radius={8} onClick={onRestart} title="Ulang dari awal rute" className="!border-border/70 !bg-card !px-2 !text-[11px] !font-medium !text-muted-foreground hover:!bg-accent hover:!text-foreground">Reset</Button>
                    <Button type="button" variant="outlined" color="auto" width="auto" size={28} radius={8} onClick={onCycleSpeed} title="Ubah kecepatan simulasi" className="!min-w-[40px] !border-border/70 !bg-card !px-2 !font-mono !text-[11px] !font-semibold !text-foreground hover:!bg-accent">{speed}x</Button>
                </div>

                <div className="flex min-w-0 flex-nowrap items-center gap-1.5">
                    {historyOptions.length > 0 && (
                        <HybridDropdown mode="menu" value={selectedHistoryId} options={historyOptions} onChange={(val) => onHistoryChange?.(val)} allowCustom={false} triggerIcon variant="unstyled" size={28} radius={8} menuWidth={220} align="end" className="!inline-flex !w-auto !min-w-0 !max-w-[190px]" triggerClassName="!h-7 !min-h-7 !w-full !justify-between !gap-1.5 !rounded-lg !border !border-border/70 !bg-card !px-2 !text-[11px]" menuClassName="!z-[1150]" />
                    )}
                    {onClose && (
                        <Button type="button" variant="ghost" color="auto" width="auto" size={28} radius={8} onClick={onClose} aria-label="Tutup simulasi" title="Tutup simulasi" className="!w-7 !min-w-7 !border !border-border/70 !bg-card !p-0 !text-muted-foreground hover:!bg-accent hover:!text-foreground">
                            <Icon name="close" size={13} color="auto" />
                        </Button>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                    <Slider type="basic" value={progress} min={0} max={100} step={0.5} size={5} thumbSize={14} showValue={false} showMinMax={false} aria-label="Progress jalur tracking" onChange={(val) => onSeek(Number(val))} className="!space-y-0 [&_.px-1.pb-1.pt-3]:!p-0" />
                </div>
                {trackerState && <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground">{trackerState.lat.toFixed(3)}, {trackerState.lng.toFixed(3)}</span>}
            </div>
        </CustomCard>
    );
}

function TrackingOverlayPanel({
    mode, originText, destinationText, originSource, destinationSource, pickingTarget, locationError,
    isTrackingActive, isFetchingRoute, onOriginTextChange, onDestinationTextChange, onSelectOriginSource,
    onSelectDestinationSource, onSwapLocations, onStartTracking, onCompleteTracking, historyList,
    selectedHistoryId, onSelectHistoryItem, onClose,
}) {
    if (!mode) return null;

    return (
        <CustomCard variant="outlined" color="neutral" radius={12} padding={14} gap={12} width="auto" onClick={(e) => e.stopPropagation()} surfaceClassName="!bg-popover/95 !border-border/80 !backdrop-blur-md" className="!pointer-events-auto !absolute !right-3 !top-14 !z-[1020] !w-[min(95vw,540px)] !rounded-xl !text-popover-foreground !shadow-2xl sm:!right-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <div className="flex items-center gap-2">
                    <Icon name={mode === 'history' ? 'clock' : 'navigation'} size={15} color="auto" />
                    <Typography variant="span" component="span" size={13} weight="bold" color="auto">{mode === 'history' ? 'History Tracking' : 'Route & Tracking'}</Typography>
                </div>
                <Button type="button" variant="ghost" color="auto" width="auto" size={24} radius={8} onClick={onClose} aria-label="Tutup panel" className="!h-6 !w-6 !min-w-6 !p-0 !text-muted-foreground hover:!bg-accent hover:!text-foreground">
                    <Icon name="close" size={14} color="auto" />
                </Button>
            </div>

            {mode === 'tracking' ? (
                <div className="flex flex-col gap-2.5">
                    <div className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[1fr_auto_1fr]">
                        <div className="flex min-w-0 flex-col gap-1">
                            <div className="flex items-center justify-between gap-1.5">
                                <span className="inline-flex min-w-0 items-center gap-1.5">
                                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-600 text-[9px] font-bold leading-none text-white">A</span>
                                    <Typography variant="caption" size={11} weight="medium" color="muted" truncate>Asal</Typography>
                                </span>
                                <HybridDropdown mode="menu" value={originSource} options={LOCATION_SOURCE_OPTIONS} onChange={onSelectOriginSource} allowCustom={false} placeholder="Sumber" triggerIcon variant="unstyled" size={26} radius={8} menuWidth={170} align="end" className="!inline-flex !w-auto !min-w-0" triggerClassName={`!h-7 !min-h-7 !w-auto !min-w-[116px] !justify-between !gap-1 !rounded-lg !border !px-2 !text-[11px] ${pickingTarget === 'origin' ? '!border-primary !bg-primary/15 !text-primary' : '!border-border/70 !bg-background/80'}`} menuClassName="!z-[1150]" />
                            </div>
                            <input type="text" value={originText} onChange={(e) => onOriginTextChange(e.target.value)} placeholder="-6.20880, 106.84560" className="h-8 w-full rounded-lg border border-border/70 bg-background/80 px-2.5 font-mono text-xs text-foreground outline-none focus:border-primary" />
                        </div>

                        <Button type="button" variant="outlined" color="auto" width="auto" size={32} radius={8} onClick={onSwapLocations} title="Tukar Asal ↔ Tujuan" aria-label="Tukar Asal dan Tujuan" className="!h-8 !w-8 !min-w-8 !border-border/70 !bg-background/80 !p-0">
                            <Icon name="refresh" size={13} color="auto" />
                        </Button>

                        <div className="flex min-w-0 flex-col gap-1">
                            <div className="flex items-center justify-between gap-1.5">
                                <span className="inline-flex min-w-0 items-center gap-1.5">
                                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-red-500 text-[9px] font-bold leading-none text-white">B</span>
                                    <Typography variant="caption" size={11} weight="medium" color="muted" truncate>Tujuan</Typography>
                                </span>
                                <HybridDropdown mode="menu" value={destinationSource} options={LOCATION_SOURCE_OPTIONS} onChange={onSelectDestinationSource} allowCustom={false} placeholder="Sumber" triggerIcon variant="unstyled" size={26} radius={8} menuWidth={170} align="end" className="!inline-flex !w-auto !min-w-0" triggerClassName={`!h-7 !min-h-7 !w-auto !min-w-[116px] !justify-between !gap-1 !rounded-lg !border !px-2 !text-[11px] ${pickingTarget === 'destination' ? '!border-primary !bg-primary/15 !text-primary' : '!border-border/70 !bg-background/80'}`} menuClassName="!z-[1150]" />
                            </div>
                            <input type="text" value={destinationText} onChange={(e) => onDestinationTextChange(e.target.value)} placeholder="-6.91750, 107.61910" className="h-8 w-full rounded-lg border border-border/70 bg-background/80 px-2.5 font-mono text-xs text-foreground outline-none focus:border-primary" />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <Typography variant="caption" size={10} color="muted">
                            {pickingTarget ? `Klik titik di peta untuk ${pickingTarget === 'origin' ? 'Asal (A)' : 'Tujuan (B)'}...` : isFetchingRoute ? 'Menghitung jalur jalan...' : 'Format: Latitude, Longitude'}
                        </Typography>
                        <div className="flex items-center gap-2">
                            <Button type="button" variant="filled" color="auto" width="auto" size={32} radius={8} onClick={onStartTracking} className="!h-8 !px-3 !text-xs !font-semibold">
                                <span className="inline-flex items-center gap-1.5"><Icon name="navigation" size={13} color="currentColor" /><span>{isTrackingActive ? 'Perbarui Rute' : 'Mulai Tracking'}</span></span>
                            </Button>
                            {isTrackingActive && (
                                <Button type="button" variant="soft" color="green" width="auto" size={32} radius={8} onClick={onCompleteTracking} className="!h-8 !px-2.5 !text-xs !font-semibold">
                                    <span className="inline-flex items-center gap-1"><Icon name="check" size={13} color="currentColor" /><span>Selesai</span></span>
                                </Button>
                            )}
                        </div>
                    </div>
                    {locationError && <Typography variant="caption" size={11} className="text-red-500">{locationError}</Typography>}
                </div>
            ) : (
                <div className="flex flex-col gap-2">
                    {historyList.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-border/70 px-3 py-5 text-center">
                            <Typography variant="caption" size={11} color="muted">Belum ada tracking yang selesai. Mulai tracking terlebih dahulu lalu klik <strong>Selesai</strong> untuk menyimpannya ke History.</Typography>
                        </div>
                    ) : (
                        <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-2">
                            {historyList.map((item) => {
                                const isSelected = item.id === selectedHistoryId;
                                const [startPt, endPt] = [item.origin || item.coordinates?.[0], item.destination || item.coordinates?.[item.coordinates.length - 1]];
                                return (
                                    <button key={item.id} type="button" onClick={() => onSelectHistoryItem(item.id)} className={`flex flex-col gap-1 rounded-lg border p-2.5 text-left transition-colors ${isSelected ? 'border-primary bg-primary/10' : 'border-border/60 bg-background/60 hover:bg-accent/70'}`}>
                                        <div className="flex items-center justify-between gap-2">
                                            <Typography variant="span" component="span" size={12} weight="semibold" color="auto" truncate>{item.name}</Typography>
                                            <Badge variant="soft" color={isSelected ? 'blue' : 'auto'} size="xs">{isSelected ? 'Simulasi Aktif' : 'Putar'}</Badge>
                                        </div>
                                        {Array.isArray(startPt) && Array.isArray(endPt) && (
                                            <Typography variant="caption" size={10} color="muted" className="font-mono">A: {Number(startPt[1]).toFixed(3)}, {Number(startPt[0]).toFixed(3)} → B: {Number(endPt[1]).toFixed(3)}, {Number(endPt[0]).toFixed(3)}</Typography>
                                        )}
                                        <Typography variant="caption" size={10} color="muted" className="font-mono">{item.completedAt}</Typography>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </CustomCard>
    );
}

function InteractiveMapNode({ node, markerShape, showPopups, isPopupOpen, onSelectMarker, onClusterActivate, onTogglePopup }) {
    const eventHandlers = useMemo(() => (node.type === 'cluster'
        ? { click(e) { L.DomEvent.stopPropagation(e); e.originalEvent?.stopPropagation?.(); onClusterActivate(node); } }
        : { click(e) { L.DomEvent.stopPropagation(e); e.originalEvent?.stopPropagation?.(); onSelectMarker(node); if (showPopups) onTogglePopup(node); } }
    ), [node, showPopups, onSelectMarker, onClusterActivate, onTogglePopup]);

    const icon = useMemo(() => (node.type === 'cluster' ? createClusterDivIcon(node) : createPointDivIcon(node, markerShape)), [node, markerShape]);
    return <Marker position={[node.lat, node.lng]} icon={icon} riseOnHover zIndexOffset={node.type === 'cluster' ? 750 : isPopupOpen ? 700 : 650} eventHandlers={eventHandlers} />;
}

function RouteAndEndpointLayers({
    polylinePositions, traversedPolylinePositions, waypointPositions, routeColor, effectiveLineWidth,
    isPlaybackProgressed, currentLocationMarker, showPreviewEndpoints, previewOriginCoord,
    previewDestCoord, originEndpoint, destinationEndpoint, trackerState, showRoute,
}) {
    const currentLocationIcon = useMemo(() => L.divIcon({
        className: 'leaflet-custom-div-icon', iconSize: [30, 30], iconAnchor: [15, 15],
        html: '<div class="map-universal-current-location" title="Lokasi Terkini"><span class="map-universal-current-location-pulse" style="background-color:#3b82f6;"></span><span class="map-universal-current-location-dot" style="background-color:#3b82f6;"></span></div>',
    }), []);

    return (
        <>
            {polylinePositions.length >= 2 && (
                <>
                    <Polyline positions={polylinePositions} pathOptions={{ color: '#ffffff', weight: effectiveLineWidth + 3.5, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }} />
                    <Polyline positions={polylinePositions} pathOptions={{ color: routeColor, weight: effectiveLineWidth, opacity: isPlaybackProgressed ? 0.5 : 0.96, lineCap: 'round', lineJoin: 'round' }} />
                </>
            )}
            {traversedPolylinePositions.length >= 2 && (
                <Polyline positions={traversedPolylinePositions} pathOptions={{ color: routeColor, weight: effectiveLineWidth + 1.5, opacity: 1, lineCap: 'round', lineJoin: 'round' }} />
            )}
            {waypointPositions.map((wp) => (
                <CircleMarker key={wp.key} center={wp.position} radius={wp.kind === 'waypoint' ? 4 : 5} pathOptions={{ color: '#ffffff', weight: 2, fillColor: wp.kind === 'origin' ? '#16a34a' : wp.kind === 'destination' ? '#ef4444' : '#2563eb', fillOpacity: 1 }} />
            ))}
            {currentLocationMarker && isValidCoordinate(currentLocationMarker.lng, currentLocationMarker.lat) && (
                <Marker position={[currentLocationMarker.lat, currentLocationMarker.lng]} icon={currentLocationIcon} interactive={false} zIndexOffset={720} />
            )}
            {showPreviewEndpoints && previewOriginCoord && <Marker position={[previewOriginCoord.lat, previewOriginCoord.lng]} icon={createEndpointDivIcon('A', 'Asal', '#16a34a')} interactive={false} zIndexOffset={680} />}
            {showPreviewEndpoints && previewDestCoord && <Marker position={[previewDestCoord.lat, previewDestCoord.lng]} icon={createEndpointDivIcon('B', 'Tujuan', '#ef4444')} interactive={false} zIndexOffset={680} />}
            {originEndpoint && <Marker position={originEndpoint} icon={createEndpointDivIcon('A', 'Asal', '#16a34a')} interactive={false} zIndexOffset={400} />}
            {destinationEndpoint && <Marker position={destinationEndpoint} icon={createEndpointDivIcon('B', 'Tujuan', '#ef4444')} interactive={false} zIndexOffset={400} />}
            {trackerState && showRoute && <Marker position={[trackerState.lat, trackerState.lng]} icon={createTrackerDivIcon('#2563eb', trackerState.bearing)} interactive={false} zIndexOffset={600} />}
        </>
    );
}

const mapRouteList = (routes) => (Array.isArray(routes) && routes.length > 0
    ? routes.map((r, idx) => ({
        id: r.id || `history-${idx + 1}`, name: r.name || `Rute #${idx + 1}`,
        coordinates: r.coordinates || [], origin: r.origin || r.coordinates?.[0] || null,
        destination: r.destination || r.coordinates?.[r.coordinates?.length - 1] || null,
        completedAt: r.completedAt || 'Tersimpan',
    }))
    : []);

export default function Map({
    data = [], trackHistory = [], routes = [], selectedRouteId, onRouteChange,
    center = DEFAULT_INDONESIA_CENTER, zoom = DEFAULT_INDONESIA_ZOOM, height = 600, className = '',
    mapStyle = 'dark', projection = 'mercator', markerShape = 'dot', statusKey = 'status',
    statusConfig = GENERIC_DEFAULT_CONFIG, getPopupData = GENERIC_POPUP_RENDERER,
    onMapClick, onMarkerClick, onStatusChange, selectedStatus: controlledStatus,
    enableClustering: defaultClustering = true, clustered: controlledClustered, onClusterChange,
    showMarkers = true, showPopups = true, showRoute = true, showTrackWaypoints = true,
    routeColor = '#2563eb', routeWidth = 4, fitBoundsOnDataChange = false,
    enableTrackingPlayback = false, followTracker = false, showNavigationControl = true,
    showZoomControl, showCompassControl, showCurrentLocationControl = true, showTrackingMenu = true,
    showAttribution = true, showStyleControl = true, showResetControl = true,
    showClusterControl = true, showStatusFilter = true, showNoLocationCount = true,
}) {
    const [activePanelMode, setActivePanelMode] = useState('');
    const [originText, setOriginText] = useState('');
    const [destinationText, setDestinationText] = useState('');
    const [originSource, setOriginSource] = useState('');
    const [destinationSource, setDestinationSource] = useState('');
    const [pickingTarget, setPickingTarget] = useState(null);
    const [locationError, setLocationError] = useState('');
    const [isLocatingUser, setIsLocatingUser] = useState(false);
    const [currentLocationMarker, setCurrentLocationMarker] = useState(null);
    const [activePopupNode, setActivePopupNode] = useState(null);
    const lastInteractiveClickTimeRef = useRef(0);

    const [activeTrackingCoords, setActiveTrackingCoords] = useState([]);
    const [isTrackingActive, setIsTrackingActive] = useState(false);
    const [isHistoryPlaybackOpen, setIsHistoryPlaybackOpen] = useState(false);
    const [completedHistories, setCompletedHistories] = useState(() => mapRouteList(routes));
    const [selectedHistoryId, setSelectedHistoryId] = useState(() => selectedRouteId ?? routes[0]?.id ?? '');

    useEffect(() => { if (!showPopups) setActivePopupNode(null); }, [showPopups]);
    useEffect(() => { if (selectedRouteId !== undefined) setSelectedHistoryId(selectedRouteId); }, [selectedRouteId]);
    useEffect(() => {
        if (Array.isArray(routes) && routes.length > 0) {
            setCompletedHistories(mapRouteList(routes));
            if (!selectedHistoryId) setSelectedHistoryId(routes[0].id);
        }
    }, [routes, selectedHistoryId]);

    const selectedHistoryItem = useMemo(() => completedHistories.find((item) => item.id === selectedHistoryId) || null, [completedHistories, selectedHistoryId]);
    const previewOriginCoord = useMemo(() => parseCoordinates(originText), [originText]);
    const previewDestCoord = useMemo(() => parseCoordinates(destinationText), [destinationText]);
    const previewRouteWaypoints = useMemo(() => (!isTrackingActive && previewOriginCoord && previewDestCoord ? [[previewOriginCoord.lng, previewOriginCoord.lat], [previewDestCoord.lng, previewDestCoord.lat]] : []), [isTrackingActive, previewOriginCoord, previewDestCoord]);

    const resolvedTrackHistory = useMemo(() => {
        if (isHistoryPlaybackOpen && selectedHistoryItem?.coordinates?.length >= 2) return selectedHistoryItem.coordinates;
        if (isTrackingActive && activeTrackingCoords.length >= 2) return activeTrackingCoords;
        if (activePanelMode === 'tracking' && previewRouteWaypoints.length >= 2) return previewRouteWaypoints;
        return trackHistory;
    }, [isHistoryPlaybackOpen, activePanelMode, selectedHistoryItem, isTrackingActive, activeTrackingCoords, previewRouteWaypoints, trackHistory]);

    const hasNoHistoryCoords = isHistoryPlaybackOpen && selectedHistoryItem && (!Array.isArray(selectedHistoryItem.coordinates) || selectedHistoryItem.coordinates.length < 2);
    const resolvedRouteOrigin = useMemo(() => (hasNoHistoryCoords ? formatLatLngString(selectedHistoryItem.origin) : ''), [hasNoHistoryCoords, selectedHistoryItem]);
    const resolvedRouteDestination = useMemo(() => (hasNoHistoryCoords ? formatLatLngString(selectedHistoryItem.destination) : ''), [hasNoHistoryCoords, selectedHistoryItem]);
    const canShowPlaybackBar = useMemo(() => isHistoryPlaybackOpen && Boolean(selectedHistoryItem) && Array.isArray(selectedHistoryItem.coordinates) && selectedHistoryItem.coordinates.length >= 2, [isHistoryPlaybackOpen, selectedHistoryItem]);

    const requestCurrentGps = useCallback((onSuccess) => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) { setLocationError('Browser tidak mendukung geolokasi GPS.'); return; }
        setIsLocatingUser(true);
        setLocationError('');
        navigator.geolocation.getCurrentPosition(
            (pos) => { setIsLocatingUser(false); onSuccess?.({ lat: Number(pos.coords.latitude.toFixed(5)), lng: Number(pos.coords.longitude.toFixed(5)) }); },
            () => { setIsLocatingUser(false); setLocationError('Gagal mengambil lokasi terkini. Pastikan izin GPS aktif.'); },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
        );
    }, []);

    const handleMapCoordinateClick = useCallback((coords) => {
        if (Date.now() - lastInteractiveClickTimeRef.current < 120) return;
        setActivePopupNode(null);
        if (pickingTarget === 'origin') { setOriginText(`${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`); setPickingTarget(null); setLocationError(''); }
        else if (pickingTarget === 'destination') { setDestinationText(`${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`); setPickingTarget(null); setLocationError(''); }
        onMapClick?.(coords);
    }, [pickingTarget, onMapClick]);

    const {
        mapInstanceRef, registerMapInstance, handleMapMoveEnd, handleMapClickEvent, displayNodes,
        polylinePositions, traversedPolylinePositions, waypointPositions, originEndpoint, destinationEndpoint,
        isTrackingActive: isPlaybackProgressed, currentStyle, selectedStatus, bearing, pitch, isClustered,
        selectedCoordinate, statusCounts, noLocationCount, routeCoordinates, isFetchingRoute, trackerState,
        isPlayingTracking, trackingProgress, trackingSpeed, setTrackingProgress, handleToggleTrackingPlay,
        handleRestartTracking, handleCycleTrackingSpeed, handleSelectMarker, handleClusterActivate,
        handleStyleChange, handleStatusChange, handleClusterChange, handleResetView, handleChangeBearing,
        handleResetNorth, handleZoomIn, handleZoomOut, flyToLocation, fitRouteCoordinates, minZoom, maxZoom,
    } = useMapLogic({
        data, trackHistory: resolvedTrackHistory, routeOrigin: resolvedRouteOrigin, routeDestination: resolvedRouteDestination,
        snapRouteToRoad: true, center, zoom, mapStyle, statusKey, statusConfig, getPopupData,
        onMapClick: handleMapCoordinateClick, onMarkerClick, onStatusChange, selectedStatus: controlledStatus,
        enableClustering: defaultClustering, clustered: controlledClustered, onClusterChange,
        showRoute, showTrackWaypoints, routeColor, routeWidth: Math.max(4, Number(routeWidth) || 5),
        fitBoundsOnDataChange, enableTrackingPlayback: enableTrackingPlayback || canShowPlaybackBar, followTracker,
    });

    const handleInteractiveClusterClick = useCallback((node) => { lastInteractiveClickTimeRef.current = Date.now(); setActivePopupNode(null); handleClusterActivate(node); }, [handleClusterActivate]);
    const handleInteractiveMarkerClick = useCallback((node) => { lastInteractiveClickTimeRef.current = Date.now(); handleSelectMarker(node); }, [handleSelectMarker]);
    const handleToggleNodePopup = useCallback((node) => {
        setActivePopupNode((prev) => (prev && prev.itemIndex === node.itemIndex && Number(prev.lat).toFixed(6) === Number(node.lat).toFixed(6) && Number(prev.lng).toFixed(6) === Number(node.lng).toFixed(6) ? null : node));
    }, []);

    useEffect(() => {
        if (followTracker && isPlayingTracking && trackerState && mapInstanceRef.current) {
            mapInstanceRef.current.panTo([trackerState.lat, trackerState.lng], { animate: true, duration: 0.25 });
        }
    }, [followTracker, isPlayingTracking, trackerState, mapInstanceRef]);

    const handleLocateUserButton = useCallback(() => {
        requestCurrentGps(({ lat, lng }) => { setCurrentLocationMarker({ lat, lng }); flyToLocation(lng, lat, 15); });
    }, [requestCurrentGps, flyToLocation]);

    const handleSelectSource = (target, source) => {
        if (target === 'origin') setOriginSource(source); else setDestinationSource(source);
        if (source === 'current') {
            setPickingTarget(null);
            requestCurrentGps(({ lat, lng }) => {
                setCurrentLocationMarker({ lat, lng });
                if (target === 'origin') setOriginText(`${lat}, ${lng}`); else setDestinationText(`${lat}, ${lng}`);
                flyToLocation?.(lng, lat, 14);
            });
        } else if (source === 'pick-map') setPickingTarget(target);
    };

    const handleStartTracking = () => {
        const [originParsed, destParsed] = [parseCoordinates(originText), parseCoordinates(destinationText)];
        if (!originParsed || !destParsed) { setLocationError('Isi koordinat Asal dan Tujuan yang valid (Lat, Lng).'); return; }
        setLocationError('');
        setPickingTarget(null);
        const waypoints = [[originParsed.lng, originParsed.lat], [destParsed.lng, destParsed.lat]];
        setActiveTrackingCoords(waypoints);
        setIsTrackingActive(true);
        setIsHistoryPlaybackOpen(false);
        fitRouteCoordinates?.(waypoints);
    };

    const handleCompleteTracking = () => {
        if (activeTrackingCoords.length < 2) return;
        const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        const newId = `track-${Date.now()}`;
        const savedCoords = routeCoordinates.length >= 2 ? routeCoordinates : activeTrackingCoords;
        const newHistory = { id: newId, name: `Tracking ${timeStr}`, coordinates: savedCoords, origin: activeTrackingCoords[0], destination: activeTrackingCoords[activeTrackingCoords.length - 1], completedAt: `Selesai pukul ${timeStr}` };

        setCompletedHistories((prev) => [newHistory, ...prev]);
        setSelectedHistoryId(newId);
        setIsTrackingActive(false);
        setActiveTrackingCoords([]);
        setActivePanelMode('history');
        setIsHistoryPlaybackOpen(true);
        fitRouteCoordinates?.(savedCoords);
        onRouteChange?.(newId);
    };

    const handleSelectPanelMode = (nextMode) => {
        setActivePanelMode((prev) => {
            const resolved = prev === nextMode ? '' : nextMode;
            if (resolved === 'history' && completedHistories.length > 0 && !isTrackingActive) setIsHistoryPlaybackOpen(true);
            return resolved;
        });
        setPickingTarget(null);
    };

    const handleSelectHistoryItem = (historyId) => {
        setSelectedHistoryId(historyId);
        setIsHistoryPlaybackOpen(true);
        const found = completedHistories.find((h) => h.id === historyId);
        if (found?.coordinates?.length >= 2) fitRouteCoordinates?.(found.coordinates);
        handleRestartTracking();
        onRouteChange?.(historyId);
    };

    const isGlobeMode = String(projection || '').toLowerCase() === 'globe';
    const activeStyleConfig = MAP_STYLES[currentStyle] || MAP_STYLES.dark;
    const effectiveMaxZoom = activeStyleConfig.maxZoom || maxZoom;
    const effectiveLineWidth = Math.max(4, Number(routeWidth) || 5);
    const initialLatLng = useMemo(() => {
        const init = Array.isArray(center) && center.length >= 2 ? center : DEFAULT_INDONESIA_CENTER;
        return isValidCoordinate(Number(init[0]), Number(init[1])) ? [Number(init[1]), Number(init[0])] : [DEFAULT_INDONESIA_CENTER[1], DEFAULT_INDONESIA_CENTER[0]];
    }, [center]);

    const heightClass = typeof height === 'string' && /^h-/.test(height) ? height : '';
    const heightStyle = typeof height === 'number' ? { height: `${height}px` } : typeof height === 'string' && height && !heightClass ? { height } : undefined;

    return (
        <div className={`relative isolate w-full overflow-hidden rounded-xl border border-border bg-background ${heightClass || 'h-[600px]'} ${pickingTarget ? 'cursor-crosshair' : ''} ${className}`} style={heightStyle}>
            <div className={`absolute inset-0 h-full w-full transition-transform duration-500 ${isGlobeMode ? 'scale-[1.03] rounded-full shadow-[inset_0_0_85px_rgba(2,6,23,0.88)]' : ''}`} style={isGlobeMode ? { background: 'radial-gradient(circle at 50% 50%, rgba(15,23,42,0.1) 58%, rgba(2,6,23,0.92) 100%)' } : undefined}>
                <MapContainer center={initialLatLng} zoom={Math.min(Number(zoom) || DEFAULT_INDONESIA_ZOOM, effectiveMaxZoom)} minZoom={minZoom} maxZoom={effectiveMaxZoom} maxBounds={WORLD_BOUNDS} maxBoundsViscosity={1.0} worldCopyJump={false} zoomControl={false} attributionControl={false} style={{ backgroundColor: currentStyle === 'dark' ? '#0b1120' : '#cbd5e1' }} className="absolute inset-0 z-0 h-full w-full">
                    <LeafletBridge registerMapInstance={registerMapInstance} onMoveEnd={handleMapMoveEnd} onClickEvent={handleMapClickEvent} center={center} zoom={zoom} bearing={bearing} />
                    <TileLayer key={`base-${currentStyle}`} url={activeStyleConfig.baseUrl} maxZoom={effectiveMaxZoom} noWrap bounds={WORLD_BOUNDS} />
                    {activeStyleConfig.labelsUrl && <TileLayer key={`labels-${currentStyle}`} url={activeStyleConfig.labelsUrl} maxZoom={effectiveMaxZoom} noWrap bounds={WORLD_BOUNDS} />}

                    <RouteAndEndpointLayers
                        polylinePositions={polylinePositions} traversedPolylinePositions={traversedPolylinePositions} waypointPositions={waypointPositions}
                        routeColor={routeColor} effectiveLineWidth={effectiveLineWidth} isPlaybackProgressed={isPlaybackProgressed}
                        currentLocationMarker={currentLocationMarker} showPreviewEndpoints={activePanelMode === 'tracking' && !isTrackingActive}
                        previewOriginCoord={previewOriginCoord} previewDestCoord={previewDestCoord}
                        originEndpoint={originEndpoint} destinationEndpoint={destinationEndpoint} trackerState={trackerState} showRoute={showRoute}
                    />

                    {showMarkers && displayNodes.map((node) => {
                        const isPopupOpen = Boolean(activePopupNode && node.type !== 'cluster' && activePopupNode.itemIndex === node.itemIndex && Number(activePopupNode.lat).toFixed(6) === Number(node.lat).toFixed(6) && Number(activePopupNode.lng).toFixed(6) === Number(node.lng).toFixed(6));
                        const key = node.type === 'cluster' ? `cluster-${Number(node.lat).toFixed(5)}-${Number(node.lng).toFixed(5)}-${node.count}` : `point-${node.item?.id ?? node.itemIndex}-${Number(node.lat).toFixed(5)}-${Number(node.lng).toFixed(5)}`;
                        return <InteractiveMapNode key={key} node={node} markerShape={markerShape} showPopups={showPopups} isPopupOpen={isPopupOpen} onSelectMarker={handleInteractiveMarkerClick} onClusterActivate={handleInteractiveClusterClick} onTogglePopup={handleToggleNodePopup} />;
                    })}
                </MapContainer>
                {isGlobeMode && <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[400] rounded-xl shadow-[inset_0_0_95px_30px_rgba(2,6,23,0.85)] ring-1 ring-inset ring-sky-400/20" />}
            </div>

            {showPopups && activePopupNode && <MarkerDetailCard node={activePopupNode} getPopupData={getPopupData} onSelectMarker={handleSelectMarker} onClose={() => setActivePopupNode(null)} />}

            <TrackingOverlayPanel
                mode={activePanelMode} originText={originText} destinationText={destinationText} originSource={originSource} destinationSource={destinationSource}
                pickingTarget={pickingTarget} locationError={locationError} isTrackingActive={isTrackingActive} isFetchingRoute={isFetchingRoute}
                onOriginTextChange={setOriginText} onDestinationTextChange={setDestinationText}
                onSelectOriginSource={(src) => handleSelectSource('origin', src)} onSelectDestinationSource={(src) => handleSelectSource('destination', src)}
                onSwapLocations={() => { setOriginText(destinationText); setDestinationText(originText); }}
                onStartTracking={handleStartTracking} onCompleteTracking={handleCompleteTracking}
                historyList={completedHistories} selectedHistoryId={selectedHistoryId} onSelectHistoryItem={handleSelectHistoryItem}
                onClose={() => { setActivePanelMode(''); setPickingTarget(null); }}
            />

            {canShowPlaybackBar && routeCoordinates.length >= 2 && (
                <TrackingPlaybackBar
                    historyList={completedHistories} selectedHistoryId={selectedHistoryId} onHistoryChange={handleSelectHistoryItem}
                    isPlaying={isPlayingTracking} progress={trackingProgress} speed={trackingSpeed} trackerState={trackerState}
                    onTogglePlay={handleToggleTrackingPlay} onRestart={handleRestartTracking} onCycleSpeed={handleCycleTrackingSpeed}
                    onSeek={setTrackingProgress} onClose={() => { setIsHistoryPlaybackOpen(false); handleRestartTracking(); }}
                />
            )}

            <MapControls
                currentStyle={currentStyle} onChangeStyle={handleStyleChange} onResetView={handleResetView} bearing={bearing} pitch={pitch}
                onChangeBearing={handleChangeBearing} onResetNorth={handleResetNorth} isClustered={isClustered} onToggleCluster={handleClusterChange}
                noLocationCount={noLocationCount} selectedStatus={selectedStatus} onSelectStatus={handleStatusChange} statusCounts={statusCounts}
                statusConfig={statusConfig} showStyleControl={showStyleControl} showResetControl={showResetControl} showClusterControl={showClusterControl}
                showStatusFilter={showStatusFilter} showNoLocationCount={showNoLocationCount} showAttribution={showAttribution}
                showZoomControl={showZoomControl ?? showNavigationControl} showCompassControl={showCompassControl ?? showNavigationControl}
                showCurrentLocationControl={showCurrentLocationControl} isLocatingUser={isLocatingUser} onLocateUser={handleLocateUserButton}
                showTrackingMenu={showTrackingMenu} activePanelMode={activePanelMode} onSelectPanelMode={handleSelectPanelMode}
                historyCount={completedHistories.length} onZoomIn={handleZoomIn} onZoomOut={handleZoomOut} selectedCoordinate={selectedCoordinate}
            />
        </div>
    );
}
