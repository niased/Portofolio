import { useEffect, useState } from "react";
import Icon from "@/components/gabungan/dasar/Icon";
import HybridDropdown from "@/components/gabungan/inputs/HybridDropdown";
import Input, { Textarea } from "@/components/gabungan/inputs/Input";
import Checkbox from "@/components/gabungan/inputs/Checkbox";
import Slider from "@/components/gabungan/inputs/Slider";
import { ColorPickerControl as UniversalColorPickerControl } from "@/components/gabungan/theme/ColorPicker";
import { normalizeThreeDSides } from "@/components/gabungan/theme/Style";
import {
    autoOrHexColorModeOptions,
    threeDSideOptions,
    gradientDirectionOptions,
    effectOptions,
    borderStyleOptions,
    frameStyleOptions,
    frameMarkerOptions,
    framePositions,
    BACKGROUND_SELECT_OPTIONS,
    getBackgroundExampleProps,
    ANIMATION_SELECT_OPTIONS,
    getAnimationExampleProps,
    parseJsonObject,
} from "./ComponentLabDasarLogic";

/* -------------------------------------------------------------------------- */
/* Shared UI Control Primitives                                               */
/* -------------------------------------------------------------------------- */

export function SelectControl({ label, value, onChange, options = [], mode = "input", placeholder, searchPlaceholder, ...props }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <HybridDropdown
                mode={mode} value={value ?? ""} options={options} onChange={onChange}
                placeholder={placeholder || `Pilih ${label.toLowerCase()}`}
                searchPlaceholder={searchPlaceholder || `Cari ${label.toLowerCase()}...`}
                ariaLabel={label} allowCustom={false} clearable={false} size={40} radius={8} className="w-full" {...props}
            />
        </label>
    );
}

export function TextControl({ label, value, onChange, placeholder, ...props }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <Input type="text" value={value ?? ""} onChange={(e) => onChange(e.currentTarget.value)} placeholder={placeholder} size="sm" radius={8} variant="auto" className="w-full" {...props} />
        </label>
    );
}

export function TextareaControl({ label, value, onChange, placeholder, rows = 3, ...props }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <Textarea
                value={value ?? ""} onChange={(e) => onChange(e.currentTarget.value)} placeholder={placeholder}
                minRows={1} maxRows={Math.max(1, Math.min(5, Number(rows) || 3))} autosize
                size="sm" radius="md" variant="auto" className="w-full" {...props}
            />
        </label>
    );
}

export function NumberControl({ label, value, onChange, min = 0, max = 100, step = 1, suffix = "", disabled = false }) {
    return (
        <RangeControl
            label={label}
            value={Number(value ?? min)}
            onChange={onChange}
            min={min}
            max={max}
            step={step}
            suffix={suffix}
            disabled={disabled}
        />
    );
}

export function IconNameControl({ value, onApply }) {
    const committedValue = value || "layers";
    const [draft, setDraft] = useState(committedValue);

    useEffect(() => { setDraft(committedValue); }, [committedValue]);

    const applyDraft = () => { const nextValue = draft.trim(); if (nextValue) onApply(nextValue); };

    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">Icon name</span>
            <Input
                type="text" value={draft} onChange={(e) => setDraft(e.currentTarget.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") { e.preventDefault(); applyDraft(); }
                    if (e.key === "Escape") { e.preventDefault(); setDraft(committedValue); }
                }}
                placeholder="layers, ChartHistogram, mail, folder, ph:airplane"
                autoComplete="off" spellCheck={false} size="sm" radius={8} variant="auto" className="w-full"
            />
            <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">
                Alias bawaan, nama IconPark, atau Phosphor · Enter untuk menerapkan · Esc untuk membatalkan
            </span>
        </label>
    );
}

export function ColorPickerControl({ label, value, onChange, fallback = "#D0021B", ...props }) {
    return <UniversalColorPickerControl label={label} value={value || fallback} onChange={onChange} fallback={fallback} {...props} />;
}

export function RangeControl({ label, value, onChange, min = 0, max = 100, suffix = "", step = 1, disabled = false }) {
    return <Slider type="basic" label={label} value={Number(value ?? min)} onChange={onChange} min={min} max={max} step={step} valueSuffix={suffix} showValue showMinMax disabled={disabled} size={5} thumbSize={16} />;
}

