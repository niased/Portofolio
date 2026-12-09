import { useState } from "react";
import Input, { Textarea } from "@/components/gabungan/inputs/Input";
import Icon from "@/components/gabungan/dasar/Icon";
import Search from "@/components/gabungan/inputs/Search";
import HybridDropdown from "@/components/gabungan/inputs/HybridDropdown";
import Checkbox from "@/components/gabungan/inputs/Checkbox";
import Slider from "@/components/gabungan/inputs/Slider";
import { STANDARD_VARIANTS, normalizeVariantName, normalizeThreeDSides } from "@/components/gabungan/theme/Style";

function toOptionalNumber(value) {
    if (value === "" || value === null || value === undefined) return undefined;
    const number = Number(value);
    return Number.isFinite(number) ? number : undefined;
}

function resolveInputIconName(name) {
    const normalized = String(name || "").trim().toLowerCase().replace(/[\s_-]+/g, "");

    // `eye` is not a registered IconPark type in the universal Icon component.
    // Map friendly eye aliases to a known alias, so toggling Trailing icon never
    // tries to render an invalid IconPark type such as `Eye`.
    if (["eye", "eyeopen", "previewopen", "view"].includes(normalized)) return "view";
    if (["eyeoff", "eyeslash", "previewclose"].includes(normalized)) return "ph:eye-slash";
    if (normalized === "x") return "close";

    return String(name || "view").trim();
}

function PasswordVisibilityIcon({ visible }) {
    return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
            {visible ? (
                <>
                    <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.7" />
                </>
            ) : (
                <>
                    <path d="M3 3l18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c6.1 0 9.5 6 9.5 6a15.8 15.8 0 0 1-3.1 3.7M6.2 6.3C3.8 7.8 2.5 12 2.5 12s3.4 6 9.5 6c1.2 0 2.3-.3 3.3-.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </>
            )}
        </svg>
    );
}

function getInputAppearanceProps(settings) {
    const rawColor = settings.inputColor ?? "auto";
    const isHex = typeof rawColor === "string" && /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(rawColor.trim());
    const color = rawColor === "custom"
        ? (settings.inputCustomColor || "#D0021B")
        : isHex
            ? rawColor.trim()
            : "auto";
    const normalized = normalizeVariantName(settings.inputVariant || "default", "default");
    const variant = normalized === "auto" ? "default" : normalized;

    return {
        variant,
        color,
        gradientDirection: settings.inputGradientDirection || "br",
        threeDSides: normalizeThreeDSides(settings.inputThreeDSides),
        threeDDepth: Number(settings.inputThreeDDepth ?? 4) || 4,
    };
}

function getOtpVariantStyle(variant, color) {
    switch (variant) {
        case "filled":
            return {
                backgroundColor: `color-mix(in srgb, ${color} 10%, var(--background))`,
                borderColor: `color-mix(in srgb, ${color} 34%, var(--border))`,
            };
        case "soft":
            return {
                backgroundColor: `color-mix(in srgb, ${color} 8%, var(--background))`,
                borderColor: `color-mix(in srgb, ${color} 24%, var(--border))`,
            };
        case "outlined":
            return { backgroundColor: "transparent", borderColor: color };
        case "glass":
            return {
                backgroundColor: `color-mix(in srgb, ${color} 8%, transparent)`,
                borderColor: `color-mix(in srgb, ${color} 30%, var(--border))`,
                backdropFilter: "blur(10px)",
            };
        case "gradient":
            return {
                backgroundColor: "var(--background)",
                backgroundImage: `linear-gradient(135deg, color-mix(in srgb, ${color} 12%, var(--background)), var(--background))`,
                borderColor: `color-mix(in srgb, ${color} 38%, var(--border))`,
            };
        case "3d":
            return {
                backgroundColor: `color-mix(in srgb, ${color} 8%, var(--background))`,
                borderColor: `color-mix(in srgb, ${color} 42%, var(--border))`,
                boxShadow: `0 2px 0 color-mix(in srgb, ${color} 36%, transparent)`,
            };
        case "duotone":
            return {
                backgroundColor: `color-mix(in srgb, ${color} 14%, var(--background))`,
                borderColor: `color-mix(in srgb, ${color} 38%, var(--border))`,
            };
        case "holographic":
            return {
                backgroundColor: "var(--background)",
                backgroundImage: `linear-gradient(115deg, color-mix(in srgb, ${color} 12%, var(--background)), color-mix(in srgb, #8B5CF6 8%, var(--background)), color-mix(in srgb, ${color} 10%, var(--background)))`,
                borderColor: `color-mix(in srgb, ${color} 32%, var(--border))`,
            };
        case "unstyled":
            return { backgroundColor: "transparent", borderColor: "transparent", boxShadow: "none" };
        case "flat":
        case "default":
        default:
            return { backgroundColor: "var(--background)", borderColor: "var(--border)" };
    }
}

