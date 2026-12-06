import React from 'react';
import CircularChartRenderer from './CircularChartRenderer';

export default function PieChart({
    size = 240,
    data = [],
    visualStyle = 'flat',
    depth = 30,
    bodyWidth = 100,
    bodyHeight = 60,
    labelsPosition = 'outside',
    labelPosition,
    labelsType = 'value',
    withLabels = true,
    withLabelsLine = true,
    withLegend = false,
    legendPosition = 'bottom',
    withTooltip = true,
    strokeColor = 'var(--background)',
    ...props
}) {
    return (
        <CircularChartRenderer
            type="pie"
            data={data}
            size={size}
            visualStyle={visualStyle}
            depth={depth}
            bodyWidth={bodyWidth}
            bodyHeight={bodyHeight}
            labelsPosition={labelPosition ?? labelsPosition}
            labelsType={labelsType}
            withLabels={withLabels}
            withLabelsLine={withLabelsLine}
            withLegend={withLegend}
            legendPosition={legendPosition}
            withTooltip={withTooltip}
            strokeColor={strokeColor}
            {...props}
        />
    );
}
