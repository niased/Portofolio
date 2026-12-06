import { useState } from "react";
import { Link } from "@inertiajs/react";
import Button from "@/components/gabungan/dasar/Button";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";
import HybridDropdown from "@/components/gabungan/inputs/HybridDropdown";
import { Container, Section } from "@/components/gabungan/layouts/Layout";

const DROPDOWN_OPTIONS = [
    { value: "react", label: "React", subLabel: "UI library" },
    { value: "laravel", label: "Laravel", subLabel: "Backend framework" },
    { value: "tailwind", label: "Tailwind CSS", subLabel: "Styling" },
    { value: "postgres", label: "PostgreSQL", subLabel: "Database" },
];

const SHOWCASE_ITEMS = [
    {
        id: "buttons",
        title: "Buttons & interactions",
        description: "Flexible styles, shapes, effects, and states.",
        size: "large",
    },
    {
        id: "cards",
        title: "Cards & surfaces",
        description: "Composable surfaces with depth and visual effects.",
        size: "large",
    },
    {
        id: "typography",
        title: "Typography",
        description: "Consistent type hierarchy, weight, and spacing.",
        size: "small",
    },
    {
        id: "dropdown",
        title: "Smart dropdowns",
        description: "Searchable options with flexible selection.",
        size: "small",
    },
    {
        id: "backgrounds",
        title: "Animated backgrounds",
        description: "React Bits effects inside reusable components.",
        size: "small",
    },
];

function ShowcaseCard({ item, children }) {
    const isLarge = item.size === "large";
    const isDropdown = item.id === "dropdown";

    return (
        <article
            id={item.id}
            className={[
                "group relative flex min-w-0 flex-col rounded-[1.5rem] border",
                "border-neutral-200/80 bg-white/85",
                "transition-all duration-300",
                "hover:-translate-y-0.5 hover:border-neutral-300",
                "hover:shadow-xl hover:shadow-neutral-950/[0.035]",
                "dark:border-white/[0.075] dark:bg-[#151419]",
                "dark:hover:border-white/15 dark:hover:shadow-black/20",
                isDropdown
                    ? "z-30 overflow-visible"
                    : "overflow-hidden",
                isLarge ? "md:col-span-3" : "md:col-span-2",
            ].join(" ")}
        >
            {/* LIVE COMPONENT PREVIEW */}
            <div
                className={[
                    "relative flex min-w-0 items-center justify-center",
                    "rounded-t-[1.5rem]",
                    "bg-neutral-100/80 dark:bg-[#0E0D11]",
                    isLarge
                        ? "min-h-[230px] p-5 sm:min-h-[255px] sm:p-7"
                        : "min-h-[195px] p-4 sm:min-h-[215px] sm:p-5",
                    isDropdown
                        ? "z-20 overflow-visible"
                        : "overflow-hidden",
                ].join(" ")}
            >
                {!isDropdown && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-25"
                        style={{
                            backgroundImage:
                                "radial-gradient(circle, rgba(128,128,128,.3) 0.8px, transparent 0.8px)",
                            backgroundSize: "16px 16px",
                        }}
                    />
                )}

                <div className="relative z-10 flex w-full min-w-0 items-center justify-center">
                    {children}
                </div>
            </div>

            {/* CARD INFORMATION */}
            <div className="flex flex-1 items-start px-5 py-5 sm:px-6 sm:py-5">
                <div className="min-w-0">
                    <Typography
                        variant="h3"
                        as="h3"
                        weight="semibold"
                        className="!text-base !tracking-tight sm:!text-lg"
                    >
                        {item.title}
                    </Typography>

                    <Typography
                        variant="small"
                        className="mt-2 block max-w-md !leading-6 !text-neutral-600 dark:!text-neutral-400"
                    >
                        {item.description}
                    </Typography>
                </div>
            </div>
        </article>
    );
}

