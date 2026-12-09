import React, { useEffect, useMemo, useState } from "react";
import Tabel from "@/components/gabungan/tables/Tabel";
import TabelPivot from "@/components/gabungan/tables/TabelPivot";
import Chart from "@/components/gabungan/charts/Chart";
import Filter from "@/components/gabungan/tables/filter";
import Pagination from "@/components/gabungan/tables/pagenation";
import Toolbar from "@/components/gabungan/tables/Toolbar";
import Map from "@/components/gabungan/maps/Map";

const SAMPLE_ROWS = [
    { id: 1, kode: "BRG-001", barang: "Radio Unit", kategori: "Perangkat", area: "Jakarta", site: "JKT-001", qty: 12, nilai: 1850000, status: "Tersedia" },
    { id: 2, kode: "BRG-002", barang: "Antenna", kategori: "Perangkat", area: "Jakarta", site: "JKT-002", qty: 8, nilai: 2400000, status: "Dipinjam" },
    { id: 3, kode: "BRG-003", barang: "Kabel Feeder", kategori: "Material", area: "Jakarta", site: "JKT-003", qty: 24, nilai: 450000, status: "Tersedia" },
    { id: 4, kode: "BRG-004", barang: "Bracket", kategori: "Material", area: "Bandung", site: "BDG-001", qty: 16, nilai: 325000, status: "Tersedia" },
    { id: 5, kode: "BRG-005", barang: "Rectifier", kategori: "Perangkat", area: "Bandung", site: "BDG-002", qty: 5, nilai: 5200000, status: "Perbaikan" },
    { id: 6, kode: "BRG-006", barang: "Grounding Kit", kategori: "Material", area: "Surabaya", site: "SBY-001", qty: 18, nilai: 680000, status: "Tersedia" },
    { id: 7, kode: "BRG-007", barang: "ODF", kategori: "Perangkat", area: "Surabaya", site: "SBY-002", qty: 7, nilai: 1250000, status: "Dipinjam" },
    { id: 8, kode: "BRG-008", barang: "Clamp", kategori: "Material", area: "Jakarta", site: "JKT-004", qty: 32, nilai: 95000, status: "Tersedia" },
    { id: 9, kode: "BRG-009", barang: "Battery", kategori: "Perangkat", area: "Bandung", site: "BDG-003", qty: 10, nilai: 3100000, status: "Tersedia" },
    { id: 10, kode: "BRG-010", barang: "Konektor", kategori: "Material", area: "Surabaya", site: "SBY-003", qty: 40, nilai: 75000, status: "Tersedia" },
    { id: 11, kode: "BRG-011", barang: "ODU", kategori: "Perangkat", area: "Jakarta", site: "JKT-005", qty: 4, nilai: 4650000, status: "Perbaikan" },
    { id: 12, kode: "BRG-012", barang: "Cable Tray", kategori: "Material", area: "Bandung", site: "BDG-004", qty: 14, nilai: 275000, status: "Tersedia" },
];

const SITE_COORDINATES = {
    "JKT-001": { label: "Site Gambir", latitude: -6.1754, longitude: 106.8272, is_origin: true },
    "JKT-002": { label: "Site Sudirman", latitude: -6.2088, longitude: 106.8226 },
    "JKT-003": { label: "Site Grogol", latitude: -6.1683, longitude: 106.7888 },
    "JKT-004": { label: "Site Cawang", latitude: -6.2450, longitude: 106.8704 },
    "JKT-005": { label: "Site Kelapa Gading", latitude: -6.1585, longitude: 106.9052, statusOverride: "ISSUE" },

    "BDG-001": { label: "Site Dago", latitude: -6.8915, longitude: 107.6107 },
    "BDG-002": { label: "Site Asia Afrika", latitude: -6.9218, longitude: 107.6071 },
    "BDG-003": { label: "Site Buah Batu", latitude: -6.9475, longitude: 107.6382 },
    "BDG-004": { label: "Site Cimahi", latitude: -6.8842, longitude: 107.5425 },

    "SBY-001": { label: "Site Tunjungan", latitude: -7.2575, longitude: 112.7378, is_destination: true },
    "SBY-002": { label: "Site Gubeng", latitude: -7.2654, longitude: 112.7521 },
    "SBY-003": { label: "Site Rungkut", latitude: -7.3182, longitude: 112.7694 },
};

const ROW_STATUS_TO_MAP_STATUS = {
    Tersedia: "ACTIVE",
    Dipinjam: "INACTIVE",
    Perbaikan: "MAINTENANCE",
};

const PREVIEW_MAPPED_LOCATIONS = ["Jakarta", "Bandung", "Surabaya"].flatMap((areaName) =>
    SAMPLE_ROWS.filter((row) => row.area === areaName).map((row) => {
        const coord = SITE_COORDINATES[row.site] || {};
        return {
            id: row.id,
            kode: row.kode,
            barang: row.barang,
            kategori: row.kategori,
            qty: row.qty,
            name: `${row.barang} — ${coord.label || row.site}`,
            site: row.site,
            area: row.area,
            status: coord.statusOverride || ROW_STATUS_TO_MAP_STATUS[row.status] || "ACTIVE",
            latitude: coord.latitude ?? null,
            longitude: coord.longitude ?? null,
            ...(coord.is_origin ? { is_origin: true } : {}),
            ...(coord.is_destination ? { is_destination: true } : {}),
        };
    })
);

