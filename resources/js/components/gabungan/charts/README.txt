UNIVERSAL CHART TOOLTIP — CUSTOM DESIGN

Design:
- Adaptive background/foreground tokens for dark and light themes.
- Compact rounded surface with subtle border and shadow.
- Clear title/category header.
- Series rows with colored dot, name, and right-aligned value.
- Indonesian number formatting with up to 2 decimal digits.
- Keeps cursor/crosshair behavior from Mantine/Recharts.
- Optional caller-provided tooltipProps.content is respected.

Shared file:
- ChartTooltip.jsx

Updated renderers:
- LineChart.jsx
- AreaChart.jsx
- BarChart.jsx
- CompositeChart.jsx
- RadarChart.jsx
- ScatterChart.jsx
- CircularChartRenderer.jsx (Pie/Donut)

Axis charts:
- Use Mantine's getFilteredChartTooltipPayload to remove empty style-only
  payload entries before rendering.
- Use tooltipProps.content for the shared custom UI.
- tooltipAnimationDuration defaults to 140ms.
- If a consumer supplies tooltipProps.content, the consumer's content wins.

Scatter:
- Uses the same UI while retaining its specific payload shape and series
  filtering behavior.

Pie/Donut:
- Replaces native SVG <title> browser tooltip with the same styled tooltip.
- Shows category title, quantity, and percentage.
- Existing 3D, rotation, labels, segment hover, hide/show legend, and spacing
  behaviors remain.

Install all files into components/gabungan/chart/ using the same names.
No ComponentLab files need updating because the Chart facade passes props
through and all chart types consume the shared tooltip internally.

Validation:
All included JSX files passed syntax/transpile validation. A full project
build and browser interaction test still need to be run.