function SmsCodePreview({ settings, updateSetting }) {
    const digitCount = Math.min(8, Math.max(4, Number(settings.inputOtpLength ?? 6)));
    const value = String(settings.inputValue ?? "").replace(/\D/g, "").slice(0, digitCount);
    const disabled = Boolean(settings.inputDisabled);
    const readOnly = Boolean(settings.inputReadOnly);
    const radius = Number(settings.inputRadius ?? 8);
    const { variant, color } = getInputAppearanceProps(settings);
    const otpVariantStyle = getOtpVariantStyle(variant, color === "auto" ? "var(--primary)" : color);
    const cellWidth = Math.max(30, Math.min(52, Number(settings.inputSize ?? 40) + 4, Math.floor((320 - (digitCount - 1) * 8) / digitCount)));
    const cells = Array.from({ length: digitCount }, (_, index) => value[index] ?? "");

    return (
        <div className="w-full px-3 py-6 sm:px-6" style={{ maxWidth: settings.inputFullWidth === false ? "max-content" : "100%" }}>
            {settings.inputLabel && (
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                    {settings.inputLabel}
                    {settings.inputRequired && <span className="ml-1 text-red-500">*</span>}
                </label>
            )}
            <div className="relative inline-flex max-w-full items-center gap-2 rounded-lg focus-within:ring-2" style={{ borderRadius: radius }}>
                <div className="flex gap-2" aria-hidden="true">
                    {cells.map((digit, index) => (
                        <div
                            key={index}
                            className="grid place-items-center border text-lg font-semibold tabular-nums text-foreground transition"
                            style={{
                                ...otpVariantStyle,
                                width: cellWidth,
                                height: Number(settings.inputSize ?? 40) + 8,
                                borderRadius: Math.min(radius, 12),
                                ...(variant === "unstyled" ? { borderBottomWidth: 2 } : {}),
                                ...(!disabled && index === value.length ? {
                                    borderColor: color === "auto" ? "var(--primary)" : color,
                                    boxShadow: `0 0 0 2px color-mix(in srgb, ${color === "auto" ? "var(--primary)" : color} 12%, transparent)`,
                                } : {}),
                            }}
                        >
                            {digit}
                        </div>
                    ))}
                </div>
                <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]*"
                    maxLength={digitCount}
                    value={value}
                    disabled={disabled}
                    readOnly={readOnly}
                    required={Boolean(settings.inputRequired)}
                    aria-label={settings.inputLabel || "SMS verification code"}
                    onChange={(event) => updateSetting?.("inputValue", event.currentTarget.value.replace(/\D/g, "").slice(0, digitCount))}
                    className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0 disabled:cursor-not-allowed"
                />
            </div>
            {settings.inputDescription && <p className="mt-1 text-xs text-muted-foreground">{settings.inputDescription}</p>}
            {settings.inputErrorEnabled && <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">{settings.inputErrorMessage || "Invalid code"}</p>}
            {settings.inputSuccessEnabled && !settings.inputErrorEnabled && <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400" role="status">{settings.inputSuccessMessage || "Code looks good"}</p>}
            <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">{digitCount}-digit verification code</p>
        </div>
    );
}


const SEARCH_PREVIEW_TYPES = ["pill", "attached", "divider", "leading", "minimal"];
const SEARCH_PREVIEW_VARIANTS = [...STANDARD_VARIANTS, "flat", "ghost", "theme"];
const SEARCH_PREVIEW_LEGACY_TYPE_MAP = {
    pill: "pill",
    attached: "attached",
    classic: "attached",
    divider: "divider",
    leading: "leading",
    minimal: "minimal",
    "capsule-float": "pill",
};

function SearchComponentPreview({ settings, previewSearch, setPreviewSearch }) {
    const [localValue, setLocalValue] = useState("");
    const [lastSubmitted, setLastSubmitted] = useState("");
    const value = typeof previewSearch === "string" ? previewSearch : localValue;
    const setValue = typeof setPreviewSearch === "function" ? setPreviewSearch : setLocalValue;

    // Read legacy saved `searchVariant` values as Search type values.
    const searchType = settings.searchType
        || SEARCH_PREVIEW_LEGACY_TYPE_MAP[settings.searchVariant]
        || "pill";
    const searchVariant = SEARCH_PREVIEW_VARIANTS.includes(settings.searchVariant)
        ? normalizeVariantName(settings.searchVariant, "auto")
        : "auto";
    const storedColor = settings.searchColor || "auto";
    const legacySearchColors = {
        red: "#EF3654", blue: "#2196D2", purple: "#A855F7", green: "#10B981",
        amber: "#F59E0B", orange: "#F97316", cyan: "#06B6D4", pink: "#EC4899",
        indigo: "#6366F1", slate: "#64748B",
    };
    const isStoredHex = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(storedColor);
    const color = storedColor === "custom"
        ? (settings.searchCustomColor || "#D0021B")
        : isStoredHex
            ? storedColor
            : legacySearchColors[storedColor] || "auto";

    return (
        <div className="w-full max-w-2xl px-3 py-6 sm:px-6">
            <Search
                type={SEARCH_PREVIEW_TYPES.includes(searchType) ? searchType : "pill"}
                variant={searchVariant}
                gradientDirection={settings.searchGradientDirection || "br"}
                threeDSides={normalizeThreeDSides(settings.searchThreeDSides)}
                threeDDepth={Number(settings.searchThreeDDepth ?? 4) || 4}
                color={color}
                value={value}
                onChange={setValue}
                onSearch={(query) => setLastSubmitted(query)}
                onClear={() => setLastSubmitted("")}
                placeholder={settings.searchPlaceholder || "Search here"}
                size={Number(settings.searchSize ?? 44)}
                radius={Number(settings.searchRadius ?? 22)}
                buttonLabel={settings.searchButtonLabel || ""}
                iconPosition={settings.searchLeadingIconEnabled ? "left" : undefined}
                clearable={Boolean(settings.searchClearable)}
                disabled={Boolean(settings.searchDisabled)}
                ariaLabel={settings.searchPlaceholder || "Search"}
            />
            {lastSubmitted && (
                <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400" role="status">
                    Search submitted: <span className="font-medium text-neutral-700 dark:text-neutral-200">{lastSubmitted}</span>
                </p>
            )}
        </div>
    );
}


const HYBRID_PREVIEW_LEGACY_COLORS = {
    neutral: "#64748B", blue: "#3B82F6", lime: "#84CC16", red: "#EF4444",
    green: "#10B981", purple: "#A855F7", amber: "#F59E0B", cyan: "#06B6D4",
};

function getHybridPreviewColor(settings) {
    const rawColor = settings.hybridColor ?? settings.hybridAccentPreset ?? "auto";
    const isHex = typeof rawColor === "string" && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawColor);

    if (rawColor === "custom") return settings.hybridCustomColor || settings.hybridCustomAccentColor || "#D0021B";
    if (isHex) return rawColor;
    return HYBRID_PREVIEW_LEGACY_COLORS[rawColor] || "auto";
}

