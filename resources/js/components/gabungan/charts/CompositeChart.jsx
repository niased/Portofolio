import React, { useState } from 'react';
import { CompositeChart as MantineCompositeChart } from '@mantine/charts';
import { ChartLegendLayout } from './ChartLegend';
import ChartTooltip from './ChartTooltip';
import Typography from '../dasar/Typography';

const FALLBACK_COLORS = ['#2563EB', '#E11D48', '#16A34A', '#F59E0B', '#8B5CF6', '#06B6D4'];
const VALID_TYPES = new Set(['bar', 'line', 'area']);
const getSeriesKey = (item, index) => String(item?.id ?? item?.name ?? item?.label ?? `series-${index}`);

export default function CompositeChart({
    height = 300,
    h,
    data = [],
    dataKey,
    series = [],
    withLegend = (Array.isArray(series) && series.length > 1),
    legendPosition = 'bottom',
    withTooltip = true,
    curveType = 'monotone',
    tooltipProps = {},
    ...props
}) {
    // Composite has one responsibility: use the selected visual type for each
    // existing data series. It does not add series or expose Bar/Area sub-modes.
    const seriesList = Array.isArray(series)
        ? series
            .filter(item => item && typeof item.name === 'string' && item.name.trim())
            .map((item, index) => ({
                ...item,
                type: VALID_TYPES.has(item.type) ? item.type : 'bar',
                __legendKey: getSeriesKey(item, index),
            }))
        : [];

    const [hiddenSeries, setHiddenSeries] = useState(() => new Set());
    const [activeSeries, setActiveSeries] = useState(null);

    const legendItems = seriesList.map((item, index) => ({
        key: item.__legendKey,
        label: item.label ?? item.name ?? `Series ${index + 1}`,
        color: item.color ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
    }));

    const visibleSeries = seriesList
        .filter(item => !hiddenSeries.has(item.__legendKey))
        .map(({ __legendKey, ...item }) => item);

    const toggleSeries = key => {
        setHiddenSeries(current => {
            const next = new Set(current);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    // Keep the tooltip presentation consistent with the other chart components.
    // Recharts supplies the active point label and the visible series payload.
    const renderTooltip = ({ active, label, payload }) => {
        if (!active || !Array.isArray(payload) || payload.length === 0) return null;

        const items = payload.map((entry, index) => {
            const dataKeyName = entry?.dataKey ?? entry?.name;
            const matchedSeries = visibleSeries.find(item =>
                item.name === dataKeyName || item.label === entry?.name
            );

            return {
                key: String(dataKeyName ?? index),
                label: matchedSeries?.label ?? entry?.name ?? entry?.dataKey ?? `Series ${index + 1}`,
                value: entry?.value,
                color: matchedSeries?.color ?? entry?.color ?? entry?.fill ?? entry?.stroke
                    ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
                unit: matchedSeries?.unit ?? '',
            };
        }).filter(item => item.value !== undefined && item.value !== null);

        return <ChartTooltip label={label} items={items} maxWidth={300} />;
    };

    return (
        <ChartLegendLayout
            items={legendItems}
            hiddenItems={hiddenSeries}
            activeItem={activeSeries}
            onToggle={toggleSeries}
            onActiveChange={setActiveSeries}
            position={legendPosition}
            withLegend={withLegend}
        >
            {visibleSeries.length > 0 ? (
                <MantineCompositeChart
                    {...props}
                    h={h ?? height}
                    data={data}
                    dataKey={dataKey}
                    series={visibleSeries}
                    curveType={curveType}
                    withTooltip={withTooltip}
                    tooltipProps={{ ...tooltipProps, content: renderTooltip }}
                    withLegend={false}
                />
            ) : (
                <div className="flex min-h-40 items-center justify-center px-4 text-center">
                    <Typography variant="small" color="var(--muted-foreground)">
                        Semua series disembunyikan. Pilih item legend untuk menampilkannya kembali.
                    </Typography>
                </div>
            )}
        </ChartLegendLayout>
    );
}
