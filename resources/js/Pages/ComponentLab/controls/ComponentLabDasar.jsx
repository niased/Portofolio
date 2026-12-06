import {
    SelectControl, TextControl, TextareaControl, NumberControl, IconNameControl,
    ColorPickerControl, RangeControl, ToggleControl, CheckboxGrid, AutoOrHexColorControl,
    AccordionGroup, EffectSettingsGroup, BorderSettingsGroup,
    BackgroundSettingsControl, AnimationSettingsControl, CornerFrameControls,
} from "./ComponentLabDasarControls";
import {
    shapeOptions, badgeShapeOptions, widthOptions, layerOptions, attachedPositionOptions,
    gradientDirectionOptions, buttonVariantOptions, cardVariantOptions, modalVariantOptions,
    modalModeOptions, modalConfirmPresetOptions, modalPlacementOptions, modalDensityOptions,
    modalOverlayOptions, modalLayoutDividerOptions, modalBodyLayoutOptions, badgeVariantOptions,
    tooltipVariantOptions, tooltipSideOptions, cardImagePositionOptions, cardImageFitOptions,
    typographyVariantOptions, fontFamilyOptions, typographyAlignOptions, typographyListStyleOptions,
    typographyChangeCaseOptions, iconLibraryOptions, iconPhosphorWeightOptions, iconParkThemeOptions,
    resolveIconRenderMode, parseRadius,
} from "./ComponentLabDasarLogic";

export {
    SelectControl, TextControl, TextareaControl, NumberControl, ColorPickerControl,
    RangeControl, ToggleControl, CheckboxGrid, AutoOrHexColorControl,
} from "./ComponentLabDasarControls";

/* -------------------------------------------------------------------------- */
/* Bottom Panel: Basic Controls                                               */
/* -------------------------------------------------------------------------- */

