import React, { useState } from "react";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";
import HybridDropdown from "@/components/gabungan/inputs/HybridDropdown";
import Input from "@/components/gabungan/inputs/Input";
import Checkbox from "@/components/gabungan/inputs/Checkbox";
import Slider from "@/components/gabungan/inputs/Slider";
import { ColorPickerControl } from "@/components/gabungan/theme/ColorPicker";
import { VARIANT_OPTIONS } from "@/components/gabungan/theme/StyleColor";

export const options = {
    rows: [{ value: "5", label: "5 baris" }, { value: "8", label: "8 baris" }, { value: "12", label: "12 baris" }],
    tableVariant: [{ value: "default", label: "Default" }, { value: "striped", label: "Striped" }, { value: "minimal", label: "Minimal" }],
    headerVariant: [{ value: "solid", label: "Solid" }, { value: "gradient", label: "Gradient" }],
    toolbarVariant: [{ value: "default", label: "Default" }, { value: "compact", label: "Compact" }, { value: "plain", label: "Plain" }],
    toolbarAlign: [{ value: "left", label: "Kiri" }, { value: "center", label: "Tengah" }, { value: "right", label: "Kanan" }],
    pivotRowVariant: [{ value: "default", label: "Default" }, { value: "striped", label: "Striped" }, { value: "minimal", label: "Minimal" }],
    levels: [{ value: "1", label: "1 level" }, { value: "2", label: "2 level" }, { value: "3", label: "3 level" }],
    aggregate: [{ value: "sum", label: "Sum" }, { value: "count", label: "Count" }, { value: "avg", label: "Average" }, { value: "min", label: "Minimum" }, { value: "max", label: "Maximum" }],
    paginationVariant: [
        { value: "numbered", label: "Numbered" },
        { value: "compact", label: "Compact" },
        { value: "numbered-actions", label: "Numbered + Actions" },
        { value: "goto", label: "Go to" },
        { value: "pill", label: "Pill" },
    ],
    paginationPageSize: [
        { value: "5", label: "5 baris" },
        { value: "10", label: "10 baris" },
        { value: "25", label: "25 baris" },
        { value: "50", label: "50 baris" },
        { value: "100", label: "100 baris" },
    ],
    filterColumns: [
        { value: "1", label: "1 kolom" },
        { value: "2", label: "2 kolom" },
        { value: "3", label: "3 kolom" },
    ],
    mapStyle: [
        { value: "dark", label: "Dark" },
        { value: "light", label: "Light" },
        { value: "streets", label: "Streets" },
        { value: "satellite", label: "Satellite" },
    ],
    mapMarkerShape: [
        { value: "dot", label: "Dot" },
        { value: "pin", label: "Pin" },
        { value: "pulse", label: "Pulse" },
        { value: "diamond", label: "Diamond" },
    ],
    mapCenter: [
        { value: "indonesia", label: "Indonesia" },
        { value: "java", label: "Pulau Jawa" },
        { value: "jakarta", label: "Jakarta" },
        { value: "bandung", label: "Bandung" },
        { value: "surabaya", label: "Surabaya" },
    ],
    mapDataCount: [
        { value: "5", label: "5 lokasi" },
        { value: "8", label: "8 lokasi" },
        { value: "10", label: "10 lokasi" },
        { value: "12", label: "12 lokasi" },
        { value: "17", label: "17 lokasi (semua)" },
    ],
    filterCount: [
        { value: "1", label: "1 filter" },
        { value: "2", label: "2 filter" },
        { value: "3", label: "3 filter" },
        { value: "4", label: "4 filter" },
        { value: "5", label: "5 filter" },
    ],
    filterVariant: [
        { value: "auto", label: "Auto" },
        ...VARIANT_OPTIONS.filter((item) => item?.value !== "auto"),
    ],
    filterGradientDirection: [
        { value: "r", label: "Right (→)" },
        { value: "l", label: "Left (←)" },
        { value: "t", label: "Top (↑)" },
        { value: "b", label: "Bottom (↓)" },
        { value: "tr", label: "Top right (↗)" },
        { value: "tl", label: "Top left (↖)" },
        { value: "br", label: "Bottom right (↘)" },
        { value: "bl", label: "Bottom left (↙)" },
    ],
    filterThreeDSides: [
        { value: "bottom", label: "Bottom" },
        { value: "top", label: "Top" },
        { value: "left", label: "Left" },
        { value: "right", label: "Right" },
        { value: "bottom-right", label: "Bottom + Right" },
        { value: "bottom-left", label: "Bottom + Left" },
    ],
};

export const chartTypeOptions = [
    { value: "line", label: "Line Chart" },
    { value: "area", label: "Area Chart" },
    { value: "bar", label: "Bar Chart" },
    { value: "donut", label: "Donut Chart" },
    { value: "pie", label: "Pie Chart" },
    { value: "composite", label: "Composite Chart" },
    { value: "radar", label: "Radar Chart" },
    { value: "scatter", label: "Scatter Chart" },
];

const chartCurveOptions = [
    { value: "monotone", label: "Monotone" },
    { value: "linear", label: "Linear" },
    { value: "natural", label: "Natural" },
    { value: "step", label: "Step" },
];

const chartStackOptions = [
    { value: "default", label: "Default" },
    { value: "stacked", label: "Stacked" },
    { value: "percent", label: "Percent" },
];

const chartBarModeOptions = [
    { value: "default", label: "Biasa" },
    { value: "combined", label: "Gabungan" },
];

const chartOrientationOptions = [
    { value: "vertical", label: "Vertical" },
    { value: "horizontal", label: "Horizontal" },
];

const chartCompositeTypeOptions = [
    { value: "bar", label: "Bar" },
    { value: "line", label: "Line" },
    { value: "area", label: "Area" },
];

const chartScatterSymbolOptions = [
    { value: "circle", label: "Circle" },
    { value: "diamond", label: "Diamond" },
    { value: "square", label: "Square" },
    { value: "triangle", label: "Triangle" },
];

const chartCompositeSeriesDefinitions = [
    { id: 1, label: "Series 1 · Perangkat" },
    { id: 2, label: "Series 2 · Material" },
    { id: 3, label: "Series 3 · Layanan" },
];