const MAP_SAMPLE_LOCATIONS = [
    ...PREVIEW_MAPPED_LOCATIONS,
    { id: 13, kode: "BRG-013", barang: "Transceiver", kategori: "Perangkat", qty: 6, name: "Transceiver — Site Simpang Lima", site: "SMG-001", area: "Semarang", status: "MAINTENANCE", latitude: -6.9904, longitude: 110.4229 },
    { id: 14, kode: "BRG-014", barang: "Repeater", kategori: "Perangkat", qty: 9, name: "Repeater — Site Banyumanik", site: "SMG-002", area: "Semarang", status: "ACTIVE", latitude: -7.0568, longitude: 110.4294 },
    { id: 15, kode: "BRG-015", barang: "Node B", kategori: "Perangkat", qty: 11, name: "Node B — Site Malioboro", site: "YGY-001", area: "Yogyakarta", status: "ACTIVE", latitude: -7.7926, longitude: 110.3658 },
    { id: 16, kode: "BRG-016", barang: "Antenna Sector", kategori: "Perangkat", qty: 7, name: "Antenna Sector — Site Sleman", site: "YGY-002", area: "Yogyakarta", status: "ISSUE", latitude: -7.7470, longitude: 110.3752 },
    { id: 17, kode: "BRG-017", barang: "Unit Gudang", kategori: "Perangkat", qty: 3, name: "Lokasi belum terdaftar", site: "—", area: "—", status: "INACTIVE", latitude: null, longitude: null },
];

const MAP_STATUS_CONFIG = {
    ACTIVE: { label: "Aktif", color: "#16a34a", bg: "rgba(22,163,74,0.16)" },
    INACTIVE: { label: "Tidak Aktif", color: "#64748b", bg: "rgba(100,116,139,0.16)" },
    MAINTENANCE: { label: "Maintenance", color: "#d97706", bg: "rgba(217,119,6,0.16)" },
    ISSUE: { label: "Gangguan", color: "#dc2626", bg: "rgba(220,38,38,0.16)" },
};

const MAP_CENTER_PRESETS = {
    indonesia: [117.8888, -2.4833],
    java: [110.15, -7.0],
    jakarta: [106.8272, -6.1754],
    bandung: [107.6191, -6.9175],
    surabaya: [112.7521, -7.2575],
};

const TABLE_COLUMNS = [
    { id: "kode", accessorKey: "kode", label: "Kode", width: 110 },
    { id: "barang", accessorKey: "barang", label: "Nama barang", width: 180 },
    { id: "kategori", accessorKey: "kategori", label: "Kategori", width: 120 },
    { id: "area", accessorKey: "area", label: "Area", width: 110 },
    { id: "qty", accessorKey: "qty", label: "Qty", width: 80, align: "left" },
    { id: "status", accessorKey: "status", label: "Status", width: 120 },
];

const FILTER_DEFINITIONS = [
    {
        id: "kategori",
        label: "Kategori",
        multiple: true,
        options: [
            { value: "Perangkat", label: "Perangkat" },
            { value: "Material", label: "Material" },
            { value: "Aksesoris", label: "Aksesoris" },
            { value: "Layanan", label: "Layanan" },
        ],
    },
    {
        id: "area",
        label: "Area",
        multiple: true,
        options: [
            { value: "Jakarta", label: "Jakarta" },
            { value: "Bandung", label: "Bandung" },
            { value: "Surabaya", label: "Surabaya" },
            { value: "Medan", label: "Medan" },
            { value: "Makassar", label: "Makassar" },
            { value: "Semarang", label: "Semarang" },
        ],
    },
    {
        id: "status",
        label: "Status",
        multiple: false,
        options: [
            { value: "Tersedia", label: "Tersedia" },
            { value: "Dipinjam", label: "Dipinjam" },
            { value: "Perbaikan", label: "Perbaikan" },
        ],
    },
    {
        id: "tanggal",
        type: "dateRange",
        label: "Rentang tanggal",
        mode: "between",
        placeholder: "Pilih rentang tanggal",
    },
    {
        id: "kondisi",
        label: "Kondisi",
        multiple: true,
        options: [
            { value: "Baru", label: "Baru" },
            { value: "Baik", label: "Baik" },
            { value: "Perlu Cek", label: "Perlu Cek" },
        ],
    },
];

const INITIAL_FILTER_VALUES = {
    kategori: ["Perangkat"],
    area: ["Jakarta"],
    status: "",
    tanggal: { startDate: "", endDate: "" },
    kondisi: [],
};

