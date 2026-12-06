import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export const MAP_STYLES = {
    dark: {
        name: 'Dark',
        baseUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        labelsUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        maxZoom: 16,
        attribution: '&copy; Esri &mdash; DeLorme, NAVTEQ',
    },
    light: {
        name: 'Light',
        baseUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
    },
    satellite: {
        name: 'Satelit',
        baseUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        labelsUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        maxZoom: 18,
        attribution: '&copy; Esri',
    },
    streets: {
        name: 'Streets',
        baseUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
    },
};

export const DEFAULT_INDONESIA_CENTER = [117.8888, -2.4833];
export const DEFAULT_INDONESIA_ZOOM = 5;

const DEFAULT_MIN_ZOOM = 2;
const DEFAULT_MAX_ZOOM = 19;
const DEFAULT_CLUSTER_RADIUS = 56;
const DEFAULT_CLUSTER_MAX_ZOOM = 14;

export const GENERIC_DEFAULT_CONFIG = {
    ACTIVE: { label: 'Active', color: '#10b981', bg: 'rgba(16,185,129,0.22)' },
    INACTIVE: { label: 'Inactive', color: '#64748b', bg: 'rgba(100,116,139,0.22)' },
};

export const GENERIC_POPUP_RENDERER = (item, lat, lng) => ({
    title: item?.title || item?.name || item?.asset_name || 'Detail Lokasi',
    details: [{ label: 'Koordinat', value: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, isMonospace: true }],
    statusText: item?.status || 'ACTIVE',
});

const toCoordinateNumber = (v) => (
    typeof v === 'number'
        ? v
        : (typeof v === 'string' && v.trim() ? Number(v.trim().replace(',', '.')) : Number.NaN)
);
const fmtCoord = (lng, lat) => ({ lng, lat, text: `${lat.toFixed(5)}, ${lng.toFixed(5)}` });
const isLngLatSwap = (a, b) => Math.abs(a) <= 90 && Math.abs(b) > 90 && Math.abs(b) <= 180;

export const isValidCoordinate = (lng, lat) => (
    Number.isFinite(lng)
    && Number.isFinite(lat)
    && lng >= -180
    && lng <= 180
    && lat >= -90
    && lat <= 90
    && !(lng === 0 && lat === 0)
);

export function parseLatLngString(input) {
    if (!input) return null;
    if (typeof input === 'object') return parseCoordinates(input);
    const normalized = String(input).trim();
    if (!normalized || /#?N\/?A/i.test(normalized)) return null;

    const nums = normalized.match(/-?\d+(?:\.\d+)?/g) || [];
    if (nums.length < 2) return null;
    const [first, second] = [Number(nums[0]), Number(nums[1])];
    if (!Number.isFinite(first) || !Number.isFinite(second)) return null;

    let [lat, lng] = [first, second];
    if (Math.abs(first) > 90 && Math.abs(first) <= 180 && Math.abs(second) <= 90) [lng, lat] = [first, second];
    else if (isLngLatSwap(first, second)) [lat, lng] = [first, second];
    else if (/(?:lng|lon|long)/i.test(normalized.split(/[\s,;/]+/)[0] || '')) [lng, lat] = [first, second];

    return isValidCoordinate(lng, lat) ? fmtCoord(lng, lat) : null;
}

export function parseCoordinates(item) {
    if (!item) return null;
    if (typeof item === 'string') return parseLatLngString(item);

    if (Array.isArray(item) && item.length >= 2) {
        const [a, b] = [toCoordinateNumber(item[0]), toCoordinateNumber(item[1])];
        if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
        const [lng, lat] = isLngLatSwap(a, b) ? [b, a] : [a, b];
        return isValidCoordinate(lng, lat) ? fmtCoord(lng, lat) : null;
    }
    if (typeof item !== 'object') return null;

    const geoCoords = item.geometry?.type === 'Point' ? item.geometry.coordinates : null;
    if (Array.isArray(geoCoords) && geoCoords.length >= 2) {
        const [lng, lat] = [toCoordinateNumber(geoCoords[0]), toCoordinateNumber(geoCoords[1])];
        if (isValidCoordinate(lng, lat)) return fmtCoord(lng, lat);
    }

    const t = item.properties || item.combat || item;
    const lat = toCoordinateNumber(t.latitude ?? t.lat ?? t.Lat ?? t.LAT ?? item.latitude ?? item.lat ?? item.Lat);
    const lng = toCoordinateNumber(t.longitude ?? t.lng ?? t.lon ?? t.Long ?? t.LONGITUDE ?? item.longitude ?? item.lng ?? item.lon ?? item.Long);
    if (isValidCoordinate(lng, lat)) return fmtCoord(lng, lat);

    const coordKeys = [
        'long_lat', 'Long Lat', 'Long Lat ', 'long lat', 'LONG LAT', 'Long_Lat', 'LONG_LAT',
        'Lat Long', 'Lat Long ', 'lat long', 'LAT LONG', 'lat_long', 'latlong',
        'coordinat', 'coordinates', 'location',
    ];
    const combined = coordKeys.map((k) => t[k] ?? item[k]).find((v) => v != null && v !== '');
    if (Array.isArray(combined) && combined.length >= 2) return parseCoordinates(combined);
    return typeof combined === 'string' ? parseLatLngString(combined) : null;
}

export async function fetchRoadRoute(waypoints, signal) {
    if (!Array.isArray(waypoints) || waypoints.length < 2) return [];
    const valid = waypoints.filter((pt) => Array.isArray(pt) && isValidCoordinate(pt[0], pt[1]));
    if (valid.length < 2) return [];

    const url = `https://router.project-osrm.org/route/v1/driving/${valid.map(([lng, lat]) => `${lng},${lat}`).join(';')}?overview=full&geometries=geojson`;
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`OSRM routing gagal (${response.status})`);
    const coords = (await response.json())?.routes?.[0]?.geometry?.coordinates;
    return Array.isArray(coords) && coords.length >= 2 ? coords : valid;
}

