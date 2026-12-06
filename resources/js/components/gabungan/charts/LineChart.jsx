import React, { useState } from 'react';
import { LineChart as MantineLineChart, getFilteredChartTooltipPayload } from '@mantine/charts';
import { ChartLegendLayout } from './ChartLegend';
import Typography from '../dasar/Typography';
import ChartTooltip from './ChartTooltip';

const FALLBACK_COLORS = ['#2563EB', '#E11D48', '#16A34A', '#F59E0B', '#8B5CF6', '#06B6D4'];
const getSeriesKey = (item, index) => String(item?.name ?? item?.label ?? `series-${index}`);

export default function LineChart({
    height = 300,
    h,
    data = [],
    dataKey,
    series = [],
    withLegend = (Array.isArray(series) && series.length > 1),
    legendPosition = 'bottom',
    withTooltip = true,
    tooltipProps = {},
    tooltipAnimationDuration = 140,
    curveType = 'monotone',
    ...props
}) {
    const seriesList = Array.isArray(series) ? series : [];
    const [hiddenSeries, setHiddenSeries] = useState(() => new Set());
    const [activeSeries, setActiveSeries] = useState(null);

    const legendItems = seriesList.map((item, index) => ({
        key: getSeriesKey(item, index),
        label: item?.label ?? item?.name ?? `Series ${index + 1}`,
        color: item?.color ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
    }));
    const visibleSeries = seriesList.filter((item, index) => !hiddenSeries.has(getSeriesKey(item, index)));

    const resolvedTooltipProps = {
        ...tooltipProps,
        content: tooltipProps?.content ?? (({ label, payload }) => (
            <ChartTooltip
                label={label}
                items={getFilteredChartTooltipPayload(Array.isArray(payload) ? payload : [])}
            />
        )),
    };

    const toggleSeries = key => {
        setHiddenSeries(current => {
            const next = new Set(current);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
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
                <MantineLineChart
                    {...props}
                    h={h ?? height}
                    data={data}
                    dataKey={dataKey}
                    series={visibleSeries}
                    withTooltip={withTooltip}
                    tooltipProps={resolvedTooltipProps}
                    tooltipAnimationDuration={tooltipAnimationDuration}
                    withLegend={false}
                    curveType={curveType}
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