export default function ComponentShowcase({ layoutType = "card" }) {
    const [selectedTechnology, setSelectedTechnology] = useState("react");
    const isCard = layoutType === "card";

    return (
        <Section
            id="component-showcase"
            type="default"
            variant="3d"
            color="#0C47A6"
            layer="above"
            bg="flux-lines"
    bgProps={{"colors":["#D0021B","#FFF000","#154BC9"],"speed":0.5,"glow":4,"mouseInteraction":true}}
            radius={28}
            spacing={0}
            gap={24}
            container={true}
            className="transition-colors duration-300"
        >
            <Container
                size={1408}
                px={16}
                py={0}
                shift={{ x: 0, y: 0 }}
                layer="above"
                fullBleed={true}
                card={isCard}
                radius={28}
                cardProps={{
                    variant: "default",
                    padding: 40,
                    gap: 32,
                    shape:"kiri-bawah-kanan-kapsul",
                    className:
                        "relative isolate overflow-visible !border !border-neutral-200/80 !bg-neutral-50/95 !text-neutral-950 !shadow-2xl !shadow-black/15 dark:!border-white/10 dark:!bg-neutral-950/95 dark:!text-neutral-100",
                }}
            >
                {/* SECTION HEADER */}
                <div className="mb-8 flex flex-col gap-6 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-3xl">
                        <Typography
                            variant="h2"
                            as="h2"
                            weight="semibold"
                            balance
                            className="!text-3xl !leading-tight !tracking-tight sm:!text-5xl"
                        >
                            Small details.
                            <br className="hidden sm:block" />{" "}
                            <span className="text-neutral-400 dark:text-neutral-500">
                                Thoughtfully built.
                            </span>
                        </Typography>

                        <Typography
                            variant="lead"
                            className="mt-4 max-w-2xl !text-base !leading-7 !text-neutral-600 dark:!text-neutral-400"
                        >
                            A collection of reusable components, interactive
                            elements, and visual experiments from my UI library.
                        </Typography>
                    </div>

                    <Link
                        href="/components"
                        className={[
                            "group inline-flex w-fit shrink-0 items-center gap-2",
                            "rounded-full bg-neutral-950 px-5 py-3",
                            "text-sm font-semibold text-white",
                            "transition-all duration-200",
                            "hover:-translate-y-0.5 hover:bg-neutral-800",
                            "dark:bg-lime-300 dark:text-neutral-950",
                            "dark:hover:bg-lime-200",
                        ].join(" ")}
                    >
                        Explore components
                        <Icon
                            name="arrowUpRight"
                            size={17}
                            fill="currentColor"
                            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                    </Link>
                </div>

                {/* SHOWCASE GRID */}
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-6 md:gap-4">
                    {SHOWCASE_ITEMS.map((item) => (
                        <ShowcaseCard key={item.id} item={item}>
                            {item.id === "buttons" && (
                                <div className="flex w-full max-w-[440px] flex-col items-center gap-7">
                                    <div className="flex flex-wrap items-center justify-center gap-3">
                                        <Button
                                            variant="flat"
                                            color="black"
                                            size="lg"
                                            shape="pill"
                                            width="full"
                                            className={[
                                                "!w-auto !rounded-full !border-transparent",
                                                "!bg-neutral-950 !px-5 !text-white",
                                                "hover:!bg-neutral-800",
                                                "dark:!bg-lime-300 dark:!text-neutral-950",
                                                "dark:hover:!bg-lime-200",
                                            ].join(" ")}
                                        >
                                            Primary
                                            <Icon name="like" size={16} />
                                        </Button>

                                        <Button
                                            variant="outlined"
                                            color="default"
                                            size="xs"
                                            shape="square"
                                            width="fit"
                                            className={[
                                                "!w-auto !rounded-full !px-5",
                                                "!border-neutral-300 !bg-transparent",
                                                "!text-neutral-700",
                                                "hover:!bg-neutral-100",
                                                "dark:!border-white/20 dark:!text-neutral-200",
                                                "dark:hover:!bg-white/5",
                                            ].join(" ")}
                                        >
                                            Secondary
                                        </Button>

                                        <Button
                                            variant="flat"
                                            color="default"
                                            effect="neon"
                                            size="sm"
                                            shape="kiri-bawah-kanan-kapsul"
                                            width="fit"
                                            className={[
                                                "!w-auto !rounded-full !border-transparent",
                                                "!bg-neutral-200/70 !px-5 !text-neutral-700",
                                                "hover:!bg-neutral-200",
                                                "dark:!bg-white/10 dark:!text-neutral-200",
                                                "dark:hover:!bg-white/15",
                                            ].join(" ")}
                                        >
                                            Soft
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            color="default"
                                            effect="glow"
                                            size="sm"
                                            shape="kiri-bawah-kanan-kapsul"
                                            width="fit"
                                            className={[
                                                "!w-auto !rounded-full !border-transparent",
                                                "!bg-neutral-200/70 !px-5 !text-neutral-700",
                                                "hover:!bg-neutral-200",
                                                "dark:!bg-white/10 dark:!text-neutral-200",
                                                "dark:hover:!bg-white/15",
                                            ].join(" ")}
                                        >
                                            Soft
                                        </Button>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-neutral-500 dark:text-neutral-400">
                                        <span className="flex items-center gap-2">
                                            <span className="size-1.5 rounded-full bg-lime-400" />
                                            Variant
                                        </span>
                                        <span>Shape</span>
                                        <span>Size</span>
                                        <span>Color</span>
                                    </div>
                                </div>
                            )}

                            {item.id === "cards" && (
                                <div className="relative w-full max-w-[390px] px-3 pb-3">
                                    <CustomCard
                                        variant="default"
                                        color="default"
                                        shape="kiri-atas-kanan-bawah"
                                        padding="p-5 sm:p-6"
                                        gap="gap-4"
                                        stack={false}
                                        stackShape="persegi-membulat"
                                        stackDepth={2}
                                        stackOffset={8}
                                        stackRotate={-3}
                                        stackTranslateX={5}
                                        stackTranslateY={7}
                                        stackColor="#A3E635"
                                        stackBorderColor="#64748B"
                                        stackBorderWidth={1}
                                        className="!rounded-3xl !border-neutral-200 !bg-white dark:!border-white/10 dark:!bg-neutral-900"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="grid size-10 place-items-center rounded-2xl bg-lime-300/25 text-lime-800 dark:text-lime-300">
                                                <Icon name="layers" size={21} fill="amber" />
                                            </span>

                                            <div className="min-w-0">
                                                <Typography
                                                    variant="small"
                                                    weight="semibold"
                                                >
                                                    CustomCard
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    className="!text-neutral-500 dark:!text-neutral-400"
                                                >
                                                    Composable surface
                                                </Typography>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <span className="rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-600 dark:bg-white/5 dark:text-neutral-300">
                                                Stack
                                            </span>
                                            <span className="rounded-lg bg-lime-300/20 px-3 py-2 text-xs text-lime-800 dark:text-lime-300">
                                                Effects
                                            </span>
                                            <span className="rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-600 dark:bg-white/5 dark:text-neutral-300">
                                                Themes
                                            </span>
                                        </div>
                                    </CustomCard>
                                </div>
                            )}

                            {item.id === "typography" && (
                                <div className="w-full max-w-[340px]">
                                    <Typography
                                        variant="h2"
                                        as="h3"
                                        weight="semibold"
                                        className="mt-2 !text-5xl !leading-none !tracking-[-0.05em]"
                                    >
                                        Aa
                                        <span className="text-neutral-400 dark:text-neutral-600">.</span>
                                    </Typography>

                                    <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-white/10">
                                        <div className="flex items-center justify-between gap-3 py-1.5">
                                            <Typography
                                                variant="h3"
                                                as="span"
                                                weight="semibold"
                                                className="!text-base !tracking-tight"
                                            >
                                                Heading
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                className="!text-neutral-500 dark:!text-neutral-400"
                                            >
                                                Semibold
                                            </Typography>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 py-1.5">
                                            <Typography
                                                variant="small"
                                                weight="normal"
                                                className="!text-sm"
                                            >
                                                Body copy
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                className="!text-neutral-500 dark:!text-neutral-400"
                                            >
                                                Regular
                                            </Typography>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {item.id === "dropdown" && (
                                <div className="relative z-50 w-full max-w-[310px]">
                                    <HybridDropdown
                                        value={selectedTechnology}
                                        options={DROPDOWN_OPTIONS}
                                        onChange={(value) =>
                                            setSelectedTechnology(value)
                                        }
                                        placeholder="Select technology..."
                                        searchPlaceholder="Search technologies..."
                                        allowCustom={false}
                                        direction="down"
                                        className="!relative !z-50 !w-full"
                                        inputClassName={[
                                            "!h-10 !rounded-xl",
                                            "!border-neutral-200 !bg-white",
                                            "!text-sm",
                                            "dark:!border-white/10 dark:!bg-neutral-900",
                                        ].join(" ")}
                                    />
                                </div>
                            )}

                            {item.id === "backgrounds" && (
                                <div className="w-full max-w-[310px]">
                                    <CustomCard
                                        variant="flat"
                                        color="default"
                                        bg="flux-lines"
                                        bgProps={{
                                            colors: [
                                                "#A3E635",
                                                "#22D3EE",
                                                "#A78BFA",
                                            ],
                                            speed: 0.4,
                                            glow: 3,
                                            mouseInteraction: true,
                                        }}
                                        bgOpacity={0.75}
                                        padding="p-5"
                                        gap="gap-3"
                                        className="!min-h-[140px] !justify-center !overflow-hidden !rounded-2xl !border !border-neutral-200/70 !bg-neutral-950 !text-white dark:!border-white/10"
                                    >
                                        <div className="relative z-10 flex items-center gap-3">
                                            <span className="grid size-10 place-items-center rounded-xl border border-white/20 bg-black/30 text-lime-300 backdrop-blur">
                                                <Icon name="code" size={21} />
                                            </span>

                                            <div>
                                                <Typography
                                                    variant="small"
                                                    weight="semibold"
                                                    className="!text-white"
                                                >
                                                    Flux Lines
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    className="!text-white/65"
                                                >
                                                    React Bits Background
                                                </Typography>
                                            </div>
                                        </div>

                                        <div className="relative z-10 flex flex-wrap gap-2">
                                            <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1 text-[10px] text-white/80">
                                                Animated
                                            </span>
                                            <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1 text-[10px] text-white/80">
                                                Interactive
                                            </span>
                                        </div>
                                    </CustomCard>
                                </div>
                            )}
                        </ShowcaseCard>
                    ))}
                </div>
            </Container>
        </Section>
    );
}