function FilterPreview({ settings }) {
    const [filterValues, setFilterValues] = useState(INITIAL_FILTER_VALUES);

    const filterCount = Math.max(1, Math.min(5, Number(settings.filterCount ?? 4)));
    const filters = useMemo(
        () => FILTER_DEFINITIONS.slice(0, filterCount).map((item) => ({
            ...item,
            value: filterValues[item.id] ?? (item.multiple === false ? "" : []),
        })),
        [filterCount, filterValues]
    );

    const handleFilterChange = (id, nextValue) => {
        setFilterValues((current) => ({ ...current, [id]: nextValue }));
    };

    const handleClear = () => {
        setFilterValues({
            kategori: [],
            area: [],
            status: "",
            tanggal: { startDate: "", endDate: "" },
            kondisi: [],
        });
    };

    const hasCustomTriggerLabel = Boolean(String(settings.filterTriggerLabel ?? "").trim());

    return (
        <div className="flex w-full max-w-xl flex-col items-center justify-center gap-4 py-4">
            <Filter
                filters={filters}
                onFilterChange={handleFilterChange}
                onClear={handleClear}
                showActiveChips={settings.filterShowActiveChips ?? true}
                showActiveBadge={settings.filterShowActiveBadge ?? true}
                showFilterButton={settings.filterShowFilterButton ?? true}
                menuWidth={Number(settings.filterMenuWidth ?? 352)}
                columns={Number(settings.filterColumns ?? 2)}
                triggerLabel={hasCustomTriggerLabel ? settings.filterTriggerLabel : undefined}
                showIcon={settings.filterShowIcon ?? true}
                triggerIcon={settings.filterTriggerIcon ?? false}
                variant={settings.filterVariant ?? "auto"}
                gradientDirection={settings.filterGradientDirection ?? "br"}
                threeDSides={settings.filterThreeDSides ?? ["bottom"]}
                threeDDepth={Number(settings.filterThreeDDepth ?? 4)}
                threeDBevel={Boolean(settings.filterThreeDBevel)}
                color={settings.filterColor || "auto"}
                size={Number(settings.filterSize ?? 36)}
                radius={Number(settings.filterRadius ?? 7)}
                triggerClassName=""
                labels={{
                    filterButton: settings.filterButtonLabel || "Filter",
                    reset: settings.filterResetLabel || "Reset filter",
                    clearAll: settings.filterClearAllLabel || "Hapus semua",
                    activeSuffix: settings.filterActiveSuffix || "pilihan aktif",
                }}
            />
        </div>
    );
}

function PaginationPreview({ settings }) {
    const totalRows = Math.max(0, Number(settings.paginationTotalRows ?? 120));
    const configuredPageSize = Math.max(1, Number(settings.paginationPageSize ?? 10));
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(configuredPageSize);

    useEffect(() => {
        setPageSize(configuredPageSize);
    }, [configuredPageSize]);

    const pageCount = Math.max(1, Math.ceil(totalRows / Math.max(1, pageSize)));
    const safePageIndex = Math.min(pageIndex, pageCount - 1);

    useEffect(() => {
        if (pageIndex !== safePageIndex) {
            setPageIndex(safePageIndex);
        }
    }, [pageIndex, safePageIndex]);

    const handlePageSizeChange = (nextSize) => {
        const normalized = Math.max(1, Number(nextSize) || 10);
        setPageSize(normalized);
        setPageIndex(0);
    };

    return (
        <div className="w-full max-w-3xl">
            <Pagination
                pageIndex={safePageIndex}
                pageSize={pageSize}
                pageCount={pageCount}
                totalRows={totalRows}
                onPageChange={setPageIndex}
                onPageSizeChange={handlePageSizeChange}
                disabled={Boolean(settings.paginationDisabled ?? false)}
                showPageSize={settings.paginationShowPageSize ?? true}
                showSummary={settings.paginationShowSummary ?? true}
                variant={settings.paginationVariant ?? "numbered"}
                radius={Number(settings.paginationRadius ?? 6)}
                borderColor={settings.paginationBorderColor || ""}
                backgroundColor={settings.paginationBackgroundColor || ""}
                textColor={settings.paginationTextColor || ""}
                hoverColor={settings.paginationHoverColor || ""}
                activeColor={settings.paginationActiveColor || "#62615c"}
                activeTextColor={settings.paginationActiveTextColor || "#ffffff"}
            />
        </div>
    );
}

const formatCurrency = value => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

