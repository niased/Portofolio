import { ICONS } from "@/components/gabungan/dasar/Icon";
import { BACKGROUND_OPTIONS } from "@/components/reactbit/backgrounds/BackgroundRegistry";
import { ANIMATION_OPTIONS } from "@/components/reactbit/animasi/AnimationRegistry";

/* -------------------------------------------------------------------------- */
/* Shared Option Presets                                                      */
/* -------------------------------------------------------------------------- */

export const shapeOptions = [
    { value: "default", label: "Default (radius bisa diatur)" },
    { value: "bawah-membulat", label: "Bawah membulat" },
    { value: "kiri-bawah-kanan-kapsul", label: "Kiri bawah · kanan kapsul" },
    { value: "kiri-atas-kanan-bawah", label: "Kiri atas · kanan bawah" },
    { value: "pita-cekung", label: "Pita cekung" },
    { value: "kiri-siku-kanan-kapsul", label: "Kiri siku · kanan kapsul" },
];

export const badgeShapeOptions = [{ value: "pill", label: "Pill (bulat penuh)" }, ...shapeOptions];

export const widthOptions = [
    { value: "auto", label: "Auto" },
    { value: "fit", label: "Fit content" },
    { value: "full", label: "Full width" },
];

export const layerOptions = [
    { value: "behind", label: "Behind" },
    { value: "below", label: "Below" },
    { value: "normal", label: "Normal" },
    { value: "above", label: "Above" },
    { value: "front", label: "Front" },
];

export const attachedPositionOptions = [
    { value: "none", label: "None" },
    { value: "left", label: "Left" },
    { value: "middle", label: "Middle" },
    { value: "right", label: "Right" },
];

export const gradientDirectionOptions = [
    { value: "r", label: "Right" },
    { value: "l", label: "Left" },
    { value: "t", label: "Top" },
    { value: "b", label: "Bottom" },
    { value: "tr", label: "Top right" },
    { value: "tl", label: "Top left" },
    { value: "br", label: "Bottom right" },
    { value: "bl", label: "Bottom left" },
];

export const effectOptions = [
    { value: "none", label: "None" },
    { value: "shadow", label: "Shadow" },
    { value: "neon", label: "Neon" },
    { value: "glow", label: "Glow" },
];

export const borderStyleOptions = [
    { value: "solid", label: "Solid" },
    { value: "dashed", label: "Dashed" },
    { value: "dotted", label: "Dotted" },
    { value: "double", label: "Double" },
];

export const buttonVariantOptions = [
    { value: "auto", label: "Auto · Theme" }, { value: "default", label: "Default" }, { value: "filled", label: "Filled" },
    { value: "flat", label: "Flat" }, { value: "soft", label: "Soft" }, { value: "outlined", label: "Outlined" },
    { value: "glass", label: "Glass" }, { value: "3d", label: "3D" }, { value: "duotone", label: "Duotone" },
    { value: "gradient", label: "Gradient" }, { value: "holographic", label: "Holographic" }, { value: "pill", label: "Pill" },
    { value: "filter", label: "Filter" }, { value: "game", label: "Game" }, { value: "inset", label: "Inset" },
    { value: "ghost", label: "Ghost" }, { value: "unstyled", label: "Unstyled" },
];

export const cardVariantOptions = [
    { value: "auto", label: "Auto · Theme" }, { value: "default", label: "Default" }, { value: "filled", label: "Filled" },
    { value: "flat", label: "Flat" }, { value: "soft", label: "Soft" }, { value: "outlined", label: "Outlined" },
    { value: "glass", label: "Glass" }, { value: "3d", label: "3D" }, { value: "duotone", label: "Duotone" },
    { value: "gradient", label: "Gradient" }, { value: "inset", label: "Inset" }, { value: "holographic", label: "Holographic" },
    { value: "unstyled", label: "Unstyled" },
];

export const modalVariantOptions = cardVariantOptions;

export const modalModeOptions = [
    { value: "standard", label: "Standard Modal" },
    { value: "form", label: "FormModal" },
    { value: "confirm", label: "ConfirmModal" },
];

export const modalConfirmPresetOptions = [
    { value: "default", label: "Default" },
    { value: "danger", label: "Danger" },
    { value: "warning", label: "Warning" },
    { value: "success", label: "Success" },
];

export const modalPlacementOptions = [
    { value: "center", label: "Center" },
    { value: "top", label: "Top" },
    { value: "bottom", label: "Bottom" },
];

export const modalDensityOptions = [
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" },
    { value: "spacious", label: "Spacious" },
];