function HybridDropdownPreview({ settings, updateSetting }) {
    const mode = settings.hybridMode || "input";
    const multiple = Boolean(settings.hybridMultiple);
    const color = getHybridPreviewColor(settings);
    const options = Array.isArray(settings.hybridOptions) ? settings.hybridOptions : [];

    return (
        <div className="w-full max-w-lg px-3 py-6 sm:px-6">
            <HybridDropdown
                mode={mode}
                value={settings.hybridValue ?? (multiple ? [] : "")}
                options={options}
                onChange={(value) => updateSetting?.("hybridValue", value)}
                placeholder={settings.hybridPlaceholder || (mode === "menu" ? "Pilih opsi" : "Ketik atau pilih...")}
                searchPlaceholder={settings.hybridSearchPlaceholder || "Cari opsi..."}
                disabled={Boolean(settings.hybridDisabled)}
                allowCustom={mode === "input" && !multiple ? (settings.hybridAllowCustom ?? true) : false}
                triggerLabel={settings.hybridTriggerLabel?.trim() || undefined}
                triggerIcon={settings.hybridTriggerIcon ?? true}
                color={color}
                selectedColor={settings.hybridAccentColor || "#D0021B"}
                closeOnSelect={multiple ? false : (settings.hybridCloseOnSelect ?? true)}
                align="auto"
                variant={normalizeVariantName(settings.hybridVariant || "auto", "auto")}
                gradientDirection={settings.hybridGradientDirection || "br"}
                threeDSides={normalizeThreeDSides(settings.hybridThreeDSides)}
                threeDDepth={Number(settings.hybridThreeDDepth ?? 4) || 4}
                radius={Number(settings.hybridRadius ?? 10)}
                size={Number(settings.hybridSize ?? 40)}
                multiple={multiple}
                showTriangle={settings.hybridShowTriangle ?? true}
                showSelectedBackground={settings.hybridShowSelectedBackground ?? true}
                className="w-full"
            />
            {mode === "input" && !multiple && settings.hybridAllowCustom && (
                <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                    Ketik untuk menyaring opsi atau masukkan nilai sendiri.
                </p>
            )}
            {multiple && (
                <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                    Pilih satu atau beberapa opsi menggunakan checkbox.
                </p>
            )}
        </div>
    );
}