export function ToggleControl({ label, checked, onChange, disabled = false, fieldAligned = false, className = "" }) {
    const checkbox = (
        <Checkbox
            label={label} checked={Boolean(checked)} onChange={(e) => onChange(e.currentTarget.checked)}
            disabled={disabled} size={16} radius={4} variant="auto"
            className={["min-w-0 max-w-full", className].filter(Boolean).join(" ")}
            labelClassName="!text-xs !font-medium !leading-snug !text-neutral-700 dark:!text-neutral-200"
        />
    );
    if (!fieldAligned) return checkbox;
    return <div className="flex min-h-9 items-center sm:mt-[22px] sm:min-h-10">{checkbox}</div>;
}

export function CheckboxGrid({ children, columns = 2, className = "" }) {
    const gridCols = columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-1";
    return <div className={["grid grid-cols-1 gap-x-3 gap-y-2.5 pt-0.5 sm:col-span-2", gridCols, className].filter(Boolean).join(" ")}>{children}</div>;
}

export function AutoOrHexColorControl({ label = "Color", pickerLabel = "Custom HEX color", value = "auto", onChange, fallback = "#3B82F6" }) {
    const isCustomHex = typeof value === "string" && value.startsWith("#");
    const [lastHex, setLastHex] = useState(isCustomHex ? value : fallback);

    useEffect(() => { if (typeof value === "string" && value.startsWith("#")) setLastHex(value); }, [value]);

    const handleModeChange = (mode) => onChange(mode === "custom" ? (lastHex || fallback) : "auto");

    if (isCustomHex) {
        return (
            <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2">
                <SelectControl label={label} value="custom" onChange={handleModeChange} options={autoOrHexColorModeOptions} />
                <ColorPickerControl label={pickerLabel} value={value} onChange={(nextHex) => { setLastHex(nextHex); onChange(nextHex); }} fallback={fallback} />
            </div>
        );
    }

    return <SelectControl label={label} value="auto" onChange={handleModeChange} options={autoOrHexColorModeOptions} />;
}

export function GradientSettingsControls({ prefix, settings, updateSetting }) {
    const directionKey = `${prefix}GradientDirection`;
    return (
        <SelectControl
            label="Gradient direction"
            value={settings[directionKey] || "br"}
            onChange={(v) => updateSetting(directionKey, v)}
            options={gradientDirectionOptions}
        />
    );
}

export function ThreeDSettingsControls({ prefix, settings, updateSetting }) {
    const sidesKey = `${prefix}ThreeDSides`;
    const depthKey = `${prefix}ThreeDDepth`;
    const selectedSides = normalizeThreeDSides(settings[sidesKey]);

    const toggleSide = (side, checked) => {
        const next = checked
            ? Array.from(new Set([...selectedSides, side]))
            : selectedSides.filter((item) => item !== side);
        updateSetting(sidesKey, next.length > 0 ? next : ["bottom"]);
    };

    return (
        <div className="col-span-full space-y-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="space-y-1.5">
                <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">3D extrusion side</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {threeDSideOptions.map((option) => {
                        const checked = selectedSides.includes(option.value);
                        return (
                            <Checkbox
                                key={option.value}
                                label={option.label}
                                checked={checked}
                                onChange={(e) => toggleSide(option.value, e.currentTarget.checked)}
                                size={14}
                                radius={4}
                                variant="auto"
                                className="min-w-0 max-w-full"
                                labelClassName="!text-xs !font-medium !text-neutral-700 dark:!text-neutral-200"
                            />
                        );
                    })}
                </div>
            </div>
            <RangeControl
                label="3D depth"
                value={Number(settings[depthKey] ?? 4)}
                onChange={(v) => updateSetting(depthKey, v)}
                min={1}
                max={12}
                step={1}
                suffix="px"
            />
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* Composite Accordion & Reusable Feature Groups                              */
/* -------------------------------------------------------------------------- */

