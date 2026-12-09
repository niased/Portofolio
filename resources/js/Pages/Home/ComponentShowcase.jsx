import Badge from "@/components/gabungan/dasar/Badge";
import Button from "@/components/gabungan/dasar/Button";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";
import { Section } from "@/components/gabungan/layouts/Layout";
import GridMotion from "@/components/reactbit/micro/GridMotion";

const BUTTON_VARIANTS = ["filled", "soft", "outlined", "glass", "3d", "gradient"];
const CARD_VARIANTS = ["filled", "soft", "outlined", "glass", "3d", "duotone"];
const BADGE_VARIANTS = ["filled", "soft", "outlined", "glass", "3d", "gradient"];
const PALETTE_COLORS = ["#A3E635", "#22D3EE", "#A78BFA", "#F97316", "#FFF000", "#38BDF8"];
const SHAPES = ["pill", "default", "kiri-bawah-kanan-kapsul", "kiri-atas-kanan-bawah"];
const ICON_NAMES = ["layers", "code", "chart", "dashboard", "lock", "code"];
const FONT_FAMILIES = ["default", "serif", "mono"];

function pickRandom(list, seed) {
    return list[Math.abs(seed) % list.length];
}

const LIVE_COMPONENT_TILES = [
    ({ tick }) => {
        const variant = pickRandom(BUTTON_VARIANTS, tick * 3 + 1);
        const color = pickRandom(PALETTE_COLORS, tick * 5 + 2);
        const shape = pickRandom(SHAPES, tick * 2 + 3);
        return (
            <Button
                variant={variant}
                color={color}
                size="xs"
                shape={shape}
                width="fit"
                className="!pointer-events-none !px-3 !py-1 !text-[10px] !font-semibold"
            >
                Btn
            </Button>
        );
    },
    ({ tick }) => {
        const variant = pickRandom(CARD_VARIANTS, tick * 4 + 2);
        const color = pickRandom(PALETTE_COLORS, tick * 3 + 4);
        const shape = pickRandom(SHAPES, tick * 5 + 1);
        return (
            <CustomCard
                variant={variant}
                color={color}
                shape={shape}
                threeDSides={["top", "left"]}
                threeDDepth={2}
                width="fit"
                padding="px-3 py-1.5"
                radius={8}
                mobileAutoContainer={false}
                className="!min-w-[48px] !items-center !justify-center !text-center !text-[10px] !font-semibold"
            >
                Card
            </CustomCard>
        );
    },
    ({ tick }) => {
        const variant = pickRandom(BADGE_VARIANTS, tick * 5 + 3);
        const color = pickRandom(PALETTE_COLORS, tick * 2 + 1);
        return (
            <Badge
                variant={variant}
                color={color}
                size="xs"
                dot={tick % 2 === 0}
                className="!pointer-events-none"
            >
                Badge
            </Badge>
        );
    },
    ({ tick }) => {
        const iconName = pickRandom(ICON_NAMES, tick * 2 + 1);
        const accent = pickRandom(PALETTE_COLORS, tick * 7 + 3);
        return (
            <div className="flex items-center gap-1.5 text-[10px] font-medium text-white/95">
                <Icon name={iconName} size={13} color={accent} />
                <span>Icon</span>
            </div>
        );
    },
    ({ tick }) => {
        const fontFamily = pickRandom(FONT_FAMILIES, tick * 3 + 5);
        const accent = pickRandom(PALETTE_COLORS, tick * 4 + 1);
        const italic = tick % 2 === 1;
        return (
            <Typography
                as="span"
                variant="span"
                fontFamily={fontFamily}
                weight="bold"
                italic={italic}
                color={accent}
                className="!text-[11px]"
            >
                Aa
            </Typography>
        );
    },
];

export default function ComponentShowcase() {
    return (
        <Section
            id="component-showcase"
            type="default"
            variant="gradient"
            color="#0C47A6"
            layer="above"
            radius={2}
            spacing={0}
            gap={0}
            container={false}
            className="relative isolate overflow-hidden !bg-neutral-950 transition-colors duration-300"
        >
            <GridMotion
                items={LIVE_COMPONENT_TILES}
                autoRandomize={true}
                preset="Showcase"
                randomizeInterval={1150}
                rows={5}
                aspectRatio={1.55}
                gap={14}
                radius={1}
                angle={-10}
                speed={18}
                direction="alternate"
                parallax={0.5}
                spotlight={0.75}
                dim={0.22}
                fade={0.25}
                tileColor="#4A1912"
                textColor="#F8FAFC"
                theme="dark"
                className="!h-[320px] !w-full sm:!h-[500px]"
            />
        </Section>
    );
}