function exportTableCsv(rows, columns) {
    const escapeCsv = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const header = columns.map(column => escapeCsv(column.label));
    const body = rows.map(row => columns.map(column => escapeCsv(row[column.accessorKey])).join(","));
    const csv = [header.join(","), ...body].join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "contoh-data-tabel.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function ToolbarPreview({ settings }) {
    const [sortOrder, setSortOrder] = useState(settings.toolbarSortOrder ?? "desc");
    const [selectedCount, setSelectedCount] = useState(Number(settings.toolbarSelectedCount ?? 2));
    const [zoomLevel, setZoomLevel] = useState(Number(settings.toolbarZoomLevel ?? 100));
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [feedback, setFeedback] = useState("");
    const toolbarColumns = [
        { id: "columnA", accessorKey: "columnA", label: "Kolom A" },
        { id: "columnB", accessorKey: "columnB", label: "Kolom B" },
        { id: "columnC", accessorKey: "columnC", label: "Kolom C" },
        { id: "columnD", accessorKey: "columnD", label: "Kolom D" },
    ];
    const defaultToolbarColumnOrder = toolbarColumns.map((column) => column.id);
    const [columnVisibility, setColumnVisibility] = useState(() => Object.fromEntries(defaultToolbarColumnOrder.map((id) => [id, true])));
    const [columnOrder, setColumnOrder] = useState(defaultToolbarColumnOrder);

    useEffect(() => setSortOrder(settings.toolbarSortOrder ?? "desc"), [settings.toolbarSortOrder]);
    useEffect(() => setSelectedCount(Number(settings.toolbarSelectedCount ?? 2)), [settings.toolbarSelectedCount]);
    useEffect(() => setZoomLevel(Number(settings.toolbarZoomLevel ?? 100)), [settings.toolbarZoomLevel]);

    const resetToolbar = () => {
        setSortOrder(settings.toolbarSortOrder ?? "desc");
        setSelectedCount(Number(settings.toolbarSelectedCount ?? 2));
        setZoomLevel(Number(settings.toolbarZoomLevel ?? 100));
        setIsFullscreen(false);
        setFeedback("Toolbar berhasil di-reset (demo)");
    };

    const handleDeleteSelected = () => {
        setSelectedCount(0);
        setFeedback("Item terpilih berhasil dihapus (demo)");
    };

    const handleEditSelected = () => {
        setFeedback("Aksi edit data terpilih dijalankan (demo)");
    };

    const handleCancelSelected = () => {
        setSelectedCount(0);
        setFeedback("Pilihan dibatalkan (demo)");
    };

    const handleColumnVisibility = (columnId, visible) => {
        setColumnVisibility((current) => ({ ...current, [String(columnId)]: Boolean(visible) }));
    };

    const handleColumnReorder = (sourceId, targetId) => {
        setColumnOrder((current) => {
            const next = [...current];
            const from = next.indexOf(String(sourceId));
            const to = next.indexOf(String(targetId));
            if (from < 0 || to < 0 || from === to) return current;
            const [moved] = next.splice(from, 1);
            next.splice(to, 0, moved);
            return next;
        });
    };

    const resetColumns = () => {
        setColumnVisibility(Object.fromEntries(defaultToolbarColumnOrder.map((id) => [id, true])));
        setColumnOrder(defaultToolbarColumnOrder);
        setFeedback("Pengaturan kolom dikembalikan (demo)");
    };

    return (
        <div className="flex w-full min-w-0 max-w-5xl flex-col gap-3">
            <Toolbar
                variant={settings.toolbarVariant ?? "default"}
                align={settings.toolbarAlign ?? "left"}
                showDivider={settings.toolbarShowDivider ?? true}
                showSort={settings.toolbarShowSort ?? true}
                showMoreOptions={settings.toolbarShowMoreOptions ?? true}
                sortOrder={sortOrder}
                onToggleSort={() => setSortOrder((current) => current === "asc" ? "desc" : "asc")}
                showExport={settings.toolbarShowExport ?? true}
                onExport={() => setFeedback("Export berhasil dijalankan (demo)")}
                showReset={settings.toolbarShowReset ?? true}
                onReset={resetToolbar}
                showZoom={settings.toolbarShowZoom ?? true}
                zoomLevel={zoomLevel}
                onZoomIn={() => setZoomLevel((current) => Math.min(150, current + 10))}
                onZoomOut={() => setZoomLevel((current) => Math.max(50, current - 10))}
                onResetZoom={() => setZoomLevel(100)}
                onFitZoom={() => setZoomLevel(100)}
                showFullscreen={settings.toolbarShowFullscreen ?? true}
                isFullscreen={isFullscreen}
                onToggleFullscreen={() => setIsFullscreen((current) => !current)}
                showSelectionActions={settings.toolbarShowSelectionActions ?? true}
                selectedCount={selectedCount}
                onEditSelected={handleEditSelected}
                onDeleteSelected={handleDeleteSelected}
                onCancelSelected={handleCancelSelected}
                showColumnManager={settings.toolbarShowColumnManager ?? true}
                columns={toolbarColumns}
                columnVisibility={columnVisibility}
                onToggleColumn={handleColumnVisibility}
                columnOrder={columnOrder}
                onReorderColumn={handleColumnReorder}
                onResetColumns={resetColumns}
            />
            {feedback && (
                <div role="status" className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
                    {feedback}
                </div>
            )}
        </div>
    );
}