export function AccordionGroup({ title, children, defaultOpen = false }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <section className="border-b border-neutral-200 last:border-b-0 dark:border-white/10">
            <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 dark:text-neutral-100 dark:hover:bg-white/[0.035]">
                <span>{title}</span>
                <Icon name={open ? "chevronUp" : "chevronDown"} size={15} className="shrink-0 text-neutral-400" />
            </button>
            {open && <div className="grid grid-cols-1 items-start gap-x-3 gap-y-3.5 px-4 pb-4 pt-1 sm:grid-cols-2">{children}</div>}
        </section>
    );
}

export function EffectSettingsGroup({ prefix, settings, updateSetting, defaults = {} }) {
    const effect = settings[`${prefix}Effect`] || "none";
    return (
        <AccordionGroup title="Effects">
            <SelectControl label="Effect" value={effect} onChange={(v) => updateSetting(`${prefix}Effect`, v)} options={effectOptions} />
            {effect !== "none" && <ColorPickerControl label="Effect color" value={settings[`${prefix}EffectColor`] || "#3B82F6"} onChange={(v) => updateSetting(`${prefix}EffectColor`, v)} fallback="#3B82F6" />}
            {effect === "shadow" && (
                <>
                    <RangeControl label="Shadow opacity" value={settings[`${prefix}EffectOpacity`] ?? defaults.opacity} onChange={(v) => updateSetting(`${prefix}EffectOpacity`, v)} min={0} max={1} step={0.05} />
                    <RangeControl label="Shadow offset X" value={settings[`${prefix}EffectOffsetX`] ?? defaults.offsetX} onChange={(v) => updateSetting(`${prefix}EffectOffsetX`, v)} min={defaults.minOffset ?? -20} max={defaults.maxOffset ?? 20} suffix="px" />
                    <RangeControl label="Shadow offset Y" value={settings[`${prefix}EffectOffsetY`] ?? defaults.offsetY} onChange={(v) => updateSetting(`${prefix}EffectOffsetY`, v)} min={defaults.minOffset ?? -20} max={defaults.maxOffsetY ?? 32} suffix="px" />
                    <RangeControl label="Shadow blur" value={settings[`${prefix}EffectBlur`] ?? defaults.blur} onChange={(v) => updateSetting(`${prefix}EffectBlur`, v)} min={0} max={defaults.maxBlur ?? 60} suffix="px" />
                    <RangeControl label="Shadow spread" value={settings[`${prefix}EffectSpread`] ?? defaults.spread} onChange={(v) => updateSetting(`${prefix}EffectSpread`, v)} min={-12} max={24} suffix="px" />
                </>
            )}
        </AccordionGroup>
    );
}

export function BorderSettingsGroup({ prefix, settings, updateSetting, fallbackColor = "#D4D4D8", defaultStyle, defaultWidth, maxWidth = 8 }) {
    const enabled = Boolean(settings[`${prefix}BorderEnabled`]);
    return (
        <AccordionGroup title="Border" defaultOpen={enabled}>
            <div className="sm:col-span-2">
                <ToggleControl label="Enable custom border" checked={enabled} onChange={(v) => updateSetting(`${prefix}BorderEnabled`, v)} />
            </div>
            {enabled && (
                <>
                    <ColorPickerControl label="Border color" value={settings[`${prefix}BorderColor`] || (fallbackColor === "#FFFFFF" ? "" : fallbackColor)} onChange={(v) => updateSetting(`${prefix}BorderColor`, v)} fallback={fallbackColor} />
                    <SelectControl label="Border style" value={settings[`${prefix}BorderStyle`] || defaultStyle} onChange={(v) => updateSetting(`${prefix}BorderStyle`, v)} options={borderStyleOptions} />
                    <div className="sm:col-span-2">
                        <RangeControl label="Border width" value={settings[`${prefix}BorderWidth`] ?? defaultWidth} onChange={(v) => updateSetting(`${prefix}BorderWidth`, v)} min={0} max={maxWidth} suffix="px" step={1} />
                    </div>
                </>
            )}
        </AccordionGroup>
    );
}

