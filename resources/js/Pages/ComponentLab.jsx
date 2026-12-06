import { useMemo, useState } from "react";
import PortfolioLayout from "@/Layouts/PortfolioLayout";
import Button from "@/components/gabungan/dasar/Button";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";
import { Section } from "@/components/gabungan/layouts/Layout";
import Search from "@/components/gabungan/inputs/Search";

const componentGroups = [
    { title: "Dasar", icon: "view-grid-card", description: "Komponen visual inti.", items: ["Button", "CustomCard", "Typography", "Icon", "ApplicationLogo"] },
    { title: "Inputs", icon: "horizontal-tidy-up", description: "Input, pencarian, dan pilihan.", items: ["Input", "Search", "HybridDropdown"] },
    { title: "Feedback", icon: "inbox", description: "Status dan umpan balik antarmuka.", items: ["Loading", "Skeleton", "EmptyState", "Notifikasi"] },
    { title: "Data & Visualisasi", icon: "data-display", description: "Tabel dan komponen visualisasi data.", items: ["Tabel", "TabelPivot", "BarChart", "LineChart", "DonutChart"] },
    { title: "Layout & Navigasi", icon: "layout-four", description: "Struktur halaman dan navigasi.", items: ["Container", "Section", "Navbar", "Breadcrumb", "Burger"] },
    { title: "ReactBits", icon: "code", description: "Eksperimen visual dan animasi.", items: ["SpotlightCard", "MagicBento", "GlassSurface", "GradientWaves", "Dither"] },
];

const allComponents = componentGroups.flatMap((group) => group.items.map((name) => ({ name, category: group.title })));

function createDefaultSettings() {
    return {
        buttonVariant: "filled",
        buttonSize: "md",
        buttonShape: "pill",
        buttonColor: "black",
        buttonLabel: "Get started",
        cardShape: "rounded",
        cardPadding: "p-5",
        cardBorder: true,
        cardShadow: false,
        fontSize: "xl",
        fontWeight: "semibold",
        sampleText: "Designed to be consistent",
        iconName: "layers",
        iconSize: 36,
        iconTone: "lime",
        searchSize: "md",
        searchShape: "pill",
        searchPlaceholder: "Search components...",
        canvas: "dark",
        demoRadius: 18,
        demoPadding: 28,
        demoBorder: false,
        demoShadow: false,
    };
}

function SelectControl({ label, value, onChange, options }) {
    return (
        <label className="block min-w-0 space-y-2">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-white/25 dark:focus:ring-white/10"
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        </label>
    );
}

function TextControl({ label, value, onChange, placeholder }) {
    return (
        <label className="block min-w-0 space-y-2">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <input
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-white/25 dark:focus:ring-white/10"
            />
        </label>
    );
}

function RangeControl({ label, value, onChange, min, max, suffix = "", step = 1 }) {
    return (
        <label className="block min-w-0 space-y-2">
            <span className="flex items-center justify-between gap-3 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                <span>{label}</span>
                <span className="tabular-nums text-neutral-900 dark:text-neutral-100">{value}{suffix}</span>
            </span>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(event) => onChange(Number(event.target.value))}
                className="h-2 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
            />
        </label>
    );
}

function ToggleControl({ label, checked, onChange }) {
    return (
        <label className="flex min-h-10 items-center justify-between gap-3 rounded-lg border border-neutral-200 px-3 py-2 dark:border-white/10">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="size-4 cursor-pointer accent-neutral-900 dark:accent-neutral-100"
            />
        </label>
    );
}

function MiniTable({ compact = false }) {
    const rows = compact
        ? [["Button", "Dasar", "Ready"], ["Search", "Inputs", "Ready"]]
        : [["Button", "Dasar", "Ready"], ["Search", "Inputs", "Ready"], ["CustomCard", "Dasar", "Ready"]];

    return (
        <div className="w-full max-w-lg overflow-hidden rounded-xl border border-neutral-200 bg-white text-left dark:border-white/10 dark:bg-neutral-900">
            <div className="grid grid-cols-3 border-b border-neutral-200 bg-neutral-50 px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-neutral-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-400">
                <span>Component</span><span>Category</span><span>Status</span>
            </div>
            {rows.map((row) => (
                <div key={row[0]} className="grid grid-cols-3 border-b border-neutral-100 px-4 py-3 text-xs last:border-0 dark:border-white/[0.06]">
                    {row.map((cell, index) => <span key={cell} className={index === 2 ? "text-neutral-500 dark:text-neutral-400" : "text-neutral-800 dark:text-neutral-200"}>{cell}</span>)}
                </div>
            ))}
        </div>
    );
}

