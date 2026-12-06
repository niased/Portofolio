import React from 'react';
import Typography from '../dasar/Typography';
import { resolveChartLegendColor } from './ChartLegend';

const FALLBACK_COLORS = ['#2563EB', '#E11D48', '#16A34A', '#F59E0B', '#8B5CF6', '#06B6D4'];

function formatTooltipValue(value) {
    if (typeof value === 'number' && Number.isFinite(value)) {
        return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value);
    }

    if (typeof value === 'string' && value.trim() !== '') {
        const numericValue = Number(value);
        if (Number.isFinite(numericValue)) {
            return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(numericValue);
        }
        return value;
    }

    if (value === null || value === undefined) return '—';
    return String(value);
}

function normalizeTooltipItems(items = [], payload = []) {
    const source = Array.isArray(items) && items.length > 0
        ? items
        : (Array.isArray(payload) ? payload : []);

    return source
        .filter(item => item && item.value !== undefined && item.value !== null)
        .map((item, index) => ({
            key: String(item.key ?? item.dataKey ?? item.name ?? index),
            name: String(item.label ?? item.name ?? item.dataKey ?? `Series ${index + 1}`),
            value: item.value,
            color: item.color ?? item.fill ?? item.stroke ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
            unit: item.unit ?? '',
        }));
}

export default function ChartTooltip({
    label,
    items,
    payload,
    className = '',
    maxWidth = 260,
    showSeriesCount = true,
}) {
    const rows = normalizeTooltipItems(items, payload);
    if (rows.length === 0) return null;

    const title = label === null || label === undefined || label === ''
        ? 'Detail data'
        : label;

    return (
        <div
            role="tooltip"
            className={`pointer-events-none min-w-[176px] overflow-hidden rounded-xl border px-3 py-2.5 backdrop-blur-xl ${className}`}
            style={{
                maxWidth,
                backgroundColor: 'var(--popover, var(--card, var(--background)))',
                color: 'var(--popover-foreground, var(--card-foreground, var(--foreground)))',
                borderColor: 'var(--border)',
                boxShadow: '0 12px 32px rgba(0, 0, 0, 0.20), 0 2px 8px rgba(0, 0, 0, 0.10)',
            }}
        >
            <div className="mb-2 flex min-w-0 items-center gap-2 border-b pb-2" style={{ borderColor: 'var(--border)' }}>
                <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: 'var(--primary)' }}
                />
                <Typography
                    variant="span"
                    component="span"
                    size={12}
                    weight="semibold"
                    color="var(--popover-foreground, var(--card-foreground, var(--foreground)))"
                    className="min-w-0 flex-1 truncate"
                >
                    {title}
                </Typography>
                {showSeriesCount && rows.length > 1 && (
                    <Typography variant="caption" color="var(--muted-foreground)">
                        {rows.length} series
                    </Typography>
                )}
            </div>

            <div className="flex min-w-0 flex-col gap-2">
                {rows.map((item, index) => {
                    const color = resolveChartLegendColor(item.color, index);
                    return (
                        <div key={item.key} className="flex min-w-0 items-center justify-between gap-5">
                            <div className="flex min-w-0 items-center gap-2">
                                <span
                                    className="size-2 shrink-0 rounded-full"
                                    style={{
                                        backgroundColor: color,
                                        boxShadow: `0 0 0 3px color-mix(in srgb, ${color} 14%, transparent)`,
                                    }}
                                />
                                <Typography
                                    variant="caption"
                                    color="var(--muted-foreground)"
                                    className="min-w-0 truncate"
                                >
                                    {item.name}
                                </Typography>
                            </div>
                            <Typography
                                variant="span"
                                component="span"
                                size={12}
                                weight="semibold"
                                color="var(--popover-foreground, var(--card-foreground, var(--foreground)))"
                                tabularNums
                            >
                                {formatTooltipValue(item.value)}{item.unit ? ` ${item.unit}` : ''}
                            </Typography>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