export function ComponentLabDasarBasicControls({ selectedComponent, settings, updateSetting }) {
    const bindAutoColor = (key, customKey) => (v) => { updateSetting(key, v); updateSetting(customKey, v === "auto" ? "" : v); };

    if (selectedComponent === "Button") {
        return (
            <>
                <TextControl label="Button label" value={settings.buttonLabel} onChange={(v) => updateSetting("buttonLabel", v)} placeholder="Get started" />
                <SelectControl label="Variant" value={settings.buttonVariant || "auto"} onChange={(v) => updateSetting("buttonVariant", v)} options={buttonVariantOptions} />
                <AutoOrHexColorControl label="Color" pickerLabel="Custom HEX color" value={settings.buttonColor || "auto"} onChange={bindAutoColor("buttonColor", "buttonCustomColor")} fallback="#3B82F6" />
                <NumberControl label="Size" value={settings.buttonSize ?? 40} onChange={(v) => updateSetting("buttonSize", v)} min={16} step={1} suffix="px" />
                <SelectControl label="Shape" value={settings.buttonShape} onChange={(v) => updateSetting("buttonShape", v)} options={shapeOptions} />
                <RangeControl label="Radius" value={parseRadius(settings.buttonRadius, 16)} onChange={(v) => updateSetting("buttonRadius", v)} min={0} max={48} suffix="px" step={1} disabled={settings.buttonShape !== "default"} />
                <SelectControl label="Width" value={settings.buttonWidth} onChange={(v) => updateSetting("buttonWidth", v)} options={widthOptions} />
            </>
        );
    }

    if (selectedComponent === "CustomCard") {
        return (
            <div className="col-span-full grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <TextControl label="Card title" value={settings.cardTitle} onChange={(v) => updateSetting("cardTitle", v)} placeholder="A reusable card" />
                <TextControl label="Description" value={settings.cardDescription} onChange={(v) => updateSetting("cardDescription", v)} placeholder="Describe the card" />
                <TextControl label="Action label" value={settings.cardButtonLabel} onChange={(v) => updateSetting("cardButtonLabel", v)} placeholder="View details" />
                <SelectControl label="Variant" value={settings.cardVariant || "auto"} onChange={(v) => updateSetting("cardVariant", v)} options={cardVariantOptions} />
                <AutoOrHexColorControl label="Color" pickerLabel="Custom HEX color" value={settings.cardColor || "auto"} onChange={bindAutoColor("cardColor", "cardCustomColor")} fallback="#D0021B" />
                <SelectControl label="Shape" value={settings.cardShape} onChange={(v) => updateSetting("cardShape", v)} options={shapeOptions} />
                <RangeControl label="Radius" value={parseRadius(settings.cardRadius, 16)} onChange={(v) => updateSetting("cardRadius", v)} min={0} max={48} suffix="px" step={1} disabled={settings.cardShape !== "default"} />
                <SelectControl label="Width" value={settings.cardWidth} onChange={(v) => updateSetting("cardWidth", v)} options={widthOptions} />
                <RangeControl label="Padding" value={typeof settings.cardPadding === "number" ? settings.cardPadding : 20} onChange={(v) => updateSetting("cardPadding", Number(v) || 0)} min={0} max={48} step={1} suffix="px" />
                <RangeControl label="Content gap" value={typeof settings.cardGap === "number" ? settings.cardGap : 12} onChange={(v) => updateSetting("cardGap", Number(v) || 0)} min={0} max={48} step={1} suffix="px" />
            </div>
        );
    }

    if (selectedComponent === "Typography") {
        return (
            <>
                <div className="col-span-full"><TextareaControl label="Text content" value={settings.typographyText} onChange={(v) => updateSetting("typographyText", v)} placeholder="Ketik teks. Pisahkan baris untuk membuat bullets atau numbering." rows={3} /></div>
                <SelectControl label="Format" value={settings.typographyVariant} onChange={(v) => updateSetting("typographyVariant", v)} options={typographyVariantOptions} />
                <SelectControl label="Font family" value={settings.typographyFontFamily} onChange={(v) => updateSetting("typographyFontFamily", v)} options={fontFamilyOptions} />
                <NumberControl label="Font size" value={settings.typographySize} onChange={(v) => updateSetting("typographySize", v)} min={8} max={120} step={1} suffix="px" />
                <AutoOrHexColorControl label="Color" pickerLabel="Custom HEX color" value={settings.typographyColor || "auto"} onChange={bindAutoColor("typographyColor", "typographyCustomColor")} fallback="#D0021B" />
                <SelectControl label="Alignment" value={settings.typographyAlign} onChange={(v) => updateSetting("typographyAlign", v)} options={typographyAlignOptions} />
            </>
        );
    }

    if (selectedComponent === "Icon") {
        return (
            <>
                <IconNameControl value={settings.iconName} onApply={(v) => updateSetting("iconName", v)} />
                <SelectControl label="Icon library" value={settings.iconLibrary || "auto"} onChange={(v) => updateSetting("iconLibrary", v)} options={iconLibraryOptions} />
                <RangeControl label="Size" value={settings.iconSize} onChange={(v) => updateSetting("iconSize", v)} min={12} max={96} suffix="px" step={2} />
                <p className="col-span-full text-[11px] leading-5 text-neutral-500 dark:text-neutral-400">
                    Untuk nama pendek Phosphor seperti <code>airplane</code>, pilih library Phosphor atau tulis <code>ph:airplane</code>.
                </p>
            </>
        );
    }

    if (selectedComponent === "Badge") {
        return (
            <>
                <TextControl label="Badge label" value={settings.badgeLabel} onChange={(v) => updateSetting("badgeLabel", v)} placeholder="New release" disabled={Boolean(settings.badgeCountMode)} />
                <SelectControl label="Variant" value={settings.badgeVariant || "auto"} onChange={(v) => updateSetting("badgeVariant", v)} options={badgeVariantOptions} />
                <AutoOrHexColorControl label="Color" pickerLabel="Custom HEX color" value={settings.badgeColor || "auto"} onChange={bindAutoColor("badgeColor", "badgeCustomColor")} fallback="#3B82F6" />
                <RangeControl label="Size (height)" value={Number(settings.badgeSize ?? 26)} onChange={(v) => updateSetting("badgeSize", v)} min={16} max={48} step={1} suffix="px" />
                <SelectControl label="Shape" value={settings.badgeShape || "pill"} onChange={(v) => updateSetting("badgeShape", v)} options={badgeShapeOptions} />
                <RangeControl label="Radius" value={parseRadius(settings.badgeRadius, 8)} onChange={(v) => updateSetting("badgeRadius", v)} min={0} max={32} step={1} suffix="px" disabled={(settings.badgeShape || "pill") !== "default"} />
            </>
        );
    }

    if (selectedComponent === "Tooltip") {
        return (
            <>
                <TextControl label="Tooltip text" value={settings.tooltipContent ?? "Copy link"} onChange={(v) => updateSetting("tooltipContent", v)} placeholder="Copy link" />
                <SelectControl label="Side" value={settings.tooltipSide || "top"} onChange={(v) => updateSetting("tooltipSide", v)} options={tooltipSideOptions} />
                <SelectControl label="Variant" value={settings.tooltipVariant || "auto"} onChange={(v) => updateSetting("tooltipVariant", v)} options={tooltipVariantOptions} />
                <AutoOrHexColorControl label="Color" pickerLabel="Custom HEX color" value={settings.tooltipColor || "auto"} onChange={bindAutoColor("tooltipColor", "tooltipCustomColor")} fallback="#3B82F6" />
                <NumberControl label="Size" value={settings.tooltipSize ?? 13} onChange={(v) => updateSetting("tooltipSize", v)} min={10} max={32} step={1} suffix="px" />
                <RangeControl label="Radius" value={parseRadius(settings.tooltipRadius, 8)} onChange={(v) => updateSetting("tooltipRadius", v)} min={0} max={24} step={1} suffix="px" />
                <ToggleControl label="Keep tooltip open" checked={Boolean(settings.tooltipAlwaysOpen)} onChange={(v) => updateSetting("tooltipAlwaysOpen", v)} fieldAligned />
            </>
        );
    }

    if (selectedComponent === "Modal") {
        const mode = settings.modalMode || "standard";
        return (
            <>
                <SelectControl label="Modal type" value={mode} onChange={(v) => updateSetting("modalMode", v)} options={modalModeOptions} />
                {mode === "confirm" && <SelectControl label="Confirm preset" value={settings.modalConfirmPreset || "danger"} onChange={(v) => updateSetting("modalConfirmPreset", v)} options={modalConfirmPresetOptions} />}
                <TextControl label="Title" value={settings.modalTitle ?? "Konfigurasi Sistem Modal"} onChange={(v) => updateSetting("modalTitle", v)} placeholder="Judul modal" />
                <TextControl label="Description" value={settings.modalDescription ?? "Modal responsif dengan ukuran numerik dan tema gelap/terang otomatis."} onChange={(v) => updateSetting("modalDescription", v)} placeholder="Deskripsi singkat modal" />
                <SelectControl label="Variant" value={settings.modalVariant || "auto"} onChange={(v) => updateSetting("modalVariant", v)} options={modalVariantOptions} />
                <AutoOrHexColorControl label="Color" pickerLabel="Custom HEX color" value={settings.modalColor || "auto"} onChange={bindAutoColor("modalColor", "modalCustomColor")} fallback="#3B82F6" />
                <RangeControl label="Size (max width)" value={Number(settings.modalSize ?? 560)} onChange={(v) => updateSetting("modalSize", v)} min={320} max={1100} step={10} suffix="px" />
                <SelectControl label="Shape" value={settings.modalShape || "default"} onChange={(v) => updateSetting("modalShape", v)} options={shapeOptions} />
                <RangeControl label="Radius" value={parseRadius(settings.modalRadius, 16)} onChange={(v) => updateSetting("modalRadius", v)} min={0} max={48} step={1} suffix="px" disabled={(settings.modalShape || "default") !== "default"} />
                <SelectControl label="Placement" value={settings.modalPlacement || "center"} onChange={(v) => updateSetting("modalPlacement", v)} options={modalPlacementOptions} />
                <SelectControl label="Density" value={settings.modalDensity || "comfortable"} onChange={(v) => updateSetting("modalDensity", v)} options={modalDensityOptions} />
                <ToggleControl label="Lock backdrop while customizing" checked={settings.modalLockBackdropClose ?? true} onChange={(v) => updateSetting("modalLockBackdropClose", v)} fieldAligned />
            </>
        );
    }

    return null;
}