const chartLabelPositionOptions = [
    { value: "inside", label: "Inside" },
    { value: "outside", label: "Outside" },
];

const chartLabelTypeOptions = [
    { value: "value", label: "Value" },
    { value: "percent", label: "Percent" },
    { value: "name", label: "Name" },
];

const chartCircularStyleOptions = [
    { value: "flat", label: "2D · Flat" },
    { value: "3d", label: "3D · Extruded" },
];

export function Select({ label, value, onChange, items }) {
    return (
        <label className="block w-full min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <HybridDropdown
                mode="menu"
                value={String(value ?? "")}
                options={items}
                onChange={onChange}
                placeholder={`Pilih ${label.toLowerCase()}`}
                searchPlaceholder={`Cari ${label.toLowerCase()}...`}
                allowCustom={false}
                clearable={false}
                size={40}
                radius={8}
                className="w-full"
            />
        </label>
    );
}

function TextField({ label, value, onChange, placeholder = "" }) {
    return (
        <label className="block w-full min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <Input
                value={value ?? ""}
                onChange={(event) => onChange(event.currentTarget.value)}
                placeholder={placeholder}
                size="sm"
                radius={8}
                variant="auto"
                className="w-full"
            />
        </label>
    );
}

export function Toggle({ label, checked, onChange, alignWithField = false }) {
    return (
        <div className={alignWithField ? "flex min-h-[60px] items-end pb-[10px]" : "flex min-h-9 items-center"}>
            <Checkbox
                label={label}
                checked={Boolean(checked)}
                onChange={(event) => onChange(event.currentTarget.checked)}
                size={16}
                radius={4}
                variant="auto"
                className="w-fit"
                labelClassName="!text-xs !font-semibold !text-neutral-700 dark:!text-neutral-200"
            />
        </div>
    );
}

export function Group({ title, children, columns = "sm:grid-cols-2" }) {
    return (
        <section className="col-span-full grid min-w-0 w-full grid-cols-1 gap-3">
            <Typography
                variant="span"
                size="16"
                weight=""
                color="#FFFFFF"
                highlight
                highlightColor="green"
                className="inline-flex rounded-sm px-1.5 py-0.5"
            >
                {title}
            </Typography>
            <div className={`grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 ${columns} [&>*]:min-w-0`}>
                {children}
            </div>
        </section>
    );
}

function ColorField({ label, value, onChange, fallback = "#ffffff" }) {
    return (
        <div className="w-full min-w-0">
            <ColorPickerControl
                label={label}
                value={value || fallback}
                onChange={onChange}
                fallback={fallback}
            />
        </div>
    );
}

export function SliderField({ label, value, onChange, min, max, suffix = "px", step = 1 }) {
    return (
        <div className="w-full min-w-0">
            <Slider
                type="basic"
                label={label}
                value={Number(value ?? min)}
                onChange={onChange}
                min={min}
                max={max}
                step={step}
                valueSuffix={suffix}
                showValue
                showMinMax
                size={5}
                thumbSize={16}
            />
        </div>
    );
}

function AccordionGroup({ title, children, defaultOpen = false }) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <section className="border-b border-neutral-200 last:border-b-0 dark:border-white/10">
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((current) => !current)}
                className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 dark:text-neutral-100 dark:hover:bg-white/[0.035]"
            >
                <span>{title}</span>
                <Icon
                    name={open ? "chevronUp" : "chevronDown"}
                    size={15}
                    className="shrink-0 text-neutral-400"
                />
            </button>
            {open && <div className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-3 px-4 pb-4 pt-1 sm:grid-cols-2 [&>*]:min-w-0">{children}</div>}
        </section>
    );
}

function AdvancedPanel({ children }) {
    return <div className="divide-y divide-neutral-200 dark:divide-white/10">{children}</div>;
}

function MapRouteCoordinateControls({ settings, set }) {
    const [locatingTarget, setLocatingTarget] = useState(null);
    const [geoError, setGeoError] = useState("");

    const isPickingOrigin = settings.mapPickTarget === "origin";
    const isPickingDest = settings.mapPickTarget === "destination";

    const handleUseCurrentLocation = (targetKey) => {
        if (typeof navigator === "undefined" || !navigator.geolocation) {
            setGeoError("Browser tidak mendukung geolokasi.");
            return;
        }
        setGeoError("");
        setLocatingTarget(targetKey);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const formatted = `${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`;
                set(targetKey === "origin" ? "mapRouteOrigin" : "mapRouteDestination", formatted);
                set("mapPickTarget", null);
                setLocatingTarget(null);
            },
            () => {
                setGeoError("Gagal mengambil lokasi terkini. Pastikan izin GPS aktif.");
                setLocatingTarget(null);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const handleSwapOriginDestination = () => {
        const currentOrigin = settings.mapRouteOrigin ?? "";
        const currentDest = settings.mapRouteDestination ?? "";
        set("mapRouteOrigin", currentDest);
        set("mapRouteDestination", currentOrigin);
    };

    return (
        <div className="col-span-full flex flex-col gap-3 rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-3 dark:border-white/10 dark:bg-white/[0.02]">
            {/* Titik Asal (1 kolom lat, lng) */}
            <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        Koordinat Asal (Lat, Lng)
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => handleUseCurrentLocation("origin")}
                            disabled={locatingTarget === "origin"}
                            title="Gunakan lokasi GPS terkini sebagai titik asal"
                            className="inline-flex h-6 items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 text-[11px] font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
                        >
                            <Icon name="Aiming" size={12} />
                            <span>{locatingTarget === "origin" ? "Mencari..." : "Lokasi Terkini"}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => set("mapPickTarget", isPickingOrigin ? null : "origin")}
                            title="Klik di peta untuk mengisi koordinat asal"
                            className={`inline-flex h-6 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition ${
                                isPickingOrigin
                                    ? "border-blue-500 bg-blue-600 text-white"
                                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
                            }`}
                        >
                            <Icon name="location" size={12} />
                            <span>{isPickingOrigin ? "Klik Peta..." : "Pilih di Peta"}</span>
                        </button>
                    </div>
                </div>
                <Input
                    value={settings.mapRouteOrigin ?? "-6.17540, 106.82720"}
                    onChange={(event) => set("mapRouteOrigin", event.currentTarget.value)}
                    placeholder="-6.17540, 106.82720"
                    size="sm"
                    radius={8}
                    variant="auto"
                    className="w-full font-mono text-xs"
                />
            </div>

            {/* Tombol Tukar Arah */}
            <div className="flex items-center justify-between">
                <span className="text-[11px] text-neutral-400">Format: Latitude, Longitude</span>
                <button
                    type="button"
                    onClick={handleSwapOriginDestination}
                    title="Tukar titik asal dan tujuan"
                    className="inline-flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-neutral-500 transition hover:bg-neutral-200/70 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-neutral-200"
                >
                    <Icon name="refresh" size={11} />
                    <span>Tukar Asal ↔ Tujuan</span>
                </button>
            </div>

            {/* Titik Tujuan (1 kolom lat, lng) */}
            <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        Koordinat Tujuan (Lat, Lng)
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => handleUseCurrentLocation("destination")}
                            disabled={locatingTarget === "destination"}
                            title="Gunakan lokasi GPS terkini sebagai titik tujuan"
                            className="inline-flex h-6 items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 text-[11px] font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
                        >
                            <Icon name="Aiming" size={12} />
                            <span>{locatingTarget === "destination" ? "Mencari..." : "Lokasi Terkini"}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => set("mapPickTarget", isPickingDest ? null : "destination")}
                            title="Klik di peta untuk mengisi koordinat tujuan"
                            className={`inline-flex h-6 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition ${
                                isPickingDest
                                    ? "border-blue-500 bg-blue-600 text-white"
                                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
                            }`}
                        >
                            <Icon name="location" size={12} />
                            <span>{isPickingDest ? "Klik Peta..." : "Pilih di Peta"}</span>
                        </button>
                    </div>
                </div>
                <Input
                    value={settings.mapRouteDestination ?? "-6.91750, 107.61910"}
                    onChange={(event) => set("mapRouteDestination", event.currentTarget.value)}
                    placeholder="-6.91750, 107.61910"
                    size="sm"
                    radius={8}
                    variant="auto"
                    className="w-full font-mono text-xs"
                />
            </div>

            {geoError && (
                <p className="text-[11px] font-medium text-red-500">{geoError}</p>
            )}
        </div>
    );
}

