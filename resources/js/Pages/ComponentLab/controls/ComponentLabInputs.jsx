import { useEffect, useRef, useState } from "react";
import { Textarea } from "@/components/gabungan/inputs/Input";
import { ColorPickerControl } from "@/components/gabungan/theme/ColorPicker";
import {
    LabTextInput, LabDropdown, AccordionGroup, InlineToggle, SliderControl,
    CheckboxBasicControls, CheckboxAdvancedControls, SliderBasicControls, SliderAdvancedControls,
} from "./ComponentLabInputsControls";

const inputTypeOptions = [
    { value: "text", label: "Text" },
    { value: "password", label: "Password" },
    { value: "number", label: "Number" },
    { value: "url", label: "URL" },
    { value: "date", label: "Date" },
    { value: "textarea", label: "Textarea" },
    { value: "sms-code", label: "SMS code (OTP)" },
];

const inputVariantOptions = [
    { value: "default", label: "Default" },
    { value: "filled", label: "Filled" },
    { value: "flat", label: "Flat" },
    { value: "soft", label: "Soft" },
    { value: "outlined", label: "Outlined" },
    { value: "gradient", label: "Gradient" },
    { value: "3d", label: "3D" },
    { value: "duotone", label: "Duotone" },
    { value: "holographic", label: "Holographic" },
    { value: "glass", label: "Glass" },
    { value: "unstyled", label: "Unstyled" },
];

const inputColorOptions = [
    { value: "auto", label: "Auto · Light / Dark" },
    { value: "custom", label: "Custom HEX" },
];

function ValueControl({ value, onChange, multiline = false, placeholder }) {
    if (!multiline) {
        return <LabTextInput label="Value" value={value ?? ""} onChange={onChange} placeholder={placeholder} />;
    }

    return (
        <Textarea
            label="Value"
            value={value ?? ""}
            onChange={(event) => onChange(event.currentTarget.value)}
            placeholder={placeholder}
            minRows={1}
            maxRows={5}
            autosize={true}
            size="sm"
            radius="md"
        />
    );
}

function TypeHint({ type }) {
    const hints = {
        url: "Untuk alamat situs atau tautan, misalnya https://example.com.",
        textarea: "Untuk teks yang lebih panjang dan dapat terdiri dari beberapa baris.",
        "sms-code": "Untuk kode verifikasi sekali pakai dengan keyboard numerik dan autofill OTP.",
    };

    if (!hints[type]) return null;

    return <p className="col-span-full -mt-2 text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">{hints[type]}</p>;
}