/* -------------------------------------------------------------------------- */
/* Right Panel: Component-Specific Advanced Controls                          */
/* -------------------------------------------------------------------------- */

function ButtonAdvancedControls({ settings, updateSetting }) {
    const gradientActive = Boolean(settings.buttonGradient || settings.buttonVariant === "gradient");
    return (
        <>
            <BackgroundSettingsControl prefix="button" settings={settings} updateSetting={updateSetting} />
            <AnimationSettingsControl prefix="button" settings={settings} updateSetting={updateSetting} />
            <AccordionGroup title="Gradient" defaultOpen={gradientActive}>
                <ToggleControl label="Enable gradient" checked={settings.buttonGradient} onChange={(v) => updateSetting("buttonGradient", v)} fieldAligned={gradientActive} />
                {gradientActive && <SelectControl label="Gradient direction" value={settings.buttonGradientDirection} onChange={(v) => updateSetting("buttonGradientDirection", v)} options={gradientDirectionOptions} />}
            </AccordionGroup>
            <EffectSettingsGroup prefix="button" settings={settings} updateSetting={updateSetting} />
            <BorderSettingsGroup prefix="button" settings={settings} updateSetting={updateSetting} fallbackColor="#FFFFFF" />
            <AccordionGroup title="Loading" defaultOpen={settings.buttonLoading}>
                <ToggleControl label="Enable loading" checked={settings.buttonLoading} onChange={(v) => updateSetting("buttonLoading", v)} fieldAligned={Boolean(settings.buttonLoading)} />
                {settings.buttonLoading && <TextControl label="Loading label" value={settings.buttonLoadingLabel} onChange={(v) => updateSetting("buttonLoadingLabel", v)} placeholder="Loading" />}
            </AccordionGroup>
            <AccordionGroup title="Custom frame" defaultOpen={settings.buttonCornerFrame}><CornerFrameControls prefix="button" settings={settings} updateSetting={updateSetting} /></AccordionGroup>
            <AccordionGroup title="Interaction & layer">
                <SelectControl label="Layer" value={settings.buttonLayer} onChange={(v) => updateSetting("buttonLayer", v)} options={layerOptions} />
                <SelectControl label="Attached position" value={settings.buttonAttached} onChange={(v) => updateSetting("buttonAttached", v)} options={attachedPositionOptions} />
                <CheckboxGrid>
                    <ToggleControl label="Flip horizontally" checked={settings.buttonFlipHorizontal} onChange={(v) => updateSetting("buttonFlipHorizontal", v)} />
                    <ToggleControl label="Flip vertically" checked={settings.buttonFlipVertical} onChange={(v) => updateSetting("buttonFlipVertical", v)} />
                    <ToggleControl label="Hover interaction" checked={settings.buttonHover} onChange={(v) => updateSetting("buttonHover", v)} />
                    <ToggleControl label="Selected state" checked={settings.buttonSelected} onChange={(v) => updateSetting("buttonSelected", v)} />
                    <ToggleControl label="Disabled" checked={settings.buttonDisabled} onChange={(v) => updateSetting("buttonDisabled", v)} />
                </CheckboxGrid>
            </AccordionGroup>
        </>
    );
}