function TablePreview({ settings }) {
    const [selectedIds, setSelectedIds] = useState([]);
    const rows = useMemo(() => SAMPLE_ROWS.slice(0, settings.tableDataCount || 8), [settings.tableDataCount]);
    const toggleRow = id => setSelectedIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
    const toggleAll = (checked, visibleRows) => setSelectedIds(current => checked
        ? [...new Set([...current, ...visibleRows.map(row => row.id)])]
        : current.filter(id => !visibleRows.some(row => row.id === id)));

    return <div className="w-full min-w-0">
        <Tabel
            data={rows}
            columns={TABLE_COLUMNS}
            getItemId={row => row.id}
            getRowNumber={settings.tableShowRowNumber ? index => index + 1 : undefined}
            selectedIds={settings.tableEnableSelection ? selectedIds : []}
            onSelectRow={settings.tableEnableSelection ? toggleRow : undefined}
            onSelectAll={settings.tableEnableSelection ? toggleAll : undefined}
            enableSearch={Boolean(settings.tableEnableSearch)}
            enableFiltering={Boolean(settings.tableEnableFiltering)}
            enableSorting={Boolean(settings.tableEnableSorting)}
            enablePagination={settings.tableEnablePagination}
            enableColumnVisibility={settings.tableEnableColumnVisibility}
            enableColumnReordering={settings.tableEnableColumnReordering}
            enableColumnResizing={settings.tableEnableColumnResizing}
            enableClickToCopy={settings.tableEnableClickToCopy}
            enableFullscreen={settings.tableEnableFullscreen}
            pageSize={settings.tablePageSize}
            pageSizeOptions={[5, 10, 25]}
            showToolbar={settings.tableShowToolbar}
            zoomLevel={100}
            variant={["default", "striped", "minimal"].includes(settings.tableVariant) ? settings.tableVariant : "default"}
            headerVariant={settings.tableHeaderVariant === "gradient" ? "gradient" : "solid"}
            headerColor={settings.tableHeaderColor}
            headerGradientTo={settings.tableHeaderGradientTo}
            headerTextColor={settings.tableHeaderTextColor}
            rowColor={settings.tableRowColor}
            stripedRowColor={settings.tableStripedRowColor}
            hoverColor={settings.tableHoverColor}
            borderColor={settings.tableBorderColor}
            radius={settings.tableRadius}
            bodyTextColor={settings.tableBodyTextColor}
            bodyFontSize={settings.tableBodyFontSize}
            cellPaddingX={settings.tableCellPaddingX}
            cellPaddingY={settings.tableCellPaddingY}
            rowHeight={settings.tableRowHeight}
            paginationRadius={settings.tablePaginationRadius}
            paginationColor={settings.tablePaginationColor}
            paginationBackgroundColor={settings.tablePaginationBackgroundColor}
            paginationTextColor={settings.tablePaginationTextColor}
            paginationHoverColor={settings.tablePaginationHoverColor}
            paginationVariant={settings.tablePaginationVariant ?? "numbered"}
            paginationActiveColor={settings.tablePaginationActiveColor}
            paginationActiveTextColor={settings.tablePaginationActiveTextColor}
            toolbarProps={{ variant: "compact", showReset: true, showZoom: settings.tableEnableZoom, showExport: settings.tableEnableExport ?? true, onExport: () => exportTableCsv(rows, TABLE_COLUMNS) }}
            emptyMessage="Tidak ada data yang cocok."
        />
    </div>;
}

function PivotPreview({ settings }) {
    const levels = [
        { key: "area", label: "Area", type: "group" },
        { key: "site", label: "Site", type: "group" },
        { key: "kategori", label: "Kategori", type: "group" },
    ].slice(0, Math.max(1, Math.min(3, Number(settings.pivotLevelCount) || 2)));
    const valueColumns = [
        { key: "qty", label: "Total Qty", getValue: row => row.qty, aggregate: settings.pivotAggregate, format: "number", align: "right" },
        { key: "nilai", label: "Nilai Aset", getValue: row => row.qty * row.nilai, aggregate: "sum", format: formatCurrency, align: "right" },
    ];

    return <div className="w-full min-w-0">
        <TabelPivot
            data={SAMPLE_ROWS}
            levels={levels}
            valueColumns={valueColumns}
            rowLabelHeader={settings.pivotRowLabelHeader}
            grandTotalLabel={settings.pivotGrandTotalLabel}
            defaultExpanded={settings.pivotDefaultExpanded}
            showGrandTotal={settings.pivotShowGrandTotal}
            indentation={settings.pivotIndentation}
            labelColumnWidth={settings.pivotLabelWidth}
            variant={["default", "striped", "minimal"].includes(settings.tableVariant) ? settings.tableVariant : "default"}
            headerVariant={settings.tableHeaderVariant === "gradient" ? "gradient" : "solid"}
            headerColor={settings.tableHeaderColor === "#092b5c" ? "" : (settings.tableHeaderColor ?? "")}
            headerGradientTo={settings.tableHeaderGradientTo ?? ""}
            headerTextColor={settings.tableHeaderTextColor === "#ffffff" ? "" : (settings.tableHeaderTextColor ?? "")}
            rowColor={settings.tableRowColor ?? ""}
            stripedRowColor={settings.tableStripedRowColor ?? ""}
            hoverColor={settings.tableHoverColor ?? ""}
            borderColor={settings.tableBorderColor ?? ""}
            radius={settings.tableRadius ?? 12}
            bodyTextColor={settings.tableBodyTextColor ?? ""}
            bodyFontSize={settings.tableBodyFontSize ?? 12}
            cellPaddingX={settings.tableCellPaddingX ?? 12}
            cellPaddingY={settings.tableCellPaddingY ?? 10}
            rowHeight={settings.tableRowHeight ?? null}
            stickyHeader={settings.pivotStickyHeader ?? false}
            showExpandControls={settings.pivotShowExpandControls ?? true}
            grandTotalBackground={settings.pivotGrandTotalBackground ?? ""}
            grandTotalTextColor={settings.pivotGrandTotalTextColor ?? ""}
        />
    </div>;
}