function InputBasicControls({ settings, updateSetting }) {
    // Migrate old saved `email` selections to the simpler Text type.
    const selectedType = settings.inputType === "email" ? "text" : (settings.inputType ?? "text");
    const isSmsCode = selectedType === "sms-code";
    const isTextarea = selectedType === "textarea";
    const storedColor = settings.inputColor ?? "auto";
    const isStoredHex = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(String(storedColor));
    const inputColor = storedColor === "custom" || isStoredHex ? "custom" : "auto";
    const customColorValue = isStoredHex
        ? storedColor
        : (settings.inputCustomColor || "#D0021B");
    const inputVariant = settings.inputVariant === "auto"
        ? "default"
        : (settings.inputVariant || "default");

    const changeType = (nextType) => {
        updateSetting("inputType", nextType);

        if (nextType === "sms-code") {
            updateSetting("inputValue", String(settings.inputValue ?? "").replace(/\D/g, "").slice(0, Number(settings.inputOtpLength ?? 6)));
        }
    };

    const changeValue = (value) => {
        updateSetting("inputValue", isSmsCode
            ? value.replace(/\D/g, "").slice(0, Number(settings.inputOtpLength ?? 6))
            : value);
    };

    return (
        <div className="col-span-full grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <LabTextInput label="Label" value={settings.inputLabel ?? ""} onChange={(value) => updateSetting("inputLabel", value)} placeholder={isSmsCode ? "Verification code" : isTextarea ? "Description" : "Input label"} />
            <LabTextInput label="Placeholder" value={settings.inputPlaceholder ?? ""} onChange={(value) => updateSetting("inputPlaceholder", value)} placeholder={isSmsCode ? "Enter verification code" : isTextarea ? "Write something..." : "Enter text"} />
            <ValueControl
                value={settings.inputValue}
                onChange={changeValue}
                multiline={isTextarea}
                placeholder={isSmsCode ? "123456" : isTextarea ? "Write something..." : "Example text"}
            />
            <LabTextInput label="Description" value={settings.inputDescription ?? ""} onChange={(value) => updateSetting("inputDescription", value)} placeholder="Additional information" />
            <LabDropdown label="Type" value={selectedType} onChange={changeType} options={inputTypeOptions} />

            {!isTextarea && <SliderControl label="Size" value={settings.inputSize ?? 40} onChange={(value) => updateSetting("inputSize", value)} min={32} max={56} suffix="px" />}
            <LabDropdown
                label="Variant"
                value={inputVariant}
                onChange={(value) => updateSetting("inputVariant", value)}
                options={inputVariantOptions}
            />
            <LabDropdown
                label="Color"
                value={inputColor}
                onChange={(value) => updateSetting("inputColor", value)}
                options={inputColorOptions}
            />
            {inputColor === "custom" && (
                <ColorPickerControl
                    label="Custom color (HEX)"
                    value={customColorValue}
                    onChange={(value) => {
                        updateSetting("inputColor", "custom");
                        updateSetting("inputCustomColor", value);
                    }}
                    fallback="#D0021B"
                />
            )}
            <SliderControl label="Radius" value={settings.inputRadius ?? 8} onChange={(value) => updateSetting("inputRadius", value)} min={0} max={24} suffix="px" />

            {/* Textarea height grows automatically with its content. */}

            {isSmsCode && <SliderControl label="Digit count" value={settings.inputOtpLength ?? 6} onChange={(value) => {
                updateSetting("inputOtpLength", value);
                updateSetting("inputValue", String(settings.inputValue ?? "").replace(/\D/g, "").slice(0, value));
            }} min={4} max={8} suffix=" digits" />}

            <TypeHint type={selectedType} />
            <div className="col-span-full flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-neutral-200 pt-3 dark:border-white/10">
                <InlineToggle label="Full width" checked={settings.inputFullWidth ?? true} onChange={(value) => updateSetting("inputFullWidth", value)} />
                <InlineToggle label="Required" checked={settings.inputRequired} onChange={(value) => updateSetting("inputRequired", value)} />
                <InlineToggle label="Disabled" checked={settings.inputDisabled} onChange={(value) => updateSetting("inputDisabled", value)} />
                <InlineToggle label="Read only" checked={settings.inputReadOnly} onChange={(value) => updateSetting("inputReadOnly", value)} />
            </div>
        </div>
    );
}

function IconNameControl({ label, value, defaultValue, onApply, description }) {
    const committedValue = value || defaultValue;
    const [draft, setDraft] = useState(committedValue);

    useEffect(() => {
        setDraft(committedValue);
    }, [committedValue]);

    const applyDraft = () => {
        const nextValue = draft.trim();
        if (nextValue) onApply(nextValue);
    };

    return (
        <label className="block min-w-0 space-y-2">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <input
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === "Enter") {
                        event.preventDefault();
                        applyDraft();
                    }
                    if (event.key === "Escape") {
                        event.preventDefault();
                        setDraft(committedValue);
                    }
                }}
                placeholder={defaultValue}
                autoComplete="off"
                spellCheck={false}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-white/25 dark:focus:ring-white/10"
            />
            <span className="block text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                {description || "Ketik nama ikon lalu tekan Enter untuk menerapkan. Esc untuk membatalkan."}
            </span>
        </label>
    );
}

