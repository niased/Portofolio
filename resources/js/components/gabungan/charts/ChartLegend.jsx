import React from 'react';
import Typography from '../dasar/Typography';

const FALLBACK_COLORS = ['#2563EB', '#E11D48', '#16A34A', '#F59E0B', '#8B5CF6', '#06B6D4'];

export function resolveChartLegendColor(color, index = 0) {
    if (typeof color !== 'string' || !color.trim()) return FALLBACK_COLORS[index % FALLBACK_COLORS.length];

    const value = color.trim();
    const mantineColor = value.match(/^([a-z][a-z0-9-]*)\.(\d{1,2})$/i);
    if (mantineColor) {
        const [, palette, shade] = mantineColor;
        return `var(--mantine-color-${palette}-${shade}, ${palette})`;
    }

    return value;
}

export default function ChartLegend({
    items = [],
    hiddenItems = new Set(),
    activeItem = null,
    onToggle,
    onActiveChange,
    position = 'bottom',
    className = '',
}) {
    if (!Array.isArray(items) || items.length === 0) return null;

    return (
        <div
            className={`flex min-w-0 ${position === 'right'
                ? 'w-[144px] max-w-[40%] shrink-0 flex-col items-start gap-2'
                : 'w-full flex-wrap items-center justify-center gap-x-4 gap-y-2'} ${className}`}
            role="group"
            aria-label="Chart legend"
        >
            {items.map((item, index) => {
                const key = item.key ?? item.name ?? index;
                const label = item.label ?? item.name ?? `Series ${index + 1}`;
                const color = resolveChartLegendColor(item.color, index);
                const hidden = hiddenItems.has(key);
                const active = activeItem === key;

                return (
                    <button
                        key={String(key)}
                        type="button"
                        onClick={() => onToggle?.(key)}
                        onMouseEnter={() => onActiveChange?.(key)}
                        onMouseLeave={() => onActiveChange?.(null)}
                        onFocus={() => onActiveChange?.(key)}
                        onBlur={() => onActiveChange?.(null)}
                        aria-pressed={!hidden}
                        aria-label={`${hidden ? 'Tampilkan' : 'Sembunyikan'} ${label}`}
                        className="inline-flex min-w-0 max-w-full items-center gap-1.5 py-1 text-left transition-all duration-200 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                        style={{
                            opacity: hidden ? 0.42 : 1,
                            transform: active ? 'translateY(-2px) scale(1.035)' : 'translateY(0) scale(1)',
                            transition: 'transform 180ms ease, opacity 180ms ease',
                        }}
                    >
                        <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{
                                backgroundColor: hidden ? 'transparent' : color,
                                border: `2px solid ${color}`,
                                transform: active ? 'scale(1.22)' : 'scale(1)',
                                transition: 'transform 180ms ease, background-color 180ms ease',
                            }}
                        />
                        <Typography
                            variant="caption"
                            color={active ? color : 'var(--muted-foreground)'}
                            lineThrough={hidden}
                            truncate
                        >
                            {label}
                        </Typography>
                    </button>
                );
            })}
        </div>
    );
}

export function ChartLegendLayout({
    children,
    items = [],
    hiddenItems = new Set(),
    activeItem = null,
    onToggle,
    onActiveChange,
    position = 'bottom',
    withLegend = true,
    className = '',
    chartClassName = '',
}) {
    const showLegend = withLegend && Array.isArray(items) && items.length > 0;
    const isRight = showLegend && position === 'right';

    return (
        <div className={`flex w-full min-w-0 items-center ${isRight ? 'flex-row gap-3' : 'flex-col gap-3'} ${className}`}>
            <div className={`${isRight ? 'min-w-0 flex-1' : 'w-full min-w-0'} ${chartClassName}`}>
                {children}
            </div>
            {showLegend && (
                <ChartLegend
                    items={items}
                    hiddenItems={hiddenItems}
                    activeItem={activeItem}
                    onToggle={onToggle}
                    onActiveChange={onActiveChange}
                    position={position}
                />
            )}
        </div>
    );
}
