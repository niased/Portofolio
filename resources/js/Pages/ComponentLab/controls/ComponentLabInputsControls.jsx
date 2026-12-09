import { useState } from "react";
import Icon from "@/components/gabungan/dasar/Icon";
import HybridDropdown from "@/components/gabungan/inputs/HybridDropdown";
import Input from "@/components/gabungan/inputs/Input";
import Checkbox from "@/components/gabungan/inputs/Checkbox";
import Slider from "@/components/gabungan/inputs/Slider";
import { ColorPickerControl } from "@/components/gabungan/theme/ColorPicker";
import { VARIANT_OPTIONS, normalizeVariantName, normalizeThreeDSides } from "@/components/gabungan/theme/Style";

// Adapter kecil untuk menyambungkan API komponen universal dengan panel ComponentLab.
function LabTextInput({ label, value, onChange, placeholder, ...props }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <Input
                value={value ?? ""}
                onChange={(event) => onChange(event.currentTarget.value)}
                placeholder={placeholder}
                size="sm"
                radius={8}
                variant="default"
                className="w-full"
                {...props}
            />
        </label>
    );
}

function LabDropdown({ label, value, onChange, options, placeholder = "Pilih opsi..." }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <HybridDropdown
                mode="input"
                value={value ?? ""}
                onChange={onChange}
                options={options}
                allowCustom={false}
                placeholder={placeholder}
                size={40}
                radius={8}
                className="w-full"
            />
        </label>
    );
}

function AccordionGroup({ title, children, defaultOpen = false }) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <section className="border-b border-neutral-200 last:border-b-0 dark:border-white/10">
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((current) => !current)}
                className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 dark:text-neutral-100 dark:hover:bg-white/[0.035]"
            >
                <span>{title}</span>
                <Icon name={open ? "chevronUp" : "chevronDown"} size={15} className="shrink-0 text-neutral-400" />
            </button>
            {open && <div className="grid gap-3 px-4 pb-4 pt-1">{children}</div>}
        </section>
    );
}

function InlineToggle({ label, checked, onChange }) {
    return (
        <Checkbox
            label={label}
            checked={Boolean(checked)}
            onChange={(event) => onChange(event.currentTarget.checked)}
            size={16}
            radius={4}
            variant="auto"
            className="w-fit"
        />
    );
}

function SliderControl({ label, value, onChange, min, max, step = 1, suffix = "", variant = "auto", color = "auto" }) {
    const numericValue = Number(value ?? min);

    return (
          <Slider
            label={label}
            value={numericValue}
            onChange={onChange}
            min={min}
            max={max}
            step={step}
            size={5}
            thumbSize={16}
            radius={999}
            showValue
            showMinMax
            valueSuffix={suffix}
            variant={variant}
            color={color}
        />
    );
}

const componentControlVariantOptions = VARIANT_OPTIONS;

const gradientDirectionOptions = [
    { value: "r", label: "To right →" },
    { value: "l", label: "To left ←" },
    { value: "t", label: "To top ↑" },
    { value: "b", label: "To bottom ↓" },
    { value: "tr", label: "Top right ↗" },
    { value: "tl", label: "Top left ↖" },
    { value: "br", label: "Bottom right ↘" },
    { value: "bl", label: "Bottom left ↙" },
];

const threeDSideOptions = [
    { value: "top", label: "Top" },
    { value: "bottom", label: "Bottom" },
    { value: "left", label: "Left" },
    { value: "right", label: "Right" },
];

function GradientSettingsControls({ prefix, settings, updateSetting }) {
    const directionKey = `${prefix}GradientDirection`;
    return (
        <LabDropdown
            label="Gradient direction"
            value={settings[directionKey] || "br"}
            onChange={(value) => updateSetting(directionKey, value)}
            options={gradientDirectionOptions}
        />
    );
}

function ThreeDSettingsControls({ prefix, settings, updateSetting }) {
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
            <SliderControl
                label="3D depth"
                value={Number(settings[depthKey] ?? 4)}
                onChange={(value) => updateSetting(depthKey, value)}
                min={1}
                max={12}
                suffix="px"
            />
        </div>
    );
}

const sliderTypeOptions = [
    { value: "basic", label: "Basic · Standard" },
    { value: "underline", label: "Underline · Tick di bawah" },
    { value: "range", label: "Range · Dua thumb" },
];


const checkboxColorOptions = [
    { value: "auto", label: "Auto · Light / Dark" },
    { value: "custom", label: "Custom HEX" },
];

const sliderColorOptions = [
    { value: "auto", label: "Auto · Light / Dark" },
    { value: "custom", label: "Custom HEX" },
];