function InputIconControls({ settings, updateSetting }) {
    return (
        <div className="grid gap-4">
            <div className="grid gap-3">
                <InlineToggle label="Leading icon (left)" checked={settings.inputLeadingIconEnabled} onChange={(value) => updateSetting("inputLeadingIconEnabled", value)} />
                {settings.inputLeadingIconEnabled && (
                    <IconNameControl
                        label="Left icon name"
                        value={settings.inputLeadingIcon}
                        defaultValue="mail"
                        onApply={(value) => updateSetting("inputLeadingIcon", value)}
                        description="Ikon di sebelah kiri untuk memberi petunjuk jenis input, misalnya mail atau user."
                    />
                )}
            </div>
            <div className="grid gap-3">
                <InlineToggle label="Trailing icon (right)" checked={settings.inputTrailingIconEnabled} onChange={(value) => updateSetting("inputTrailingIconEnabled", value)} />
                {settings.inputTrailingIconEnabled && (
                    <IconNameControl
                        label="Right icon name"
                        value={settings.inputTrailingIcon}
                        defaultValue="view"
                        onApply={(value) => updateSetting("inputTrailingIcon", value)}
                        description="Ikon di sebelah kanan. Gunakan view untuk ikon mata, close untuk menutup, atau chevronDown untuk indikator dropdown. Tekan Enter untuk menerapkan."
                    />
                )}
            </div>
        </div>
    );
}

function InputValidationControls({ settings, updateSetting }) {
    return (
        <>
            <InlineToggle label="Show error" checked={settings.inputErrorEnabled} onChange={(value) => updateSetting("inputErrorEnabled", value)} />
            {settings.inputErrorEnabled && <LabTextInput label="Error message" value={settings.inputErrorMessage ?? ""} onChange={(value) => updateSetting("inputErrorMessage", value)} placeholder="Please enter a valid value" />}
            <InlineToggle label="Show success" checked={settings.inputSuccessEnabled} onChange={(value) => updateSetting("inputSuccessEnabled", value)} />
            {settings.inputSuccessEnabled && <LabTextInput label="Success message" value={settings.inputSuccessMessage ?? ""} onChange={(value) => updateSetting("inputSuccessMessage", value)} placeholder="Looks good" />}
        </>
    );
}


const searchTypeOptions = [
    { value: "pill", label: "Pill" },
    { value: "attached", label: "Attached" },
    { value: "divider", label: "Divider" },
    { value: "leading", label: "Leading" },
    { value: "minimal", label: "Minimal" },
];

const searchVariantOptions = [
    { value: "auto", label: "Auto · Theme" },
    { value: "default", label: "Default" },
    { value: "filled", label: "Filled" },
    { value: "flat", label: "Flat" },
    { value: "soft", label: "Soft" },
    { value: "outlined", label: "Outlined" },
    { value: "gradient", label: "Gradient" },
    { value: "3d", label: "3D" },
    { value: "duotone", label: "Duotone" },
    { value: "holographic", label: "Holographic" },
    { value: "glass", label: "Glass" },
    { value: "unstyled", label: "Unstyled" },
];

const searchColorOptions = [
    { value: "auto", label: "Auto · Light / Dark" },
    { value: "custom", label: "Custom HEX" },
];

const SEARCH_LEGACY_COLORS = {
    red: "#EF3654",
    blue: "#2196D2",
    purple: "#A855F7",
    green: "#10B981",
    amber: "#F59E0B",
    orange: "#F97316",
    cyan: "#06B6D4",
    pink: "#EC4899",
    indigo: "#6366F1",
    slate: "#64748B",
};

const SEARCH_LEGACY_TYPE_MAP = {
    pill: "pill",
    attached: "attached",
    classic: "attached",
    divider: "divider",
    leading: "leading",
    minimal: "minimal",
    "capsule-float": "pill",
};

const SEARCH_VARIANT_VALUES = searchVariantOptions.map((option) => option.value);