function CardAdvancedControls({ settings, updateSetting }) {
    const isGradient = settings.cardVariant === "gradient";
    return (
        <>
            <BackgroundSettingsControl prefix="card" settings={settings} updateSetting={updateSetting} />
            <AnimationSettingsControl prefix="card" settings={settings} updateSetting={updateSetting} />
            <AccordionGroup title="Gradient" defaultOpen={isGradient}>
                <ToggleControl label="Use gradient variant" checked={isGradient} onChange={(v) => updateSetting("cardVariant", v ? "gradient" : "auto")} fieldAligned={isGradient} />
                {isGradient && <SelectControl label="Gradient direction" value={settings.cardGradientDirection} onChange={(v) => updateSetting("cardGradientDirection", v)} options={gradientDirectionOptions} />}
            </AccordionGroup>
            <EffectSettingsGroup prefix="card" settings={settings} updateSetting={updateSetting} />
            <BorderSettingsGroup prefix="card" settings={settings} updateSetting={updateSetting} defaultStyle="solid" defaultWidth={2} />
            <AccordionGroup title="Image" defaultOpen={settings.cardImageEnabled}>
                <div className="sm:col-span-2"><ToggleControl label="Enable image" checked={Boolean(settings.cardImageEnabled)} onChange={(v) => updateSetting("cardImageEnabled", v)} /></div>
                {settings.cardImageEnabled && (
                    <>
                        <TextControl label="Image URL / source" value={settings.cardImageUrl || ""} onChange={(v) => updateSetting("cardImageUrl", v)} placeholder="https://example.com/image.jpg" />
                        <TextControl label="Image alt text" value={settings.cardImageAlt || ""} onChange={(v) => updateSetting("cardImageAlt", v)} placeholder="Describe the image" />
                        <SelectControl label="Image position" value={settings.cardImagePosition || "top"} onChange={(v) => updateSetting("cardImagePosition", v)} options={cardImagePositionOptions} />
                        <SelectControl label="Image fit" value={settings.cardImageFit || "cover"} onChange={(v) => updateSetting("cardImageFit", v)} options={cardImageFitOptions} />
                        <div className="sm:col-span-2"><RangeControl label={settings.cardImagePosition === "top" ? "Image height" : "Image size"} value={Number.parseInt(settings.cardImageSize ?? 180, 10) || 180} onChange={(v) => updateSetting("cardImageSize", v)} min={80} max={320} suffix="px" step={10} /></div>
                    </>
                )}
            </AccordionGroup>
            <AccordionGroup title="Stack" defaultOpen={settings.cardStack}>
                <div className="sm:col-span-2"><ToggleControl label="Enable stack" checked={settings.cardStack} onChange={(v) => updateSetting("cardStack", v)} /></div>
                {settings.cardStack && (
                    <>
                        <SelectControl label="Stack shape" value={settings.cardStackShape} onChange={(v) => updateSetting("cardStackShape", v)} options={shapeOptions} />
                        <RangeControl label="Stack depth" value={settings.cardStackDepth} onChange={(v) => updateSetting("cardStackDepth", v)} min={1} max={5} />
                        <RangeControl label="Stack offset" value={settings.cardStackOffset} onChange={(v) => updateSetting("cardStackOffset", v)} min={0} max={24} suffix="px" />
                        <RangeControl label="Stack rotation" value={settings.cardStackRotate} onChange={(v) => updateSetting("cardStackRotate", v)} min={-15} max={15} suffix="°" />
                        <RangeControl label="Stack translate X" value={settings.cardStackTranslateX} onChange={(v) => updateSetting("cardStackTranslateX", v)} min={-30} max={30} suffix="px" />
                        <RangeControl label="Stack translate Y" value={settings.cardStackTranslateY} onChange={(v) => updateSetting("cardStackTranslateY", v)} min={-30} max={30} suffix="px" />
                        <RangeControl label="Stack opacity" value={settings.cardStackOpacity} onChange={(v) => updateSetting("cardStackOpacity", v)} min={0.2} max={1} step={0.05} />
                        <RangeControl label="Stack border width" value={settings.cardStackBorderWidth} onChange={(v) => updateSetting("cardStackBorderWidth", v)} min={0} max={6} suffix="px" />
                        <ColorPickerControl label="Stack color (optional)" value={settings.cardStackColor} onChange={(v) => updateSetting("cardStackColor", v)} fallback="#FFFFFF" />
                        <ColorPickerControl label="Stack border color (optional)" value={settings.cardStackBorderColor} onChange={(v) => updateSetting("cardStackBorderColor", v)} fallback="#D4D4D8" />
                        <CheckboxGrid>
                            <ToggleControl label="Flip stack horizontally" checked={settings.cardStackFlipHorizontal} onChange={(v) => updateSetting("cardStackFlipHorizontal", v)} />
                            <ToggleControl label="Flip stack vertically" checked={settings.cardStackFlipVertical} onChange={(v) => updateSetting("cardStackFlipVertical", v)} />
                        </CheckboxGrid>
                    </>
                )}
            </AccordionGroup>
            <AccordionGroup title="Custom frame" defaultOpen={settings.cardCornerFrame}><CornerFrameControls prefix="card" settings={settings} updateSetting={updateSetting} /></AccordionGroup>
            <AccordionGroup title="Layer & orientation">
                <div className="sm:col-span-2"><SelectControl label="Layer" value={settings.cardLayer} onChange={(v) => updateSetting("cardLayer", v)} options={layerOptions} /></div>
                <CheckboxGrid>
                    <ToggleControl label="Flip horizontally" checked={settings.cardFlipHorizontal} onChange={(v) => updateSetting("cardFlipHorizontal", v)} />
                    <ToggleControl label="Flip vertically" checked={settings.cardFlipVertical} onChange={(v) => updateSetting("cardFlipVertical", v)} />
                </CheckboxGrid>
            </AccordionGroup>
        </>
    );
}