function CheckboxBasicControls({ settings, updateSetting }) {
    const color = settings.checkboxColor || "auto";
    const variant = normalizeVariantName(settings.checkboxVariant || "auto", "auto");

    return (
        <div className="col-span-full grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <LabTextInput
                label="Label"
                value={settings.checkboxLabel ?? "Accept terms"}
                onChange={(value) => updateSetting("checkboxLabel", value)}
                placeholder="Checkbox label"
            />
            <LabTextInput
                label="Description"
                value={settings.checkboxDescription ?? ""}
                onChange={(value) => updateSetting("checkboxDescription", value)}
                placeholder="Additional information"
            />
            <LabDropdown
                label="Type"
                value={settings.checkboxType || "checkbox"}
                onChange={(value) => updateSetting("checkboxType", value)}
                options={[
                    { value: "checkbox", label: "Checkbox · Standard" },
                    { value: "switch", label: "Switch · Toggle" },
                ]}
            />
            <LabDropdown
                label="Variant"
                value={variant}
                onChange={(value) => updateSetting("checkboxVariant", value)}
                options={componentControlVariantOptions}
            />
            {variant === "3d" && <ThreeDSettingsControls prefix="checkbox" settings={settings} updateSetting={updateSetting} />}
            {variant === "gradient" && <GradientSettingsControls prefix="checkbox" settings={settings} updateSetting={updateSetting} />}
            <SliderControl
                label="Size"
                value={settings.checkboxSize ?? 18}
                onChange={(value) => updateSetting("checkboxSize", value)}
                min={12}
                max={28}
                suffix="px"
            />
            <SliderControl
                label="Radius"
                value={settings.checkboxRadius ?? 4}
                onChange={(value) => updateSetting("checkboxRadius", value)}
                min={0}
                max={10}
                suffix="px"
            />
            <LabDropdown
                label="Color"
                value={color}
                onChange={(value) => updateSetting("checkboxColor", value)}
                options={checkboxColorOptions}
            />
            {color === "custom" && (
                <ColorPickerControl
                    label="Filled color (HEX)"
                    value={settings.checkboxCustomColor || "#2563EB"}
                    onChange={(value) => updateSetting("checkboxCustomColor", value)}
                    fallback="#2563EB"
                />
            )}
        </div>
    );
}

function CheckboxAdvancedControls({ settings, updateSetting }) {
    return (
        <AccordionGroup title="Behavior" defaultOpen>
            <InlineToggle label="Checked" checked={settings.checkboxChecked} onChange={(value) => updateSetting("checkboxChecked", value)} />
            <InlineToggle label="Indeterminate" checked={settings.checkboxIndeterminate} onChange={(value) => updateSetting("checkboxIndeterminate", value)} />
            <InlineToggle label="Required" checked={settings.checkboxRequired} onChange={(value) => updateSetting("checkboxRequired", value)} />
            <InlineToggle label="Disabled" checked={settings.checkboxDisabled} onChange={(value) => updateSetting("checkboxDisabled", value)} />
            <InlineToggle label="Show error" checked={settings.checkboxErrorEnabled} onChange={(value) => updateSetting("checkboxErrorEnabled", value)} />
            {settings.checkboxErrorEnabled && (
                <LabTextInput
                    label="Error message"
                    value={settings.checkboxErrorMessage ?? ""}
                    onChange={(value) => updateSetting("checkboxErrorMessage", value)}
                    placeholder="Please select this option"
                />
            )}
        </AccordionGroup>
    );
}