function getSearchType(settings) {
    return settings.searchType || SEARCH_LEGACY_TYPE_MAP[settings.searchVariant] || "pill";
}

function getSearchVariant(settings) {
    return SEARCH_VARIANT_VALUES.includes(settings.searchVariant) ? settings.searchVariant : "auto";
}

function SearchBasicControls({ settings, updateSetting }) {
    const searchType = getSearchType(settings);
    const searchVariant = getSearchVariant(settings);
    const rawSearchColor = settings.searchColor || "auto";
    const isLegacyHexColor = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawSearchColor);
    const legacyCustomColor = SEARCH_LEGACY_COLORS[rawSearchColor];
    const isCustomColor = rawSearchColor === "custom" || isLegacyHexColor || Boolean(legacyCustomColor);
    const searchColor = isCustomColor ? "custom" : "auto";
    const customColorValue = isLegacyHexColor ? rawSearchColor : (legacyCustomColor || settings.searchCustomColor || "#D0021B");

    return (
        <div className="col-span-full grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <LabTextInput
                label="Placeholder"
                value={settings.searchPlaceholder ?? "Search here"}
                onChange={(value) => updateSetting("searchPlaceholder", value)}
                placeholder="Search here"
            />
            <LabDropdown
                label="Type"
                value={searchType}
                onChange={(value) => updateSetting("searchType", value)}
                options={searchTypeOptions}
            />
            <LabDropdown
                label="Variant"
                value={searchVariant}
                onChange={(value) => {
                    if (!settings.searchType && SEARCH_LEGACY_TYPE_MAP[settings.searchVariant]) {
                        updateSetting("searchType", getSearchType(settings));
                    }
                    updateSetting("searchVariant", value);
                }}
                options={searchVariantOptions}
            />
            <LabDropdown
                label="Color"
                value={searchColor}
                onChange={(value) => updateSetting("searchColor", value)}
                options={searchColorOptions}
            />
            {isCustomColor && (
                <ColorPickerControl
                    label="Custom color (HEX)"
                    value={customColorValue}
                    onChange={(value) => updateSetting("searchCustomColor", value)}
                    fallback="#D0021B"
                />
            )}
            <SliderControl
                label="Size"
                value={settings.searchSize ?? 44}
                onChange={(value) => updateSetting("searchSize", value)}
                min={32}
                max={56}
                suffix="px"
            />
            <SliderControl
                label="Radius"
                value={settings.searchRadius ?? 22}
                onChange={(value) => updateSetting("searchRadius", value)}
                min={0}
                max={32}
                suffix="px"
            />
            {searchType !== "leading" && (
                <LabTextInput
                    label="Button label"
                    value={settings.searchButtonLabel ?? ""}
                    onChange={(value) => updateSetting("searchButtonLabel", value)}
                    placeholder="Search"
                />
            )}
        </div>
    );
}

function SearchBehaviorControls({ settings, updateSetting }) {
    const isLeadingType = getSearchType(settings) === "leading";

    return (
        <AccordionGroup title="Behavior" defaultOpen>
            <InlineToggle
                label="Disabled"
                checked={settings.searchDisabled}
                onChange={(value) => updateSetting("searchDisabled", value)}
            />
            <InlineToggle
                label="Clear button"
                checked={settings.searchClearable}
                onChange={(value) => updateSetting("searchClearable", value)}
            />
            {!isLeadingType && (
                <InlineToggle
                    label="Leading icon"
                    checked={Boolean(settings.searchLeadingIconEnabled)}
                    onChange={(value) => updateSetting("searchLeadingIconEnabled", value)}
                />
            )}
            {isLeadingType && (
                <p className="text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                    Type Leading menampilkan ikon di kiri secara otomatis dan menyembunyikan tombol pencarian.
                </p>
            )}
        </AccordionGroup>
    );
}



const hybridModeOptions = [
    { value: "input", label: "Input · Ketik atau pilih" },
    { value: "menu", label: "Menu · Tombol dropdown" },
];