export function ComponentLabDataAdvancedControls({ selectedComponent, settings, updateSetting }) {
    const set = updateSetting;

    if (selectedComponent === "Map") {
        return (
            <AdvancedPanel>
                <AccordionGroup title="Markers & popup" defaultOpen>
                    <div className="col-span-full">
                        <Select
                            label="Tipe marker (markerShape)"
                            value={settings.mapMarkerShape ?? "dot"}
                            onChange={(value) => set("mapMarkerShape", value)}
                            items={options.mapMarkerShape}
                        />
                    </div>
                    <Toggle label="Tampilkan marker (showMarkers)" checked={settings.mapShowMarkers ?? true} onChange={(value) => set("mapShowMarkers", value)} />
                    <Toggle label="Tampilkan popup (showPopups)" checked={settings.mapShowPopups ?? true} onChange={(value) => set("mapShowPopups", value)} />
                </AccordionGroup>

                <AccordionGroup title="Clustering" defaultOpen>
                    <Toggle label="Aktifkan clustering (enableClustering)" checked={settings.mapEnableClustering ?? true} onChange={(value) => set("mapEnableClustering", value)} />
                </AccordionGroup>

                <AccordionGroup title="Route & tracking" defaultOpen>
                    <Toggle label="Menu Tracking & History di peta (showTrackingMenu)" checked={settings.mapShowTrackingMenu ?? true} onChange={(value) => set("mapShowTrackingMenu", value)} />
                    <Toggle label="Tampilkan route (showRoute)" checked={settings.mapShowRoute ?? true} onChange={(value) => set("mapShowRoute", value)} />
                    <Toggle label="Tampilkan titik waypoint (showTrackWaypoints)" checked={settings.mapShowTrackWaypoints ?? true} onChange={(value) => set("mapShowTrackWaypoints", value)} />
                    <Toggle label="Ikuti pergerakan tracker (followTracker)" checked={settings.mapFollowTracker ?? false} onChange={(value) => set("mapFollowTracker", value)} />
                    <ColorField label="Warna route (routeColor)" value={settings.mapRouteColor} onChange={(value) => set("mapRouteColor", value)} fallback="#2563eb" />
                    <SliderField label="Ketebalan route (routeWidth)" value={settings.mapRouteWidth ?? 4} onChange={(value) => set("mapRouteWidth", value)} min={1} max={10} suffix="px" />
                    <Toggle label="Fit bounds otomatis (fitBoundsOnDataChange)" checked={settings.mapFitBoundsOnDataChange ?? false} onChange={(value) => set("mapFitBoundsOnDataChange", value)} />
                </AccordionGroup>

                <AccordionGroup title="Map controls" defaultOpen>
                    <Toggle label="Pemilih gaya peta (showStyleControl)" checked={settings.mapShowStyleControl ?? true} onChange={(value) => set("mapShowStyleControl", value)} />
                    <Toggle label="Tombol lokasi terkini (showCurrentLocationControl)" checked={settings.mapShowCurrentLocationControl ?? true} onChange={(value) => set("mapShowCurrentLocationControl", value)} />
                    <Toggle label="Reset view (showResetControl)" checked={settings.mapShowResetControl ?? true} onChange={(value) => set("mapShowResetControl", value)} />
                    <Toggle label="Cluster toggle (showClusterControl)" checked={settings.mapShowClusterControl ?? true} onChange={(value) => set("mapShowClusterControl", value)} />
                    <Toggle label="Filter status (showStatusFilter)" checked={settings.mapShowStatusFilter ?? true} onChange={(value) => set("mapShowStatusFilter", value)} />
                    <Toggle label="Navigation control (showNavigationControl)" checked={settings.mapShowNavigationControl ?? true} onChange={(value) => set("mapShowNavigationControl", value)} />
                    <Toggle label="Compass control (showCompassControl)" checked={settings.mapShowCompassControl ?? true} onChange={(value) => set("mapShowCompassControl", value)} />
                    <Toggle label="Attribution sumber peta (showAttribution)" checked={settings.mapShowAttribution ?? true} onChange={(value) => set("mapShowAttribution", value)} />
                    <Toggle label="Jumlah lokasi tanpa koordinat (showNoLocationCount)" checked={settings.mapShowNoLocationCount ?? true} onChange={(value) => set("mapShowNoLocationCount", value)} />
                </AccordionGroup>
            </AdvancedPanel>
        );
    }

    if (selectedComponent === "Toolbar") {
        return (
            <AdvancedPanel>
                <AccordionGroup title="Visibilitas aksi" defaultOpen>
                    <Toggle label="Sorting (showSort)" checked={settings.toolbarShowSort ?? true} onChange={(value) => set("toolbarShowSort", value)} />
                    <Toggle label="Export (showExport)" checked={settings.toolbarShowExport ?? true} onChange={(value) => set("toolbarShowExport", value)} />
                    <Toggle label="Reset (showReset)" checked={settings.toolbarShowReset ?? true} onChange={(value) => set("toolbarShowReset", value)} />
                    <Toggle label="Zoom (showZoom)" checked={settings.toolbarShowZoom ?? true} onChange={(value) => set("toolbarShowZoom", value)} />
                    <Toggle label="Fullscreen (showFullscreen)" checked={settings.toolbarShowFullscreen ?? true} onChange={(value) => set("toolbarShowFullscreen", value)} />
                    <Toggle label="Aksi pilihan (showSelectionActions)" checked={settings.toolbarShowSelectionActions ?? true} onChange={(value) => set("toolbarShowSelectionActions", value)} />
                    <Toggle label="Column manager (showColumnManager)" checked={settings.toolbarShowColumnManager ?? true} onChange={(value) => set("toolbarShowColumnManager", value)} />
                    <Toggle label="More options (showMoreOptions)" checked={settings.toolbarShowMoreOptions ?? true} onChange={(value) => set("toolbarShowMoreOptions", value)} />
                </AccordionGroup>
                <AccordionGroup title="State preview">
                    <p className="col-span-full text-[11px] leading-5 text-neutral-500 dark:text-neutral-400">Nilai berikut hanya mengatur kondisi demo untuk memperlihatkan aksi Toolbar.</p>
                    <SliderField label="Item terpilih (selectedCount)" value={settings.toolbarSelectedCount ?? 2} onChange={(value) => set("toolbarSelectedCount", value)} min={0} max={8} suffix=" item" />
                    <Select label="Arah sorting (sortOrder)" value={settings.toolbarSortOrder ?? "desc"} onChange={(value) => set("toolbarSortOrder", value)} items={[{ value: "asc", label: "Menaik" }, { value: "desc", label: "Menurun" }]} />
                    <SliderField label="Zoom awal (zoomLevel)" value={settings.toolbarZoomLevel ?? 100} onChange={(value) => set("toolbarZoomLevel", value)} min={50} max={150} suffix="%" />
                </AccordionGroup>
            </AdvancedPanel>
        );
    }

    if (selectedComponent === "Filter") {
        return (
            <AdvancedPanel>
                <AccordionGroup title="Surface & Appearance" defaultOpen>
                    <Select
                        label="Variant"
                        value={settings.filterVariant ?? "auto"}
                        onChange={(value) => set("filterVariant", value)}
                        items={options.filterVariant}
                    />
                    <ColorField
                        label="Accent color"
                        value={settings.filterColor === "auto" ? "#2563eb" : settings.filterColor}
                        onChange={(value) => set("filterColor", value)}
                        fallback="#2563eb"
                    />
                    {(settings.filterVariant === "gradient" || settings.filterVariant === "duotone") && (
                        <div className="col-span-full">
                            <Select
                                label="Gradient direction"
                                value={settings.filterGradientDirection ?? "br"}
                                onChange={(value) => set("filterGradientDirection", value)}
                                items={options.filterGradientDirection}
                            />
                        </div>
                    )}
                    {settings.filterVariant === "3d" && (
                        <>
                            <Select
                                label="3D sides"
                                value={Array.isArray(settings.filterThreeDSides) ? settings.filterThreeDSides.join("-") : (settings.filterThreeDSides ?? "bottom")}
                                onChange={(value) => set("filterThreeDSides", String(value).split("-"))}
                                items={options.filterThreeDSides}
                            />
                            <SliderField
                                label="3D depth"
                                value={settings.filterThreeDDepth ?? 4}
                                onChange={(value) => set("filterThreeDDepth", value)}
                                min={1}
                                max={12}
                            />
                            <div className="col-span-full">
                                <Toggle
                                    label="3D top bevel highlight"
                                    checked={Boolean(settings.filterThreeDBevel)}
                                    onChange={(value) => set("filterThreeDBevel", value)}
                                />
                            </div>
                        </>
                    )}
                    <SliderField
                        label="Size"
                        value={settings.filterSize ?? 36}
                        onChange={(value) => set("filterSize", value)}
                        min={28}
                        max={48}
                    />
                    <SliderField
                        label="Radius"
                        value={settings.filterRadius ?? 7}
                        onChange={(value) => set("filterRadius", value)}
                        min={0}
                        max={24}
                    />
                </AccordionGroup>

                <AccordionGroup title="Trigger & Labels" defaultOpen>
                    <TextField
                        label="Trigger label (opsional)"
                        value={settings.filterTriggerLabel ?? ""}
                        onChange={(value) => set("filterTriggerLabel", value)}
                        placeholder="Kosongkan untuk ikon saja"
                    />
                    <Toggle
                        alignWithField
                        label="Tampilkan ikon filter (showIcon)"
                        checked={settings.filterShowIcon ?? true}
                        onChange={(value) => set("filterShowIcon", value)}
                    />
                    <Toggle
                        alignWithField
                        label="Tampilkan chevron (triggerIcon)"
                        checked={settings.filterTriggerIcon ?? false}
                        onChange={(value) => set("filterTriggerIcon", value)}
                    />
                    <TextField
                        label="Label tombol reset"
                        value={settings.filterResetLabel ?? "Reset filter"}
                        onChange={(value) => set("filterResetLabel", value)}
                        placeholder="Reset filter"
                    />
                    <TextField
                        label="Label hapus semua chip"
                        value={settings.filterClearAllLabel ?? "Hapus semua"}
                        onChange={(value) => set("filterClearAllLabel", value)}
                        placeholder="Hapus semua"
                    />
                    <TextField
                        label="Suffix jumlah aktif"
                        value={settings.filterActiveSuffix ?? "pilihan aktif"}
                        onChange={(value) => set("filterActiveSuffix", value)}
                        placeholder="pilihan aktif"
                    />
                </AccordionGroup>
            </AdvancedPanel>
        );
    }

    if (selectedComponent === "Pagination") {
        return (
            <AdvancedPanel>
                <AccordionGroup title="Shape & Colors" defaultOpen>
                    <SliderField
                        label="Radius tombol"
                        value={settings.paginationRadius ?? 6}
                        onChange={(value) => set("paginationRadius", value)}
                        min={0}
                        max={32}
                    />
                    <ColorField
                        label="Warna halaman aktif"
                        value={settings.paginationActiveColor}
                        onChange={(value) => set("paginationActiveColor", value)}
                        fallback="#62615c"
                    />
                    <ColorField
                        label="Warna teks halaman aktif"
                        value={settings.paginationActiveTextColor}
                        onChange={(value) => set("paginationActiveTextColor", value)}
                        fallback="#ffffff"
                    />
                    <ColorField
                        label="Warna border tombol"
                        value={settings.paginationBorderColor}
                        onChange={(value) => set("paginationBorderColor", value)}
                        fallback="#e2e8f0"
                    />
                    <ColorField
                        label="Background tombol"
                        value={settings.paginationBackgroundColor}
                        onChange={(value) => set("paginationBackgroundColor", value)}
                        fallback="#ffffff"
                    />
                    <ColorField
                        label="Warna teks & ikon"
                        value={settings.paginationTextColor}
                        onChange={(value) => set("paginationTextColor", value)}
                        fallback="#334155"
                    />
                    <ColorField
                        label="Warna hover"
                        value={settings.paginationHoverColor}
                        onChange={(value) => set("paginationHoverColor", value)}
                        fallback="#f8fafc"
                    />
                </AccordionGroup>
            </AdvancedPanel>
        );
    }

    if (selectedComponent === "Chart") {
        const chartType = settings.chartType ?? "line";
        const isAxisChart = !["pie", "donut"].includes(chartType);
        const isSeriesChart = ["line", "area", "bar", "composite", "radar", "scatter"].includes(chartType);
        const isCircularChart = ["pie", "donut"].includes(chartType);

        return (
            <AdvancedPanel>
                <AccordionGroup title="Display" defaultOpen>
                    <Group title="Display options">
                        <Toggle label="Tooltip" checked={settings.chartShowTooltip ?? true} onChange={(value) => set("chartShowTooltip", value)} />
                        {(isSeriesChart || isCircularChart) && (
                            <Toggle label="Legend" checked={settings.chartShowLegend ?? true} onChange={(value) => set("chartShowLegend", value)} />
                        )}
                        {chartType === "line" && (
                            <Toggle label="Show dots" checked={settings.chartWithDots ?? true} onChange={(value) => set("chartWithDots", value)} />
                        )}
                        {isAxisChart && (
                            <>
                                <Toggle label="X axis" checked={settings.chartShowXAxis ?? true} onChange={(value) => set("chartShowXAxis", value)} />
                                <Toggle label="Y axis" checked={settings.chartShowYAxis ?? true} onChange={(value) => set("chartShowYAxis", value)} />
                                <Toggle label="Grid" checked={settings.chartShowGrid ?? true} onChange={(value) => set("chartShowGrid", value)} />
                            </>
                        )}
                    </Group>
                    {isAxisChart && (
                        <Group title="Axis labels">
                            <label className="block w-full min-w-0 space-y-1.5">
                                <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">X axis label</span>
                                <Input
                                    value={chartType === "scatter"
                                        ? (settings.chartScatterXAxisLabel ?? "Age (years)")
                                        : (settings.chartXAxisLabel ?? "")}
                                    onChange={(event) => set(
                                        chartType === "scatter" ? "chartScatterXAxisLabel" : "chartXAxisLabel",
                                        event.currentTarget.value
                                    )}
                                    size="sm" radius={8} variant="auto" className="w-full"
                                />
                            </label>
                            <label className="block w-full min-w-0 space-y-1.5">
                                <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">Y axis label</span>
                                <Input
                                    value={chartType === "scatter"
                                        ? (settings.chartScatterYAxisLabel ?? "Height (cm)")
                                        : (settings.chartYAxisLabel ?? "")}
                                    onChange={(event) => set(
                                        chartType === "scatter" ? "chartScatterYAxisLabel" : "chartYAxisLabel",
                                        event.currentTarget.value
                                    )}
                                    size="sm" radius={8} variant="auto" className="w-full"
                                />
                            </label>
                        </Group>
                    )}
                </AccordionGroup>

                {(isSeriesChart || ["pie", "donut"].includes(chartType)) && (
                    <AccordionGroup title="Series colors">
                        {chartType === "bar" ? (
                            settings.chartBarMode === "default" ? (
                                <Group title="Warna series" columns="sm:grid-cols-3">
                                    <ColorField label="Serie1" value={settings.chartColor1} onChange={(value) => set("chartColor1", value)} fallback="#2563EB" />
                                    <ColorField label="Serie2" value={settings.chartColor2} onChange={(value) => set("chartColor2", value)} fallback="#E11D48" />
                                    <ColorField label="Serie3" value={settings.chartColor3} onChange={(value) => set("chartColor3", value)} fallback="#16A34A" />
                                    <ColorField label="Serie4" value={settings.chartColor4} onChange={(value) => set("chartColor4", value)} fallback="#F59E0B" />
                                    <ColorField label="Serie5" value={settings.chartColor5} onChange={(value) => set("chartColor5", value)} fallback="#8B5CF6" />
                                    <ColorField label="Serie6" value={settings.chartColor6} onChange={(value) => set("chartColor6", value)} fallback="#06B6D4" />
                                </Group>
                            ) : (
                                <>
                                    <Group title="Series group 1" columns="sm:grid-cols-3">
                                        <ColorField label="Serie1" value={settings.chartColor1} onChange={(value) => set("chartColor1", value)} fallback="#2563EB" />
                                        <ColorField label="Serie2" value={settings.chartColor2} onChange={(value) => set("chartColor2", value)} fallback="#E11D48" />
                                        <ColorField label="Serie3" value={settings.chartColor3} onChange={(value) => set("chartColor3", value)} fallback="#16A34A" />
                                    </Group>
                                    <Group title="Series group 2" columns="sm:grid-cols-3">
                                        <ColorField label="Serie4" value={settings.chartColor4} onChange={(value) => set("chartColor4", value)} fallback="#F59E0B" />
                                        <ColorField label="Serie5" value={settings.chartColor5} onChange={(value) => set("chartColor5", value)} fallback="#8B5CF6" />
                                        <ColorField label="Serie6" value={settings.chartColor6} onChange={(value) => set("chartColor6", value)} fallback="#06B6D4" />
                                    </Group>
                                </>
                            )
                        ) : chartType === "scatter" ? (
                            <Group title="Warna scatter series" columns="sm:grid-cols-2">
                                <ColorField label="Boys" value={settings.chartColor1} onChange={(value) => set("chartColor1", value)} fallback="#2563EB" />
                                <ColorField label="Girls" value={settings.chartColor2} onChange={(value) => set("chartColor2", value)} fallback="#E11D48" />
                            </Group>
                        ) : (
                            <Group title={["pie", "donut"].includes(chartType) ? "Warna segment" : "Warna series"}>
                                <ColorField label={["pie", "donut"].includes(chartType) ? "Segment 1 · Tersedia" : "Series 1 · Perangkat"} value={settings.chartColor1} onChange={(value) => set("chartColor1", value)} fallback="#2563EB" />
                                <ColorField label={["pie", "donut"].includes(chartType) ? "Segment 2 · Dipinjam" : "Series 2 · Material"} value={settings.chartColor2} onChange={(value) => set("chartColor2", value)} fallback="#E11D48" />
                                <ColorField label={["pie", "donut"].includes(chartType) ? "Segment 3 · Perbaikan" : "Series 3 · Layanan"} value={settings.chartColor3} onChange={(value) => set("chartColor3", value)} fallback="#16A34A" />
                            </Group>
                        )}
                        <Group title="Chart surface">
                            <ColorField label="Grid color" value={settings.chartGridColor} onChange={(value) => set("chartGridColor", value)} fallback="#64748B" />
                            <ColorField label="Text color" value={settings.chartTextColor} onChange={(value) => set("chartTextColor", value)} fallback="#64748B" />
                        </Group>
                    </AccordionGroup>
                )}

                {["pie", "donut"].includes(chartType) && (
                    <AccordionGroup title="Labels & segments" defaultOpen>
                        <Group title="Labels">
                            <Toggle label="Show labels" checked={settings.chartShowLabels ?? true} onChange={(value) => set("chartShowLabels", value)} />
                            <Toggle label="Show label lines" checked={settings.chartShowLabelsLine ?? true} onChange={(value) => set("chartShowLabelsLine", value)} />
                            <Select label="Label position" value={settings.chartLabelsPosition ?? "outside"} onChange={(value) => set("chartLabelsPosition", value)} items={chartLabelPositionOptions} />
                            <Select label="Label type" value={settings.chartLabelsType ?? "value"} onChange={(value) => set("chartLabelsType", value)} items={chartLabelTypeOptions} />
                            <Select label="Chart style" value={settings.chartCircularStyle ?? "flat"} onChange={(value) => set("chartCircularStyle", value)} items={chartCircularStyleOptions} />
                            {settings.chartCircularStyle === "3d" && (
                                <>
                                    <SliderField label="Ketebalan badan" value={settings.chartCircularDepth ?? 34} onChange={(value) => set("chartCircularDepth", value)} min={10} max={72} />
                                    <SliderField label="Lebar badan" value={settings.chartCircularWidth ?? 100} onChange={(value) => set("chartCircularWidth", value)} min={65} max={135} suffix="%" />
                                    <SliderField label="Tinggi permukaan" value={settings.chartCircularHeight ?? 58} onChange={(value) => set("chartCircularHeight", value)} min={32} max={92} suffix="%" />
                                </>
                            )}
                        </Group>
                        <Group title="Chart size">
                            {chartType === "donut" ? (
                                <>
                                    <SliderField label="Size" value={settings.chartDonutSize ?? 220} onChange={(value) => set("chartDonutSize", value)} min={140} max={360} />
                                    <SliderField label="Thickness" value={settings.chartDonutThickness ?? 28} onChange={(value) => set("chartDonutThickness", value)} min={8} max={64} />
                                </>
                            ) : (
                                <SliderField label="Size" value={settings.chartPieSize ?? 220} onChange={(value) => set("chartPieSize", value)} min={140} max={360} />
                            )}
                        </Group>
                    </AccordionGroup>
                )}

                {["line", "area", "bar", "composite", "scatter"].includes(chartType) && (
                    <AccordionGroup title="Chart specific" defaultOpen>
                        {chartType === "line" && (
                            <Group title="Line">
                                <Select label="Curve type" value={settings.chartCurveType ?? "monotone"} onChange={(value) => set("chartCurveType", value)} items={chartCurveOptions} />
                            </Group>
                        )}
                        {chartType === "area" && (
                            <Group title="Area">
                                <Select label="Area type" value={settings.chartAreaType ?? "default"} onChange={(value) => set("chartAreaType", value)} items={chartStackOptions} />
                                <Select label="Curve type" value={settings.chartCurveType ?? "monotone"} onChange={(value) => set("chartCurveType", value)} items={chartCurveOptions} />
                            </Group>
                        )}
                        {chartType === "bar" && (
                            <>
                                <Group title="Bar chart mode">
                                    <Select label="Mode" value={settings.chartBarMode ?? "combined"} onChange={(value) => set("chartBarMode", value)} items={chartBarModeOptions} />
                                </Group>
                                {settings.chartBarMode === "default" ? (
                                    <Group title="Bar" columns="sm:grid-cols-2">
                                        <Select label="Bar type" value={settings.chartBarType ?? "default"} onChange={(value) => set("chartBarType", value)} items={chartStackOptions} />
                                        <Select label="Orientation" value={settings.chartBarOrientation ?? "vertical"} onChange={(value) => set("chartBarOrientation", value)} items={chartOrientationOptions} />
                                    </Group>
                                ) : (
                                    <>
                                        <Group title="Series group 1" columns="sm:grid-cols-2">
                                            <Select label="Group type" value={settings.chartBarGroup1Type ?? "stacked"} onChange={(value) => set("chartBarGroup1Type", value)} items={chartStackOptions} />
                                            <p className="col-span-full text-[11px] leading-5 text-neutral-500 dark:text-neutral-400">Group 1 berisi Serie1–Serie3 dan menjadi layer utama.</p>
                                        </Group>
                                        <Group title="Series group 2" columns="sm:grid-cols-2">
                                            <Select label="Group type" value={settings.chartBarGroup2Type ?? "default"} onChange={(value) => set("chartBarGroup2Type", value)} items={chartStackOptions} />
                                            <p className="col-span-full text-[11px] leading-5 text-neutral-500 dark:text-neutral-400">Group 2 berisi Serie4–Serie6 dan ditampilkan sebagai layer pembanding yang lebih kecil.</p>
                                        </Group>
                                        <Group title="Orientation">
                                            <Select label="Orientation" value={settings.chartBarOrientation ?? "vertical"} onChange={(value) => set("chartBarOrientation", value)} items={chartOrientationOptions} />
                                        </Group>
                                    </>
                                )}
                            </>
                        )}
                        {chartType === "composite" && (
                            <>
                                {chartCompositeSeriesDefinitions.map(({ id, label }) => (
                                    <Group key={id} title={label}>
                                        <Select label="Visual type" value={settings[`chartCompositeSeries${id}Type`] ?? "bar"} onChange={(value) => set(`chartCompositeSeries${id}Type`, value)} items={chartCompositeTypeOptions} />
                                    </Group>
                                ))}
                            </>
                        )}
                        {chartType === "scatter" && (
                            <Group title="Scatter symbols">
                                <Select label="Boys symbol" value={settings.chartScatterSeries1Symbol ?? "circle"} onChange={(value) => set("chartScatterSeries1Symbol", value)} items={chartScatterSymbolOptions} />
                                <Select label="Girls symbol" value={settings.chartScatterSeries2Symbol ?? "diamond"} onChange={(value) => set("chartScatterSeries2Symbol", value)} items={chartScatterSymbolOptions} />
                            </Group>
                        )}
                    </AccordionGroup>
                )}
            </AdvancedPanel>
        );
    }

    if (selectedComponent === "TabelPivot") {
        return (
            <AdvancedPanel>
                <AccordionGroup title="Colors" defaultOpen>
                    <ColorField label="Header color" value={settings.tableHeaderColor ?? ""} onChange={(value) => set("tableHeaderColor", value)} fallback="#092b5c" />
                    {settings.tableHeaderVariant === "gradient" && (
                        <ColorField label="Header gradient" value={settings.tableHeaderGradientTo ?? ""} onChange={(value) => set("tableHeaderGradientTo", value)} fallback="#0752c9" />
                    )}
                    <ColorField label="Header text" value={settings.tableHeaderTextColor ?? ""} onChange={(value) => set("tableHeaderTextColor", value)} fallback="#ffffff" />
                    <ColorField label="Row color" value={settings.tableRowColor ?? ""} onChange={(value) => set("tableRowColor", value)} fallback="#ffffff" />
                    <ColorField label="Striped row" value={settings.tableStripedRowColor ?? ""} onChange={(value) => set("tableStripedRowColor", value)} fallback="#f8fafc" />
                    <ColorField label="Hover color" value={settings.tableHoverColor ?? ""} onChange={(value) => set("tableHoverColor", value)} fallback="#f1f5f9" />
                    <ColorField label="Border color" value={settings.tableBorderColor ?? ""} onChange={(value) => set("tableBorderColor", value)} fallback="#e2e8f0" />
                    <ColorField label="Body text" value={settings.tableBodyTextColor ?? ""} onChange={(value) => set("tableBodyTextColor", value)} fallback="#334155" />
                </AccordionGroup>

                <AccordionGroup title="Surface labels">
                    <TextField label="Header label baris" value={settings.pivotRowLabelHeader ?? "Area / Site"} onChange={(value) => set("pivotRowLabelHeader", value)} />
                    <TextField label="Label grand total" value={settings.pivotGrandTotalLabel ?? "Grand Total"} onChange={(value) => set("pivotGrandTotalLabel", value)} />
                    <ColorField label="Grand total background" value={settings.pivotGrandTotalBackground ?? ""} onChange={(value) => set("pivotGrandTotalBackground", value)} fallback="#e2e8f0" />
                    <ColorField label="Grand total text" value={settings.pivotGrandTotalTextColor ?? ""} onChange={(value) => set("pivotGrandTotalTextColor", value)} fallback="#334155" />
                </AccordionGroup>

                <AccordionGroup title="Behavior">
                    <Toggle label="Expand semua secara default" checked={settings.pivotDefaultExpanded ?? false} onChange={(value) => set("pivotDefaultExpanded", value)} />
                    <Toggle label="Tampilkan kontrol expand/collapse" checked={settings.pivotShowExpandControls ?? true} onChange={(value) => set("pivotShowExpandControls", value)} />
                    <Toggle label="Sticky header" checked={settings.pivotStickyHeader ?? false} onChange={(value) => set("pivotStickyHeader", value)} />
                    <Toggle label="Tampilkan grand total" checked={settings.pivotShowGrandTotal ?? true} onChange={(value) => set("pivotShowGrandTotal", value)} />
                </AccordionGroup>
            </AdvancedPanel>
        );
    }

    return (
        <AdvancedPanel>
            <AccordionGroup title="Surface style">
                <Group title="Desain tabel">
                    <Select label="Variant tabel" value={["default", "striped", "minimal"].includes(settings.tableVariant) ? settings.tableVariant : "default"} onChange={(value) => set("tableVariant", value)} items={options.tableVariant} />
                    <SliderField label="Radius" value={settings.tableRadius} onChange={(value) => set("tableRadius", value)} min={0} max={28} />
                </Group>
                <Group title="Header">
                    <Select label="Desain header" value={["solid", "gradient"].includes(settings.tableHeaderVariant) ? settings.tableHeaderVariant : "solid"} onChange={(value) => set("tableHeaderVariant", value)} items={options.headerVariant} />
                    <ColorField label="Warna header" value={settings.tableHeaderColor} onChange={(value) => set("tableHeaderColor", value)} />
                    <ColorField label="Warna teks header" value={settings.tableHeaderTextColor} onChange={(value) => set("tableHeaderTextColor", value)} />
                    {settings.tableHeaderVariant === "gradient" && (
                        <ColorField label="Warna akhir gradient" value={settings.tableHeaderGradientTo} onChange={(value) => set("tableHeaderGradientTo", value)} />
                    )}
                </Group>
                <Group title="Warna tabel">
                    <ColorField label="Warna baris" value={settings.tableRowColor} onChange={(value) => set("tableRowColor", value)} />
                    <ColorField label="Warna baris selang-seling" value={settings.tableStripedRowColor} onChange={(value) => set("tableStripedRowColor", value)} />
                    <ColorField label="Warna hover" value={settings.tableHoverColor} onChange={(value) => set("tableHoverColor", value)} />
                    <ColorField label="Warna border" value={settings.tableBorderColor} onChange={(value) => set("tableBorderColor", value)} />
                </Group>
                <Group title="Teks & ukuran">
                    <ColorField label="Warna teks isi" value={settings.tableBodyTextColor} onChange={(value) => set("tableBodyTextColor", value)} />
                    <SliderField label="Ukuran font" value={settings.tableBodyFontSize} onChange={(value) => set("tableBodyFontSize", value)} min={10} max={20} />
                </Group>
                <Group title="Jarak & tinggi">
                    <SliderField label="Padding horizontal" value={settings.tableCellPaddingX} onChange={(value) => set("tableCellPaddingX", value)} min={0} max={32} />
                    <SliderField label="Padding vertikal" value={settings.tableCellPaddingY ?? 8} onChange={(value) => set("tableCellPaddingY", value)} min={0} max={24} />
                    <SliderField label="Tinggi baris" value={settings.tableRowHeight ?? 40} onChange={(value) => set("tableRowHeight", value)} min={28} max={100} />
                </Group>
            </AccordionGroup>

            <AccordionGroup title="Toolbar" defaultOpen>
                <Toggle label="Tampilkan toolbar" checked={settings.tableShowToolbar} onChange={(value) => set("tableShowToolbar", value)} />
                <Toggle label="Export data" checked={settings.tableEnableExport ?? true} onChange={(value) => set("tableEnableExport", value)} />
                <Toggle label="Zoom control" checked={settings.tableEnableZoom} onChange={(value) => set("tableEnableZoom", value)} />
                <Toggle label="Fullscreen" checked={settings.tableEnableFullscreen} onChange={(value) => set("tableEnableFullscreen", value)} />
            </AccordionGroup>

            <AccordionGroup title="Micro interaction">
                <Toggle label="Click to copy" checked={settings.tableEnableClickToCopy} onChange={(value) => set("tableEnableClickToCopy", value)} />
            </AccordionGroup>

            <AccordionGroup title="Pagination">
                <Toggle label="Aktifkan pagination" checked={settings.tableEnablePagination} onChange={(value) => set("tableEnablePagination", value)} />
                {settings.tableEnablePagination && (
                    <>
                        <Select label="Variant pagination" value={settings.tablePaginationVariant ?? "numbered"} onChange={(value) => set("tablePaginationVariant", value)} items={options.paginationVariant} />
                        <SliderField label="Radius tombol" value={settings.tablePaginationRadius ?? 6} onChange={(value) => set("tablePaginationRadius", value)} min={0} max={32} />
                        <ColorField label="Warna border tombol" value={settings.tablePaginationColor} onChange={(value) => set("tablePaginationColor", value)} fallback="#e2e8f0" />
                        <ColorField label="Background tombol" value={settings.tablePaginationBackgroundColor} onChange={(value) => set("tablePaginationBackgroundColor", value)} fallback="#ffffff" />
                        <ColorField label="Warna teks & ikon" value={settings.tablePaginationTextColor} onChange={(value) => set("tablePaginationTextColor", value)} fallback="#334155" />
                        <ColorField label="Warna hover" value={settings.tablePaginationHoverColor} onChange={(value) => set("tablePaginationHoverColor", value)} fallback="#f8fafc" />
                        <ColorField label="Warna halaman aktif" value={settings.tablePaginationActiveColor} onChange={(value) => set("tablePaginationActiveColor", value)} fallback="#62615c" />
                        <ColorField label="Warna teks halaman aktif" value={settings.tablePaginationActiveTextColor} onChange={(value) => set("tablePaginationActiveTextColor", value)} fallback="#ffffff" />
                    </>
                )}
            </AccordionGroup>

            <AccordionGroup title="Behavior">
                <Group title="Search & Filter">
                    <p className="col-span-full text-[11px] leading-5 text-neutral-500 dark:text-neutral-400">Search menggunakan komponen Search. Filter dibuka melalui tombol ikon dan menampilkan pilihan nilai sesuai data kolom.</p>
                    <Toggle label="Search global" checked={settings.tableEnableSearch} onChange={(value) => set("tableEnableSearch", value)} />
                    <Toggle label="Filter dropdown per kolom" checked={settings.tableEnableFiltering} onChange={(value) => set("tableEnableFiltering", value)} />
                    <Toggle label="Sorting kolom" checked={settings.tableEnableSorting} onChange={(value) => set("tableEnableSorting", value)} />
                </Group>
                <Group title="Column management">
                    <Toggle label="Column visibility" checked={settings.tableEnableColumnVisibility} onChange={(value) => set("tableEnableColumnVisibility", value)} />
                    <Toggle label="Column reordering" checked={settings.tableEnableColumnReordering} onChange={(value) => set("tableEnableColumnReordering", value)} />
                    <Toggle label="Column resizing" checked={settings.tableEnableColumnResizing} onChange={(value) => set("tableEnableColumnResizing", value)} />
                </Group>
            </AccordionGroup>
        </AdvancedPanel>
    );
}