function SliderBasicControls({ settings, updateSetting }) {
    const min = Number(settings.sliderMin ?? 0);
    const max = Math.max(min, Number(settings.sliderMax ?? 100));
    const value = Math.min(max, Math.max(min, Number(settings.sliderValue ?? min)));
    const rangeValues = Array.isArray(settings.sliderRangeValue)
        ? settings.sliderRangeValue
        : [min + ((max - min) * 0.25), min + ((max - min) * 0.75)];
    const lowerValue = Math.min(max, Math.max(min, Number(rangeValues[0] ?? min)));
    const upperValue = Math.min(max, Math.max(lowerValue, Number(rangeValues[1] ?? max)));
    const type = settings.sliderType || "basic";
    const sliderVariant = normalizeVariantName(settings.sliderVariant || "auto", "auto");

    const updateMin = (raw) => {
        if (raw === "") return;
        const nextMin = Number(raw);
        if (!Number.isFinite(nextMin)) return;
        const safeMin = Math.min(nextMin, max);
        updateSetting("sliderMin", safeMin);
        updateSetting("sliderValue", Math.max(safeMin, value));
        updateSetting("sliderRangeValue", [Math.max(safeMin, lowerValue), Math.max(safeMin, upperValue)]);
    };

    const updateMax = (raw) => {
        if (raw === "") return;
        const nextMax = Number(raw);
        if (!Number.isFinite(nextMax)) return;
        const safeMax = Math.max(min, nextMax);
        updateSetting("sliderMax", safeMax);
        updateSetting("sliderValue", Math.min(safeMax, value));
        updateSetting("sliderRangeValue", [Math.min(safeMax, lowerValue), Math.min(safeMax, upperValue)]);
    };

    return (
        <div className="col-span-full grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <LabTextInput label="Label" value={settings.sliderLabel ?? "Volume"} onChange={(value) => updateSetting("sliderLabel", value)} placeholder="Slider label" />
            <LabDropdown label="Type" value={type} onChange={(nextType) => updateSetting("sliderType", nextType)} options={sliderTypeOptions} />
            <LabTextInput label="Description" value={settings.sliderDescription ?? ""} onChange={(value) => updateSetting("sliderDescription", value)} placeholder="Additional information" />
            <LabTextInput label="Prefix" value={settings.sliderValuePrefix ?? ""} onChange={(value) => updateSetting("sliderValuePrefix", value)} placeholder="$" />
            <LabTextInput label="Suffix" value={settings.sliderValueSuffix ?? ""} onChange={(value) => updateSetting("sliderValueSuffix", value)} placeholder="%" />
            <SliderControl label="Minimum" value={min} onChange={updateMin} min={-500} max={max} step={1} />
            <SliderControl label="Maximum" value={max} onChange={updateMax} min={min} max={1000} step={1} />
            <SliderControl label="Step" value={Number(settings.sliderStep ?? 1)} onChange={(next) => updateSetting("sliderStep", Math.max(0.1, Number(next) || 1))} min={0.1} max={50} step={0.1} />
            <LabDropdown
                label="Variant"
                value={sliderVariant}
                onChange={(next) => updateSetting("sliderVariant", next)}
                options={componentControlVariantOptions}
            />
            {sliderVariant === "3d" && <ThreeDSettingsControls prefix="slider" settings={settings} updateSetting={updateSetting} />}
            {sliderVariant === "gradient" && <GradientSettingsControls prefix="slider" settings={settings} updateSetting={updateSetting} />}
            <LabDropdown
                label="Color"
                value={settings.sliderColor || "auto"}
                onChange={(next) => updateSetting("sliderColor", next)}
                options={sliderColorOptions}
            />
            {settings.sliderColor === "custom" && (
                <ColorPickerControl
                    label="Custom color (HEX)"
                    value={settings.sliderCustomColor || "#2563EB"}
                    onChange={(next) => updateSetting("sliderCustomColor", next)}
                    fallback="#2563EB"
                />
            )}
            {type === "range" ? (
                <>
                    <SliderControl label="Start value" value={lowerValue} onChange={(next) => updateSetting("sliderRangeValue", [Math.min(next, upperValue), upperValue])} min={min} max={upperValue} step={Number(settings.sliderStep ?? 1)} suffix={settings.sliderValueSuffix || ""} />
                    <SliderControl label="End value" value={upperValue} onChange={(next) => updateSetting("sliderRangeValue", [lowerValue, Math.max(next, lowerValue)])} min={lowerValue} max={max} step={Number(settings.sliderStep ?? 1)} suffix={settings.sliderValueSuffix || ""} />
                </>
            ) : (
                <SliderControl label="Value" value={value} onChange={(next) => updateSetting("sliderValue", next)} min={min} max={max} step={Number(settings.sliderStep ?? 1)} suffix={settings.sliderValueSuffix || ""} />
            )}
            {type === "underline" && (
                <SliderControl
                    label="Tick interval"
                    value={settings.sliderMarkStep ?? 5}
                    onChange={(next) => updateSetting("sliderMarkStep", next)}
                    min={1}
                    max={25}
                    suffix=" unit"
                />
            )}
            <SliderControl label="Track size" value={settings.sliderSize ?? 6} onChange={(next) => updateSetting("sliderSize", next)} min={2} max={12} suffix="px" />
            <SliderControl label="Thumb size" value={settings.sliderThumbSize ?? 18} onChange={(next) => updateSetting("sliderThumbSize", next)} min={12} max={32} suffix="px" />
            <SliderControl label="Radius" value={settings.sliderRadius ?? 999} onChange={(next) => updateSetting("sliderRadius", next)} min={0} max={999} suffix="px" />
        </div>
    );
}

function SliderAdvancedControls({ settings, updateSetting }) {
    const type = settings.sliderType || "basic";
    const sliderVariant = normalizeVariantName(settings.sliderVariant || "auto", "auto");

    return (
        <AccordionGroup title="Behavior" defaultOpen>
            {(type === "basic" || type === "underline") && (
                <InlineToggle label="Show value on thumb hover" checked={settings.sliderShowValue} onChange={(value) => updateSetting("sliderShowValue", value)} />
            )}
            <InlineToggle label="Show min / max" checked={settings.sliderShowMinMax} onChange={(value) => updateSetting("sliderShowMinMax", value)} />
            <InlineToggle label="Disabled" checked={settings.sliderDisabled} onChange={(value) => updateSetting("sliderDisabled", value)} />
        </AccordionGroup>
    );
}

export {
    LabTextInput,
    LabDropdown,
    AccordionGroup,
    InlineToggle,
    SliderControl,
    GradientSettingsControls,
    ThreeDSettingsControls,
    CheckboxBasicControls,
    CheckboxAdvancedControls,
    SliderBasicControls,
    SliderAdvancedControls,
};

