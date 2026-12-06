import React, { useMemo, useState } from 'react';
import { ScatterChart as MantineScatterChart } from '@mantine/charts';
import { ChartLegendLayout } from './ChartLegend';
import Typography from '../dasar/Typography';
import ChartTooltip from './ChartTooltip';

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const FALLBACK_COLORS = ['#2563EB', '#E11D48', '#16A34A', '#F59E0B', '#8B5CF6', '#06B6D4'];
const VALID_SYMBOLS = new Set(['circle', 'diamond', 'square', 'triangle']);

function normalizeScatterSeries(data) {
    if (!Array.isArray(data)) return [];
    return data
        .filter(series => isRecord(series) && Array.isArray(series.data))
        .map((series, index) => ({
            ...series,
            name: String(series.name ?? `Series ${index + 1}`),
            color: series.color ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
            symbolType: VALID_SYMBOLS.has(series.symbolType) ? series.symbolType : undefined,
            symbolSize: Number.isFinite(Number(series.symbolSize)) ? Number(series.symbolSize) : 20,
            data: series.data.filter(isRecord),
        }));
}

function formatAge(value) {
    const age = Number(value);
    if (!Number.isFinite(age)) return String(value ?? '—');
    let years = Math.floor(age);
    let months = Math.round((age - years) * 12);
    if (months >= 12) {
        years += 1;
        months = 0;
    }
    return `${years} years${months > 0 ? ` and ${months} months` : ''}`;
}

function createMarkerShape(shapeProps, seriesByName) {
    const {
        cx,
        cy,
        fill = '#2563EB',
        payload,
        ...shapeEventProps
    } = shapeProps ?? {};
    if (!Number.isFinite(Number(cx)) || !Number.isFinite(Number(cy))) return null;

    const series = seriesByName.get(String(payload?.name ?? ''));
    const symbolType = series?.symbolType ?? 'circle';
    // Recharts symbolSize represents marker area, not its diameter.
    const area = Math.max(4, Number(series?.symbolSize ?? 20));

    // Recharts attaches the hover/click handlers to the custom Scatter shape.
    // Preserve them here; dropping these handlers (or disabling pointer events)
    // prevents ScatterChart from activating its tooltip for individual points.
    const interactionProps = Object.fromEntries(
        Object.entries(shapeEventProps).filter(([key, value]) => /^on[A-Z]/.test(key) && typeof value === 'function')
    );
    const common = {
        fill,
        stroke: 'var(--background)',
        strokeWidth: 1.4,
        pointerEvents: 'visiblePainted',
        cursor: 'pointer',
        ...interactionProps,
    };

    if (symbolType === 'diamond') {
        const radius = Math.sqrt(area / 2);
        return React.createElement('path', {
            d: `M ${cx} ${cy - radius} L ${cx + radius} ${cy} L ${cx} ${cy + radius} L ${cx - radius} ${cy} Z`,
            ...common,
        });
    }

    if (symbolType === 'square') {
        const side = Math.sqrt(area);
        return React.createElement('rect', {
            x: cx - side / 2,
            y: cy - side / 2,
            width: side,
            height: side,
            rx: 1.5,
            ...common,
        });
    }

    if (symbolType === 'triangle') {
        const halfWidth = Math.sqrt(area / Math.sqrt(3));
        const halfHeight = halfWidth * Math.sqrt(3) / 2;
        return React.createElement('path', {
            d: `M ${cx} ${cy - halfHeight} L ${cx + halfWidth} ${cy + halfHeight} L ${cx - halfWidth} ${cy + halfHeight} Z`,
            ...common,
        });
    }

    return React.createElement('circle', {
        cx,
        cy,
        r: Math.sqrt(area / Math.PI),
        ...common,
    });
}