function ComponentPreview({ name, settings, previewSearch, setPreviewSearch }) {
    const titleClass = "text-neutral-900 dark:text-neutral-100";
    const mutedClass = "text-neutral-500 dark:text-neutral-400";

    switch (name) {
        case "Button":
            return (
                <Button
                    type="button"
                    variant={settings.buttonVariant}
                    color={settings.buttonColor}
                    size={settings.buttonSize}
                    shape={settings.buttonShape}
                    width="auto"
                    className={`!px-6 !py-3 ${settings.buttonShape === "pill" ? "!rounded-full" : settings.buttonShape === "square" ? "!rounded-md" : "!rounded-xl"} ${settings.demoShadow ? "!shadow-lg" : "!shadow-none"}`}
                >
                    {settings.buttonLabel || "Button label"}
                </Button>
            );
        case "CustomCard":
            return (
                <CustomCard
                    variant="outlined"
                    shape={settings.cardShape}
                    padding={settings.cardPadding}
                    gap="gap-3"
                    className={`w-full max-w-sm ${settings.cardBorder ? "" : "!border-transparent"} ${settings.cardShadow ? "!shadow-xl" : "!shadow-none"}`}
                >
                    <div className="flex items-center justify-between gap-3">
                        <Typography variant="overline" color="muted">COMPONENT PREVIEW</Typography>
                        <Icon name="layers" size={18} />
                    </div>
                    <Typography variant="h3" size="xl" weight="semibold">A reusable card</Typography>
                    <Typography variant="body" color="muted">A flexible surface for content, actions, and supporting information.</Typography>
                    <div className="pt-1"><Button size="sm" width="auto" shape="pill" variant="filled" color="black" className="px-4">View details</Button></div>
                </CustomCard>
            );
        case "Typography":
            return (
                <div className="max-w-xl text-center">
                    <Typography variant="overline" color="muted">TYPOGRAPHY SYSTEM</Typography>
                    <Typography variant="h2" size={settings.fontSize} weight={settings.fontWeight} className="mt-3 !tracking-tight">{settings.sampleText || "Designed to be consistent"}</Typography>
                    <Typography variant="body" color="muted" className="mx-auto mt-3 max-w-md">A clear hierarchy makes interfaces easier to scan and use.</Typography>
                </div>
            );
        case "Icon":
            return (
                <div className="flex flex-col items-center gap-4">
                    <div className={`grid place-items-center rounded-2xl border border-neutral-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.04] ${settings.demoShadow ? "shadow-xl" : ""}`}>
                        <Icon name={settings.iconName} size={settings.iconSize} fill="current" className={settings.iconTone === "lime" ? "text-lime-600 dark:text-lime-300" : settings.iconTone === "muted" ? "text-neutral-400" : "text-neutral-900 dark:text-neutral-100"} />
                    </div>
                    <div className="text-center">
                        <p className={`text-sm font-semibold ${titleClass}`}>{settings.iconName}</p>
                        <p className={`mt-1 text-xs ${mutedClass}`}>{settings.iconSize}px icon size</p>
                    </div>
                </div>
            );
        case "Search":
            return (
                <div className="w-full max-w-md">
                    <Search value={previewSearch} onChange={setPreviewSearch} placeholder={settings.searchPlaceholder} variant={settings.searchShape} color="slate" size={settings.searchSize} clearable ariaLabel="Preview pencarian" />
                    <p className={`mt-3 text-center text-xs ${mutedClass}`}>Search field · responsive input</p>
                </div>
            );
        case "Input":
            return (
                <div className="w-full max-w-sm space-y-2 text-left">
                    <label className={`block text-sm font-medium ${titleClass}`}>Project name</label>
                    <input placeholder="Enter a project name" className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200 dark:border-white/10 dark:bg-neutral-900 dark:text-white dark:focus:ring-white/10" />
                    <p className={`text-xs ${mutedClass}`}>Use a short, descriptive name.</p>
                </div>
            );
        case "HybridDropdown":
            return (
                <div className="w-full max-w-sm space-y-2 text-left">
                    <label className={`block text-sm font-medium ${titleClass}`}>Select category</label>
                    <select defaultValue="basic" className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-neutral-400 dark:border-white/10 dark:bg-neutral-900 dark:text-white">
                        <option value="basic">Basic components</option><option value="inputs">Inputs</option><option value="feedback">Feedback</option>
                    </select>
                    <p className={`text-xs ${mutedClass}`}>Dropdown selection preview.</p>
                </div>
            );
        case "Loading":
            return <div className="flex flex-col items-center gap-4"><div className="size-10 animate-spin rounded-full border-[3px] border-neutral-200 border-t-neutral-900 dark:border-white/10 dark:border-t-white" /><p className={`text-sm ${mutedClass}`}>Loading your workspace…</p></div>;
        case "Skeleton":
            return <div className="w-full max-w-sm space-y-4 rounded-xl border border-neutral-200 p-5 dark:border-white/10"><div className="flex items-center gap-3"><div className="size-10 animate-pulse rounded-full bg-neutral-200 dark:bg-white/10" /><div className="flex-1 space-y-2"><div className="h-3 w-2/3 animate-pulse rounded bg-neutral-200 dark:bg-white/10" /><div className="h-2 w-1/3 animate-pulse rounded bg-neutral-100 dark:bg-white/[0.06]" /></div></div><div className="h-24 animate-pulse rounded-lg bg-neutral-100 dark:bg-white/[0.06]" /></div>;
        case "EmptyState":
            return <div className="flex max-w-sm flex-col items-center text-center"><div className="grid size-12 place-items-center rounded-xl border border-neutral-200 dark:border-white/10"><Icon name="inbox" size={22} className={mutedClass} /></div><h3 className={`mt-4 text-base font-semibold ${titleClass}`}>Nothing here yet</h3><p className={`mt-2 text-sm leading-6 ${mutedClass}`}>Items will appear here once data is available.</p><Button size="sm" width="auto" variant="outlined" color="default" shape="pill" className="mt-4 px-4">Add first item</Button></div>;
        case "Notifikasi":
            return <div className="flex w-full max-w-sm items-start gap-3 rounded-xl border border-neutral-200 bg-white p-4 text-left shadow-sm dark:border-white/10 dark:bg-neutral-900"><div className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"><Icon name="check" size={18} /></div><div className="min-w-0"><p className={`text-sm font-semibold ${titleClass}`}>Changes saved</p><p className={`mt-1 text-xs leading-5 ${mutedClass}`}>Your updates have been saved successfully.</p></div><button type="button" className={`ml-auto ${mutedClass}`} aria-label="Close notification"><Icon name="close" size={16} /></button></div>;
        case "Tabel":
        case "TabelPivot":
            return <MiniTable compact={name === "TabelPivot"} />;
        case "BarChart":
            return <div className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-900"><div className="flex items-center justify-between"><div><p className={`text-xs ${mutedClass}`}>Total activity</p><p className={`mt-1 text-2xl font-semibold ${titleClass}`}>2,480</p></div><span className="text-xs font-medium text-emerald-600">+12.4%</span></div><div className="mt-6 flex h-36 items-end gap-3">{[42, 66, 48, 82, 58, 94, 72].map((height, index) => <div key={index} className="flex-1 rounded-t-md bg-neutral-300 transition-all dark:bg-white/20" style={{ height: `${height}%` }} />)}</div><div className={`mt-3 flex justify-between text-[10px] ${mutedClass}`}><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div>;
        case "LineChart":
            return <div className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-900"><p className={`text-sm font-semibold ${titleClass}`}>Performance over time</p><div className="relative mt-5 h-36 overflow-hidden rounded-lg bg-[linear-gradient(to_bottom,transparent_24%,rgba(120,120,120,.12)_25%,transparent_26%,transparent_49%,rgba(120,120,120,.12)_50%,transparent_51%,transparent_74%,rgba(120,120,120,.12)_75%,transparent_76%)]"><svg viewBox="0 0 360 120" preserveAspectRatio="none" className="h-full w-full"><polyline points="0,94 48,78 96,84 144,47 192,59 240,28 288,42 360,12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-800 dark:text-neutral-100" /></svg></div><div className={`mt-3 flex justify-between text-[10px] ${mutedClass}`}><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span></div></div>;
        case "DonutChart":
            return <div className="flex items-center gap-7 rounded-xl border border-neutral-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-900"><div className="size-36 rounded-full" style={{ background: "conic-gradient(#a3e635 0 42%, #737373 42% 72%, #d4d4d4 72% 100%)" }}><div className="m-5 grid size-[6.5rem] place-items-center rounded-full bg-white text-center dark:bg-neutral-900"><div><p className={`text-xl font-semibold ${titleClass}`}>68%</p><p className={`text-[10px] ${mutedClass}`}>Completed</p></div></div></div><div className="space-y-3 text-xs"><p className={titleClass}>Status overview</p>{[["Completed", "bg-lime-400"], ["In progress", "bg-neutral-500"], ["Pending", "bg-neutral-300"]].map(([label, color]) => <div key={label} className="flex items-center gap-2"><span className={`size-2 rounded-full ${color}`} /><span className={mutedClass}>{label}</span></div>)}</div></div>;
        case "ApplicationLogo":
            return <div className="flex items-center gap-3"><div className="grid size-12 place-items-center rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"><Icon name="layers" size={24} /></div><div><p className={`text-lg font-semibold tracking-tight ${titleClass}`}>Studio</p><p className={`text-xs ${mutedClass}`}>Interface system</p></div></div>;
        case "Container":
        case "Section":
            return <div className="w-full max-w-lg rounded-xl border border-dashed border-neutral-400 p-4 dark:border-white/25"><p className={`mb-3 text-[10px] uppercase tracking-[0.18em] ${mutedClass}`}>{name}</p><div className="rounded-lg border border-neutral-200 bg-neutral-50 p-6 dark:border-white/10 dark:bg-white/[0.04]"><p className={`text-sm font-semibold ${titleClass}`}>Content area</p><p className={`mt-2 text-xs leading-5 ${mutedClass}`}>Consistent spacing and readable content width.</p></div></div>;
        case "Navbar":
            return <div className="flex w-full max-w-lg items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-neutral-900"><div className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"><Icon name="layers" size={15} /></span><span className={`text-sm font-semibold ${titleClass}`}>Studio</span></div><div className={`hidden items-center gap-5 text-xs sm:flex ${mutedClass}`}><span>Overview</span><span>Components</span><span>Resources</span></div><Button size="sm" width="auto" shape="pill" variant="outlined" color="default" className="px-3">Sign in</Button></div>;
        case "Breadcrumb":
            return <div className="flex flex-wrap items-center gap-2 text-sm"><span className={mutedClass}>Workspace</span><Icon name="chevronRight" size={14} className={mutedClass} /><span className={mutedClass}>Components</span><Icon name="chevronRight" size={14} className={mutedClass} /><span className={`font-medium ${titleClass}`}>Button</span></div>;
        case "Burger":
            return <button type="button" aria-label="Open navigation" className="grid size-12 place-items-center rounded-xl border border-neutral-200 bg-white text-neutral-800 dark:border-white/10 dark:bg-neutral-900 dark:text-white"><Icon name="menu" size={22} /></button>;
        case "SpotlightCard":
            return <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 text-left transition hover:shadow-xl dark:border-white/10 dark:bg-neutral-900"><span className="text-xs font-medium text-lime-700 dark:text-lime-300">FEATURED</span><h3 className={`mt-3 text-lg font-semibold ${titleClass}`}>A focused surface</h3><p className={`mt-2 text-sm leading-6 ${mutedClass}`}>A simple card that gives content a clear focal point.</p><div className="mt-5 h-1 w-16 rounded-full bg-lime-400" /></div>;
        case "MagicBento":
            return <div className="grid w-full max-w-md grid-cols-2 gap-3"><div className="row-span-2 rounded-2xl bg-neutral-900 p-5 text-white dark:bg-white dark:text-neutral-950"><Icon name="code" size={22} /><p className="mt-8 text-lg font-semibold">Make room for ideas</p><p className="mt-2 text-xs opacity-70">01 / FEATURE</p></div><div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-900"><p className={`text-xs ${mutedClass}`}>Components</p><p className={`mt-2 text-2xl font-semibold ${titleClass}`}>24</p></div><div className="rounded-2xl bg-lime-300 p-4 text-neutral-950"><Icon name="arrowUpRight" size={18} /><p className="mt-5 text-sm font-semibold">Explore library</p></div></div>;
        case "GlassSurface":
            return <div className="w-full max-w-sm rounded-2xl border border-white/50 bg-white/60 p-7 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-white/[0.07]"><div className="flex items-center gap-3"><div className="size-10 rounded-xl bg-gradient-to-br from-lime-300 to-emerald-500" /><div><p className={`text-sm font-semibold ${titleClass}`}>Glass surface</p><p className={`text-xs ${mutedClass}`}>Translucent layer</p></div></div><p className={`mt-5 text-sm leading-6 ${mutedClass}`}>Depth through transparency, subtle borders, and blur.</p></div>;
        case "GradientWaves":
            return <div className="relative h-52 w-full max-w-md overflow-hidden rounded-2xl bg-neutral-950"><div className="absolute -inset-x-10 top-10 h-28 rotate-[-12deg] rounded-[50%] border-[18px] border-lime-300/70 blur-[1px]" /><div className="absolute -inset-x-8 top-20 h-28 rotate-[8deg] rounded-[50%] border-[14px] border-emerald-400/60 blur-[2px]" /><div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" /><p className="absolute bottom-5 left-5 text-sm font-medium text-white">Gradient waves</p></div>;
        case "Dither":
            return <div className="relative h-52 w-full max-w-md overflow-hidden rounded-2xl bg-neutral-950"><div className="absolute inset-0 opacity-70" style={{ backgroundImage: "radial-gradient(#a3e635 1px, transparent 1px)", backgroundSize: "8px 8px", maskImage: "radial-gradient(ellipse at center, black 12%, transparent 72%)" }} /><div className="absolute inset-x-0 bottom-5 text-center text-sm font-medium text-white">Dither texture</div></div>;
        default:
            return <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-6 text-center dark:border-white/10 dark:bg-neutral-900"><div className="mx-auto grid size-11 place-items-center rounded-xl bg-neutral-100 dark:bg-white/[0.06]"><Icon name="layers" size={22} className={titleClass} /></div><h3 className={`mt-4 text-sm font-semibold ${titleClass}`}>{name}</h3><p className={`mt-2 text-xs leading-5 ${mutedClass}`}>Preview area for this component. The catalog entry is ready to be connected to its implementation.</p></div>;
    }
}

