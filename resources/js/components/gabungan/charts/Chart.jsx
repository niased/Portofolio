import React from 'react';
import Icon from '../dasar/Icon';
import Typography from '../dasar/Typography';

import LineChart from './LineChart';
import AreaChart from './AreaChart';
import BarChart from './BarChart';
import DonutChart from './DonutChart';
import PieChart from './PieChart';
import CompositeChart from './CompositeChart';
import RadarChart from './RadarChart';
import ScatterChart from './ScatterChart';
import ChartCard from './ChartCard';

const CHARTS = {
    line: LineChart,
    area: AreaChart,
    bar: BarChart,
    donut: DonutChart,
    pie: PieChart,
    composite: CompositeChart,
    radar: RadarChart,
    scatter: ScatterChart,
};

export default function Chart({
    type = 'line',
    title,
    description,
    action,
    loading = false,
    data,
    emptyMessage = 'Belum ada data untuk ditampilkan.',
    card = true,
    cardProps = {},
    chartProps = {},
    ...props
}) {
    const ChartComponent = CHARTS[type];

    const content = !ChartComponent ? (
        <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-5 text-center">
            <Icon name="alert" size={24} color="red" />
            <Typography variant="small" weight="semibold" color="var(--foreground)">
                Tipe chart tidak dikenal
            </Typography>
            <Typography variant="caption" color="var(--muted-foreground)">
                Tipe "{String(type)}" belum tersedia. Pilih: {Object.keys(CHARTS).join(', ')}.
            </Typography>
        </div>
    ) : loading ? (
        <div className="flex min-h-44 flex-col items-center justify-center gap-2">
            <Icon name="refresh" size={22} color="auto" className="animate-spin" />
            <Typography variant="small" color="var(--muted-foreground)">Memuat data chart...</Typography>
        </div>
    ) : !Array.isArray(data) || data.length === 0 ? (
        <div className="flex min-h-40 flex-col items-center justify-center gap-2 text-center">
            <Icon name="chart" size={28} color="auto" />
            <Typography variant="small" color="var(--muted-foreground)">{emptyMessage}</Typography>
        </div>
    ) : (
        <ChartComponent data={data} {...props} {...chartProps} />
    );

    if (!card) return <div className="w-full min-w-0">{content}</div>;

    return (
        <ChartCard title={title} description={description} action={action} {...cardProps}>
            {content}
        </ChartCard>
    );
}

export {
    LineChart,
    AreaChart,
    BarChart,
    DonutChart,
    PieChart,
    CompositeChart,
    RadarChart,
    ScatterChart,
    ChartCard,
};