const CHART_TREND_DATA = [
    { month: "Jan", Perangkat: 34, Material: 22, Layanan: 15 },
    { month: "Feb", Perangkat: 42, Material: 27, Layanan: 19 },
    { month: "Mar", Perangkat: 38, Material: 31, Layanan: 22 },
    { month: "Apr", Perangkat: 55, Material: 35, Layanan: 25 },
    { month: "Mei", Perangkat: 49, Material: 41, Layanan: 29 },
    { month: "Jun", Perangkat: 68, Material: 46, Layanan: 33 },
];

const CHART_SERIES_FALLBACK_COLORS = ["#2563EB", "#E11D48", "#16A34A", "#F59E0B", "#8B5CF6", "#06B6D4"];

const CHART_BAR_GROUP_DATA = [
    { Position: 0, Serie1: 30, Serie2: 5, Serie3: 25, Serie4: 30, Serie5: 10, Serie6: 5 },
    { Position: 1, Serie1: 25, Serie2: 25, Serie3: 5, Serie4: 20, Serie5: 20, Serie6: 10 },
    { Position: 3, Serie1: 30, Serie2: 5, Serie3: 25, Serie4: 10, Serie5: 20, Serie6: 15 },
    { Position: 6, Serie1: 35, Serie2: 25, Serie3: 45, Serie4: 5, Serie5: 30, Serie6: 20 },
    { Position: 7, Serie1: 5, Serie2: 20, Serie3: 25, Serie4: 20, Serie5: 40, Serie6: 15 },
    { Position: 9, Serie1: 30, Serie2: 10, Serie3: 30, Serie4: 10, Serie5: 5, Serie6: 20 },
    { Position: 10, Serie1: 60, Serie2: 45, Serie3: 10, Serie4: 20, Serie5: 10, Serie6: 15 },
];

const CHART_SCATTER_AVERAGES = [
    { Age: 13, Male: 156.2, Female: 156.7 },
    { Age: 14, Male: 163.8, Female: 158.7 },
    { Age: 15, Male: 170.1, Female: 159.7 },
    { Age: 16, Male: 173.4, Female: 162.5 },
    { Age: 17, Male: 175.2, Female: 162.5 },
    { Age: 18, Male: 175.7, Female: 163.0 },
    { Age: 19, Male: 176.5, Female: 163.0 },
    { Age: 20, Male: 177.0, Female: 163.3 },
];

function createAdolescentScatterData() {
    let seed = 20261116;
    const random = () => {
        seed = (1664525 * seed + 1013904223) % 4294967296;
        return seed / 4294967296;
    };
    const maleData = [];
    const femaleData = [];

    for (let index = 0; index < 200; index += 1) {
        const gender = index % 2 === 0 ? "Male" : "Female";
        const age = Math.min(random() * 7 + 13, 20);
        const average = CHART_SCATTER_AVERAGES[Math.round(age) - 13]?.[gender] ?? 160;
        const height = Number((random() * 25 + average - 12.5).toFixed(1));
        const point = { Age: Number(age.toFixed(3)), Height: height };
        (gender === "Male" ? maleData : femaleData).push(point);
    }

    return { maleData, femaleData };
}

const CHART_SCATTER_DATA = createAdolescentScatterData();