function TypographyAdvancedControls({ settings, updateSetting }) {
    return (
        <>
            <AccordionGroup title="Text layout" defaultOpen>
                <NumberControl label="Line spacing" value={settings.typographyLineHeight ?? 1.5} onChange={(v) => updateSetting("typographyLineHeight", v)} min={0.8} max={3} step={0.1} suffix="×" />
                <NumberControl label="Character spacing" value={settings.typographyLetterSpacing ?? 0} onChange={(v) => updateSetting("typographyLetterSpacing", v)} min={-5} max={20} step={0.5} suffix="px" />
                <div className="sm:col-span-2"><SelectControl label="Bullets / numbering" value={settings.typographyListStyle || "none"} onChange={(v) => updateSetting("typographyListStyle", v)} options={typographyListStyleOptions} /></div>
            </AccordionGroup>
            <AccordionGroup title="Text style" defaultOpen>
                <CheckboxGrid>
                    <ToggleControl label="Bold" checked={settings.typographyWeight === "bold"} onChange={(v) => updateSetting("typographyWeight", v ? "bold" : "normal")} />
                    <ToggleControl label="Italic" checked={settings.typographyItalic} onChange={(v) => updateSetting("typographyItalic", v)} />
                    <ToggleControl label="Underline" checked={settings.typographyUnderline} onChange={(v) => updateSetting("typographyUnderline", v)} />
                    <ToggleControl label="Strikethrough" checked={settings.typographyStrikethrough} onChange={(v) => updateSetting("typographyStrikethrough", v)} />
                    <ToggleControl label="Text highlight" checked={settings.typographyHighlight} onChange={(v) => updateSetting("typographyHighlight", v)} />
                </CheckboxGrid>
                {settings.typographyHighlight && <div className="sm:col-span-2"><ColorPickerControl label="Highlight color" value={settings.typographyHighlightColor || "#FFF176"} onChange={(v) => updateSetting("typographyHighlightColor", v)} fallback="#FFF176" /></div>}
            </AccordionGroup>
            <AccordionGroup title="Change case">
                <div className="sm:col-span-2"><SelectControl label="Change case" value={settings.typographyChangeCase || "none"} onChange={(v) => updateSetting("typographyChangeCase", v)} options={typographyChangeCaseOptions} /></div>
            </AccordionGroup>
        </>
    );
}

function IconAdvancedControls({ settings, updateSetting }) {
    const renderMode = resolveIconRenderMode(settings);

    if (renderMode === "phosphor") {
        return (
            <AccordionGroup title="Phosphor style" defaultOpen>
                <SelectControl label="Weight" value={settings.iconPhosphorWeight || "regular"} onChange={(v) => updateSetting("iconPhosphorWeight", v)} options={iconPhosphorWeightOptions} />
                <AutoOrHexColorControl
                    label="Icon color"
                    pickerLabel="Custom HEX color"
                    value={settings.iconPhosphorColor || settings.iconColor || "auto"}
                    onChange={(v) => { updateSetting("iconPhosphorColor", v); updateSetting("iconColor", v); }}
                    fallback="#D0021B"
                />
                <p className="text-[11px] leading-5 text-neutral-500 dark:text-neutral-400 sm:col-span-2">Duotone menggunakan warna yang sama dengan lapisan kedua yang lebih transparan.</p>
            </AccordionGroup>
        );
    }

    if (renderMode === "iconify-emoji") {
        return (
            <AccordionGroup title="Iconify · Fluent Emoji" defaultOpen>
                <p className="text-[11px] leading-5 text-neutral-500 dark:text-neutral-400 sm:col-span-2">
                    Alias ilustratif (<code>project</code>, <code>folder</code>, <code>calendar</code>, <code>alert</code>, dll.) dirender melalui Fluent Emoji dan mempertahankan palet warna aslinya.
                </p>
            </AccordionGroup>
        );
    }

    if (renderMode === "iconify-mono") {
        return (
            <AccordionGroup title="Iconify · Alias Style" defaultOpen>
                <AutoOrHexColorControl
                    label="Icon color"
                    pickerLabel="Custom HEX color"
                    value={settings.iconColor || "auto"}
                    onChange={(v) => updateSetting("iconColor", v)}
                    fallback="#D0021B"
                />
                <p className="text-[11px] leading-5 text-neutral-500 dark:text-neutral-400 sm:col-span-2">
                    Alias navigasi/brand (<code>mail</code>, <code>github</code>, <code>linkedin</code>, <code>sun</code>, <code>moon</code>, <code>menu</code>, <code>arrowUpRight</code>, dll.) dirender melalui Iconify dan mengikuti properti <code>color</code>.
                </p>
            </AccordionGroup>
        );
    }

    const theme = settings.iconTheme || "filled";
    return (
        <AccordionGroup title="IconPark theme & color" defaultOpen>
            <div className="grid grid-cols-2 gap-2 sm:col-span-2">
                {iconParkThemeOptions.map((option) => {
                    const active = theme === option.value;
                    const cls = active
                        ? "border-teal-500 bg-teal-50 text-teal-700 dark:border-teal-400 dark:bg-teal-400/10 dark:text-teal-300"
                        : "border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-white/[0.04]";
                    return <button key={option.value} type="button" aria-pressed={active} onClick={() => updateSetting("iconTheme", option.value)} className={`flex min-h-10 items-center justify-center rounded-lg border px-3 py-2 text-sm font-medium transition ${cls}`}>{option.label}</button>;
                })}
            </div>
            {theme === "outline" && (
                <AutoOrHexColorControl
                    label="Stroke color"
                    pickerLabel="Stroke HEX color"
                    value={settings.iconOutlineColor || "auto"}
                    onChange={(v) => { updateSetting("iconOutlineColor", v); updateSetting("iconColor", v); }}
                    fallback="#333333"
                />
            )}
            {theme === "filled" && (
                <AutoOrHexColorControl
                    label="Fill color"
                    pickerLabel="Fill HEX color"
                    value={settings.iconFilledColor || settings.iconFill || "auto"}
                    onChange={(v) => { updateSetting("iconFilledColor", v); updateSetting("iconColor", v); }}
                    fallback="#D0021B"
                />
            )}
            {theme === "two-tone" && (
                <>
                    <AutoOrHexColorControl
                        label="Stroke color"
                        pickerLabel="Stroke HEX color"
                        value={settings.iconTwoToneStrokeColor || "auto"}
                        onChange={(v) => updateSetting("iconTwoToneStrokeColor", v)}
                        fallback="#FF0505"
                    />
                    <AutoOrHexColorControl
                        label="Fill color"
                        pickerLabel="Fill HEX color"
                        value={settings.iconTwoToneFillColor || "auto"}
                        onChange={(v) => updateSetting("iconTwoToneFillColor", v)}
                        fallback="#FFD6D9"
                    />
                </>
            )}
            {theme === "multi-color" && (
                <>
                    <AutoOrHexColorControl
                        label="Outer stroke color"
                        pickerLabel="Outer stroke HEX"
                        value={settings.iconMultiOuterStrokeColor || "auto"}
                        onChange={(v) => updateSetting("iconMultiOuterStrokeColor", v)}
                        fallback="#333333"
                    />
                    <AutoOrHexColorControl
                        label="Outer fill color"
                        pickerLabel="Outer fill HEX"
                        value={settings.iconMultiOuterFillColor || "auto"}
                        onChange={(v) => updateSetting("iconMultiOuterFillColor", v)}
                        fallback="#D0021B"
                    />
                    <AutoOrHexColorControl
                        label="Inner stroke color"
                        pickerLabel="Inner stroke HEX"
                        value={settings.iconMultiInnerStrokeColor || "#FFFFFF"}
                        onChange={(v) => updateSetting("iconMultiInnerStrokeColor", v)}
                        fallback="#FFFF00"
                    />
                    <AutoOrHexColorControl
                        label="Inner fill color"
                        pickerLabel="Inner fill HEX"
                        value={settings.iconMultiInnerFillColor || "#F59E0B"}
                        onChange={(v) => updateSetting("iconMultiInnerFillColor", v)}
                        fallback="#000000"
                    />
                </>
            )}
            <div className="sm:col-span-2"><RangeControl label="Stroke width" value={settings.iconStrokeWidth ?? 4} onChange={(v) => updateSetting("iconStrokeWidth", v)} min={1} max={8} step={0.5} /></div>
        </AccordionGroup>
    );
}