const hybridVariantOptions = [
    { value: "auto", label: "Auto · Theme" },
    { value: "default", label: "Default" },
    { value: "filled", label: "Filled" },
    { value: "flat", label: "Flat" },
    { value: "soft", label: "Soft" },
    { value: "outlined", label: "Outlined" },
    { value: "gradient", label: "Gradient" },
    { value: "3d", label: "3D" },
    { value: "duotone", label: "Duotone" },
    { value: "holographic", label: "Holographic" },
    { value: "glass", label: "Glass" },
    { value: "unstyled", label: "Unstyled" },
];

const hybridColorOptions = [
    { value: "auto", label: "Auto · Light / Dark" },
    { value: "custom", label: "Custom HEX" },
];

const HYBRID_LEGACY_COLORS = {
    neutral: "#64748B",
    blue: "#3B82F6",
    lime: "#84CC16",
    red: "#EF4444",
    green: "#10B981",
    purple: "#A855F7",
    amber: "#F59E0B",
    cyan: "#06B6D4",
};

function getHybridColorSettings(settings) {
    const rawColor = settings.hybridColor ?? settings.hybridAccentPreset ?? "auto";
    const isHex = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawColor);
    const legacyColor = HYBRID_LEGACY_COLORS[rawColor];
    const isCustom = rawColor === "custom" || isHex || Boolean(legacyColor);

    return {
        selection: isCustom ? "custom" : "auto",
        customColor: isHex
            ? rawColor
            : legacyColor || settings.hybridCustomColor || settings.hybridCustomAccentColor || "#D0021B",
    };
}



function getHybridOptionLines(options) {
    return (Array.isArray(options) ? options : []).map((option) => {
        if (typeof option === "object" && option !== null) {
            return String(option.label ?? option.name ?? option.value ?? "");
        }
        return String(option ?? "");
    }).filter(Boolean).join("\n");
}