function CheckboxComponentPreview({ settings, updateSetting }) {
    const color = settings.checkboxColor === "custom"
        ? (settings.checkboxCustomColor || "#2563EB")
        : (settings.checkboxColor || "auto");

    return (
        <div className="w-full max-w-lg px-3 py-6 sm:px-6">
            <Checkbox
                id="component-lab-checkbox-preview"
                label={settings.checkboxLabel || "Accept terms"}
                description={settings.checkboxDescription || undefined}
                type={settings.checkboxType || "checkbox"}
                checked={Boolean(settings.checkboxChecked)}
                onChange={(event) => updateSetting?.("checkboxChecked", event.currentTarget.checked)}
                indeterminate={Boolean(settings.checkboxIndeterminate)}
                required={Boolean(settings.checkboxRequired)}
                disabled={Boolean(settings.checkboxDisabled)}
                error={settings.checkboxErrorEnabled ? (settings.checkboxErrorMessage || "Please select this option") : undefined}
                size={Number(settings.checkboxSize ?? 18)}
                radius={Number(settings.checkboxRadius ?? 4)}
                variant={normalizeVariantName(settings.checkboxVariant || "auto", "auto")}
                gradientDirection={settings.checkboxGradientDirection || "br"}
                threeDSides={normalizeThreeDSides(settings.checkboxThreeDSides)}
                threeDDepth={Number(settings.checkboxThreeDDepth ?? 4) || 4}
                color={color}
            />
        </div>
    );
}