export function BackgroundSettingsControl({ prefix, settings, updateSetting }) {
    const bgKey = `${prefix}Bg`, bgPropsKey = `${prefix}BgProps`, bgOpacityKey = `${prefix}BgOpacity`;
    const background = settings[bgKey] || "none";
    const [propsDraft, setPropsDraft] = useState(() => JSON.stringify(settings[bgPropsKey] || {}, null, 2));
    const [propsError, setPropsError] = useState("");

    useEffect(() => {
        setPropsDraft(JSON.stringify(settings[bgPropsKey] || {}, null, 2));
        setPropsError("");
    }, [background]);

    const changeBackground = (nextBackground) => {
        const nextProps = getBackgroundExampleProps(nextBackground);
        updateSetting(bgKey, nextBackground);
        updateSetting(bgPropsKey, nextProps);
        setPropsDraft(JSON.stringify(nextProps, null, 2));
        setPropsError("");
    };

    const changeProps = (nextText) => {
        setPropsDraft(nextText);
        const { value, error } = parseJsonObject(nextText, "bgProps");
        setPropsError(error);
        if (value) updateSetting(bgPropsKey, value);
    };

    return (
        <AccordionGroup title="Background (ReactBits)" defaultOpen={false}>
            <div className="sm:col-span-2"><SelectControl label="Background" value={background} onChange={changeBackground} options={BACKGROUND_SELECT_OPTIONS} /></div>
            {background !== "none" && (
                <>
                    <label className="block min-w-0 space-y-2 sm:col-span-2">
                        <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">Background props (JSON)</span>
                        <Textarea value={propsDraft} onChange={(e) => changeProps(e.currentTarget.value)} minRows={7} maxRows={10} autosize spellCheck={false} aria-invalid={Boolean(propsError)} size="sm" radius="md" variant="auto" className="w-full font-mono text-xs" placeholder='{
  "colors": ["#D0021B", "#FFF000", "#154BC9"],
  "speed": 0.5,
  "glow": 4,
  "mouseInteraction": true
}' />
                        {propsError
                            ? <span className="block text-[11px] leading-4 text-red-600 dark:text-red-400">{propsError}</span>
                            : <span className="block text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">Props ini diteruskan ke background terpilih melalui <code>bgProps</code>. Gunakan JSON yang valid.</span>}
                    </label>
                    <div className="sm:col-span-2"><RangeControl label="Background opacity" value={Number(settings[bgOpacityKey] ?? 0.8)} onChange={(v) => updateSetting(bgOpacityKey, v)} min={0} max={1} step={0.05} /></div>
                    <p className="text-[11px] leading-4 text-neutral-500 dark:text-neutral-400 sm:col-span-2">Diterapkan sebagai <code>bg="{background}"</code>, <code>bgProps</code>, dan <code>bgOpacity={Number(settings[bgOpacityKey] ?? 0.8)}</code>.</p>
                </>
            )}
        </AccordionGroup>
    );
}

export function AnimationSettingsControl({ prefix, settings, updateSetting }) {
    const animKey = `${prefix}Anim`, animPropsKey = `${prefix}AnimProps`, animOpacityKey = `${prefix}AnimOpacity`;
    const animation = settings[animKey] || "none";
    const [propsDraft, setPropsDraft] = useState(() => JSON.stringify(settings[animPropsKey] || {}, null, 2));
    const [propsError, setPropsError] = useState("");

    useEffect(() => { setPropsDraft(JSON.stringify(settings[animPropsKey] || {}, null, 2)); setPropsError(""); }, [animation]);

    const changeAnimation = (nextAnimation) => {
        const nextProps = getAnimationExampleProps(nextAnimation);
        updateSetting(animKey, nextAnimation);
        updateSetting(animPropsKey, nextProps);
        setPropsDraft(JSON.stringify(nextProps, null, 2));
        setPropsError("");
    };

    const changeProps = (nextText) => {
        setPropsDraft(nextText);
        const { value, error } = parseJsonObject(nextText, "animProps");
        setPropsError(error);
        if (value) updateSetting(animPropsKey, value);
    };

    return (
        <AccordionGroup title="Border animation (ReactBits)" defaultOpen={false}>
            <div className="sm:col-span-2"><SelectControl label="Border effect" value={animation} onChange={changeAnimation} options={ANIMATION_SELECT_OPTIONS} /></div>
            {animation !== "none" && (
                <>
                    <label className="block min-w-0 space-y-2 sm:col-span-2">
                        <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">Animation props (JSON)</span>
                        <Textarea value={propsDraft} onChange={(e) => changeProps(e.currentTarget.value)} minRows={7} maxRows={11} autosize spellCheck={false} aria-invalid={Boolean(propsError)} size="sm" radius="md" variant="auto" className="w-full font-mono text-xs" />
                        {propsError
                            ? <span className="block text-[11px] leading-4 text-red-600 dark:text-red-400">{propsError}</span>
                            : <span className="block text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">Props ini diteruskan ke efek border terpilih melalui <code>animProps</code>. Gunakan JSON yang valid.</span>}
                    </label>
                    <div className="sm:col-span-2"><RangeControl label="Animation opacity" value={Number(settings[animOpacityKey] ?? 1)} onChange={(v) => updateSetting(animOpacityKey, v)} min={0} max={1} step={0.05} /></div>
                    <p className="text-[11px] leading-4 text-neutral-500 dark:text-neutral-400 sm:col-span-2">Diterapkan sebagai <code>anim="{animation}"</code>, <code>animProps</code>, dan <code>animOpacity={Number(settings[animOpacityKey] ?? 1)}</code>.</p>
                </>
            )}
        </AccordionGroup>
    );
}

