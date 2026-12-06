import React, { useMemo, useState } from 'react';
import { BarChart as MantineBarChart } from '@mantine/charts';
import { ChartLegendLayout } from './ChartLegend';
import ChartTooltip from './ChartTooltip';
import Typography from '../dasar/Typography';

const FALLBACK_COLORS = ['#2563EB', '#E11D48', '#16A34A', '#F59E0B', '#8B5CF6', '#06B6D4'];
const VALID_BAR_TYPES = new Set(['default', 'stacked', 'percent']);
const toNumber = value => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};

const getSeriesKey = (groupId, item, index) => `${groupId}:${item?.name ?? item?.label ?? index}`;

function normalizeGroups(seriesGroups, fallbackSeries, fallbackType) {
    const source = Array.isArray(seriesGroups) && seriesGroups.length
        ? seriesGroups
        : (Array.isArray(fallbackSeries) && fallbackSeries.length
            ? [{ id: 'group-1', type: fallbackType, series: fallbackSeries }]
            : []);

    return source.slice(0, 2).map((group, groupIndex) => {
        const groupId = String(group?.id ?? `group-${groupIndex + 1}`);
        const type = VALID_BAR_TYPES.has(group?.type) ? group.type : 'default';
        const items = Array.isArray(group?.series) ? group.series : [];
        return {
            id: groupId,
            type,
            barSize: Number.isFinite(Number(group?.barSize)) ? Number(group.barSize) : (groupIndex === 0 ? 42 : 10),
            series: items
                .filter(item => item && typeof item.name === 'string' && item.name.trim())
                .map((item, index) => ({
                    ...item,
                    __legendKey: getSeriesKey(groupId, item, index),
                    __groupId: groupId,
                    __groupIndex: groupIndex,
                })),
        };
    });
}

function getGroupMaximum(data, group) {
    if (group.type === 'percent') return 1;
    return Math.max(0, ...(Array.isArray(data) ? data : []).map(row => {
        const values = group.series.map(item => Math.max(0, toNumber(row?.[item.name])));
        return group.type === 'stacked' ? values.reduce((sum, value) => sum + value, 0) : Math.max(0, ...values);
    }));
}

function getVisibleGroup(group, hiddenSeries) {
    return {
        ...group,
        series: group.series
            .filter(item => !hiddenSeries.has(item.__legendKey))
            .map(({ __legendKey, __groupId, __groupIndex, ...item }) => item),
    };
}

function buildTooltipItems(row, groups) {
    return groups.flatMap(group => group.series.map((item, index) => ({
        key: `${group.id}:${item.name}`,
        label: item.label ?? item.name ?? `Series ${index + 1}`,
        name: item.label ?? item.name ?? `Series ${index + 1}`,
        value: row?.[item.name],
        color: item.color ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
        unit: item.unit ?? '',
    })));
}