function SliderComponentPreview({ settings, updateSetting }) {
    const min = Number(settings.sliderMin ?? 0);
    const max = Math.max(min, Number(settings.sliderMax ?? 100));
    const value = Math.min(max, Math.max(min, Number(settings.sliderValue ?? min)));
    const rangeValue = Array.isArray(settings.sliderRangeValue)
        ? settings.sliderRangeValue
        : [min + ((max - min) * 0.25), min + ((max - min) * 0.75)];
    const safeRangeValue = [
        Math.min(max, Math.max(min, Number(rangeValue[0] ?? min))),
        Math.min(max, Math.max(min, Number(rangeValue[1] ?? max))),
    ].sort((a, b) => a - b);
    const sliderType = settings.sliderType || "basic";
    const sliderVariant = normalizeVariantName(settings.sliderVariant || "auto", "auto");
    const color = settings.sliderColor === "custom"
        ? (settings.sliderCustomColor || "#2563EB")
        : (settings.sliderColor || "auto");

    return (
        <div className="w-full max-w-2xl px-3 py-6 sm:px-6">
            <Slider
                id="component-lab-slider-preview"
                type={sliderType}
                label={settings.sliderLabel || "Volume"}
                description={settings.sliderDescription || undefined}
                min={min}
                max={max}
                step={Number(settings.sliderStep ?? 1)}
                value={sliderType === "range" ? safeRangeValue : value}
                defaultValue={sliderType === "range" ? safeRangeValue : value}
                onChange={(nextValue) => updateSetting?.(
                    sliderType === "range" ? "sliderRangeValue" : "sliderValue",
                    nextValue
                )}
                size={Number(settings.sliderSize ?? 6)}
                thumbSize={Number(settings.sliderThumbSize ?? 18)}
                radius={Number(settings.sliderRadius ?? 999)}
                markStep={Number(settings.sliderMarkStep ?? 5)}
                variant={sliderVariant}
                gradientDirection={settings.sliderGradientDirection || "br"}
                threeDSides={normalizeThreeDSides(settings.sliderThreeDSides)}
                threeDDepth={Number(settings.sliderThreeDDepth ?? 4) || 4}
                color={color}
                showValue={settings.sliderShowValue ?? true}
                showMinMax={settings.sliderShowMinMax ?? true}
                valuePrefix={settings.sliderValuePrefix || ""}
                valueSuffix={settings.sliderValueSuffix || ""}
                disabled={Boolean(settings.sliderDisabled)}
            />
        </div>
    );
}

