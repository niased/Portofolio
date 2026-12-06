import React, { useId, useMemo, useState } from 'react';
import Typography from '../dasar/Typography';
import { ChartLegendLayout } from './ChartLegend';
import ChartTooltip from './ChartTooltip';

const toNumber = value => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const pointAt = (cx, cy, rx, ry, angle, offsetY = 0) => {
    const radians = (angle * Math.PI) / 180;
    return {
        x: cx + rx * Math.cos(radians),
        y: cy + ry * Math.sin(radians) + offsetY,
    };
};

const formatNumber = value => Number(value).toLocaleString('id-ID');

function createSectorPath({ cx, cy, rx, ry, innerRx, innerRy, start, end }) {
    const span = end - start;
    const largeArc = span > 180 ? 1 : 0;
    const outerStart = pointAt(cx, cy, rx, ry, start);
    const outerEnd = pointAt(cx, cy, rx, ry, end);

    if (innerRx > 0 && innerRy > 0) {
        const innerEnd = pointAt(cx, cy, innerRx, innerRy, end);
        const innerStart = pointAt(cx, cy, innerRx, innerRy, start);

        if (span >= 359.5) {
            return [
                `M ${cx + rx} ${cy}`,
                `A ${rx} ${ry} 0 1 1 ${cx - rx} ${cy}`,
                `A ${rx} ${ry} 0 1 1 ${cx + rx} ${cy}`,
                `M ${cx + innerRx} ${cy}`,
                `A ${innerRx} ${innerRy} 0 1 0 ${cx - innerRx} ${cy}`,
                `A ${innerRx} ${innerRy} 0 1 0 ${cx + innerRx} ${cy}`,
                'Z',
            ].join(' ');
        }

        return [
            `M ${outerStart.x} ${outerStart.y}`,
            `A ${rx} ${ry} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
            `L ${innerEnd.x} ${innerEnd.y}`,
            `A ${innerRx} ${innerRy} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
            'Z',
        ].join(' ');
    }

    if (span >= 359.5) {
        return [
            `M ${cx} ${cy}`,
            `L ${cx + rx} ${cy}`,
            `A ${rx} ${ry} 0 1 1 ${cx - rx} ${cy}`,
            `A ${rx} ${ry} 0 1 1 ${cx + rx} ${cy}`,
            'Z',
        ].join(' ');
    }

    return [
        `M ${cx} ${cy}`,
        `L ${outerStart.x} ${outerStart.y}`,
        `A ${rx} ${ry} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
        'Z',
    ].join(' ');
}

function getFrontIntervals(start, end) {
    const intervals = [];
    const firstCycle = Math.floor(start / 360) - 1;
    const lastCycle = Math.ceil(end / 360) + 1;

    for (let cycle = firstCycle; cycle <= lastCycle; cycle += 1) {
        const frontStart = cycle * 360;
        const frontEnd = frontStart + 180;
        const a = Math.max(start, frontStart);
        const b = Math.min(end, frontEnd);

        if (b - a > 0.05) intervals.push([a, b]);
    }

    return intervals;
}

function createExtrudedArcPath({ cx, cy, rx, ry, start, end, depth }) {
    const startTop = pointAt(cx, cy, rx, ry, start);
    const endTop = pointAt(cx, cy, rx, ry, end);
    const startBottom = pointAt(cx, cy, rx, ry, start, depth);
    const endBottom = pointAt(cx, cy, rx, ry, end, depth);
    const largeArc = end - start > 180 ? 1 : 0;

    return [
        `M ${startTop.x} ${startTop.y}`,
        `A ${rx} ${ry} 0 ${largeArc} 1 ${endTop.x} ${endTop.y}`,
        `L ${endBottom.x} ${endBottom.y}`,
        `A ${rx} ${ry} 0 ${largeArc} 0 ${startBottom.x} ${startBottom.y}`,
        'Z',
    ].join(' ');
}

function createRadialWallPath({ cx, cy, angle, outerRx, outerRy, innerRx, innerRy, depth }) {
    const inner = innerRx > 0
        ? pointAt(cx, cy, innerRx, innerRy, angle)
        : { x: cx, y: cy };
    const outer = pointAt(cx, cy, outerRx, outerRy, angle);
    const innerBottom = { x: inner.x, y: inner.y + depth };
    const outerBottom = { x: outer.x, y: outer.y + depth };

    return [
        `M ${inner.x} ${inner.y}`,
        `L ${outer.x} ${outer.y}`,
        `L ${outerBottom.x} ${outerBottom.y}`,
        `L ${innerBottom.x} ${innerBottom.y}`,
        'Z',
    ].join(' ');
}

function darkenColor(color, amount = 0.34) {
    if (typeof color !== 'string') return color;
    const value = color.trim();
    const match = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);

    if (!match) {
        return `color-mix(in srgb, ${value} ${(1 - amount) * 100}%, #071426)`;
    }

    let hex = match[1];
    if (hex.length === 3) hex = hex.split('').map(char => char + char).join('');

    const channels = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16));
    const shaded = channels.map(channel => Math.round(channel * (1 - amount)));
    return `#${shaded.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
}

function getReadableLabelColor(color) {
    if (typeof color !== 'string') return '#FFFFFF';
    const value = color.trim();
    const match = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!match) return '#FFFFFF';

    let hex = match[1];
    if (hex.length === 3) hex = hex.split('').map(char => char + char).join('');

    const channels = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
    const linear = channels.map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    return luminance > 0.48 ? '#132033' : '#FFFFFF';
}

function getLabel(item, total, labelsType) {
    if (labelsType === 'name') return String(item.name ?? '');
    if (labelsType === 'percent') return `${((item.value / total) * 100).toFixed(1)}%`;
    return formatNumber(item.value);
}

export default function CircularChartRenderer({
    type = 'pie',
    data = [],
    size = 240,
    thickness = 30,
    visualStyle = 'flat',
    depth = 30,
    bodyWidth = 100,
    bodyHeight = 60,
    labelsPosition = 'outside',
    labelsType = 'value',
    withLabels = true,
    withLabelsLine = true,
    withLegend = false,
    legendPosition = 'bottom',
    withTooltip = true,
    chartLabel,
    centerValue,
    strokeColor = 'var(--background)',
    startAngle = -90,
    paddingAngle = 2.4,
}) {
    const [activeIndex, setActiveIndex] = useState(-1);
    const [hiddenIndexes, setHiddenIndexes] = useState(() => new Set());
    const [rotation, setRotation] = useState(0);
    const [tooltipState, setTooltipState] = useState(null);
    const dragRef = React.useRef(null);
    const chartUid = useId().replace(/:/g, '');
    const is3D = visualStyle === '3d';
    const isDonut = type === 'donut';
    const safeSize = clamp(toNumber(size) || 240, 140, 480);
    const safeDepth = is3D ? clamp(toNumber(depth) || 30, 8, 72) : 0;
    const widthScale = clamp(toNumber(bodyWidth) || 100, 65, 135) / 100;
    const heightScale = is3D ? clamp(toNumber(bodyHeight) || 60, 32, 92) / 100 : 1;
    const safeThickness = clamp(toNumber(thickness) || 30, 8, safeSize * 0.34);

    const safeData = useMemo(() => (
        (Array.isArray(data) ? data : [])
            .map((item, index) => ({
                name: String(item?.name ?? `Data ${index + 1}`),
                value: Math.max(0, toNumber(item?.value)),
                color: item?.color ?? ['#2563EB', '#E11D48', '#16A34A', '#F59E0B', '#8B5CF6'][index % 5],
            }))
            .filter(item => item.value > 0)
    ), [data]);

    const visibleData = safeData
        .map((item, originalIndex) => ({ ...item, originalIndex }))
        .filter(item => !hiddenIndexes.has(item.originalIndex));
    const total = visibleData.reduce((sum, item) => sum + item.value, 0);
    const hasLabelsOutside = labelsPosition === 'outside' && withLabels;
    const rx = safeSize * 0.405 * widthScale;
    const ry = rx * heightScale;
    const sidePadding = hasLabelsOutside ? Math.max(108, safeSize * 0.42) : 24;
    const topPadding = hasLabelsOutside ? 42 : 20;
    const bottomPadding = hasLabelsOutside ? 48 : 24;
    const width = rx * 2 + sidePadding * 2;
    const cx = width / 2;
    const cy = topPadding + ry;
    const innerRx = isDonut ? Math.max(12, rx - safeThickness) : 0;
    const innerRy = isDonut ? Math.max(10, ry - safeThickness * heightScale) : 0;
    const svgHeight = cy + ry + safeDepth + bottomPadding;

    let cursor = startAngle + rotation;
    const segments = visibleData.map((item, index) => {
        const originalIndex = item.originalIndex;
        const angle = total > 0 ? (item.value / total) * 360 : 0;
        const gap = visibleData.length > 1
            ? Math.min(Math.max(0, paddingAngle), angle * 0.16)
            : 0;
        const start = cursor + gap / 2;
        const end = cursor + angle - gap / 2;
        cursor += angle;

        const mid = (start + end) / 2;
        const path = createSectorPath({ cx, cy, rx, ry, innerRx, innerRy, start, end });
        const labelRadius = isDonut ? (rx + innerRx) / 2 : rx * 0.62;
        const labelYRadius = isDonut ? (ry + innerRy) / 2 : ry * 0.62;
        const inside = pointAt(cx, cy, labelRadius, labelYRadius, mid);
        const outsideStart = pointAt(cx, cy, rx + 2, ry + 2, mid);
        // First a short vertical stem away from the slice, then a long
        // horizontal run toward the label — the intended L order.
        const side = Math.cos((mid * Math.PI) / 180) >= 0 ? 1 : -1;
        const preferredLabelY = outsideStart.y + (outsideStart.y < cy ? -16 : 16);
        const outsideEndX = cx + side * (rx + 46);
        const label = getLabel(item, total, labelsType);

        return {
            ...item,
            index,
            originalIndex,
            start,
            end,
            mid,
            path,
            label,
            inside,
            outsideStart,
            preferredLabelY,
            outsideEndX,
            side,
            labelColor: getReadableLabelColor(item.color),
        };
    });

    // Distribute outside labels independently on each side. This keeps
    // leader lines horizontal at the text end and avoids label collisions.
    const outsideLabelY = new Map();
    if (hasLabelsOutside && segments.length) {
        const minY = topPadding + 4;
        const maxY = Math.max(minY, cy + ry + safeDepth + 4);

        [-1, 1].forEach(side => {
            const sideSegments = segments
                .filter(segment => segment.side === side)
                .sort((a, b) => a.outsideStart.y - b.outsideStart.y);

            if (!sideSegments.length) return;

            const availableHeight = Math.max(1, maxY - minY);
            const gap = Math.min(22, availableHeight / Math.max(1, sideSegments.length - 1));
            const positions = sideSegments.map(segment => clamp(segment.preferredLabelY, minY, maxY));

            for (let index = 1; index < positions.length; index += 1) {
                positions[index] = Math.max(positions[index], positions[index - 1] + gap);
            }

            if (positions[positions.length - 1] > maxY) {
                positions[positions.length - 1] = maxY;
                for (let index = positions.length - 2; index >= 0; index -= 1) {
                    positions[index] = Math.min(positions[index], positions[index + 1] - gap);
                }
            }

            if (positions[0] < minY) {
                positions[0] = minY;
                for (let index = 1; index < positions.length; index += 1) {
                    positions[index] = Math.max(positions[index], positions[index - 1] + gap);
                }
            }

            sideSegments.forEach((segment, index) => {
                outsideLabelY.set(segment.index, positions[index]);
            });
        });
    }

    if (!safeData.length) {
        return (
            <div className="flex min-h-40 flex-col items-center justify-center gap-2 text-center">
                <Typography variant="small" color="var(--muted-foreground)">
                    Belum ada data untuk ditampilkan.
                </Typography>
            </div>
        );
    }

    const showSegmentTooltip = (segment, event) => {
        setActiveIndex(segment.originalIndex);
        if (!withTooltip || dragRef.current) return;

        const svg = event.currentTarget.ownerSVGElement;
        const host = svg?.parentElement;
        const rect = host?.getBoundingClientRect?.() ?? svg?.getBoundingClientRect?.();

        if (!rect) return;

        const tooltipWidth = 196;
        const tooltipHeight = 108;
        const x = clamp(event.clientX - rect.left + 14, 8, Math.max(8, rect.width - tooltipWidth - 8));
        const y = clamp(event.clientY - rect.top + 14, 8, Math.max(8, rect.height - tooltipHeight - 8));

        setTooltipState({ index: segment.originalIndex, x, y });
    };

    const hoveredSegment = tooltipState
        ? segments.find(segment => segment.originalIndex === tooltipState.index)
        : null;

    const handleRotateStart = event => {
        if (!is3D || event.button !== 0) return;

        setTooltipState(null);
        if (event.pointerType === 'mouse') event.preventDefault();

        event.currentTarget.setPointerCapture?.(event.pointerId);
        dragRef.current = {
            pointerId: event.pointerId,
            x: event.clientX,
            angle: rotation,
            moved: false,
        };
    };

    const handleRotateMove = event => {
        if (!is3D || !dragRef.current || dragRef.current.pointerId !== event.pointerId) return;

        const deltaX = event.clientX - dragRef.current.x;
        if (Math.abs(deltaX) > 2) {
            dragRef.current.moved = true;
            event.preventDefault();
            setRotation(dragRef.current.angle + deltaX * 0.72);
        }
    };

    const handleRotateEnd = event => {
        if (dragRef.current?.pointerId !== event.pointerId) return;

        try {
            if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
            }
        } catch {
            // Pointer capture may already have been released by the browser.
        }

        dragRef.current = null;
    };

    const getSegmentMotionStyle = (segment, active) => {
        const radians = (segment.mid * Math.PI) / 180;
        const distance = active ? (is3D ? 4 : 5) : 0;
        const offsetX = Math.cos(radians) * distance;
        const offsetY = Math.sin(radians) * distance;

        return {
            transform: `translate(${offsetX}px, ${offsetY}px) scale(${active ? 1.018 : 1})`,
            transformBox: 'view-box',
            transformOrigin: `${cx}px ${cy}px`,
            transition: 'transform 190ms cubic-bezier(0.2, 0.75, 0.25, 1), filter 190ms ease',
            filter: active ? 'brightness(1.055) drop-shadow(0 2px 3px rgba(0,0,0,0.16))' : 'none',
        };
    };

    const toggleLegendItem = index => {
        setHiddenIndexes(current => {
            const next = new Set(current);
            if (next.has(index)) next.delete(index);
            else next.add(index);
            return next;
        });
    };

    const render3DSides = () => {
        if (!is3D) return null;

        return segments.map(segment => {
            const frontIntervals = getFrontIntervals(segment.start, segment.end);
            const sideColor = darkenColor(segment.color, 0.34);
            const innerSideColor = darkenColor(segment.color, 0.48);
            const active = activeIndex === segment.originalIndex;

            return (
                <g
                    key={`3d-sides-${segment.originalIndex}`}
                    style={getSegmentMotionStyle(segment, active)}
                >
                    {/*
                     * Donut inner wall is extruded through the complete slice arc.
                     * It is rendered behind the top faces below, so the top ring
                     * naturally masks the covered portion while the rear inner wall
                     * stays visible through the center hole.
                     */}
                    {isDonut && (
                        <path
                            key={`inner-wall-${segment.index}`}
                            d={createExtrudedArcPath({
                                cx,
                                cy,
                                rx: innerRx,
                                ry: innerRy,
                                start: segment.start,
                                end: segment.end,
                                depth: safeDepth,
                            })}
                            fill={innerSideColor}
                            stroke="none"
                        />
                    )}

                    {/*
                     * The outer wall remains limited to the front-facing half:
                     * the rear outer wall is naturally hidden behind the top surface
                     * from the current viewing angle.
                     */}
                    {frontIntervals.map(([start, end], index) => (
                        <path
                            key={`outer-wall-${segment.index}-${index}`}
                            d={createExtrudedArcPath({
                                cx, cy, rx, ry, start, end, depth: safeDepth,
                            })}
                            fill={sideColor}
                            stroke="none"
                        />
                    ))}

                    {[segment.start, segment.end].map((angle, index) => {
                        const normalized = ((angle % 360) + 360) % 360;
                        if (Math.sin((normalized * Math.PI) / 180) < -0.001) return null;

                        return (
                            <path
                                key={`radial-wall-${segment.index}-${index}`}
                                d={createRadialWallPath({
                                    cx, cy, angle, outerRx: rx, outerRy: ry,
                                    innerRx, innerRy, depth: safeDepth,
                                })}
                                fill={sideColor}
                                stroke="none"
                            />
                        );
                    })}
                </g>
            );
        });
    };

    return (
        <ChartLegendLayout
            items={safeData.map((item, index) => ({ key: index, label: item.name, color: item.color }))}
            hiddenItems={hiddenIndexes}
            activeItem={activeIndex}
            onToggle={toggleLegendItem}
            onActiveChange={setActiveIndex}
            position={legendPosition}
            withLegend={withLegend}
        >
            <div
                className="relative w-full min-w-0"
                style={is3D ? { userSelect: 'none', WebkitUserSelect: 'none' } : undefined}
            >
            <svg
                viewBox={`0 0 ${width} ${svgHeight}`}
                width="100%"
                height="auto"
                role="img"
                aria-label={`${isDonut ? 'Donut' : 'Pie'} chart`}
                className="block max-w-full overflow-visible"
                onPointerDown={is3D ? handleRotateStart : undefined}
                onPointerMove={is3D ? handleRotateMove : undefined}
                onPointerUp={is3D ? handleRotateEnd : undefined}
                onPointerCancel={is3D ? handleRotateEnd : undefined}
                onLostPointerCapture={is3D ? handleRotateEnd : undefined}
                onDragStart={event => event.preventDefault()}
                style={{
                    display: 'block',
                    maxHeight: `${svgHeight}px`,
                    cursor: is3D ? (dragRef.current ? 'grabbing' : 'grab') : 'default',
                    touchAction: is3D ? 'pan-y' : 'auto',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    WebkitTapHighlightColor: 'transparent',
                }}
            >
                {render3DSides()}

                {segments.map(segment => {
                    const active = activeIndex === segment.originalIndex;
                    return (
                        <g
                            key={`segment-${segment.originalIndex}`}
                            onMouseEnter={event => showSegmentTooltip(segment, event)}
                            onMouseMove={event => {
                                if (withTooltip && activeIndex === segment.originalIndex) showSegmentTooltip(segment, event);
                            }}
                            onMouseLeave={() => {
                                setActiveIndex(current => current === segment.originalIndex ? -1 : current);
                                setTooltipState(current => current?.index === segment.originalIndex ? null : current);
                            }}
                            style={{ cursor: withTooltip ? 'pointer' : 'default', ...getSegmentMotionStyle(segment, active) }}
                        >
                            <path
                                d={segment.path}
                                fill={segment.color}
                                fillRule="evenodd"
                                stroke={is3D ? 'none' : strokeColor}
                                strokeWidth={is3D ? 0 : 1.5}
                                strokeLinejoin="round"
                                style={{
                                    transition: 'fill 190ms ease',
                                }}
                            />
                        </g>
                    );
                })}

                {isDonut && (
                    <g pointerEvents="none">
                        {chartLabel && (
                            <text
                                x={cx}
                                y={cy - (centerValue !== undefined && centerValue !== null ? 7 : -4)}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="var(--foreground)"
                                fontSize={clamp(safeSize * 0.052, 11, 15)}
                                fontWeight="600"
                                pointerEvents="none"
                                style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
                            >
                                {String(chartLabel).length > 18 ? `${String(chartLabel).slice(0, 17)}…` : chartLabel}
                            </text>
                        )}
                        {centerValue !== undefined && centerValue !== null && (
                            <text
                                x={cx}
                                y={cy + (chartLabel ? 15 : 4)}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="var(--foreground)"
                                fontSize={clamp(safeSize * 0.085, 16, 24)}
                                fontWeight="700"
                                pointerEvents="none"
                                style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
                            >
                                {formatNumber(total <= 0 ? 0 : toNumber(centerValue))}
                            </text>
                        )}
                    </g>
                )}

                {withLabels && segments.map(segment => {
                    const share = segment.value / total;
                    const inside = labelsPosition === 'inside';

                    if (inside) {
                        if (share < 0.035) return null;

                        const active = activeIndex === segment.originalIndex;
                        return (
                            <g
                                key={`label-${segment.originalIndex}`}
                                style={getSegmentMotionStyle(segment, active)}
                            >
                            <text
                                x={segment.inside.x}
                                y={segment.inside.y}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill={segment.labelColor}
                                fontSize={clamp(safeSize * 0.043, 10, 13)}
                                fontWeight="700"
                                fontFamily="inherit"
                                pointerEvents="none"
                            >
                                {segment.label.length > 16 ? `${segment.label.slice(0, 15)}…` : segment.label}
                            </text>
                            </g>
                        );
                    }

                    const side = segment.side;
                    const labelY = outsideLabelY.get(segment.index) ?? segment.outsideStart.y;
                    const lineEndX = segment.outsideEndX;
                    const textX = lineEndX + side * 6;
                    const textAnchor = side < 0 ? 'end' : 'start';
                    const maxLabelLength = labelsType === 'name' ? 12 : 16;
                    const displayLabel = segment.label.length > maxLabelLength
                        ? `${segment.label.slice(0, maxLabelLength - 1)}…`
                        : segment.label;

                    const active = activeIndex === segment.originalIndex;
                    return (
                        <g
                            key={`label-${segment.originalIndex}`}
                            pointerEvents="none"
                            style={getSegmentMotionStyle(segment, active)}
                        >
                            {withLabelsLine && (
                                <>
                                    <path
                                        d={`M ${segment.outsideStart.x} ${segment.outsideStart.y} L ${segment.outsideStart.x} ${labelY} L ${lineEndX} ${labelY}`}
                                        fill="none"
                                        stroke={segment.color}
                                        strokeWidth="1.15"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        opacity="0.92"
                                    />
                                    <circle
                                        cx={lineEndX}
                                        cy={labelY}
                                        r="2"
                                        fill={segment.color}
                                    />
                                </>
                            )}
                            <text
                                x={textX}
                                y={labelY}
                                textAnchor={textAnchor}
                                dominantBaseline="middle"
                                fill="var(--foreground)"
                                fontSize={clamp(safeSize * 0.041, 9.5, 12)}
                                fontWeight="600"
                                fontFamily="inherit"
                            >
                                {displayLabel}
                            </text>
                        </g>
                    );
                })}
            </svg>
            {withTooltip && hoveredSegment && tooltipState && (
                <div
                    className="pointer-events-none absolute z-30"
                    style={{ left: tooltipState.x, top: tooltipState.y }}
                >
                    <ChartTooltip
                        label={hoveredSegment.name}
                        items={[
                            { key: 'value', name: 'Jumlah', value: hoveredSegment.value, color: hoveredSegment.color },
                            { key: 'share', name: 'Persentase', value: `${((hoveredSegment.value / total) * 100).toFixed(1)}%`, color: hoveredSegment.color },
                        ]}
                        maxWidth={210}
                    />
                </div>
            )}
            </div>
        </ChartLegendLayout>
    );
}