function ComponentLab() {
    const [query, setQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("All components");
    const [selectedComponent, setSelectedComponent] = useState("Button");
    const [settings, setSettings] = useState(createDefaultSettings);
    const [previewSearch, setPreviewSearch] = useState("");

    const filteredGroups = useMemo(() => componentGroups
        .map((group) => ({
            ...group,
            items: group.items.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase())),
        }))
        .filter((group) => group.items.length > 0 && (activeCategory === "All components" || group.title === activeCategory)), [query, activeCategory]);

    const activeInfo = allComponents.find((item) => item.name === selectedComponent) ?? allComponents[0];
    const updateSetting = (key, value) => setSettings((current) => ({ ...current, [key]: value }));
    const resetSettings = () => {
        setSettings(createDefaultSettings());
        setPreviewSearch("");
    };

    const visibleCount = filteredGroups.reduce((total, group) => total + group.items.length, 0);

    return (
        <Section spacing="2xl" container containerSize="xl" containerPadding="lg" className="!bg-transparent" contentClassName="!gap-7 sm:!gap-9">
            <header className="max-w-3xl">
                <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                    <Icon name="layers" size={17} />
                    <Typography variant="overline" color="muted">Component library</Typography>
                </div>
                <Typography variant="h1" as="h1" weight="semibold" className="mt-4 !text-4xl !leading-tight !tracking-[-0.045em] sm:!text-5xl">
                    Component Lab<span className="text-lime-600 dark:text-lime-300">.</span>
                </Typography>
                <Typography variant="lead" color="muted" className="mt-3 max-w-2xl !text-base !leading-7">
                    Browse the component library, preview each element, and adjust its appearance in one workspace.
                </Typography>
            </header>

            <div className="grid min-w-0 gap-5 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start">
                <aside className="min-w-0 overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900/60 lg:sticky lg:top-24">
                    <div className="border-b border-neutral-200 p-4 dark:border-white/10">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">Browse components</p>
                                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{allComponents.length} components</p>
                            </div>
                            <button type="button" onClick={() => { setActiveCategory("All components"); setQuery(""); }} aria-label="Show all components" title="Show all components" className="grid size-9 shrink-0 place-items-center rounded-lg border border-neutral-200 text-neutral-600 transition hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/[0.06]">
                                <Icon name="layout-one" size={16} />
                            </button>
                        </div>
                        <label className="mt-4 flex h-10 items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 transition focus-within:border-neutral-400 focus-within:bg-white dark:border-white/10 dark:bg-neutral-950 dark:focus-within:border-white/25 dark:focus-within:bg-neutral-950">
                            <Icon name="search" size={15} className="shrink-0 text-neutral-400" />
                            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter components..." className="min-w-0 flex-1 bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100" />
                            {query && <button type="button" onClick={() => setQuery("")} className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white" aria-label="Clear search"><Icon name="close" size={14} /></button>}
                        </label>
                    </div>

                    <div className="border-b border-neutral-200 p-3 dark:border-white/10">
                        <button type="button" onClick={() => setActiveCategory("All components")} className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${activeCategory === "All components" ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950" : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-white/[0.06]"}`}>
                            <span className="flex items-center gap-2"><Icon name="view-grid-list" size={15} /> All components</span>
                            <span className={activeCategory === "All components" ? "text-white/70 dark:text-neutral-500" : "text-neutral-400"}>{allComponents.length}</span>
                        </button>
                        <div className="mt-2 space-y-1">
                            {componentGroups.map((group) => (
                                <button key={group.title} type="button" onClick={() => setActiveCategory(group.title)} className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition ${activeCategory === group.title ? "bg-lime-50 font-semibold text-neutral-950 dark:bg-lime-300/10 dark:text-lime-200" : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-white/[0.06]"}`}>
                                    <span className="flex min-w-0 items-center gap-2"><Icon name={group.icon} size={15} /><span className="truncate">{group.title}</span></span>
                                    <span className="text-[11px] tabular-nums text-neutral-400">{group.items.length}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="max-h-[430px] space-y-4 overflow-y-auto p-3">
                        {filteredGroups.map((group) => (
                            <section key={group.title}>
                                {activeCategory === "All components" && <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">{group.title}</p>}
                                <div className="space-y-0.5">
                                    {group.items.map((name) => (
                                        <button key={name} type="button" onClick={() => { setSelectedComponent(name); setSettings(createDefaultSettings()); setPreviewSearch(""); }} className={`group flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-xs transition ${selectedComponent === name ? "bg-neutral-100 font-semibold text-neutral-950 ring-1 ring-inset ring-neutral-200 dark:bg-white/[0.08] dark:text-white dark:ring-white/10" : "text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-white/[0.04]"}`}>
                                            <span className="truncate">{name}</span>
                                            {selectedComponent === name ? <Icon name="chevronRight" size={14} className="shrink-0 text-lime-600 dark:text-lime-300" /> : <span className="size-1 rounded-full bg-neutral-300 opacity-0 transition group-hover:opacity-100 dark:bg-neutral-600" />}
                                        </button>
                                    ))}
                                </div>
                            </section>
                        ))}
                        {visibleCount === 0 && <p className="px-2 py-8 text-center text-xs leading-5 text-neutral-500">No components match your search.</p>}
                    </div>
                </aside>

                <main className="min-w-0 space-y-5">
                    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900/60">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4 dark:border-white/10 sm:px-6">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">
                                    <span>Preview</span><Icon name="chevronRight" size={12} /><span>{activeInfo.category}</span>
                                </div>
                                <h2 className="mt-1.5 truncate text-base font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">{selectedComponent}</h2>
                            </div>
                            <button type="button" onClick={resetSettings} className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 px-3 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/[0.06]">
                                <Icon name="rotate" size={14} /> Reset preview
                            </button>
                        </div>

                        <div className={`relative flex min-h-[360px] items-center justify-center overflow-hidden p-5 transition-colors duration-200 sm:min-h-[410px] sm:p-8 ${settings.canvas === "dark" ? "bg-[#100f13] text-white" : settings.canvas === "light" ? "bg-neutral-50 text-neutral-950" : "bg-neutral-200 text-neutral-950 dark:bg-neutral-800 dark:text-white"}`}>
                            <div className="pointer-events-none absolute inset-0 opacity-[0.035]" style={{ backgroundImage: "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
                            <div className="relative z-10 flex w-full items-center justify-center" style={{ padding: `${Math.min(settings.demoPadding, 56)}px` }}>
                                <div className={`flex max-w-full items-center justify-center ${settings.demoBorder ? "border border-neutral-400/40 dark:border-white/20" : "border border-transparent"} ${settings.demoShadow ? "shadow-2xl shadow-black/10 dark:shadow-black/30" : ""}`} style={{ borderRadius: `${settings.demoRadius}px`, padding: settings.demoBorder ? "20px" : "0" }}>
                                    <ComponentPreview name={selectedComponent} settings={settings} previewSearch={previewSearch} setPreviewSearch={setPreviewSearch} />
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 px-5 py-3 dark:border-white/10 sm:px-6">
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">Interactive preview</p>
                            <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-400">{activeInfo.category}</p>
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900/60">
                        <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4 dark:border-white/10 sm:px-6">
                            <div>
                                <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">Customize</h2>
                                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">Adjust the preview settings in real time.</p>
                            </div>
                            <span className="hidden rounded-md border border-neutral-200 px-2 py-1 text-[10px] font-medium text-neutral-500 dark:border-white/10 dark:text-neutral-400 sm:inline-flex">{selectedComponent}</span>
                        </div>

                        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3 sm:p-5">
                            <SelectControl label="Preview canvas" value={settings.canvas} onChange={(value) => updateSetting("canvas", value)} options={[{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }, { value: "neutral", label: "Neutral" }]} />
                            <RangeControl label="Preview radius" value={settings.demoRadius} onChange={(value) => updateSetting("demoRadius", value)} min={0} max={32} suffix="px" />
                            <RangeControl label="Preview spacing" value={settings.demoPadding} onChange={(value) => updateSetting("demoPadding", value)} min={8} max={56} step={4} suffix="px" />
                            <ToggleControl label="Show frame" checked={settings.demoBorder} onChange={(value) => updateSetting("demoBorder", value)} />
                            <ToggleControl label="Show shadow" checked={settings.demoShadow} onChange={(value) => updateSetting("demoShadow", value)} />

                            {selectedComponent === "Button" && <>
                                <SelectControl label="Variant" value={settings.buttonVariant} onChange={(value) => updateSetting("buttonVariant", value)} options={[{ value: "filled", label: "Filled" }, { value: "outlined", label: "Outlined" }]} />
                                <SelectControl label="Size" value={settings.buttonSize} onChange={(value) => updateSetting("buttonSize", value)} options={[{ value: "sm", label: "Small" }, { value: "md", label: "Medium" }, { value: "lg", label: "Large" }]} />
                                <SelectControl label="Shape" value={settings.buttonShape} onChange={(value) => updateSetting("buttonShape", value)} options={[{ value: "pill", label: "Pill" }, { value: "default", label: "Rounded" }, { value: "square", label: "Square" }]} />
                                <SelectControl label="Color" value={settings.buttonColor} onChange={(value) => updateSetting("buttonColor", value)} options={[{ value: "black", label: "Black" }, { value: "default", label: "Default" }]} />
                                <TextControl label="Button label" value={settings.buttonLabel} onChange={(value) => updateSetting("buttonLabel", value)} placeholder="Button label" />
                            </>}

                            {selectedComponent === "CustomCard" && <>
                                <SelectControl label="Card shape" value={settings.cardShape} onChange={(value) => updateSetting("cardShape", value)} options={[{ value: "rounded", label: "Rounded" }, { value: "soft", label: "Soft" }]} />
                                <SelectControl label="Padding" value={settings.cardPadding} onChange={(value) => updateSetting("cardPadding", value)} options={[{ value: "p-3", label: "Compact" }, { value: "p-5", label: "Regular" }, { value: "p-8", label: "Spacious" }]} />
                                <ToggleControl label="Card border" checked={settings.cardBorder} onChange={(value) => updateSetting("cardBorder", value)} />
                                <ToggleControl label="Card shadow" checked={settings.cardShadow} onChange={(value) => updateSetting("cardShadow", value)} />
                            </>}

                            {selectedComponent === "Typography" && <>
                                <SelectControl label="Font size" value={settings.fontSize} onChange={(value) => updateSetting("fontSize", value)} options={[{ value: "base", label: "Base" }, { value: "lg", label: "Large" }, { value: "xl", label: "Extra large" }, { value: "2xl", label: "2XL" }, { value: "4xl", label: "4XL" }]} />
                                <SelectControl label="Font weight" value={settings.fontWeight} onChange={(value) => updateSetting("fontWeight", value)} options={[{ value: "normal", label: "Regular" }, { value: "medium", label: "Medium" }, { value: "semibold", label: "Semibold" }, { value: "bold", label: "Bold" }]} />
                                <TextControl label="Sample text" value={settings.sampleText} onChange={(value) => updateSetting("sampleText", value)} placeholder="Your heading" />
                            </>}

                            {selectedComponent === "Icon" && <>
                                <SelectControl label="Icon name" value={settings.iconName} onChange={(value) => updateSetting("iconName", value)} options={[{ value: "layers", label: "Layers" }, { value: "code", label: "Code" }, { value: "github", label: "GitHub" }, { value: "arrowUpRight", label: "Arrow up right" }, { value: "chevronRight", label: "Chevron right" }]} />
                                <RangeControl label="Icon size" value={settings.iconSize} onChange={(value) => updateSetting("iconSize", value)} min={16} max={80} suffix="px" step={2} />
                                <SelectControl label="Icon tone" value={settings.iconTone} onChange={(value) => updateSetting("iconTone", value)} options={[{ value: "lime", label: "Lime accent" }, { value: "default", label: "Default" }, { value: "muted", label: "Muted" }]} />
                            </>}

                            {selectedComponent === "Search" && <>
                                <SelectControl label="Size" value={settings.searchSize} onChange={(value) => updateSetting("searchSize", value)} options={[{ value: "sm", label: "Small" }, { value: "md", label: "Medium" }]} />
                                <SelectControl label="Shape" value={settings.searchShape} onChange={(value) => updateSetting("searchShape", value)} options={[{ value: "pill", label: "Pill" }, { value: "default", label: "Rounded" }]} />
                                <TextControl label="Placeholder" value={settings.searchPlaceholder} onChange={(value) => updateSetting("searchPlaceholder", value)} placeholder="Search components..." />
                            </>}
                        </div>
                    </section>
                </main>
            </div>
        </Section>
    );
}

ComponentLab.layout = (page) => <PortfolioLayout>{page}</PortfolioLayout>;

export default ComponentLab;