function ChartPreview({ settings }) {
    const chartType = settings.chartType ?? "line";

    const series = Object.keys(CHART_TREND_DATA[0] ?? {})
        .filter((key) => key !== "month")
        .map((name, index) => ({
            name,
            label: name,
            color: settings[`chartColor${index + 1}`] || CHART_SERIES_FALLBACK_COLORS[index % CHART_SERIES_FALLBACK_COLORS.length],
        }));

    const pieData = [
        { name: "Tersedia", value: 64, color: settings.chartColor1 || "#2563EB" },
        { name: "Dipinjam", value: 23, color: settings.chartColor2 || "#E11D48" },
        { name: "Perbaikan", value: 13, color: settings.chartColor3 || "#16A34A" },
    ];

    let data = CHART_TREND_DATA;
    let chartDataKey = "month";
    let chartSeries = series;
    const chartProps = {
        h: Number(settings.chartHeight ?? 320),
        withTooltip: settings.chartShowTooltip ?? true,
    };

    if (["pie", "donut"].includes(chartType)) {
        data = pieData;
        chartSeries = [];
        chartDataKey = undefined;
        chartProps.size = chartType === "donut"
            ? Number(settings.chartDonutSize ?? 220)
            : Number(settings.chartPieSize ?? 220);
        chartProps.withLabels = settings.chartShowLabels ?? true;
        chartProps.withLabelsLine = settings.chartShowLabelsLine ?? true;
        chartProps.labelsPosition = settings.chartLabelsPosition ?? "outside";
        chartProps.labelsType = settings.chartLabelsType ?? "value";
        chartProps.withLegend = settings.chartShowLegend ?? true;
        chartProps.visualStyle = settings.chartCircularStyle ?? "flat";
        chartProps.depth = Number(settings.chartCircularDepth ?? 34);
        chartProps.bodyWidth = Number(settings.chartCircularWidth ?? 100);
        chartProps.bodyHeight = Number(settings.chartCircularHeight ?? 58);
        chartProps.strokeColor = "var(--background)";
        if (chartType === "donut") {
            chartProps.chartLabel = "Total";
            chartProps.centerValue = pieData.reduce((sum, item) => sum + item.value, 0);
            chartProps.thickness = Number(settings.chartDonutThickness ?? 28);
        }
    } else if (chartType === "scatter") {
        data = [
            {
                name: "Male",
                label: "Boys",
                gender: "Male",
                color: settings.chartColor1 || "#2563EB",
                symbolType: settings.chartScatterSeries1Symbol ?? "circle",
                symbolSize: 20,
                data: CHART_SCATTER_DATA.maleData,
            },
            {
                name: "Female",
                label: "Girls",
                gender: "Female",
                color: settings.chartColor2 || "#E11D48",
                symbolType: settings.chartScatterSeries2Symbol ?? "diamond",
                symbolSize: 20,
                data: CHART_SCATTER_DATA.femaleData,
            },
        ];
        chartSeries = [];
        chartDataKey = { x: "Age", y: "Height" };
        chartProps.withLegend = settings.chartShowLegend ?? true;
        chartProps.xAxisLabel = settings.chartScatterXAxisLabel ?? "Age (years)";
        chartProps.yAxisLabel = settings.chartScatterYAxisLabel ?? "Height (cm)";
        chartProps.withXAxis = settings.chartShowXAxis ?? true;
        chartProps.withYAxis = settings.chartShowYAxis ?? true;
        chartProps.gridAxis = settings.chartShowGrid === false ? "none" : "xy";
        chartProps.gridColor = settings.chartGridColor || undefined;
        chartProps.textColor = settings.chartTextColor || undefined;
        chartProps.xAxisProps = {
            domain: [13, 20],
            ticks: [13, 14, 15, 16, 17, 18, 19, 20],
            allowDataOverflow: true,
        };
        chartProps.yAxisProps = {
            domain: [140, 185],
            ticks: [140, 145, 150, 155, 160, 165, 170, 175, 180, 185],
            allowDataOverflow: true,
        };
        chartProps.unit = { y: "cm" };
        chartProps.tooltipAnimationDuration = 0;
        chartProps.strokeDasharray = "5 5";
    } else {
        chartProps.withLegend = settings.chartShowLegend ?? true;
        chartProps.withXAxis = settings.chartShowXAxis ?? true;
        chartProps.withYAxis = settings.chartShowYAxis ?? true;
        chartProps.gridAxis = settings.chartShowGrid === false ? "none" : "xy";
        chartProps.xAxisLabel = settings.chartXAxisLabel || "Bulan";
        chartProps.yAxisLabel = settings.chartYAxisLabel || "Jumlah";
        chartProps.gridColor = settings.chartGridColor || undefined;
        chartProps.textColor = settings.chartTextColor || undefined;

        if (chartType === "line") {
            chartProps.curveType = settings.chartCurveType ?? "monotone";
            chartProps.withDots = settings.chartWithDots ?? true;
        }

        if (chartType === "area") {
            chartProps.type = settings.chartAreaType ?? "default";
            chartProps.curveType = settings.chartCurveType ?? "monotone";
        }

        if (chartType === "bar") {
            data = CHART_BAR_GROUP_DATA;
            chartDataKey = "Position";
            chartSeries = [];
            const barSeries = Array.from({ length: 6 }, (_, index) => ({
                name: `Serie${index + 1}`,
                label: `Serie${index + 1}`,
                color: settings[`chartColor${index + 1}`] || CHART_SERIES_FALLBACK_COLORS[index],
            }));
            chartProps.mode = settings.chartBarMode ?? "combined";
            chartProps.type = settings.chartBarType ?? "default";
            chartProps.orientation = settings.chartBarOrientation ?? "vertical";
            const group1Type = settings.chartBarGroup1Type ?? "stacked";
            const group2Type = settings.chartBarGroup2Type ?? "default";
            chartProps.seriesGroups = [
                {
                    id: "group-1",
                    type: group1Type,
                    barSize: 42,
                    series: barSeries.slice(0, 3),
                },
                {
                    id: "group-2",
                    type: group2Type,
                    barSize: 12,
                    series: barSeries.slice(3, 6),
                },
            ];
        }

        if (chartType === "composite") {
            chartSeries = series.map((item, index) => ({
                ...item,
                type: settings[`chartCompositeSeries${index + 1}Type`] ?? "bar",
            }));
        }
    }

    return (
        <div className="w-full min-w-0">
            <Chart
                type={chartType}
                title={chartType === "scatter"
                    ? (settings.chartScatterTitle ?? "Height of 200 Random Adolescents")
                    : (settings.chartTitle ?? "Monitoring Barang")}
                description={chartType === "scatter"
                    ? (settings.chartScatterDescription ?? "Between ages 13 and 20")
                    : (settings.chartDescription ?? "")}
                data={data}
                card={settings.chartCard ?? true}
                emptyMessage="Belum ada data chart."
                chartProps={{
                    ...chartProps,
                    ...(chartDataKey !== undefined ? { dataKey: chartDataKey } : {}),
                    ...(chartSeries.length ? { series: chartSeries } : {}),
                }}
            />
        </div>
    );
}