function BadgeAdvancedControls({ settings, updateSetting }) {
    const gradientActive = Boolean(settings.badgeGradient || settings.badgeVariant === "gradient");
    return (
        <>
            <AnimationSettingsControl prefix="badge" settings={settings} updateSetting={updateSetting} />
            <AccordionGroup title="Counter mode" defaultOpen={Boolean(settings.badgeCountMode)}>
                <div className="sm:col-span-2"><ToggleControl label="Enable counter mode" checked={Boolean(settings.badgeCountMode)} onChange={(v) => updateSetting("badgeCountMode", v)} /></div>
                {settings.badgeCountMode && (
                    <>
                        <NumberControl label="Count" value={settings.badgeCount ?? 12} onChange={(v) => updateSetting("badgeCount", v)} min={0} step={1} />
                        <NumberControl label="Max count" value={settings.badgeMax ?? 99} onChange={(v) => updateSetting("badgeMax", v)} min={1} step={1} />
                        <CheckboxGrid columns={1}><ToggleControl label="Show when zero" checked={Boolean(settings.badgeShowZero)} onChange={(v) => updateSetting("badgeShowZero", v)} /></CheckboxGrid>
                    </>
                )}
            </AccordionGroup>
            <AccordionGroup title="Status dot" defaultOpen={Boolean(settings.badgeDot)}>
                <CheckboxGrid columns={settings.badgeDot ? 2 : 1}>
                    <ToggleControl label="Show status dot" checked={Boolean(settings.badgeDot)} onChange={(v) => updateSetting("badgeDot", v)} />
                    {settings.badgeDot && <ToggleControl label="Pulse animation" checked={Boolean(settings.badgePulse)} onChange={(v) => updateSetting("badgePulse", v)} />}
                </CheckboxGrid>
                {settings.badgeDot && <div className="sm:col-span-2"><AutoOrHexColorControl label="Dot color" pickerLabel="Dot HEX color" value={settings.badgeDotColor || "auto"} onChange={(v) => updateSetting("badgeDotColor", v)} fallback="#10B981" /></div>}
            </AccordionGroup>
            <AccordionGroup title="Icons & removable" defaultOpen={Boolean(settings.badgeLeftIcon || settings.badgeRightIcon || settings.badgeRemovable)}>
                <TextControl label="Left icon" value={settings.badgeLeftIcon || ""} onChange={(v) => updateSetting("badgeLeftIcon", v)} placeholder="sparkles" />
                <TextControl label="Right icon" value={settings.badgeRightIcon || ""} onChange={(v) => updateSetting("badgeRightIcon", v)} placeholder="arrowRight" />
                <ToggleControl label="Removable (close button)" checked={Boolean(settings.badgeRemovable)} onChange={(v) => updateSetting("badgeRemovable", v)} fieldAligned={Boolean(settings.badgeRemovable)} />
                {settings.badgeRemovable && <TextControl label="Remove aria-label" value={settings.badgeRemoveLabel || "Hapus"} onChange={(v) => updateSetting("badgeRemoveLabel", v)} placeholder="Hapus" />}
            </AccordionGroup>
            <AccordionGroup title="Gradient" defaultOpen={gradientActive}>
                <ToggleControl label="Enable gradient" checked={Boolean(settings.badgeGradient)} onChange={(v) => updateSetting("badgeGradient", v)} fieldAligned={gradientActive} />
                {gradientActive && <SelectControl label="Gradient direction" value={settings.badgeGradientDirection || "br"} onChange={(v) => updateSetting("badgeGradientDirection", v)} options={gradientDirectionOptions} />}
            </AccordionGroup>
            <EffectSettingsGroup prefix="badge" settings={settings} updateSetting={updateSetting} defaults={{ opacity: 0.24, offsetX: 0, offsetY: 8, blur: 24, spread: 0 }} />
            <BorderSettingsGroup prefix="badge" settings={settings} updateSetting={updateSetting} defaultStyle="solid" defaultWidth={1} maxWidth={6} />
            <AccordionGroup title="Interaction & layer">
                <div className="sm:col-span-2"><SelectControl label="Layer" value={settings.badgeLayer || "normal"} onChange={(v) => updateSetting("badgeLayer", v)} options={layerOptions} /></div>
                <CheckboxGrid>
                    <ToggleControl label="Flip horizontally" checked={Boolean(settings.badgeFlipHorizontal)} onChange={(v) => updateSetting("badgeFlipHorizontal", v)} />
                    <ToggleControl label="Flip vertically" checked={Boolean(settings.badgeFlipVertical)} onChange={(v) => updateSetting("badgeFlipVertical", v)} />
                    <ToggleControl label="Disabled" checked={Boolean(settings.badgeDisabled)} onChange={(v) => updateSetting("badgeDisabled", v)} />
                </CheckboxGrid>
            </AccordionGroup>
        </>
    );
}