export const normalizeStatus = (v) => (v == null || v === '' ? 'UNKNOWN' : String(v).trim().toUpperCase());

export function resolvePointEntries(items, getItemStatus, statusConfig) {
    return items.flatMap((item, itemIndex) => {
        const coord = parseCoordinates(item);
        if (!coord || !isValidCoordinate(coord.lng, coord.lat)) return [];

        const status = getItemStatus(item);
        const config = statusConfig[status]
            || statusConfig[status.toLowerCase()]
            || Object.entries(statusConfig).find(([k]) => normalizeStatus(k) === status)?.[1]
            || {};
        const markerType = item?.is_destination === true ? 'destination' : item?.is_origin === true ? 'origin' : 'normal';
        const color = markerType === 'destination' ? '#ef4444' : markerType === 'origin' ? '#f59e0b' : (config.color || '#38bdf8');
        return [{ item, itemIndex, lng: coord.lng, lat: coord.lat, status, color, markerType }];
    });
}

export function projectToWorldPixels(lng, lat, zoom) {
    const scale = 256 * Math.pow(2, zoom);
    const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
    const sinLat = Math.sin((clampedLat * Math.PI) / 180);
    return {
        x: ((lng + 180) / 360) * scale,
        y: (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale,
    };
}

export function buildDisplayNodes(entries, { clustered, zoom }) {
    if (!entries.length) return [];
    const effZoom = Math.max(0, Math.floor(Number(zoom) || 0));
    if (!clustered || effZoom > DEFAULT_CLUSTER_MAX_ZOOM || entries.length <= 1) {
        return entries.map((entry) => ({ type: 'point', ...entry }));
    }

    const projected = entries.map((entry) => ({ entry, ...projectToWorldPixels(entry.lng, entry.lat, effZoom) }));
    const visited = new Array(projected.length).fill(false);
    const radiusSq = DEFAULT_CLUSTER_RADIUS * DEFAULT_CLUSTER_RADIUS;
    const nodes = [];

    for (let i = 0; i < projected.length; i += 1) {
        if (visited[i]) continue;
        visited[i] = true;
        const seed = projected[i];
        const group = [seed.entry];
        let sumLng = seed.entry.lng;
        let sumLat = seed.entry.lat;

        for (let j = i + 1; j < projected.length; j += 1) {
            if (visited[j]) continue;
            const c = projected[j];
            if ((c.x - seed.x) ** 2 + (c.y - seed.y) ** 2 <= radiusSq) {
                visited[j] = true;
                group.push(c.entry);
                sumLng += c.entry.lng;
                sumLat += c.entry.lat;
            }
        }

        nodes.push(group.length === 1
            ? { type: 'point', ...group[0] }
            : {
                type: 'cluster',
                lng: sumLng / group.length,
                lat: sumLat / group.length,
                count: group.length,
                points: group,
                expansionZoom: Math.min(effZoom + 2, DEFAULT_CLUSTER_MAX_ZOOM + 1),
            });
    }
    return nodes;
}

export function computeBearingDegrees(startCoord, endCoord) {
    if (!Array.isArray(startCoord) || !Array.isArray(endCoord)) return 0;
    const toRad = (d) => (d * Math.PI) / 180;
    const [φ1, φ2, Δλ] = [toRad(startCoord[1]), toRad(endCoord[1]), toRad(endCoord[0] - startCoord[0])];
    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
    return (((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360;
}

export function interpolateRoutePosition(coordinates, progressPercent) {
    if (!Array.isArray(coordinates) || coordinates.length === 0) return null;
    if (coordinates.length === 1) {
        return { lng: coordinates[0][0], lat: coordinates[0][1], bearing: 0, segmentIndex: 0, traversedCoordinates: [coordinates[0]] };
    }

    const clamped = Math.max(0, Math.min(100, Number(progressPercent) || 0));
    const segments = [];
    let totalLength = 0;

    for (let i = 0; i < coordinates.length - 1; i += 1) {
        const length = Math.hypot(coordinates[i + 1][0] - coordinates[i][0], coordinates[i + 1][1] - coordinates[i][1]);
        segments.push({ start: coordinates[i], end: coordinates[i + 1], length, index: i });
        totalLength += length;
    }

    const lastIdx = coordinates.length - 1;
    if (totalLength === 0 || clamped === 0) {
        return { lng: coordinates[0][0], lat: coordinates[0][1], bearing: computeBearingDegrees(coordinates[0], coordinates[1]), segmentIndex: 0, traversedCoordinates: [coordinates[0]] };
    }
    if (clamped >= 100) {
        return { lng: coordinates[lastIdx][0], lat: coordinates[lastIdx][1], bearing: computeBearingDegrees(coordinates[lastIdx - 1], coordinates[lastIdx]), segmentIndex: lastIdx - 1, traversedCoordinates: [...coordinates] };
    }

    const targetDist = (clamped / 100) * totalLength;
    let accumulated = 0;
    const traversed = [coordinates[0]];

    for (const seg of segments) {
        if (accumulated + seg.length >= targetDist) {
            const r = seg.length > 0 ? (targetDist - accumulated) / seg.length : 0;
            const lng = seg.start[0] + (seg.end[0] - seg.start[0]) * r;
            const lat = seg.start[1] + (seg.end[1] - seg.start[1]) * r;
            traversed.push([lng, lat]);
            return { lng, lat, bearing: computeBearingDegrees(seg.start, seg.end), segmentIndex: seg.index, traversedCoordinates: traversed };
        }
        accumulated += seg.length;
        traversed.push(seg.end);
    }

    return { lng: coordinates[lastIdx][0], lat: coordinates[lastIdx][1], bearing: computeBearingDegrees(coordinates[lastIdx - 1], coordinates[lastIdx]), segmentIndex: lastIdx - 1, traversedCoordinates: [...coordinates] };
}

export const toLatLngTuple = ([lng, lat]) => [Number(lat), Number(lng)];

export function createClusterDivIcon(node) {
    const bgColor = node.count >= 25 ? '#7c3aed' : node.count >= 10 ? '#0d9488' : '#2563eb';
    const size = node.count >= 25 ? 44 : node.count >= 10 ? 38 : 34;
    return L.divIcon({
        className: 'leaflet-custom-div-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: `
            <div class="map-universal-cluster" style="width:${size}px;height:${size}px;">
                <span class="map-universal-cluster-halo" style="background-color:${bgColor};"></span>
                <span class="map-universal-cluster-badge" style="background-color:${bgColor};">${node.count}</span>
            </div>
        `,
    });
}

export function createEndpointDivIcon(code, label, bgColor) {
    return L.divIcon({
        className: 'leaflet-custom-div-icon',
        iconSize: [74, 28],
        iconAnchor: [37, 32],
        html: `
            <div class="map-universal-endpoint" style="background-color:${bgColor};">
                <span class="map-universal-endpoint-badge">${code}</span>
                <span>${label}</span>
            </div>
        `,
    });
}

export function createTrackerDivIcon(color, bearingDeg = 0) {
    return L.divIcon({
        className: 'leaflet-custom-div-icon',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        html: `
            <div class="map-universal-tracker">
                <span class="map-universal-tracker-pulse" style="background-color:${color};"></span>
                <span class="map-universal-tracker-body" style="background-color:${color};transform:rotate(${bearingDeg}deg);">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                        <path d="M12 2L19 21L12 17L5 21L12 2Z"/>
                    </svg>
                </span>
            </div>
        `,
    });
}

const MARKER_STYLE_ID = 'map-universal-marker-styles';
const MARKER_CSS_TEXT = `
    .leaflet-custom-div-icon { background: transparent !important; border: 0 !important; }
    .map-universal-marker { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; cursor: pointer; user-select: none; }
    .map-universal-marker-halo { position: absolute; inset: 0; border-radius: 9999px; opacity: 0.28; transform: scale(1.15); pointer-events: none; }
    .map-universal-marker.shape-dot .map-universal-marker-dot { position: relative; display: block; width: 14px; height: 14px; border-radius: 9999px; border: 2.5px solid #ffffff; box-shadow: 0 3px 10px rgba(0, 0, 0, 0.38); transition: transform 140ms ease, box-shadow 140ms ease; }
    .map-universal-marker.shape-dot.is-origin .map-universal-marker-dot, .map-universal-marker.shape-dot.is-destination .map-universal-marker-dot { width: 17px; height: 17px; }
    .map-universal-marker.shape-pin .map-universal-marker-pin { position: relative; display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 9999px 9999px 9999px 2px; transform: translateY(-5px) rotate(-45deg); border: 2px solid #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.42); transition: transform 140ms ease, box-shadow 140ms ease; }
    .map-universal-marker.shape-pin .map-universal-marker-pin::after { content: ""; width: 6px; height: 6px; border-radius: 9999px; background-color: #ffffff; }
    .map-universal-marker.shape-pin.is-origin .map-universal-marker-pin, .map-universal-marker.shape-pin.is-destination .map-universal-marker-pin { width: 23px; height: 23px; }
    .map-universal-marker.shape-pulse .map-universal-marker-pulse-ring { position: absolute; width: 22px; height: 22px; border-radius: 9999px; opacity: 0.55; animation: mapUniversalPulse 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; pointer-events: none; }
    .map-universal-marker.shape-pulse .map-universal-marker-dot { position: relative; display: block; width: 12px; height: 12px; border-radius: 9999px; border: 2px solid #ffffff; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4); transition: transform 140ms ease, box-shadow 140ms ease; }
    .map-universal-marker.shape-pulse.is-origin .map-universal-marker-dot, .map-universal-marker.shape-pulse.is-destination .map-universal-marker-dot { width: 15px; height: 15px; }
    @keyframes mapUniversalPulse { 0% { transform: scale(0.65); opacity: 0.75; } 100% { transform: scale(1.75); opacity: 0; } }
    .map-universal-marker.shape-diamond .map-universal-marker-halo { border-radius: 4px; transform: scale(0.92) rotate(45deg); }
    .map-universal-marker.shape-diamond .map-universal-marker-diamond { position: relative; display: block; width: 13px; height: 13px; border-radius: 3px; transform: rotate(45deg); border: 2px solid #ffffff; box-shadow: 0 3px 10px rgba(0, 0, 0, 0.38); transition: transform 140ms ease, box-shadow 140ms ease; }
    .map-universal-marker.shape-diamond.is-origin .map-universal-marker-diamond, .map-universal-marker.shape-diamond.is-destination .map-universal-marker-diamond { width: 15px; height: 15px; }
    .map-universal-marker:hover .map-universal-marker-dot, button:focus-visible .map-universal-marker-dot { transform: scale(1.22); box-shadow: 0 5px 14px rgba(0, 0, 0, 0.48); }
    .map-universal-marker:hover .map-universal-marker-pin, button:focus-visible .map-universal-marker-pin { transform: translateY(-7px) rotate(-45deg) scale(1.14); box-shadow: 0 6px 16px rgba(0, 0, 0, 0.5); }
    .map-universal-marker:hover .map-universal-marker-diamond, button:focus-visible .map-universal-marker-diamond { transform: rotate(45deg) scale(1.2); box-shadow: 0 5px 14px rgba(0, 0, 0, 0.48); }
    .map-universal-cluster { position: relative; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; }
    .map-universal-cluster-halo { position: absolute; inset: -5px; border-radius: 9999px; opacity: 0.25; pointer-events: none; transition: transform 150ms ease; }
    .map-universal-cluster-badge { position: relative; display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; border-radius: 9999px; border: 2.5px solid #ffffff; color: #ffffff; font-size: 12px; font-weight: 700; line-height: 1; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35); transition: transform 150ms ease; }
    .map-universal-cluster:hover .map-universal-cluster-badge, .map-universal-cluster:focus-visible .map-universal-cluster-badge { transform: scale(1.08); }
    .map-universal-cluster:hover .map-universal-cluster-halo { transform: scale(1.14); }
    .map-universal-tracker { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; pointer-events: none; user-select: none; z-index: 20; }
    .map-universal-tracker-pulse { position: absolute; inset: 0; border-radius: 9999px; opacity: 0.35; animation: mapUniversalPulse 1.6s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
    .map-universal-tracker-body { position: relative; display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 9999px; border: 2.5px solid #ffffff; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45); transition: transform 100ms linear, background-color 180ms ease; }
    .map-universal-current-location { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; pointer-events: none; user-select: none; }
    .map-universal-current-location-pulse { position: absolute; inset: 2px; border-radius: 9999px; opacity: 0.35; animation: mapUniversalPulse 1.7s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
    .map-universal-current-location-dot { position: relative; display: block; width: 15px; height: 15px; border-radius: 9999px; border: 3px solid #ffffff; box-shadow: 0 3px 10px rgba(0, 0, 0, 0.45); }
    .map-universal-endpoint { position: relative; display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 8px 0 4px; border-radius: 9999px; border: 2px solid #ffffff; color: #ffffff; font-size: 11px; font-weight: 700; line-height: 1; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45); user-select: none; pointer-events: none; white-space: nowrap; }
    .map-universal-endpoint-badge { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 9999px; background: rgba(0, 0, 0, 0.28); font-size: 10px; font-weight: 800; line-height: 1; text-align: center; }
`;

export function useMapLogic({
    data = [],
    trackHistory = [],
    routeOrigin = '',
    routeDestination = '',
    snapRouteToRoad = true,
    pickCoordinateTarget = null,
    onCoordinatePicked,
    center = DEFAULT_INDONESIA_CENTER,
    zoom = DEFAULT_INDONESIA_ZOOM,
    mapStyle = 'dark',
    statusKey = 'status',
    statusConfig = GENERIC_DEFAULT_CONFIG,
    getPopupData = GENERIC_POPUP_RENDERER,
    onMapClick,
    onMarkerClick,
    onStatusChange,
    selectedStatus: controlledStatus,
    enableClustering: defaultClustering = true,
    clustered: controlledClustered,
    onClusterChange,
    showRoute = true,
    showTrackWaypoints = true,
    routeColor = '#2563eb',
    routeWidth = 4,
    fitBoundsOnDataChange = false,
    enableTrackingPlayback = false,
    followTracker = false,
} = {}) {
    const mapInstanceRef = useRef(null);
    const prevFitSignatureRef = useRef('');

    const initialStyleKey = typeof mapStyle === 'string' && Object.prototype.hasOwnProperty.call(MAP_STYLES, mapStyle)
        ? mapStyle
        : 'dark';
    const lastExternalStyleRef = useRef(initialStyleKey);

    const [currentStyle, setCurrentStyle] = useState(initialStyleKey);
    const [internalStatus, setInternalStatus] = useState('ALL');
    const [bearing, setBearing] = useState(0);
    const [pitch, setPitch] = useState(0);
    const [zoomBucket, setZoomBucket] = useState(() => Math.floor(Number(zoom) || DEFAULT_INDONESIA_ZOOM));
    const [selectedCoordinate, setSelectedCoordinate] = useState(() => {
        const init = Array.isArray(center) && center.length >= 2 ? center : DEFAULT_INDONESIA_CENTER;
        return isValidCoordinate(Number(init[0]), Number(init[1])) ? { lng: Number(init[0]), lat: Number(init[1]) } : null;
    });
    const [internalClustered, setInternalClustered] = useState(Boolean(defaultClustering));
    const [isPlayingTracking, setIsPlayingTracking] = useState(false);
    const [trackingProgress, setTrackingProgress] = useState(0);
    const [trackingSpeed, setTrackingSpeed] = useState(1);
    const [roadSnappedCoordinates, setRoadSnappedCoordinates] = useState([]);
    const [isFetchingRoute, setIsFetchingRoute] = useState(false);
    const [isLocating, setIsLocating] = useState(false);

    const selectedStatus = controlledStatus ?? internalStatus;
    const isClustered = controlledClustered ?? internalClustered;

    const callbackRefs = useRef({});
    callbackRefs.current = { onMapClick, onMarkerClick, getPopupData, pickCoordinateTarget, onCoordinatePicked };

    const rawList = useMemo(() => (
        Array.isArray(data)
            ? data
            : Array.isArray(data?.data)
                ? data.data
                : Array.isArray(data?.features)
                    ? data.features
                    : []
    ), [data]);

    const getItemStatus = useCallback((item) => {
        if (!item) return 'UNKNOWN';
        const s = item?.properties || item;
        const raw = typeof statusKey === 'function'
            ? statusKey(item)
            : s?.[statusKey] ?? item?.[statusKey] ?? s?.status ?? item?.status ?? s?.status_aktifitas ?? item?.status_aktifitas;
        return normalizeStatus(raw);
    }, [statusKey]);

    const statusCounts = useMemo(() => {
        const counts = { ALL: 0 };
        Object.keys(statusConfig || {}).forEach((k) => { counts[normalizeStatus(k)] = 0; });
        rawList.forEach((item) => {
            if (!parseCoordinates(item)) return;
            counts.ALL += 1;
            const st = getItemStatus(item);
            counts[st] = (counts[st] || 0) + 1;
        });
        return counts;
    }, [rawList, statusConfig, getItemStatus]);

    const noLocationCount = useMemo(
        () => rawList.reduce((acc, item) => acc + (parseCoordinates(item) ? 0 : 1), 0),
        [rawList],
    );

    const filteredItems = useMemo(() => rawList.filter((item) => {
        if (!parseCoordinates(item)) return false;
        if (item?.is_destination || item?.is_origin) return true;
        return selectedStatus === 'ALL' || getItemStatus(item) === normalizeStatus(selectedStatus);
    }), [rawList, selectedStatus, getItemStatus]);

    const pointEntries = useMemo(
        () => resolvePointEntries(filteredItems, getItemStatus, statusConfig || {}),
        [filteredItems, getItemStatus, statusConfig],
    );
    const displayNodes = useMemo(
        () => buildDisplayNodes(pointEntries, { clustered: isClustered, zoom: zoomBucket }),
        [pointEntries, isClustered, zoomBucket],
    );

    const baseRouteWaypoints = useMemo(() => {
        const pOrigin = parseLatLngString(routeOrigin);
        const pDest = parseLatLngString(routeDestination);
        if (pOrigin && pDest) return [[pOrigin.lng, pOrigin.lat], [pDest.lng, pDest.lat]];
        if (!Array.isArray(trackHistory)) return [];

        return trackHistory.map((item) => {
            let lng;
            let lat;
            if (Array.isArray(item) && item.length >= 2) {
                [lng, lat] = [Number(item[0]), Number(item[1])];
            } else {
                const p = parseCoordinates(item);
                if (p) ({ lng, lat } = p);
            }
            return isValidCoordinate(lng, lat) ? [lng, lat] : null;
        }).filter(Boolean);
    }, [routeOrigin, routeDestination, trackHistory]);

    useEffect(() => {
        if (baseRouteWaypoints.length < 2) {
            setRoadSnappedCoordinates([]);
            setIsFetchingRoute(false);
            return undefined;
        }
        if (!snapRouteToRoad) {
            setRoadSnappedCoordinates(baseRouteWaypoints);
            setIsFetchingRoute(false);
            return undefined;
        }

        const controller = new AbortController();
        setIsFetchingRoute(true);
        fetchRoadRoute(baseRouteWaypoints, controller.signal)
            .then((snapped) => {
                if (!controller.signal.aborted) {
                    setRoadSnappedCoordinates(snapped.length >= 2 ? snapped : baseRouteWaypoints);
                    setIsFetchingRoute(false);
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setRoadSnappedCoordinates(baseRouteWaypoints);
                    setIsFetchingRoute(false);
                }
            });
        return () => controller.abort();
    }, [baseRouteWaypoints, snapRouteToRoad]);

    const routeCoordinates = roadSnappedCoordinates.length >= 2 ? roadSnappedCoordinates : baseRouteWaypoints;
    const polylinePositions = useMemo(
        () => (showRoute && routeCoordinates.length >= 2 ? routeCoordinates.map(toLatLngTuple) : []),
        [showRoute, routeCoordinates],
    );
    const trackerState = useMemo(
        () => (!enableTrackingPlayback || routeCoordinates.length < 2
            ? null
            : interpolateRoutePosition(routeCoordinates, trackingProgress)),
        [enableTrackingPlayback, routeCoordinates, trackingProgress],
    );
    const traversedPolylinePositions = useMemo(
        () => (showRoute && trackerState?.traversedCoordinates?.length >= 2
            ? trackerState.traversedCoordinates.map(toLatLngTuple)
            : []),
        [showRoute, trackerState],
    );
    const waypointPositions = useMemo(() => {
        if (!showRoute || !showTrackWaypoints || baseRouteWaypoints.length === 0) return [];
        const pts = baseRouteWaypoints.length > 12
            ? [baseRouteWaypoints[0], baseRouteWaypoints[baseRouteWaypoints.length - 1]]
            : baseRouteWaypoints;
        return pts.map((coord, idx) => ({
            key: `wp-${idx}-${coord[0]}-${coord[1]}`,
            position: toLatLngTuple(coord),
            kind: idx === 0 ? 'origin' : idx === pts.length - 1 ? 'destination' : 'waypoint',
        }));
    }, [showRoute, showTrackWaypoints, baseRouteWaypoints]);
    const isTrackingActive = Boolean(trackerState && trackingProgress > 0);

    useEffect(() => {
        if (typeof document === 'undefined') return;
        let el = document.getElementById(MARKER_STYLE_ID);
        if (!el) {
            el = document.createElement('style');
            el.id = MARKER_STYLE_ID;
            document.head.appendChild(el);
        }
        el.textContent = MARKER_CSS_TEXT;
    }, []);

    useEffect(() => {
        if (!enableTrackingPlayback || !isPlayingTracking || routeCoordinates.length < 2) return undefined;
        let frameId;
        let lastTime = performance.now();
        const step = (now) => {
            const dt = (now - lastTime) / 1000;
            lastTime = now;
            setTrackingProgress((prev) => {
                const next = prev + dt * 8 * trackingSpeed;
                if (next >= 100) {
                    setIsPlayingTracking(false);
                    return 100;
                }
                return next;
            });
            frameId = requestAnimationFrame(step);
        };
        frameId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frameId);
    }, [enableTrackingPlayback, isPlayingTracking, trackingSpeed, routeCoordinates.length]);

    useEffect(() => {
        setTrackingProgress(0);
        setIsPlayingTracking(false);
    }, [baseRouteWaypoints]);

    useEffect(() => {
        const nextStyle = typeof mapStyle === 'string' && Object.prototype.hasOwnProperty.call(MAP_STYLES, mapStyle)
            ? mapStyle
            : 'dark';
        if (nextStyle === lastExternalStyleRef.current) return;
        lastExternalStyleRef.current = nextStyle;
        setCurrentStyle(nextStyle);
    }, [mapStyle]);

    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!fitBoundsOnDataChange || !map) {
            prevFitSignatureRef.current = '';
            return;
        }
        const coords = routeCoordinates.length >= 2 ? routeCoordinates : pointEntries.map((e) => [e.lng, e.lat]);
        if (!coords.length) return;
        const sig = `${coords[0]?.join(',')}|${coords[coords.length - 1]?.join(',')}|${coords.length}`;
        if (sig === prevFitSignatureRef.current) return;
        prevFitSignatureRef.current = sig;
        const bounds = L.latLngBounds(coords.map(toLatLngTuple));
        if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [56, 56], maxZoom: 14, animate: true });
        }
    }, [fitBoundsOnDataChange, routeCoordinates, pointEntries]);

    useEffect(() => {
        if (controlledStatus === undefined && selectedStatus !== 'ALL' && !Object.prototype.hasOwnProperty.call(statusCounts, normalizeStatus(selectedStatus))) {
            setInternalStatus('ALL');
        }
    }, [controlledStatus, selectedStatus, statusCounts]);

    useEffect(() => {
        if (controlledClustered === undefined) setInternalClustered(Boolean(defaultClustering));
    }, [defaultClustering, controlledClustered]);

    const registerMapInstance = useCallback((map) => {
        mapInstanceRef.current = map;
        if (!map) return;
        const c = map.getCenter();
        if (c && isValidCoordinate(c.lng, c.lat)) {
            setSelectedCoordinate({ lng: c.lng, lat: c.lat });
        }
        setZoomBucket(Math.floor(map.getZoom()));
    }, []);

    const handleMapMoveEnd = useCallback((map) => {
        const c = map.getCenter();
        if (c && isValidCoordinate(c.lng, c.lat)) {
            setSelectedCoordinate({ lng: c.lng, lat: c.lat });
        }
        setZoomBucket((prev) => (prev === Math.floor(map.getZoom()) ? prev : Math.floor(map.getZoom())));
    }, []);

    const handleMapClickEvent = useCallback((latlng, originalEvent) => {
        const coordinate = {
            lng: latlng.lng,
            lat: latlng.lat,
            formatted: `${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`,
        };
        setSelectedCoordinate({ lng: coordinate.lng, lat: coordinate.lat });
        if (callbackRefs.current.pickCoordinateTarget) {
            callbackRefs.current.onCoordinatePicked?.(callbackRefs.current.pickCoordinateTarget, coordinate);
        }
        callbackRefs.current.onMapClick?.(latlng, originalEvent);
    }, []);

    const flyToLocation = useCallback((lng, lat, targetZoom = 15) => {
        const map = mapInstanceRef.current;
        if (!map || !isValidCoordinate(Number(lng), Number(lat))) return;
        const [safeLng, safeLat] = [Number(lng), Number(lat)];
        const styleMax = MAP_STYLES[currentStyle]?.maxZoom ?? DEFAULT_MAX_ZOOM;
        const clampedZoom = Math.min(Number(targetZoom) || map.getZoom(), styleMax);
        setSelectedCoordinate({ lng: safeLng, lat: safeLat });
        map.flyTo([safeLat, safeLng], clampedZoom, { duration: 0.8 });
    }, [currentStyle]);

    const fitRouteCoordinates = useCallback((coords) => {
        const map = mapInstanceRef.current;
        if (!map || !Array.isArray(coords) || coords.length < 2) return;
        const valid = coords.filter((pt) => Array.isArray(pt) && isValidCoordinate(pt[0], pt[1]));
        if (valid.length < 2) return;
        const bounds = L.latLngBounds(valid.map(toLatLngTuple));
        if (bounds.isValid()) {
            const styleMax = MAP_STYLES[currentStyle]?.maxZoom ?? DEFAULT_MAX_ZOOM;
            map.fitBounds(bounds, { padding: [64, 64], maxZoom: Math.min(15, styleMax), animate: true });
        }
    }, [currentStyle]);

    const locateCurrentPosition = useCallback((onLocated, onError) => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
            onError?.('Geolokasi tidak didukung browser.');
            return;
        }
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setIsLocating(false);
                const lat = Number(pos.coords.latitude.toFixed(5));
                const lng = Number(pos.coords.longitude.toFixed(5));
                flyToLocation(lng, lat, 15);
                onLocated?.({ lng, lat, text: `${lat}, ${lng}` });
            },
            () => {
                setIsLocating(false);
                onError?.('Gagal mengambil lokasi terkini. Pastikan izin GPS aktif.');
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
        );
    }, [flyToLocation]);

    const handleSelectMarker = useCallback((node) => {
        setSelectedCoordinate({ lng: node.lng, lat: node.lat });
        callbackRefs.current.onMarkerClick?.(node.item, { lng: node.lng, lat: node.lat, status: node.status });
    }, []);

    const handleClusterActivate = useCallback((node) => {
        const map = mapInstanceRef.current;
        setSelectedCoordinate({ lng: node.lng, lat: node.lat });
        const styleMax = MAP_STYLES[currentStyle]?.maxZoom ?? DEFAULT_MAX_ZOOM;
        if (map) {
            if (Array.isArray(node.points) && node.points.length > 1) {
                const bounds = L.latLngBounds(node.points.map((pt) => [pt.lat, pt.lng]));
                if (bounds.isValid()) {
                    const currentZoom = Math.floor(map.getZoom());
                    const targetZoom = Math.min(
                        Math.max(Number(node.expansionZoom) || currentZoom + 2, currentZoom + 1),
                        styleMax,
                    );
                    map.fitBounds(bounds, {
                        padding: [64, 64],
                        maxZoom: Math.min(Math.max(targetZoom, DEFAULT_CLUSTER_MAX_ZOOM + 1), styleMax),
                        animate: true,
                    });
                    return;
                }
            }
            const currentZoom = map.getZoom();
            const targetZoom = Math.min(
                Math.max(Number(node.expansionZoom) || Math.floor(currentZoom) + 2, Math.floor(currentZoom) + 1),
                styleMax,
            );
            map.setView([node.lat, node.lng], targetZoom, { animate: true });
        }
    }, [currentStyle]);

    const handleStyleChange = useCallback((styleKey) => {
        if (!MAP_STYLES[styleKey]) return;
        setCurrentStyle(styleKey);
        const map = mapInstanceRef.current;
        const nextMax = MAP_STYLES[styleKey]?.maxZoom ?? DEFAULT_MAX_ZOOM;
        if (map && map.getZoom() > nextMax) {
            map.setZoom(nextMax, { animate: true });
        }
    }, []);

    const handleStatusChange = useCallback((nextStatus) => {
        if (controlledStatus === undefined) setInternalStatus(nextStatus);
        onStatusChange?.(nextStatus);
    }, [controlledStatus, onStatusChange]);

    const handleClusterChange = useCallback(() => {
        const next = !isClustered;
        if (controlledClustered === undefined) setInternalClustered(next);
        onClusterChange?.(next);
    }, [isClustered, controlledClustered, onClusterChange]);

    const handleResetView = useCallback(() => {
        const map = mapInstanceRef.current;
        if (!map) return;
        const targetCenter = Array.isArray(center) && center.length >= 2 ? center : DEFAULT_INDONESIA_CENTER;
        const styleMax = MAP_STYLES[currentStyle]?.maxZoom ?? DEFAULT_MAX_ZOOM;
        const targetZoom = Math.min(Number(zoom) || DEFAULT_INDONESIA_ZOOM, styleMax);
        if (isValidCoordinate(Number(targetCenter[0]), Number(targetCenter[1]))) {
            setSelectedCoordinate({ lng: Number(targetCenter[0]), lat: Number(targetCenter[1]) });
            map.flyTo([Number(targetCenter[1]), Number(targetCenter[0])], targetZoom, { duration: 0.7 });
        }
        setBearing(0);
        setPitch(0);
    }, [center, zoom, currentStyle]);

    const handleChangeBearing = useCallback((nextBearing) => {
        setBearing(nextBearing);
    }, []);

    const handleResetNorth = useCallback(() => {
        setBearing((prev) => (Math.abs(Number(prev) || 0) > 0.5 ? 0 : 45));
    }, []);

    const handleZoomIn = useCallback(() => {
        const map = mapInstanceRef.current;
        if (!map) return;
        const styleMax = MAP_STYLES[currentStyle]?.maxZoom ?? DEFAULT_MAX_ZOOM;
        map.setZoom(Math.min(map.getZoom() + 1, styleMax));
    }, [currentStyle]);

    const handleZoomOut = useCallback(() => {
        const map = mapInstanceRef.current;
        if (map) map.setZoom(Math.max(map.getZoom() - 1, DEFAULT_MIN_ZOOM));
    }, []);

    const handleToggleTrackingPlay = useCallback(() => {
        setIsPlayingTracking((prev) => {
            if (!prev && trackingProgress >= 100) setTrackingProgress(0);
            return !prev;
        });
    }, [trackingProgress]);

    const handleRestartTracking = useCallback(() => {
        setTrackingProgress(0);
        setIsPlayingTracking(false);
    }, []);

    const handleCycleTrackingSpeed = useCallback(() => {
        setTrackingSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1));
    }, []);

    const originEndpoint = useMemo(() => {
        const pt = baseRouteWaypoints[0] || routeCoordinates[0];
        return Array.isArray(pt) && isValidCoordinate(pt[0], pt[1]) ? toLatLngTuple(pt) : null;
    }, [baseRouteWaypoints, routeCoordinates]);

    const destinationEndpoint = useMemo(() => {
        const pt = baseRouteWaypoints[baseRouteWaypoints.length - 1] || routeCoordinates[routeCoordinates.length - 1];
        return Array.isArray(pt) && isValidCoordinate(pt[0], pt[1]) ? toLatLngTuple(pt) : null;
    }, [baseRouteWaypoints, routeCoordinates]);

    return {
        mapInstanceRef,
        registerMapInstance,
        handleMapMoveEnd,
        handleMapClickEvent,
        displayNodes,
        polylinePositions,
        traversedPolylinePositions,
        waypointPositions,
        originEndpoint,
        destinationEndpoint,
        isTrackingActive,
        currentStyle,
        selectedStatus,
        bearing,
        pitch,
        isClustered,
        selectedCoordinate,
        statusCounts,
        noLocationCount,
        routeCoordinates,
        isFetchingRoute,
        isLocating,
        trackerState,
        isPlayingTracking,
        trackingProgress,
        trackingSpeed,
        setTrackingProgress,
        handleToggleTrackingPlay,
        handleRestartTracking,
        handleCycleTrackingSpeed,
        handleSelectMarker,
        handleClusterActivate,
        handleStyleChange,
        handleStatusChange,
        handleClusterChange,
        handleResetView,
        handleChangeBearing,
        handleResetNorth,
        handleZoomIn,
        handleZoomOut,
        flyToLocation,
        fitRouteCoordinates,
        locateCurrentPosition,
        minZoom: DEFAULT_MIN_ZOOM,
        maxZoom: DEFAULT_MAX_ZOOM,
    };
}