export const modalOverlayOptions = [
    { value: "soft", label: "Soft" },
    { value: "default", label: "Default" },
    { value: "dark", label: "Dark" },
    { value: "blur", label: "Blur" },
];

export const modalLayoutDividerOptions = [
    { value: "visible", label: "Visible" },
    { value: "subtle", label: "Subtle" },
    { value: "hidden", label: "Hidden" },
];

export const modalBodyLayoutOptions = [
    { value: "default", label: "Default (1 column)" },
    { value: "grid-2", label: "Grid 2 columns" },
    { value: "split", label: "Split panel" },
];

export const modalFooterAlignOptions = [
    { value: "start", label: "Start" },
    { value: "center", label: "Center" },
    { value: "end", label: "End" },
    { value: "between", label: "Space between" },
];

export const badgeVariantOptions = [
    { value: "auto", label: "Auto · Soft" }, { value: "soft", label: "Soft" }, { value: "filled", label: "Filled" },
    { value: "flat", label: "Flat" }, { value: "outlined", label: "Outlined" }, { value: "default", label: "Default" },
    { value: "glass", label: "Glass" }, { value: "3d", label: "3D" }, { value: "duotone", label: "Duotone" },
    { value: "gradient", label: "Gradient" }, { value: "holographic", label: "Holographic" }, { value: "inset", label: "Inset" },
    { value: "ghost", label: "Ghost" }, { value: "unstyled", label: "Unstyled" },
];

export const tooltipVariantOptions = [
    { value: "auto", label: "Auto · Surface" },
    { value: "filled", label: "Filled" },
    { value: "soft", label: "Soft" },
    { value: "outlined", label: "Outlined" },
    { value: "glass", label: "Glass" },
];

export const tooltipSideOptions = [
    { value: "top", label: "Top" },
    { value: "bottom", label: "Bottom" },
    { value: "left", label: "Left" },
    { value: "right", label: "Right" },
];

export const autoOrHexColorModeOptions = [
    { value: "auto", label: "Auto · Light / Dark" },
    { value: "custom", label: "Custom HEX" },
];

export const cardImagePositionOptions = [
    { value: "top", label: "Top" },
    { value: "left", label: "Left" },
    { value: "right", label: "Right" },
];

export const cardImageFitOptions = [
    { value: "cover", label: "Cover" },
    { value: "contain", label: "Contain" },
    { value: "fill", label: "Fill" },
];

export const typographyVariantOptions = ["h1", "h2", "h3", "h4", "h5", "h6", "body", "paragraph", "lead", "small", "link", "quote", "code"].map((value) => ({
    value,
    label: /^h[1-6]$/.test(value) ? `Heading ${value.slice(1)}` : ({ body: "Body", paragraph: "Paragraph", lead: "Lead", small: "Small", link: "Link", quote: "Quote", code: "Code" }[value] || value),
}));

export const fontFamilyOptions = ["default", "sans", "serif", "mono", "system", "arial", "times-new-roman", "georgia", "verdana", "courier-new", "geist", "inter"].map((value) => ({
    value,
    label: value.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
}));

export const typographyAlignOptions = ["left", "center", "right", "justify"].map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export const typographyListStyleOptions = [
    { value: "none", label: "None" },
    { value: "bullets", label: "Bullets" },
    { value: "numbering", label: "Numbering" },
];

export const typographyChangeCaseOptions = [
    { value: "none", label: "Keep as typed" },
    { value: "sentence", label: "Sentence case" },
    { value: "lowercase", label: "lowercase" },
    { value: "uppercase", label: "UPPERCASE" },
    { value: "toggle", label: "Toggle case" },
    { value: "capitalize", label: "Capitalize Each Word" },
];

export const iconLibraryOptions = [
    { value: "auto", label: "Auto detect" },
    { value: "iconpark", label: "IconPark" },
    { value: "phosphor", label: "Phosphor" },
];

export const iconPhosphorWeightOptions = [
    { value: "thin", label: "Thin" }, { value: "light", label: "Light" }, { value: "regular", label: "Regular" },
    { value: "bold", label: "Bold" }, { value: "fill", label: "Fill" }, { value: "duotone", label: "Duotone" },
];

export const iconParkThemeOptions = [
    { value: "outline", label: "Line" },
    { value: "filled", label: "Fill" },
    { value: "two-tone", label: "Two-tone" },
    { value: "multi-color", label: "Multi-color" },
];

export const frameStyleOptions = [
    { value: "bracket", label: "Bracket" },
    { value: "lines", label: "Lines" },
];