function TooltipAdvancedControls({ settings, updateSetting }) {
    return (
        <>
            <AccordionGroup title="Placement & arrow" defaultOpen>
                <ToggleControl label="Show arrow" checked={settings.tooltipArrow ?? true} onChange={(v) => updateSetting("tooltipArrow", v)} fieldAligned />
                <RangeControl label="Gap from trigger" value={Number(settings.tooltipGap ?? 8)} onChange={(v) => updateSetting("tooltipGap", v)} min={0} max={24} step={1} suffix="px" />
            </AccordionGroup>
            <AccordionGroup title="Group & warm motion" defaultOpen>
                <div className="sm:col-span-2"><ToggleControl label="Group demo (3 buttons)" checked={Boolean(settings.tooltipGroupDemo)} onChange={(v) => updateSetting("tooltipGroupDemo", v)} /></div>
                <RangeControl label="Open delay" value={Number(settings.tooltipDelay ?? 400)} onChange={(v) => updateSetting("tooltipDelay", v)} min={0} max={1200} step={50} suffix="ms" />
                <RangeControl label="Warm window" value={Number(settings.tooltipWarmWindow ?? 300)} onChange={(v) => updateSetting("tooltipWarmWindow", v)} min={0} max={1000} step={50} suffix="ms" />
                <RangeControl label="Slide travel duration" value={Number(settings.tooltipTravel ?? 320)} onChange={(v) => updateSetting("tooltipTravel", v)} min={0} max={800} step={20} suffix="ms" />
                <RangeControl label="Velocity lean angle" value={Number(settings.tooltipLean ?? 4)} onChange={(v) => updateSetting("tooltipLean", v)} min={0} max={12} step={0.5} suffix="°" />
            </AccordionGroup>
            <AccordionGroup title="Pop animation" defaultOpen>
                <RangeControl label="Pop duration" value={Number(settings.tooltipPopDuration ?? 160)} onChange={(v) => updateSetting("tooltipPopDuration", v)} min={60} max={500} step={10} suffix="ms" />
                <RangeControl label="Initial scale" value={Number(settings.tooltipPopScale ?? 0.94)} onChange={(v) => updateSetting("tooltipPopScale", v)} min={0.7} max={1} step={0.02} />
                <RangeControl label="Initial blur" value={Number(settings.tooltipPopBlur ?? 4)} onChange={(v) => updateSetting("tooltipPopBlur", v)} min={0} max={12} step={1} suffix="px" />
            </AccordionGroup>
            <AccordionGroup title="Touch & fuse indicator" defaultOpen>
                <CheckboxGrid>
                    <ToggleControl label="Show fuse progress bar" checked={Boolean(settings.tooltipShowFuse)} onChange={(v) => updateSetting("tooltipShowFuse", v)} />
                    <ToggleControl label="Disabled" checked={Boolean(settings.tooltipDisabled)} onChange={(v) => updateSetting("tooltipDisabled", v)} />
                </CheckboxGrid>
                <div className="sm:col-span-2"><RangeControl label="Touch long-press" value={Number(settings.tooltipLongPress ?? 500)} onChange={(v) => updateSetting("tooltipLongPress", v)} min={200} max={1200} step={50} suffix="ms" /></div>
            </AccordionGroup>
        </>
    );
}

