import React from "react";
import Input from "@/components/gabungan/inputs/Input";
import {
    options,
    chartTypeOptions,
    Select,
    Toggle,
    Group,
    SliderField,
} from "./ComponentLabDataControls";

export function ComponentLabDataBasicControls({ selectedComponent, settings, updateSetting }) {
    const set = updateSetting;

    if (selectedComponent === "Map") {
        return (
            <div className="col-span-full grid min-w-0 w-full grid-cols-1 gap-3">
                <Group title="Map viewport" columns="sm:grid-cols-2 lg:grid-cols-3">
                    <Select
                        label="Gaya peta (mapStyle)"
                        value={settings.mapStyle ?? "dark"}
                        onChange={(value) => set("mapStyle", value)}
                        items={options.mapStyle}
                    />
                    <Select
                        label="Fokus awal (center)"
                        value={settings.mapCenter ?? "java"}
                        onChange={(value) => set("mapCenter", value)}
                        items={options.mapCenter}
                    />
                    <Select
                        label="Jumlah lokasi contoh"
                        value={String(settings.mapDataCount ?? 17)}
                        onChange={(value) => set("mapDataCount", Number(value))}
                        items={options.mapDataCount}
                    />
                    <SliderField
                        label="Zoom awal (zoom)"
                        value={settings.mapZoom ?? 6}
                        onChange={(value) => set("mapZoom", value)}
                        min={3}
                        max={15}
                        step={0.5}
                        suffix="x"
                    />
                    <SliderField
                        label="Tinggi peta (height)"
                        value={settings.mapHeight ?? 460}
                        onChange={(value) => set("mapHeight", value)}
                        min={320}
                        max={640}
                        step={10}
                        suffix="px"
                    />
                </Group>
            </div>
        );
    }

    if (selectedComponent === "Toolbar") {
        return (
            <div className="col-span-full grid min-w-0 w-full grid-cols-1 gap-3">
                <Group title="Layout toolbar" columns="sm:grid-cols-2 lg:grid-cols-3">
                    <Select
                        label="Variant layout"
                        value={settings.toolbarVariant ?? "default"}
                        onChange={(value) => set("toolbarVariant", value)}
                        items={options.toolbarVariant}
                    />
                    <Select
                        label="Alignment toolbar"
                        value={settings.toolbarAlign ?? "left"}
                        onChange={(value) => set("toolbarAlign", value)}
                        items={options.toolbarAlign}
                    />
                    {settings.toolbarVariant === "plain" && (
                        <Toggle
                            label="Garis pemisah bawah (showDivider)"
                            checked={settings.toolbarShowDivider ?? true}
                            onChange={(value) => set("toolbarShowDivider", value)}
                        />
                    )}
                </Group>
            </div>
        );
    }

    if (selectedComponent === "Filter") {
        return (
            <div className="col-span-full grid min-w-0 w-full grid-cols-1 gap-3">
                <Group title="Struktur & tampilan filter" columns="sm:grid-cols-2 lg:grid-cols-3">
                    <Select
                        label="Jumlah grup filter"
                        value={settings.filterCount ?? 3}
                        onChange={(value) => set("filterCount", Number(value))}
                        items={options.filterCount}
                    />
                    <Select
                        label="Kolom grid popup"
                        value={settings.filterColumns ?? 2}
                        onChange={(value) => set("filterColumns", Number(value))}
                        items={options.filterColumns}
                    />
                    <SliderField
                        label="Lebar popup (menuWidth)"
                        value={settings.filterMenuWidth ?? 352}
                        onChange={(value) => set("filterMenuWidth", value)}
                        min={260}
                        max={540}
                    />
                    <Toggle
                        label="Tampilkan tombol filter (showFilterButton)"
                        checked={settings.filterShowFilterButton ?? true}
                        onChange={(value) => set("filterShowFilterButton", value)}
                    />
                    <Toggle
                        label="Tampilkan chip aktif (showActiveChips)"
                        checked={settings.filterShowActiveChips ?? true}
                        onChange={(value) => set("filterShowActiveChips", value)}
                    />
                    <Toggle
                        label="Tampilkan badge jumlah (showActiveBadge)"
                        checked={settings.filterShowActiveBadge ?? true}
                        onChange={(value) => set("filterShowActiveBadge", value)}
                    />
                </Group>
            </div>
        );
    }

    if (selectedComponent === "Pagination") {
        return (
            <div className="col-span-full grid min-w-0 w-full grid-cols-1 gap-3">
                <Group title="Struktur & data pagination" columns="sm:grid-cols-2 lg:grid-cols-3">
                    <Select
                        label="Variant pagination"
                        value={settings.paginationVariant ?? "numbered"}
                        onChange={(value) => set("paginationVariant", value)}
                        items={options.paginationVariant}
                    />
                    <Select
                        label="Baris per halaman (pageSize)"
                        value={settings.paginationPageSize ?? 10}
                        onChange={(value) => set("paginationPageSize", Number(value))}
                        items={options.paginationPageSize}
                    />
                    <SliderField
                        label="Total data (totalRows)"
                        value={settings.paginationTotalRows ?? 120}
                        onChange={(value) => set("paginationTotalRows", value)}
                        min={0}
                        max={500}
                        step={5}
                        suffix=" item"
                    />
                    <Toggle
                        label="Tampilkan input baris (showPageSize)"
                        checked={settings.paginationShowPageSize ?? true}
                        onChange={(value) => set("paginationShowPageSize", value)}
                    />
                    <Toggle
                        label="Tampilkan teks menampilkan data (showSummary)"
                        checked={settings.paginationShowSummary ?? true}
                        onChange={(value) => set("paginationShowSummary", value)}
                    />
                    <Toggle
                        label="Nonaktifkan kontrol (disabled)"
                        checked={settings.paginationDisabled ?? false}
                        onChange={(value) => set("paginationDisabled", value)}
                    />
                </Group>
            </div>
        );
    }

    if (selectedComponent === "Chart") {
        const chartType = settings.chartType ?? "line";

        return (
            <div className="col-span-full grid min-w-0 w-full grid-cols-1 gap-3">
                <Group title="Chart" columns="sm:grid-cols-2 lg:grid-cols-4">
                    <Select
                        label="Chart type"
                        value={settings.chartType ?? "line"}
                        onChange={(value) => set("chartType", value)}
                        items={chartTypeOptions}
                    />
                    <label className="block w-full min-w-0 space-y-1.5">
                        <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">Title</span>
                        <Input
                            value={chartType === "scatter"
                                ? (settings.chartScatterTitle ?? "Height of 200 Random Adolescents")
                                : (settings.chartTitle ?? "")}
                            onChange={(event) => set(
                                chartType === "scatter" ? "chartScatterTitle" : "chartTitle",
                                event.currentTarget.value
                            )}
                            size="sm"
                            radius={8}
                            variant="auto"
                            className="w-full"
                        />
                    </label>
                    <label className="block w-full min-w-0 space-y-1.5 lg:col-span-2">
                        <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">Description</span>
                        <Input
                            value={chartType === "scatter"
                                ? (settings.chartScatterDescription ?? "Between ages 13 and 20")
                                : (settings.chartDescription ?? "")}
                            onChange={(event) => set(
                                chartType === "scatter" ? "chartScatterDescription" : "chartDescription",
                                event.currentTarget.value
                            )}
                            size="sm"
                            radius={8}
                            variant="auto"
                            className="w-full"
                        />
                    </label>
                    <SliderField
                        label="Height"
                        value={settings.chartHeight ?? 320}
                        onChange={(value) => set("chartHeight", value)}
                        min={180}
                        max={520}
                    />
                    <Toggle
                        label="Card wrapper"
                        checked={settings.chartCard ?? true}
                        onChange={(value) => set("chartCard", value)}
                    />
                </Group>
            </div>
        );
    }

    if (selectedComponent === "TabelPivot") {
        return (
            <div className="col-span-full grid min-w-0 w-full grid-cols-1 gap-5">
                <Group title="Struktur pivot" columns="sm:grid-cols-2 lg:grid-cols-3">
                    <Select
                        label="Jumlah level grouping"
                        value={settings.pivotLevelCount ?? 2}
                        onChange={(value) => set("pivotLevelCount", Number(value))}
                        items={options.levels}
                    />
                    <Select
                        label="Metode agregasi"
                        value={settings.pivotAggregate ?? "sum"}
                        onChange={(value) => set("pivotAggregate", value)}
                        items={options.aggregate}
                    />
                </Group>

                <Group title="Appearance" columns="sm:grid-cols-2 lg:grid-cols-3">
                    <Select
                        label="Header variant"
                        value={settings.tableHeaderVariant === "gradient" ? "gradient" : "solid"}
                        onChange={(value) => set("tableHeaderVariant", value)}
                        items={options.headerVariant}
                    />
                    <Select
                        label="Row variant"
                        value={settings.pivotRowVariant ?? "default"}
                        onChange={(value) => set("pivotRowVariant", value)}
                        items={options.pivotRowVariant}
                    />
                    <SliderField label="Zoom" value={settings.pivotZoom ?? 95} onChange={(value) => set("pivotZoom", value)} min={70} max={130} suffix="%" />
                    <SliderField label="Indentasi" value={settings.pivotIndentation ?? 24} onChange={(value) => set("pivotIndentation", value)} min={12} max={40} />
                    <SliderField label="Lebar label" value={settings.pivotLabelWidth ?? 300} onChange={(value) => set("pivotLabelWidth", value)} min={180} max={520} />
                    <SliderField label="Ukuran font" value={settings.pivotFontSize ?? 12} onChange={(value) => set("pivotFontSize", value)} min={10} max={16} suffix="px" />
                    <SliderField label="Padding horizontal" value={settings.pivotCellPaddingX ?? 12} onChange={(value) => set("pivotCellPaddingX", value)} min={4} max={24} />
                    <SliderField label="Padding vertikal" value={settings.pivotCellPaddingY ?? 10} onChange={(value) => set("pivotCellPaddingY", value)} min={4} max={20} />
                    <SliderField label="Radius" value={settings.pivotRadius ?? 12} onChange={(value) => set("pivotRadius", value)} min={0} max={28} />
                </Group>
            </div>
        );
    }

    return (
        <div className="grid min-w-0 grid-cols-1 items-end gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <Select
                label="Jumlah data contoh"
                value={settings.tableDataCount}
                onChange={(value) => set("tableDataCount", Number(value))}
                items={options.rows}
            />
            <Toggle
                alignWithField
                label="Tampilkan nomor baris"
                checked={settings.tableShowRowNumber}
                onChange={(value) => set("tableShowRowNumber", value)}
            />
            <Toggle
                alignWithField
                label="Aktifkan pemilihan baris"
                checked={settings.tableEnableSelection}
                onChange={(value) => set("tableEnableSelection", value)}
            />
        </div>
    );
}


// Keep the existing ComponentLabControl import path working for advanced controls.
export { ComponentLabDataAdvancedControls } from "./ComponentLabDataControls";