function HybridOptionsControl({ options, onChange, mode, multiple }) {
    const value = getHybridOptionLines(options);
    const [draftValue, setDraftValue] = useState(value);
    const lastEmittedOptionsRef = useRef(null);
    const optionCount = value.split("\n").filter((item) => item.trim()).length;

    // Sync when options change externally (for example Reset), but do not
    // overwrite the local draft when the user has just typed a trailing newline.
    const incomingSignature = JSON.stringify(options ?? []);
    useEffect(() => {
        if (lastEmittedOptionsRef.current === incomingSignature) {
            lastEmittedOptionsRef.current = null;
            return;
        }

        setDraftValue(value);
    }, [incomingSignature, value]);

    return (
        <label className="col-span-full block min-w-0 space-y-2">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">Options</span>
            <Textarea
                value={draftValue}
                onChange={(event) => {
                    const nextText = event.currentTarget.value;
                    setDraftValue(nextText);

                    // Keep empty trailing rows in the textarea draft. Only remove
                    // blank entries from the actual options passed to HybridDropdown.
                    const nextOptions = nextText
                        .split(/\r?\n/)
                        .map((item) => item.trim())
                        .filter((item) => item.length > 0);

                    lastEmittedOptionsRef.current = JSON.stringify(nextOptions);
                    onChange(nextOptions);
                }}
                placeholder={"Approved\nPending\nRejected\nReturned\nCompleted"}
                minRows={1}
                maxRows={5}
                autosize={true}
                size="sm"
                radius="md"
            />
            <p className="text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                Satu opsi per baris. Pencarian aktif mulai 5 opsi; pada Input yang bisa diketik, kolom utama dipakai untuk menyaring.
            </p>
            <p className="text-[10px] text-neutral-400 dark:text-neutral-500">
                {optionCount} opsi · {optionCount >= 5 ? "Pencarian aktif" : "Pencarian belum ditampilkan"}
            </p>
        </label>
    );
}
function HybridDropdownBasicControls({ settings, updateSetting }) {
    const mode = settings.hybridMode || "input";
    const variant = settings.hybridVariant || "auto";
    const { selection: color, customColor } = getHybridColorSettings(settings);

    return (
        <div className="col-span-full grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <LabDropdown
                label="Mode"
                value={mode}
                onChange={(value) => updateSetting("hybridMode", value)}
                options={hybridModeOptions}
            />
            <LabTextInput
                label={mode === "menu" ? "Fallback label" : "Placeholder"}
                value={settings.hybridPlaceholder ?? "Ketik atau pilih..."}
                onChange={(value) => updateSetting("hybridPlaceholder", value)}
                placeholder={mode === "menu" ? "Pilih opsi" : "Ketik atau pilih..."}
            />
            <LabTextInput
                label="Search placeholder"
                value={settings.hybridSearchPlaceholder ?? "Cari opsi..."}
                onChange={(value) => updateSetting("hybridSearchPlaceholder", value)}
                placeholder="Cari opsi..."
            />
            {mode === "menu" && (
                <LabTextInput
                    label="Trigger label (optional)"
                    value={settings.hybridTriggerLabel ?? ""}
                    onChange={(value) => updateSetting("hybridTriggerLabel", value)}
                    placeholder="Kosongkan untuk menampilkan pilihan"
                />
            )}
            <LabDropdown
                label="Variant"
                value={variant}
                onChange={(value) => updateSetting("hybridVariant", value)}
                options={hybridVariantOptions}
            />
            <LabDropdown
                label="Color"
                value={color}
                onChange={(value) => {
                    updateSetting("hybridCustomColor", customColor);
                    updateSetting("hybridColor", value);
                }}
                options={hybridColorOptions}
            />
            {color === "custom" && (
                <ColorPickerControl
                    label="Custom color (HEX)"
                    value={customColor}
                    onChange={(value) => updateSetting("hybridCustomColor", value)}
                    fallback="#D0021B"
                />
            )}
            <SliderControl
                label="Size"
                value={settings.hybridSize ?? 40}
                onChange={(value) => updateSetting("hybridSize", value)}
                min={28}
                max={56}
                suffix="px"
            />
            <SliderControl
                label="Radius"
                value={settings.hybridRadius ?? 10}
                onChange={(value) => updateSetting("hybridRadius", value)}
                min={0}
                max={32}
                suffix="px"
            />
            <HybridOptionsControl
                options={settings.hybridOptions}
                mode={mode}
                multiple={Boolean(settings.hybridMultiple)}
                onChange={(nextOptions) => {
                    updateSetting("hybridOptions", nextOptions);
                    const currentValue = settings.hybridValue;
                    if (Array.isArray(currentValue)) {
                        updateSetting("hybridValue", currentValue.filter((selected) => nextOptions.some((option) => String(option).toLowerCase() === String(selected).toLowerCase())));
                    } else if (currentValue && !nextOptions.some((option) => String(option).toLowerCase() === String(currentValue).toLowerCase())) {
                        updateSetting("hybridValue", "");
                    }
                }}
            />
        </div>
    );
}


