import { memo } from "react";
import { Link } from "@inertiajs/react";
import Badge from "@/components/gabungan/dasar/Badge";
import Button from "@/components/gabungan/dasar/Button";
import Checkbox from "@/components/gabungan/inputs/Checkbox";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Icon from "@/components/gabungan/dasar/Icon";
import Input from "@/components/gabungan/inputs/Input";
import Typography from "@/components/gabungan/dasar/Typography";
import { Section } from "@/components/gabungan/layouts/Layout";
import GridMotion from "@/components/reactbit/micro/GridMotion";

const PALETTE_COLORS = [
    "#A3E635",
    "#22D3EE",
    "#A78BFA",
    "#F97316",
    "#FFF000",
    "#38BDF8",
    "#F43F5E",
    "#10B981",
    "#EC4899",
    "#6366F1",
];

const SHAPES = [
    "pill",
    "default",
    "kiri-bawah-kanan-kapsul",
    "kiri-atas-kanan-bawah",
    "kiri-atas-kanan-atas",
    "kiri-bawah-kanan-bawah",
];

const BUTTON_VARIANTS = [
    "filled",
    "soft",
    "outlined",
    "3d",
    "duotone",
    "gradient",
    "game",
    "inset",
];
const BUTTON_LABELS = ["Button", "Explore", "Action", "Submit", "Launch", "Next"];

const CARD_VARIANTS = [
    "filled",
    "soft",
    "outlined",
    "3d",
    "duotone",
    "gradient",
    "inset",
];
const CARD_THREE_D_SIDES = [
    ["top", "left"],
    ["bottom", "right"],
    ["top", "right"],
    ["bottom", "left"],
];
const CARD_LABELS = ["Card", "Surface", "Panel", "Glass", "3D Box", "Stack"];

const BADGE_VARIANTS = [
    "filled",
    "soft",
    "outlined",
    "3d",
    "duotone",
    "gradient",
    "inset",
];
const BADGE_ICONS = [null, "check", "info", "chart", "lock", "settings"];
const BADGE_LABELS = ["Badge", "New", "Pro", "Live", "Beta", "v2.0"];

const ICON_NAMES = [
    "dashboard",
    "home",
    "chart",
    "code",
    "lock",
    "unlock",
    "settings",
    "search",
    "filter",
    "view",
    "download",
    "upload",
    "refresh",
    "file",
    "info",
    "ph:rocket-launch",
    "ph:sparkle",
    "ph:code",
    "ph:cpu",
    "ph:lightning",
];
const ICON_THEMES = ["filled", "outline", "two-tone"];
const PHOSPHOR_WEIGHTS = ["regular", "bold", "fill", "duotone"];

const FONT_FAMILIES = [
    "default",
    "serif",
    "mono",
    "poppins",
    "playfair-display",
    "jetbrains-mono",
    "impact",
];
const TYPOGRAPHY_LABELS = ["Aa", "Bb", "Ag", "UI", "Tx", "Hx"];
const TRACKINGS = ["tight", "normal", "wide", "wider"];

const INPUT_VARIANTS = [
    "default",
    "filled",
    "soft",
    "outlined",
    "gradient",
    "3d",
    "duotone",
];
const INPUT_PLACEHOLDERS = [
    "Search UI...",
    "Email address",
    "Project name",
    "API Key...",
    "Username",
];
const INPUT_ICONS = ["search", "mail", "lock", "user", "filter"];

const CHECKBOX_VARIANTS = [
    "filled",
    "soft",
    "outlined",
    "3d",
    "duotone",
    "gradient",
];
const CHECKBOX_LABELS = ["Active", "Auto Sync", "Dark Mode", "Verified", "Public"];

const CHART_TYPES = ["bar", "line", "area", "donut", "pie"];
const CHART_SAMPLES = [
    [38, 74, 52, 91],
    [65, 45, 88, 70],
    [30, 62, 48, 85],
];

function pickRandom(list, seed) {
    return list[Math.abs(seed) % list.length];
}