export default function InputsPreview({ name, settings = {}, updateSetting, previewSearch, setPreviewSearch }) {
    const [passwordVisible, setPasswordVisible] = useState(false);

    if (name === "Checkbox") {
        return <CheckboxComponentPreview settings={settings} updateSetting={updateSetting} />;
    }

    if (name === "Slider") {
        return <SliderComponentPreview settings={settings} updateSetting={updateSetting} />;
    }

    if (name === "Search") {
        return <SearchComponentPreview settings={settings} previewSearch={previewSearch} setPreviewSearch={setPreviewSearch} />;
    }

    if (name === "HybridDropdown") {
        return <HybridDropdownPreview settings={settings} updateSetting={updateSetting} />;
    }

    if (name !== "Input") {
        return (
            <div className="w-full max-w-sm rounded-xl border border-dashed border-neutral-300 px-5 py-8 text-center dark:border-white/15">
                <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">{name || "Inputs"}</p>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">Preview komponen ini belum tersedia.</p>
            </div>
        );
    }

    if (settings.inputType === "sms-code") {
        return <SmsCodePreview settings={settings} updateSetting={updateSetting} />;
    }

    const appearanceProps = getInputAppearanceProps(settings);

    if (settings.inputType === "textarea") {
        return (
            <div className="w-full max-w-lg px-3 py-6 sm:px-6">
                <Textarea
                    label={settings.inputLabel || undefined}
                    placeholder={settings.inputPlaceholder || undefined}
                    description={settings.inputDescription || undefined}
                    value={settings.inputValue ?? ""}
                    onChange={(event) => updateSetting?.("inputValue", event.currentTarget.value)}
                    {...appearanceProps}
                    size="md"
                    radius={Number(settings.inputRadius ?? 8)}
                    fullWidth={settings.inputFullWidth ?? true}
                    required={Boolean(settings.inputRequired)}
                    disabled={Boolean(settings.inputDisabled)}
                    readOnly={Boolean(settings.inputReadOnly)}
                    error={settings.inputErrorEnabled ? (settings.inputErrorMessage || "Invalid value") : undefined}
                    minRows={Number(settings.inputTextareaMinRows ?? 3)}
                    maxRows={Number(settings.inputTextareaMaxRows ?? 8)}
                    autosize={Boolean(settings.inputTextareaAutosize)}
                />
                {settings.inputSuccessEnabled && !settings.inputErrorEnabled && (
                    <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400" role="status">
                        {settings.inputSuccessMessage || "Looks good"}
                    </p>
                )}
            </div>
        );
    }

    const normalizedType = settings.inputType === "email" ? "text" : (settings.inputType || "text");
    const isPassword = normalizedType === "password";
    const trailingIconName = String(settings.inputTrailingIcon || "view").trim().toLowerCase().replace(/[\s_-]+/g, "");
    const canTogglePassword = isPassword && settings.inputTrailingIconEnabled
        && ["eye", "eyeoff", "view", "previewopen", "eyeslash", "previewclose"].includes(trailingIconName);
    const leadingIcon = settings.inputLeadingIconEnabled
        ? <Icon name={resolveInputIconName(settings.inputLeadingIcon || "mail")} size={16} />
        : undefined;
    const trailingIcon = settings.inputTrailingIconEnabled
        ? canTogglePassword
            ? (
                <button
                    type="button"
                    onClick={() => setPasswordVisible((visible) => !visible)}
                    aria-label={passwordVisible ? "Hide password" : "Show password"}
                    title={passwordVisible ? "Hide password" : "Show password"}
                    className="grid size-8 place-items-center rounded-md text-neutral-500 transition hover:bg-black/5 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100"
                >
                    <PasswordVisibilityIcon visible={!passwordVisible} />
                </button>
            )
            : <Icon name={resolveInputIconName(settings.inputTrailingIcon || "view")} size={16} />
        : undefined;
    const controlHeight = Number(settings.inputSize ?? 40);

    return (
        <div className="w-full max-w-lg px-3 py-6 sm:px-6">
            <Input
                type={canTogglePassword && passwordVisible ? "text" : normalizedType}
                label={settings.inputLabel || undefined}
                placeholder={settings.inputPlaceholder || undefined}
                description={settings.inputDescription || undefined}
                value={settings.inputValue ?? ""}
                onChange={(event) => updateSetting?.("inputValue", event.currentTarget.value)}
                {...appearanceProps}
                size="md"
                radius={Number(settings.inputRadius ?? 8)}
                fullWidth={settings.inputFullWidth ?? true}
                required={Boolean(settings.inputRequired)}
                disabled={Boolean(settings.inputDisabled)}
                readOnly={Boolean(settings.inputReadOnly)}
                error={settings.inputErrorEnabled ? (settings.inputErrorMessage || "Invalid value") : undefined}
                success={settings.inputSuccessEnabled ? (settings.inputSuccessMessage || true) : undefined}
                leadingIcon={leadingIcon}
                trailingIcon={trailingIcon}
                rightSectionPointerEvents={canTogglePassword ? "all" : undefined}
                styles={{
                    input: {
                        height: `${controlHeight}px`,
                        minHeight: `${controlHeight}px`,
                    },
                }}
            />
        </div>
    );
}