function HybridDropdownAdvancedControls({ settings, updateSetting }) {
    const mode = settings.hybridMode || "input";
    const multiple = Boolean(settings.hybridMultiple);

    const changeMultiple = (enabled) => {
        updateSetting("hybridMultiple", enabled);
        const currentValue = settings.hybridValue;
        if (enabled) {
            updateSetting("hybridValue", Array.isArray(currentValue)
                ? currentValue.map(String)
                : currentValue === "" || currentValue == null ? [] : [String(currentValue)]);
        } else {
            updateSetting("hybridValue", Array.isArray(currentValue) ? (currentValue[0] ?? "") : (currentValue ?? ""));
        }
    };

    return (
        <>
            <AccordionGroup title="Behavior" defaultOpen>
                <InlineToggle
                    label="Multiple selection"
                    checked={multiple}
                    onChange={changeMultiple}
                />
                {mode === "input" && !multiple && (
                    <InlineToggle
                        label="Allow custom value"
                        checked={settings.hybridAllowCustom ?? true}
                        onChange={(value) => updateSetting("hybridAllowCustom", value)}
                    />
                )}
                <InlineToggle
                    label="Disabled"
                    checked={Boolean(settings.hybridDisabled)}
                    onChange={(value) => updateSetting("hybridDisabled", value)}
                />
                {!multiple && (
                    <InlineToggle
                        label="Close after select"
                        checked={settings.hybridCloseOnSelect ?? true}
                        onChange={(value) => updateSetting("hybridCloseOnSelect", value)}
                    />
                )}
                {multiple && <p className="text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">Pilih beberapa opsi dengan mencentang checkbox. Dropdown akan tetap terbuka saat memilih.</p>}
            </AccordionGroup>

            <AccordionGroup title="Dropdown" defaultOpen>
                {mode === "menu" && (
                    <InlineToggle
                        label="Show trigger icon"
                        checked={settings.hybridTriggerIcon ?? true}
                        onChange={(value) => updateSetting("hybridTriggerIcon", value)}
                    />
                )}
                <p className="text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                    Posisi dropdown menyesuaikan ruang yang tersedia secara otomatis. Kolom pencarian muncul saat tersedia minimal 5 opsi.
                </p>
            </AccordionGroup>

            <AccordionGroup title="Appearance">
                <InlineToggle
                    label="Show triangle"
                    checked={settings.hybridShowTriangle ?? true}
                    onChange={(value) => updateSetting("hybridShowTriangle", value)}
                />
                <InlineToggle
                    label="Selected option background"
                    checked={settings.hybridShowSelectedBackground ?? true}
                    onChange={(value) => updateSetting("hybridShowSelectedBackground", value)}
                />
                <ColorPickerControl
                    label="Accent color"
                    value={settings.hybridAccentColor || "#D0021B"}
                    onChange={(value) => updateSetting("hybridAccentColor", value)}
                    fallback="#D0021B"
                />
            </AccordionGroup>
        </>
    );
}


export function ComponentLabInputsBasicControls({ selectedComponent, settings, updateSetting }) {
    if (selectedComponent === "Input") return <InputBasicControls settings={settings} updateSetting={updateSetting} />;
    if (selectedComponent === "Search") return <SearchBasicControls settings={settings} updateSetting={updateSetting} />;
    if (selectedComponent === "HybridDropdown") return <HybridDropdownBasicControls settings={settings} updateSetting={updateSetting} />;
    if (selectedComponent === "Checkbox") return <CheckboxBasicControls settings={settings} updateSetting={updateSetting} />;
    if (selectedComponent === "Slider") return <SliderBasicControls settings={settings} updateSetting={updateSetting} />;
    return null;
}

export function ComponentLabInputsAdvancedControls({ selectedComponent, settings, updateSetting }) {
    if (selectedComponent === "Search") return <SearchBehaviorControls settings={settings} updateSetting={updateSetting} />;
    if (selectedComponent === "HybridDropdown") return <HybridDropdownAdvancedControls settings={settings} updateSetting={updateSetting} />;
    if (selectedComponent === "Checkbox") return <CheckboxAdvancedControls settings={settings} updateSetting={updateSetting} />;
    if (selectedComponent === "Slider") return <SliderAdvancedControls settings={settings} updateSetting={updateSetting} />;
    if (selectedComponent !== "Input") return null;

    const isTextarea = settings.inputType === "textarea";
    const isSmsCode = settings.inputType === "sms-code";

    return (
        <div>
            {!isTextarea && !isSmsCode && (
                <AccordionGroup title="Icons" defaultOpen>
                    <InputIconControls settings={settings} updateSetting={updateSetting} />
                </AccordionGroup>
            )}
            <AccordionGroup title="Validation">
                <InputValidationControls settings={settings} updateSetting={updateSetting} />
            </AccordionGroup>
        </div>
    );
}