export default function ScatterChart({
    height = 300,
    h,
    data = [],
    dataKey = { x: 'x', y: 'y' },
    withLegend,
    legendPosition = 'bottom',
    withTooltip = true,
    tooltipProps = {},
    tooltipAnimationDuration = 140,
    scatterProps = {},
    series: _legacySeries,
    ...props
}) {
    const normalizedData = useMemo(() => normalizeScatterSeries(data), [data]);
    const showLegend = withLegend ?? normalizedData.length > 1;
    const [hiddenSeries, setHiddenSeries] = useState(() => new Set());
    const [activeSeries, setActiveSeries] = useState(null);

    const legendItems = normalizedData.map((item, index) => ({
        key: item.name,
        label: item.label ?? item.name,
        color: item.color ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
    }));
    const visibleData = normalizedData.filter(item => !hiddenSeries.has(item.name));
    const seriesByName = useMemo(
        () => new Map(visibleData.map(item => [item.name, item])),
        [visibleData]
    );

    const renderTooltip = ({ active, label, payload }) => {
        if (active === false || !Array.isArray(payload) || payload.length === 0) return null;

        const entry = payload.find(item => item?.payload) ?? payload[0];
        const point = entry?.payload ?? entry ?? {};
        const seriesName = String(point.name ?? entry?.name ?? '');
        const seriesInfo = seriesByName.get(seriesName) ?? normalizedData.find(item => item.name === seriesName);
        const xKey = dataKey?.x;
        const yKey = dataKey?.y;
        const xValue = point?.[xKey] ?? label;
        const yValue = point?.[yKey] ?? entry?.value;
        const isAgeHeightPoint = xKey === 'Age' && yKey === 'Height'
            && xValue !== undefined && yValue !== undefined;

        if (isAgeHeightPoint) {
            const gender = seriesInfo?.gender ?? seriesInfo?.label ?? seriesName;
            return (
                <ChartTooltip
                    label="Detail data"
                    maxWidth={280}
                    showSeriesCount={false}
                    items={[
                        { key: 'gender', label: 'Gender', value: gender, color: seriesInfo?.color },
                        { key: 'height', label: 'Height', value: yValue, color: seriesInfo?.color, unit: 'cm' },
                        { key: 'age', label: 'Age', value: formatAge(xValue), color: seriesInfo?.color },
                    ]}
                />
            );
        }

        return (
            <ChartTooltip
                label={label}
                items={payload
                    .filter(item => item && item.value !== undefined && item.value !== null)
                    .map((item, index) => ({
                        key: String(item.dataKey ?? item.name ?? index),
                        label: item.name ?? item.dataKey ?? `Series ${index + 1}`,
                        value: item.value,
                        color: item.color ?? item.fill ?? seriesInfo?.color,
                        unit: item.unit ?? '',
                    }))}
            />
        );
    };

    const resolvedTooltipProps = {
        ...tooltipProps,
        content: tooltipProps?.content ?? renderTooltip,
    };
    const resolvedScatterProps = {
        ...scatterProps,
        ...(normalizedData.some(item => VALID_SYMBOLS.has(item.symbolType))
            ? { shape: shapeProps => createMarkerShape(shapeProps, seriesByName) }
            : {}),
    };

    const toggleSeries = key => {
        setHiddenSeries(current => {
            const next = new Set(current);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    if (normalizedData.length === 0) return null;

    return (
        <ChartLegendLayout
            items={legendItems}
            hiddenItems={hiddenSeries}
            activeItem={activeSeries}
            onToggle={toggleSeries}
            onActiveChange={setActiveSeries}
            position={legendPosition}
            withLegend={showLegend}
        >
            {visibleData.length > 0 ? (
                <MantineScatterChart
                    {...props}
                    h={h ?? height}
                    data={visibleData}
                    dataKey={dataKey}
                    scatterProps={resolvedScatterProps}
                    withTooltip={withTooltip}
                    tooltipProps={resolvedTooltipProps}
                    tooltipAnimationDuration={tooltipAnimationDuration}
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