export const frameMarkerOptions = [
    { value: "none", label: "None" },
    { value: "dot", label: "Dot" },
    { value: "diamond", label: "Diamond" },
    { value: "icon", label: "Icon" },
];

export const framePositions = [
    ["top-left", "Top left"], ["top-center", "Top center"], ["top-right", "Top right"], ["right-center", "Right center"],
    ["bottom-right", "Bottom right"], ["bottom-center", "Bottom center"], ["bottom-left", "Bottom left"], ["left-center", "Left center"],
];

/* -------------------------------------------------------------------------- */
/* ReactBits Background & Border Animation Presets + Helpers                  */
/* -------------------------------------------------------------------------- */

export const BACKGROUND_SELECT_OPTIONS = [{ value: "none", label: "None" }, ...BACKGROUND_OPTIONS];

export const BACKGROUND_EXAMPLE_PROPS = {
    image: {
        src: "kardus.png",
        fit: "cover",
        position: "center",
        tileSize: "auto",
        overlay: "",
        blur: 0,
    },
    "flux-lines": { colors: ["#D0021B", "#FFF000", "#154BC9"], speed: 0.5, glow: 4, mouseInteraction: true },
    dither: { waveSpeed: 0.05, waveFrequency: 3, waveAmplitude: 0.3, pixelSize: 2, ditherMode: "bayer", enableMouseInteraction: true },
    "dot-grid": { dotSize: 5, gap: 18, baseColor: "#3a3446", activeColor: "#ffffff", mouseInteraction: true },
    "floating-lines": { linesGradient: ["#D0021B", "#FFF000", "#154BC9"], animationSpeed: 1, lineCount: 10, interactive: true },
};

export function getBackgroundExampleProps(background) {
    return JSON.parse(JSON.stringify(BACKGROUND_EXAMPLE_PROPS[background] || {}));
}

export const ANIMATION_SELECT_OPTIONS = [{ value: "none", label: "None" }, ...ANIMATION_OPTIONS];

export const ANIMATION_EXAMPLE_PROPS = {
    "star-border": { color: "#ffffff", trailColor: "#38bdf8", duration: 4, thickness: 1.5, stars: 2, glow: 0.7, sparkle: true, hover: "lap", clickPulse: true },
    "border-glow": { glowColor: "280 90 75", glowRadius: 36, glowIntensity: 1, coneSpread: 25, animated: true, colors: ["#c084fc", "#f472b6", "#38bdf8"], fillOpacity: 0.45 },
    "electric-border": { color: "#7df9ff", speed: 1, chaos: 0.5, spread: 0.6, thickness: 1.5, strands: 3, glow: 0.6, intensity: 0.85, arcs: 1, flicker: 0.5, interactive: true },
    "specular-button": { lineColor: "#ffffff", baseColor: "#525252", intensity: 1, idleIntensity: 0.35, shineSize: 12, shineFade: 34, thickness: 1.4, glow: 1, speed: 0.45, followMouse: true, autoAnimate: true },
};

export function getAnimationExampleProps(animation) {
    return JSON.parse(JSON.stringify(ANIMATION_EXAMPLE_PROPS[animation] || {}));
}

/* -------------------------------------------------------------------------- */
/* Pure Logic Helpers                                                         */
/* -------------------------------------------------------------------------- */

export function parseJsonObject(text, propName) {
    try {
        const parsed = JSON.parse(text || "{}");
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return { value: null, error: `${propName} harus berupa objek JSON, misalnya { "speed": 0.5 }.` };
        }
        return { value: parsed, error: "" };
    } catch {
        return { value: null, error: "JSON belum valid. Perubahan diterapkan setelah format JSON benar." };
    }
}

export function resolveIconRenderMode(settings) {
    const name = String(settings?.iconName || "").trim();
    const library = settings?.iconLibrary || "auto";
    const alias = name ? ICONS[name] : undefined;

    if (library === "phosphor" || (library === "auto" && !alias && (/^ph:/i.test(name) || /Icon$/i.test(name)))) {
        return "phosphor";
    }

    if (alias?.library === "iconify") {
        return String(alias.icon || "").startsWith("fluent-emoji:") ? "iconify-emoji" : "iconify-mono";
    }

    return "iconpark";
}

export function isPhosphorIcon(settings) {
    return resolveIconRenderMode(settings) === "phosphor";
}

export function parseRadius(value, fallback = 16) {
    return Number.parseFloat(value ?? fallback) || 0;
}