// MiniChart SVG murni
const MiniSvgChart = memo(function MiniSvgChart({ type, values, color, secondColor }) {
    const palette = [color, secondColor, "#38BDF8", "#F97316"];
    const w = 128;
    const h = 62;

    if (type === "bar") {
        const barW = 20;
        const gap = 10;
        const startX = (w - (values.length * barW + (values.length - 1) * gap)) / 2;
        return (
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
                {values.map((v, i) => {
                    const bh = Math.max(8, (v / 100) * (h - 10));
                    return (
                        <rect
                            key={i}
                            x={startX + i * (barW + gap)}
                            y={h - bh - 4}
                            width={barW}
                            height={bh}
                            rx={4}
                            fill={i % 2 === 0 ? color : secondColor}
                        />
                    );
                })}
            </svg>
        );
    }

    if (type === "line" || type === "area") {
        const padX = 12;
        const stepX = (w - padX * 2) / (values.length - 1);
        const pts = values.map((v, i) => [
            padX + i * stepX,
            h - 8 - (v / 100) * (h - 16),
        ]);
        const lineD = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
        const areaD = `${lineD} L${pts[pts.length - 1][0].toFixed(1)},${h - 4} L${pts[0][0].toFixed(1)},${h - 4} Z`;
        return (
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
                {type === "area" && <path d={areaD} fill={color} fillOpacity={0.22} />}
                <path d={lineD} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                {pts.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={3} fill={secondColor} stroke="#1A2E14" strokeWidth={1.2} />
                ))}
            </svg>
        );
    }

    const cx = w / 2;
    const cy = h / 2;
    const r = 24;
    const total = values.reduce((acc, v) => acc + v, 0) || 1;
    let angle = -Math.PI / 2;

    return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
            {values.map((v, i) => {
                const slice = (v / total) * Math.PI * 2;
                const x1 = cx + r * Math.cos(angle);
                const y1 = cy + r * Math.sin(angle);
                angle += slice;
                const x2 = cx + r * Math.cos(angle);
                const y2 = cy + r * Math.sin(angle);
                const large = slice > Math.PI ? 1 : 0;
                const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
                return <path key={i} d={d} fill={palette[i % palette.length]} />;
            })}
            {type === "donut" && <circle cx={cx} cy={cy} r={12.5} fill="#1A2E14" />}
        </svg>
    );
});

const LIVE_COMPONENT_TILES = [
    ({ tick, seed = 0 }) => {
        const s = tick * 3 + seed;
        const variant = pickRandom(BUTTON_VARIANTS, s + 1);
        const color = pickRandom(PALETTE_COLORS, s * 2 + 3);
        const shape = pickRandom(SHAPES, s + 5);
        const label = pickRandom(BUTTON_LABELS, s + 2);
        const flipHorizontal = (s + 1) % 5 === 0;

        return (
            <Button
                variant={variant}
                color={color}
                size="md"
                shape={shape}
                radius={12}
                effect="none"
                flipHorizontal={flipHorizontal}
                width="fit"
                className="!pointer-events-none !px-5 !py-2 !text-sm !font-semibold"
            >
                {label}
            </Button>
        );
    },
    ({ tick, seed = 0 }) => {
        const s = tick * 4 + seed;
        const variant = pickRandom(CARD_VARIANTS, s + 2);
        const color = pickRandom(PALETTE_COLORS, s * 3 + 1);
        const shape = pickRandom(SHAPES, s + 4);
        const threeDSides = pickRandom(CARD_THREE_D_SIDES, s + 3);
        const label = pickRandom(CARD_LABELS, s + 1);
        const cornerFrame = s % 4 === 1;

        return (
            <CustomCard
                variant={variant}
                color={color}
                shape={shape}
                threeDSides={threeDSides}
                threeDDepth={4}
                threeDBevel={s % 2 === 0}
                effect="none"
                stack={false}
                cornerFrame={cornerFrame}
                width="fit"
                padding="px-5 py-3"
                radius={12}
                mobileAutoContainer={false}
                className="!min-w-[84px] !items-center !justify-center !text-center !text-sm !font-semibold"
            >
                {label}
            </CustomCard>
        );
    },
    ({ tick, seed = 0 }) => {
        const s = tick * 5 + seed;
        const variant = pickRandom(BADGE_VARIANTS, s + 3);
        const color = pickRandom(PALETTE_COLORS, s * 2 + 5);
        const shape = pickRandom(SHAPES, s + 1);
        const leftIcon = pickRandom(BADGE_ICONS, s + 2);
        const label = pickRandom(BADGE_LABELS, s + 6);
        const dot = !leftIcon && s % 2 === 0;

        return (
            <Badge
                variant={variant}
                color={color}
                size="lg"
                shape={shape}
                radius={10}
                effect="none"
                dot={dot}
                pulse={false}
                leftIcon={leftIcon}
                className="!pointer-events-none !px-3.5 !text-xs !font-semibold"
            >
                {label}
            </Badge>
        );
    },
    ({ tick, seed = 0 }) => {
        const s = tick * 2 + seed;
        const iconName = pickRandom(ICON_NAMES, s + 1);
        const accent = pickRandom(PALETTE_COLORS, s * 3 + 2);
        const theme = pickRandom(ICON_THEMES, s + 4);
        const phosphorWeight = pickRandom(PHOSPHOR_WEIGHTS, s + 5);
        const secondaryAccent = pickRandom(PALETTE_COLORS, s + 6);

        return (
            <div className="flex items-center gap-2 text-sm font-semibold text-white/95">
                <Icon
                    name={iconName}
                    size={22}
                    theme={theme}
                    phosphorWeight={phosphorWeight}
                    strokeWidth={3}
                    color={accent}
                    fill={theme === "two-tone" ? [accent, secondaryAccent] : accent}
                />
                <span>Icon</span>
            </div>
        );
    },
    ({ tick, seed = 0 }) => {
        const s = tick * 3 + seed;
        const fontFamily = pickRandom(FONT_FAMILIES, s + 5);
        const accent = pickRandom(PALETTE_COLORS, s * 2 + 1);
        const label = pickRandom(TYPOGRAPHY_LABELS, s + 2);
        const tracking = pickRandom(TRACKINGS, s + 3);
        const italic = s % 2 === 1;
        const underline = s % 4 === 2;
        const uppercase = s % 5 === 0;
        const highlight = s % 6 === 3;

        return (
            <Typography
                as="span"
                variant="span"
                fontFamily={fontFamily}
                size="lg"
                weight="bold"
                tracking={tracking}
                italic={italic}
                underline={underline}
                uppercase={uppercase}
                highlight={highlight}
                highlightColor={accent}
                color={highlight ? "#111827" : accent}
                className="!text-lg"
            >
                {label}
            </Typography>
        );
    },
    ({ tick, seed = 0 }) => {
        const s = tick * 4 + seed;
        const variant = pickRandom(INPUT_VARIANTS, s + 1);
        const color = pickRandom(PALETTE_COLORS, s * 2 + 3);
        const placeholder = pickRandom(INPUT_PLACEHOLDERS, s + 2);
        const icon = pickRandom(INPUT_ICONS, s + 4);
        const radius = s % 2 === 0 ? 999 : 10;

        return (
            <div className="w-[148px] max-w-full pointer-events-none">
                <Input
                    variant={variant}
                    color={color}
                    size="xs"
                    radius={radius}
                    readOnly
                    placeholder={placeholder}
                    leadingIcon={<Icon name={icon} size={13} color={color} />}
                    inputClassName="!h-8 !min-h-[32px] !text-[11px] !text-white placeholder:!text-white/65"
                />
            </div>
        );
    },
    ({ tick, seed = 0 }) => {
        const s = tick * 3 + seed;
        const variant = pickRandom(CHECKBOX_VARIANTS, s + 2);
        const color = pickRandom(PALETTE_COLORS, s * 3 + 1);
        const label = pickRandom(CHECKBOX_LABELS, s + 3);
        const isSwitch = s % 2 === 1;
        const isChecked = s % 3 !== 0;
        const indeterminate = !isSwitch && !isChecked && s % 2 === 0;

        return (
            <div className="pointer-events-none">
                <Checkbox
                    type={isSwitch ? "switch" : "checkbox"}
                    variant={variant}
                    color={color}
                    size={16}
                    radius={5}
                    checked={isChecked}
                    indeterminate={indeterminate}
                    readOnly
                    label={label}
                    labelClassName="!text-xs !font-semibold !text-white/95"
                />
            </div>
        );
    },
    ({ tick, seed = 0 }) => {
        const s = tick * 5 + seed;
        const type = pickRandom(CHART_TYPES, s + 1);
        const color = pickRandom(PALETTE_COLORS, s * 2 + 4);
        const secondColor = pickRandom(PALETTE_COLORS, s * 3 + 2);
        const values = pickRandom(CHART_SAMPLES, s + 2);

        return (
            <div className="flex h-[74px] w-[136px] max-w-full items-center justify-center overflow-hidden pointer-events-none">
                <MiniSvgChart
                    type={type}
                    values={values}
                    color={color}
                    secondColor={secondColor}
                />
            </div>
        );
    },
];