function MapPreview({ settings = {}, updateSetting }) {
    const locations = useMemo(
        () => MAP_SAMPLE_LOCATIONS.slice(
            0,
            Math.max(1, Math.min(MAP_SAMPLE_LOCATIONS.length, Number(settings.mapDataCount) || MAP_SAMPLE_LOCATIONS.length))
        ),
        [settings.mapDataCount]
    );
    const center = MAP_CENTER_PRESETS[settings.mapCenter] || MAP_CENTER_PRESETS.java;

    const getPopupData = (item, lat, lng) => ({
        title: item?.name || "Detail Lokasi",
        details: [
            ...(item?.kode ? [{ label: "Kode", value: item.kode, isMonospace: true }] : []),
            ...(item?.kategori ? [{ label: "Kategori", value: item.kategori }] : []),
            { label: "Area", value: item?.area || "—" },
            { label: "Site", value: item?.site || "—", isMonospace: true },
            ...(item?.qty != null ? [{ label: "Qty", value: `${item.qty} unit` }] : []),
            { label: "Koordinat", value: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, isMonospace: true },
        ],
        statusText: MAP_STATUS_CONFIG[item?.status]?.label || item?.status || "UNKNOWN",
    });

    const handleCoordinatePicked = (target, coordinate) => {
        if (!updateSetting || !coordinate?.formatted) return;
        if (target === "origin") {
            updateSetting("mapRouteOrigin", coordinate.formatted);
        } else if (target === "destination") {
            updateSetting("mapRouteDestination", coordinate.formatted);
        }
        updateSetting("mapPickTarget", null);
    };

    return (
        <div className="w-full min-w-0">
            <Map
                data={locations}
                routeOrigin={settings.mapRouteOrigin ?? "-6.17540, 106.82720"}
                routeDestination={settings.mapRouteDestination ?? "-6.91750, 107.61910"}
                snapRouteToRoad={settings.mapSnapRouteToRoad ?? true}
                pickCoordinateTarget={settings.mapPickTarget ?? null}
                onCoordinatePicked={handleCoordinatePicked}
                center={center}
                zoom={Number(settings.mapZoom ?? 6)}
                height={Number(settings.mapHeight ?? 460)}
                mapStyle={settings.mapStyle ?? "dark"}
                markerShape={settings.mapMarkerShape ?? "dot"}
                statusConfig={MAP_STATUS_CONFIG}
                getPopupData={getPopupData}
                enableClustering={settings.mapEnableClustering ?? true}
                showMarkers={settings.mapShowMarkers ?? true}
                showPopups={settings.mapShowPopups ?? true}
                showRoute={settings.mapShowRoute ?? true}
                showTrackWaypoints={settings.mapShowTrackWaypoints ?? true}
                routeColor={settings.mapRouteColor || "#2563eb"}
                routeWidth={Number(settings.mapRouteWidth ?? 4)}
                fitBoundsOnDataChange={settings.mapFitBoundsOnDataChange ?? false}
                enableTrackingPlayback={settings.mapEnableTrackingPlayback ?? true}
                followTracker={settings.mapFollowTracker ?? false}
                showNavigationControl={settings.mapShowNavigationControl ?? true}
                showCompassControl={settings.mapShowCompassControl ?? true}
                showCurrentLocationControl={settings.mapShowCurrentLocationControl ?? true}
                showTrackingMenu={settings.mapShowTrackingMenu ?? true}
                showAttribution={settings.mapShowAttribution ?? true}
                showStyleControl={settings.mapShowStyleControl ?? true}
                showResetControl={settings.mapShowResetControl ?? true}
                showClusterControl={settings.mapShowClusterControl ?? true}
                showStatusFilter={settings.mapShowStatusFilter ?? true}
                showNoLocationCount={settings.mapShowNoLocationCount ?? true}
            />
        </div>
    );
}

export default function DataPreview({ name, settings, updateSetting }) {
    return (
        <div className="flex w-full min-w-0 justify-center">
            {name === "Map"
                ? <MapPreview settings={settings} updateSetting={updateSetting} />
                : name === "Toolbar"
                    ? <ToolbarPreview settings={settings} />
                    : name === "Filter"
                        ? <FilterPreview settings={settings} />
                        : name === "Pagination"
                            ? <PaginationPreview settings={settings} />
                            : name === "TabelPivot"
                                ? <PivotPreview settings={settings} />
                                : name === "Chart"
                                    ? <ChartPreview settings={settings} />
                                    : <TablePreview settings={settings} />}
        </div>
    );
}