function ModalAdvancedControls({ settings, updateSetting }) {
    const mode = settings.modalMode || "standard";
    const variant = settings.modalVariant || "auto";

    return (
        <>
            <AccordionGroup title="Header & footer" defaultOpen>
                {mode === "standard" && (
                    <div className="sm:col-span-2">
                        <TextControl label="Eyebrow" value={settings.modalEyebrow ?? "KOMPONEN DASAR"} onChange={(v) => updateSetting("modalEyebrow", v)} placeholder="KOMPONEN DASAR" />
                    </div>
                )}
                <CheckboxGrid columns={mode === "form" ? 2 : 1}>
                    <ToggleControl label="Show close button (X)" checked={settings.modalShowCloseButton ?? true} onChange={(v) => updateSetting("modalShowCloseButton", v)} />
                    {mode === "form" && <ToggleControl label="Show footer" checked={settings.modalShowFooter ?? true} onChange={(v) => updateSetting("modalShowFooter", v)} />}
                </CheckboxGrid>
            </AccordionGroup>
            <AccordionGroup title="Overlay & layout" defaultOpen>
                <SelectControl label="Backdrop overlay" value={settings.modalOverlay || "default"} onChange={(v) => updateSetting("modalOverlay", v)} options={modalOverlayOptions} />
                <SelectControl label="Section divider" value={settings.modalLayoutDivider || "visible"} onChange={(v) => updateSetting("modalLayoutDivider", v)} options={modalLayoutDividerOptions} />
                {mode === "standard" && <div className="sm:col-span-2"><SelectControl label="Body layout" value={settings.modalBodyLayout || "default"} onChange={(v) => updateSetting("modalBodyLayout", v)} options={modalBodyLayoutOptions} /></div>}
            </AccordionGroup>
            <AccordionGroup title="Gradient" defaultOpen={variant === "gradient"}>
                <ToggleControl label="Use gradient variant" checked={variant === "gradient"} onChange={(v) => updateSetting("modalVariant", v ? "gradient" : "auto")} fieldAligned={variant === "gradient"} />
                {variant === "gradient" && <SelectControl label="Gradient direction" value={settings.modalGradientDirection || "br"} onChange={(v) => updateSetting("modalGradientDirection", v)} options={gradientDirectionOptions} />}
            </AccordionGroup>
            <EffectSettingsGroup prefix="modal" settings={settings} updateSetting={updateSetting} defaults={{ opacity: 0.28, offsetX: 0, offsetY: 12, blur: 28, spread: 0, minOffset: -24, maxOffset: 24, maxOffsetY: 36, maxBlur: 64 }} />
            <BorderSettingsGroup prefix="modal" settings={settings} updateSetting={updateSetting} defaultStyle="solid" defaultWidth={2} />
            <AccordionGroup title="Stack" defaultOpen={Boolean(settings.modalStack)}>
                <div className="sm:col-span-2"><ToggleControl label="Enable stack" checked={Boolean(settings.modalStack)} onChange={(v) => updateSetting("modalStack", v)} /></div>
                {settings.modalStack && (
                    <>
                        <SelectControl label="Stack shape" value={settings.modalStackShape || "default"} onChange={(v) => updateSetting("modalStackShape", v)} options={shapeOptions} />
                        <RangeControl label="Stack depth" value={settings.modalStackDepth ?? 2} onChange={(v) => updateSetting("modalStackDepth", v)} min={1} max={5} />
                        <RangeControl label="Stack offset" value={settings.modalStackOffset ?? 6} onChange={(v) => updateSetting("modalStackOffset", v)} min={0} max={24} suffix="px" />
                        <RangeControl label="Stack rotation" value={settings.modalStackRotate ?? 0} onChange={(v) => updateSetting("modalStackRotate", v)} min={-15} max={15} suffix="°" />
                        <RangeControl label="Stack translate X" value={settings.modalStackTranslateX ?? 0} onChange={(v) => updateSetting("modalStackTranslateX", v)} min={-30} max={30} suffix="px" />
                        <RangeControl label="Stack translate Y" value={settings.modalStackTranslateY ?? 0} onChange={(v) => updateSetting("modalStackTranslateY", v)} min={-30} max={30} suffix="px" />
                        <RangeControl label="Stack opacity" value={settings.modalStackOpacity ?? 0.85} onChange={(v) => updateSetting("modalStackOpacity", v)} min={0.2} max={1} step={0.05} />
                        <RangeControl label="Stack border width" value={settings.modalStackBorderWidth ?? 1} onChange={(v) => updateSetting("modalStackBorderWidth", v)} min={0} max={6} suffix="px" />
                        <ColorPickerControl label="Stack color (optional)" value={settings.modalStackColor || ""} onChange={(v) => updateSetting("modalStackColor", v)} fallback="#FFFFFF" />
                        <ColorPickerControl label="Stack border color (optional)" value={settings.modalStackBorderColor || ""} onChange={(v) => updateSetting("modalStackBorderColor", v)} fallback="#D4D4D8" />
                        <CheckboxGrid>
                            <ToggleControl label="Flip stack horizontally" checked={Boolean(settings.modalStackFlipHorizontal)} onChange={(v) => updateSetting("modalStackFlipHorizontal", v)} />
                            <ToggleControl label="Flip stack vertically" checked={Boolean(settings.modalStackFlipVertical)} onChange={(v) => updateSetting("modalStackFlipVertical", v)} />
                        </CheckboxGrid>
                    </>
                )}
            </AccordionGroup>
            <AccordionGroup title="Custom frame" defaultOpen={Boolean(settings.modalCornerFrame)}><CornerFrameControls prefix="modal" settings={settings} updateSetting={updateSetting} /></AccordionGroup>
            <AccordionGroup title="Orientation">
                <CheckboxGrid>
                    <ToggleControl label="Flip horizontally" checked={Boolean(settings.modalFlipHorizontal)} onChange={(v) => updateSetting("modalFlipHorizontal", v)} />
                    <ToggleControl label="Flip vertically" checked={Boolean(settings.modalFlipVertical)} onChange={(v) => updateSetting("modalFlipVertical", v)} />
                </CheckboxGrid>
            </AccordionGroup>
        </>
    );
}

const ADVANCED_CONTROLS_BY_COMPONENT = {
    Button: ButtonAdvancedControls,
    CustomCard: CardAdvancedControls,
    Typography: TypographyAdvancedControls,
    Icon: IconAdvancedControls,
    Badge: BadgeAdvancedControls,
    Tooltip: TooltipAdvancedControls,
    Modal: ModalAdvancedControls,
};

export function ComponentLabDasarAdvancedControls({ selectedComponent, settings, updateSetting }) {
    const AdvancedComponent = ADVANCED_CONTROLS_BY_COMPONENT[selectedComponent];
    return AdvancedComponent ? <AdvancedComponent settings={settings} updateSetting={updateSetting} /> : null;
}
