import React from 'react';
import CircularChartRenderer from './CircularChartRenderer';

export default function DonutChart({
    size = 240,
    thickness = 30,
    data = [],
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
    ...props
}) {
    return (
        <CircularChartRenderer
            type="donut"
            data={data}
            size={size}
            thickness={thickness}
            visualStyle={visualStyle}
            depth={depth}
            bodyWidth={bodyWidth}
            bodyHeight={bodyHeight}
            labelsPosition={labelsPosition}
            labelsType={labelsType}
            withLabels={withLabels}
            withLabelsLine={withLabelsLine}
            withLegend={withLegend}
            legendPosition={legendPosition}
            withTooltip={withTooltip}
            chartLabel={chartLabel}
            centerValue={centerValue}
            strokeColor={strokeColor}
            {...props}
        />
    );
}