export default function BarChart({
    height = 520,
    h,
    data = [],
    dataKey,
    series = [],
    seriesGroups = [],
    withLegend,
    legendPosition = 'bottom',
    withTooltip = true,
    type = 'default',
    mode = 'default',
    orientation = 'horizontal',
    xAxisLabel,
    yAxisLabel,
    withXAxis = true,
    withYAxis = true,
    gridAxis = 'x',
    xAxisProps = {},
    yAxisProps = {},
    gridProps,
    tooltipProps = {},
    barProps,
    barChartProps = {},
    ...props
}) {
    const [hiddenSeries, setHiddenSeries] = useState(() => new Set());
    const [activeSeries, setActiveSeries] = useState(null);

    const normalizedGroups = useMemo(
        () => normalizeGroups(seriesGroups, series, type),
        [seriesGroups, series, type]
    );

    // Default mode renders every supplied series in one ordinary BarChart.
    // Combined mode keeps the two independent groups as overlaid chart layers.
    const groups = useMemo(() => {
        if (mode === 'combined') return normalizedGroups;

        const mergedSeries = normalizedGroups.flatMap(group => group.series);
        return mergedSeries.length
            ? [{ id: 'default', type: VALID_BAR_TYPES.has(type) ? type : 'default', barSize: undefined, series: mergedSeries }]
            : [];
    }, [mode, normalizedGroups, type]);

    const legendItems = groups.flatMap((group, groupIndex) => group.series.map((item, index) => ({
        key: item.__legendKey,
        label: item.label ?? item.name ?? `Series ${index + 1}`,
        color: item.color ?? FALLBACK_COLORS[(groupIndex * 3 + index) % FALLBACK_COLORS.length],
    })));

    const visibleGroups = groups
        .map(group => getVisibleGroup(group, hiddenSeries))
        .filter(group => group.series.length > 0);

    const allVisibleSeries = visibleGroups.flatMap(group => group.series);
    const hasData = Array.isArray(data) && data.length > 0;

    const toggleSeries = key => {
        setHiddenSeries(current => {
            const next = new Set(current);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    const maxima = visibleGroups.map(group => getGroupMaximum(data, group));
    const sharedMaximum = Math.max(1, ...maxima.filter((_, index) => visibleGroups[index]?.type !== 'percent'));

    const sharedMargin = {
        top: barChartProps?.margin?.top ?? 8,
        right: barChartProps?.margin?.right ?? (yAxisLabel ? 8 : 5),
        bottom: barChartProps?.margin?.bottom ?? (xAxisLabel ? 30 : 8),
        left: barChartProps?.margin?.left ?? (yAxisLabel ? 12 : 5),
    };

    const sharedChartProps = {
        ...props,
        h: h ?? height,
        data,
        dataKey,
        orientation,
        withXAxis,
        withYAxis,
        xAxisProps,
        yAxisProps,
        barChartProps: { ...barChartProps, margin: sharedMargin },
        withLegend: false,
        withBrush: false,
    };

    const renderTooltip = ({ active, label, payload }) => {
        if (!active || !Array.isArray(payload) || payload.length === 0) return null;
        const row = payload[0]?.payload;
        const items = buildTooltipItems(row, visibleGroups);
        return <ChartTooltip label={label} items={items} maxWidth={300} />;
    };

    const renderAxisOverlay = visibleGroups.length > 1;

    const getLayerAxisProps = (group, isOverlay) => {
        const max = group.type === 'percent' ? 1 : Math.max(1, sharedMaximum);
        const domain = [0, max];
        const hiddenAxisProps = isOverlay
            ? { tick: false, tickLine: false, axisLine: false }
            : {};

        return orientation === 'vertical'
            ? {
                xAxisProps: { ...xAxisProps, ...hiddenAxisProps, domain, allowDataOverflow: false, height: xAxisProps?.height ?? 30 },
                yAxisProps: { ...yAxisProps, ...hiddenAxisProps, width: yAxisProps?.width ?? 60 },
            }
            : {
                xAxisProps: { ...xAxisProps, ...hiddenAxisProps, height: xAxisProps?.height ?? 30 },
                yAxisProps: { ...yAxisProps, ...hiddenAxisProps, domain, allowDataOverflow: false, width: yAxisProps?.width ?? 60 },
            };
    };

    if (!hasData || allVisibleSeries.length === 0) {
        return (
            <div className="flex min-h-40 items-center justify-center px-4 text-center">
                <Typography variant="small" color="var(--muted-foreground)">
                    {hasData
                        ? 'Semua series disembunyikan. Pilih item legend untuk menampilkannya kembali.'
                        : 'Belum ada data untuk ditampilkan.'}
                </Typography>
            </div>
        );
    }

    return (
        <ChartLegendLayout
            items={legendItems}
            hiddenItems={hiddenSeries}
            activeItem={activeSeries}
            onToggle={toggleSeries}
            onActiveChange={setActiveSeries}
            position={legendPosition}
            withLegend={withLegend ?? legendItems.length > 1}
        >
            <div className="relative w-full min-w-0" style={{ height: h ?? height }}>
                {visibleGroups.map((group, layerIndex) => {
                    const isTopLayer = layerIndex === visibleGroups.length - 1;
                    const layerBarProps = item => {
                        const customProps = typeof barProps === 'function' ? (barProps(item) ?? {}) : (barProps ?? {});
                        const resolvedBarSize = customProps.barSize ?? group.barSize;
                        return {
                            ...customProps,
                            ...(Number.isFinite(Number(resolvedBarSize)) && resolvedBarSize !== null
                                ? { barSize: Number(resolvedBarSize) }
                                : {}),
                        };
                    };
                    const layerAxisProps = getLayerAxisProps(group, renderAxisOverlay && layerIndex > 0);

                    return (
                        <div
                            key={group.id}
                            className={layerIndex === 0 ? 'absolute inset-0' : 'absolute inset-0'}
                            style={{ zIndex: layerIndex + 1, pointerEvents: isTopLayer ? 'auto' : 'none' }}
                        >
                            <MantineBarChart
                                {...sharedChartProps}
                                className="h-full w-full"
                                type={group.type}
                                series={group.series}
                                barProps={layerBarProps}
                                gridAxis={layerIndex === 0 ? gridAxis : 'none'}
                                gridProps={gridProps}
                                xAxisLabel={layerIndex === 0 ? xAxisLabel : undefined}
                                yAxisLabel={layerIndex === 0 ? yAxisLabel : undefined}
                                xAxisProps={layerAxisProps.xAxisProps}
                                yAxisProps={layerAxisProps.yAxisProps}
                                withTooltip={Boolean(withTooltip && isTopLayer)}
                                tooltipProps={isTopLayer ? { ...tooltipProps, content: renderTooltip } : undefined}
                                barChartProps={{
                                    ...barChartProps,
                                    margin: sharedMargin,
                                }}
                            />
                        </div>
                    );
                })}
            </div>
        </ChartLegendLayout>
    );
}