export default function ComponentShowcase() {
    return (
        <Section
            id="component-showcase"
            type="default"
            variant="glass"
            color="#0C47A6"
            layer="above"
            radius={0}
            spacing={0}
            gap={0}
            container={false}
            className="relative isolate overflow-hidden !bg-neutral-950 transition-colors duration-300"
        >
            {/* LANGSUNG PAKAI overlayPosition & overlayOffset TANPA WRAPPER TAMBAHAN */}
            <Button
                as={Link}
                href="/components"
                variant="unstyled"
                gradient={false}
                textColor="#FFFFFF"
                overlayPosition="top-center"
                overlayOffset={24}
                shift={{ x: 0, y: 0 }}
                cornerFrame={{
                    style: "bracket",
                    line: false,
                    positions: ["bottom-left"],
                    marker: "icon",
                    icon: "star",
                    color: "#0B8597",
                    size: 27,
                    offset: 0,
                    lineLength: 18,
                }}
                width="fit"
                className="px-6 font-semibold"
            >
                <span>Komponen</span>
            </Button>

            <GridMotion
                items={LIVE_COMPONENT_TILES}
                preset="Showcase"
                autoRandomize={true}
                tileColor="#1A2E14"
                textColor="#ff0000"
                radius={3}
                speed={30}
                fade={0.2}
                angle={-27}
                theme="dark"
                className="!h-[320px] !w-full sm:!h-[500px]"
            />
        </Section>
    );
}