export function CornerFrameControls({ prefix, settings, updateSetting }) {
    const enabledKey = `${prefix}CornerFrame`;
    const key = (name) => `${prefix}Frame${name}`;
    const enabled = settings[enabledKey];
    const selectedPositions = settings[key("Positions")] || ["top-left", "top-right", "bottom-left", "bottom-right"];

    return (
        <>
            <div className="sm:col-span-2"><ToggleControl label="Enable custom frame" checked={enabled} onChange={(v) => updateSetting(enabledKey, v)} /></div>
            {enabled && (
                <>
                    <SelectControl label="Frame style" value={settings[key("Style")]} onChange={(v) => updateSetting(key("Style"), v)} options={frameStyleOptions} />
                    <SelectControl label="Marker" value={settings[key("Marker")]} onChange={(v) => { updateSetting(key("Marker"), v); if (v === "icon") updateSetting(key("Icon"), "star"); }} options={frameMarkerOptions} />
                    {settings[key("Marker")] === "icon" && (
                        <div className="flex min-h-10 items-center justify-between gap-3 rounded-lg border border-neutral-200 px-3 py-2 dark:border-white/10 sm:col-span-2">
                            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Marker icon</span>
                            <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">⭐ Star (fixed)</span>
                        </div>
                    )}
                    <ColorPickerControl label="Frame color" value={settings[key("Color")]} onChange={(v) => updateSetting(key("Color"), v)} fallback="#22D3EE" />
                    <ToggleControl label="Show frame lines" checked={settings[key("Line")]} onChange={(v) => updateSetting(key("Line"), v)} fieldAligned />
                    <RangeControl label="Marker size" value={settings[key("Size")]} onChange={(v) => updateSetting(key("Size"), v)} min={4} max={40} suffix="px" />
                    <RangeControl label="Line thickness" value={settings[key("Thickness")]} onChange={(v) => updateSetting(key("Thickness"), v)} min={0} max={8} suffix="px" />
                    <RangeControl label="Line length" value={settings[key("LineLength")]} onChange={(v) => updateSetting(key("LineLength"), v)} min={0} max={48} suffix="px" />
                    <RangeControl label="Frame offset" value={settings[key("Offset")]} onChange={(v) => updateSetting(key("Offset"), v)} min={0} max={24} suffix="px" />
                    <div className="space-y-2 sm:col-span-2">
                        <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">Frame positions</span>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                            {framePositions.map(([value, label]) => (
                                <Checkbox
                                    key={value} label={label} checked={selectedPositions.includes(value)}
                                    onChange={(e) => updateSetting(key("Positions"), e.currentTarget.checked ? [...selectedPositions, value] : selectedPositions.filter((item) => item !== value))}
                                    size={14} radius={3} variant="auto" className="min-w-0 max-w-full"
                                    labelClassName="!text-xs !font-medium !text-neutral-700 dark:!text-neutral-200"
                                />
                            ))}
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
