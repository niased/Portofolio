import { useEffect, useMemo, useRef, useState } from "react";
import { router } from "@inertiajs/react";
import PortfolioLayout from "@/Layouts/PortfolioLayout";
import Typography from "@/components/gabungan/dasar/Typography";
import Button from "@/components/gabungan/dasar/Button";
import Badge from "@/components/gabungan/dasar/Badge";
import Icon from "@/components/gabungan/dasar/Icon";
import Divider from "@/components/gabungan/layouts/Divider";
import { Grid } from "@/components/gabungan/layouts/Grid";
import { Section } from "@/components/gabungan/layouts/Layout";
import Menu from "@/components/gabungan/layouts/Menu";
import { allComponents, createDefaultSettings } from "./previews";
import ComponentPreview from "./ComponentLabPreview";
import { extractComponentProps } from "./ComponentLabPropsGenerator";
import {
    getAllComponentPresets,
    getActivePresetMap,
    setActiveComponentPreset,
    deleteComponentPreset,
} from "./componentPresetsStorage.jsx";

const EXTRA_LAB_COMPONENTS = [
    { name: "Modal", category: "Dasar" },
    { name: "Toolbar", category: "Data & Visualisasi" },
    { name: "Map", category: "Data & Visualisasi" },
    { name: "Menu", category: "Layout & Navigasi" },
];

const LARGE_COMPONENTS = new Set([
    "AppShell",
    "Appshell",
    "Table",
    "Tabel",
    "DataTable",
    "PivotTable",
    "TabelPivot",
    "Map",
    "Sidebar",
    "Header",
    "Footer",
    "Timeline",
    "Calendar",
    "Chart",
    "Stepper",
    "Tabs",
    "Layout",
    "Grid",
    "Section",
]);

const MEDIUM_COMPONENTS = new Set([
    "CustomCard",
    "GlassCard",
    "Navbar",
    "Menu",
    "Toolbar",
    "Modal",
    "Dialog",
    "Drawer",
    "Accordion",
    "Alert",
    "Toast",
    "Notifikasi",
    "Progress",
    "Textarea",
    "Select",
    "Dropdown",
    "DatePicker",
    "ColorPicker",
    "FileUpload",
    "Divider",
    "Skeleton",
    "EmptyState",
    "Filter",
    "Pagination",
    "Pagenation",
    "Breadcrumb",
    "Breadcrumbs",
]);

const SMALL_COMPONENTS = new Set([
    "Search",
    "Slider",
    "Burger",
    "Input",
    "HybridDropdown",
    "Button",
    "Badge",
    "Icon",
    "Tooltip",
    "Typography",
    "Avatar",
    "Checkbox",
    "Radio",
    "Switch",
    "Chip",
    "Spinner",
    "Loading",
]);

const SHOWCASE_EXTRA_DEFAULTS = {
    modalMode: "standard",
    modalConfirmPreset: "danger",
    modalTitle: "Konfigurasi Sistem Modal",
    modalDescription: "Modal responsif dengan ukuran numerik dan tema gelap/terang otomatis.",
    modalVariant: "auto",
    modalColor: "auto",
    modalSize: 560,
    modalRadius: 16,
    toolbarVariant: "default",
    toolbarShowDivider: true,
    toolbarShowSort: true,
    toolbarShowExport: true,
    toolbarShowReset: true,
    toolbarShowZoom: true,
    toolbarShowFullscreen: true,
    toolbarShowSelectionActions: true,
    toolbarShowColumnManager: true,
    toolbarSelectedCount: 2,
    toolbarSortOrder: "desc",
    toolbarZoomLevel: 100,
    mapStyle: "dark",
    mapMarkerShape: "dot",
    mapCenter: "java",
    mapZoom: 6,
    mapHeight: 460,
    mapRouteOrigin: "-6.17540, 106.82720",
    mapRouteDestination: "-6.91750, 107.61910",
    mapSnapRouteToRoad: true,
    mapShowMarkers: true,
    mapShowPopups: true,
    mapShowRoute: true,
    mapEnableClustering: true,
    menuAnimation: "gooey",
    menuVariant: "glass",
    menuColor: "auto",
    menuSurfaceColor: "auto",
    menuTheme: "auto",
    menuSize: 38,
    menuRadius: 9999,
    menuHoverEffect: true,
    menuLayer: "normal",
};

function createShowcaseDefaultSettings() {
    return {
        ...SHOWCASE_EXTRA_DEFAULTS,
        ...createDefaultSettings(),
    };
}

function getComponentSizeTier(componentName) {
    const normalized = String(componentName || "").trim();
    const lower = normalized.toLowerCase();

    if (SMALL_COMPONENTS.has(normalized)) {
        return "small";
    }

    if (
        lower.includes("filter")
        || lower.includes("pagination")
        || lower.includes("pagenation")
        || lower.includes("breadcrumb")
    ) {
        return "medium";
    }

    if (MEDIUM_COMPONENTS.has(normalized) || lower.includes("card")) {
        return "medium";
    }

    if (
        LARGE_COMPONENTS.has(normalized)
        || lower.includes("appshell")
        || lower.includes("table")
        || lower.includes("tabel")
        || lower.includes("pivot")
        || lower.includes("map")
    ) {
        return "large";
    }

    return "small";
}

function buildCatalogList() {
    const mapByName = new Map();
    for (const item of allComponents) {
        mapByName.set(item.name, {
            name: item.name,
            category: item.category || "Dasar",
        });
    }
    for (const extra of EXTRA_LAB_COMPONENTS) {
        if (!mapByName.has(extra.name)) {
            mapByName.set(extra.name, extra);
        }
    }
    return Array.from(mapByName.values());
}

function getComponentSpecificProps(componentName, presetProps = {}, baseDefaults = {}) {
    const mergedSettings = {
        ...baseDefaults,
        ...(presetProps || {}),
    };

    const extracted = extractComponentProps(componentName, mergedSettings, baseDefaults);
    const modifiedEntries = extracted
        .filter((item) => item.isModified && item.value !== undefined && item.value !== null && item.value !== "")
        .map((item) => [item.propName, item.value]);

    if (modifiedEntries.length > 0) {
        return modifiedEntries.slice(0, 10);
    }

    return extracted
        .filter((item) => item.value !== undefined && item.value !== null && item.value !== "")
        .map((item) => [item.propName, item.value])
        .slice(0, 8);
}

function formatPropValue(value) {
    if (typeof value === "boolean") return value ? "true" : "false";
    if (typeof value === "number") return String(value);
    if (typeof value === "string") {
        const clipped = value.length > 36 ? `${value.slice(0, 36)}...` : value;
        return `"${clipped}"`;
    }
    if (Array.isArray(value)) return `[${value.length} items]`;
    if (typeof value === "object") return "{...}";
    return String(value);
}

function downloadBlobFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function capturePreviewImages(previewMap) {
    const captured = new Map();
    let toJpegFn = null;

    try {
        const mod = await import(/* @vite-ignore */ "html-to-image");
        if (mod?.toJpeg) {
            toJpegFn = mod.toJpeg;
        }
    } catch {
        // Fallback SVG foreignObject -> Canvas JPEG
    }

    const isDark = document.documentElement.classList.contains("dark");
    const bgColor = isDark ? "#111113" : "#f8fafc";

    for (const [previewKey, wrapperEl] of previewMap.entries()) {
        if (!wrapperEl) continue;
        const target = wrapperEl.firstElementChild || wrapperEl;
        const rect = target.getBoundingClientRect();
        const width = Math.max(1, Math.ceil(target.scrollWidth || rect.width));
        const height = Math.max(1, Math.ceil(target.scrollHeight || rect.height));
        if (width < 2 || height < 2) continue;

        try {
            let jpegDataUrl = null;
            if (toJpegFn) {
                jpegDataUrl = await toJpegFn(target, {
                    quality: 0.92,
                    pixelRatio: 2,
                    cacheBust: true,
                    backgroundColor: bgColor,
                });
            } else {
                const cloned = target.cloneNode(true);
                const srcNodes = [target, ...target.querySelectorAll("*")];
                const dstNodes = [cloned, ...cloned.querySelectorAll("*")];
                srcNodes.forEach((srcNode, idx) => {
                    const dstNode = dstNodes[idx];
                    if (!dstNode) return;
                    const computed = window.getComputedStyle(srcNode);
                    let cssText = "";
                    for (let i = 0; i < computed.length; i++) {
                        const prop = computed[i];
                        cssText += `${prop}:${computed.getPropertyValue(prop)};`;
                    }
                    dstNode.setAttribute("style", cssText);
                });

                const wrapDiv = document.createElement("div");
                wrapDiv.setAttribute(
                    "style",
                    `display:inline-flex;align-items:center;justify-content:center;padding:10px;background:${bgColor};width:${width + 20}px;height:${height + 20}px;`
                );
                wrapDiv.appendChild(cloned);

                const totalW = width + 20;
                const totalH = height + 20;
                const serialized = new XMLSerializer().serializeToString(wrapDiv);
                const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}"><foreignObject width="100%" height="100%">${serialized}</foreignObject></svg>`;
                const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
                const svgUrl = URL.createObjectURL(svgBlob);

                jpegDataUrl = await new Promise((resolve, reject) => {
                    const img = new Image();
                    img.crossOrigin = "anonymous";
                    img.onload = () => {
                        const scale = 2;
                        const canvas = document.createElement("canvas");
                        canvas.width = totalW * scale;
                        canvas.height = totalH * scale;
                        const ctx = canvas.getContext("2d");
                        ctx.scale(scale, scale);
                        ctx.fillStyle = bgColor;
                        ctx.fillRect(0, 0, totalW, totalH);
                        ctx.drawImage(img, 0, 0);
                        URL.revokeObjectURL(svgUrl);
                        resolve(canvas.toDataURL("image/jpeg", 0.92));
                    };
                    img.onerror = (err) => {
                        URL.revokeObjectURL(svgUrl);
                        reject(err);
                    };
                    img.src = svgUrl;
                });
            }

            if (jpegDataUrl && jpegDataUrl.startsWith("data:image/jpeg")) {
                const base64 = jpegDataUrl.split(",")[1];
                const binary = atob(base64);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) {
                    bytes[i] = binary.charCodeAt(i);
                }

                const imgDim = await new Promise((resolve) => {
                    const probe = new Image();
                    probe.onload = () => resolve({ w: probe.naturalWidth, h: probe.naturalHeight });
                    probe.onerror = () => resolve({ w: width * 2, h: height * 2 });
                    probe.src = jpegDataUrl;
                });

                captured.set(previewKey, {
                    bytes,
                    pixelWidth: imgDim.w,
                    pixelHeight: imgDim.h,
                });
            }
        } catch {
            // Lewati gambar jika cross-origin
        }
    }

    return captured;
}

function buildStructuredPdfBlob({ selectedCategory, groupedSections, capturedImages }) {
    const encoder = new TextEncoder();

    const sanitizeAscii = (str) =>
        String(str || "")
            .replace(/[^\x20-\x7E]/g, " ")
            .replace(/\\/g, "\\\\")
            .replace(/\(/g, "\\(")
            .replace(/\)/g, "\\)");

    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const marginLeft = 44;
    const marginRight = 44;
    const marginTop = 46;
    const marginBottom = 46;
    const contentWidth = pageWidth - marginLeft - marginRight;
    const maxY = pageHeight - marginTop - marginBottom;

    const pages = [{ commands: [], images: [] }];
    let cursorY = 0;

    const ensureSpace = (neededHeight) => {
        if (cursorY + neededHeight > maxY && cursorY > 0) {
            pages.push({ commands: [], images: [] });
            cursorY = 0;
        }
    };

    const currentPage = () => pages[pages.length - 1];

    const drawText = ({ text, x = marginLeft, size = 10, bold = false, r = 0.1, g = 0.1, b = 0.12 }) => {
        const y = pageHeight - marginTop - cursorY - size;
        const font = bold ? "/F2" : "/F1";
        currentPage().commands.push(
            `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg\nBT ${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${sanitizeAscii(text)}) Tj ET`
        );
    };

    const drawRect = ({ x, yTop, w, h, fillRgb = null, strokeRgb = null, lineWidth = 0.75 }) => {
        const yBottom = pageHeight - marginTop - yTop - h;
        let cmd = "";
        if (fillRgb) {
            cmd += `${fillRgb[0].toFixed(3)} ${fillRgb[1].toFixed(3)} ${fillRgb[2].toFixed(3)} rg `;
        }
        if (strokeRgb) {
            cmd += `${strokeRgb[0].toFixed(3)} ${strokeRgb[1].toFixed(3)} ${strokeRgb[2].toFixed(3)} RG ${lineWidth} w `;
        }
        const op = fillRgb && strokeRgb ? "B" : fillRgb ? "f" : "S";
        cmd += `${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${op}`;
        currentPage().commands.push(cmd);
    };

    const totalComponents = groupedSections.reduce((acc, sec) => acc + sec.items.length, 0);
    const totalVariants = groupedSections.reduce(
        (acc, sec) => acc + sec.items.reduce((sum, item) => sum + item.variants.length, 0),
        0
    );

    drawText({
        text: "UI Component Showcase - Documentation & Props",
        size: 17,
        bold: true,
        r: 0.07,
        g: 0.07,
        b: 0.09,
    });
    cursorY += 22;

    drawText({
        text: `Filter Kategori: ${selectedCategory}   |   Komponen: ${totalComponents}   |   Total Varian & Preset: ${totalVariants}`,
        size: 9.2,
        bold: false,
        r: 0.38,
        g: 0.4,
        b: 0.45,
    });
    cursorY += 14;

    drawRect({
        x: marginLeft,
        yTop: cursorY,
        w: contentWidth,
        h: 3,
        fillRgb: [0.95, 0.85, 0.0],
    });
    cursorY += 18;

    groupedSections.forEach((section, secIndex) => {
        ensureSpace(46);

        drawRect({
            x: marginLeft,
            yTop: cursorY,
            w: contentWidth,
            h: 24,
            fillRgb: [0.11, 0.12, 0.15],
        });
        drawText({
            text: `${secIndex + 1}. ${section.category}`,
            x: marginLeft + 10,
            size: 11.5,
            bold: true,
            r: 1.0,
            g: 0.94,
            b: 0.15,
        });
        cursorY += 32;

        section.items.forEach((item, itemIdx) => {
            item.variants.forEach((variant, varIdx) => {
                const imgData = capturedImages.get(variant.previewKey) || null;
                let drawImgW = 0;
                let drawImgH = 0;

                if (imgData) {
                    const maxBoxW = Math.min(225, contentWidth * 0.43);
                    const maxBoxH = 92;
                    const ratio = Math.min(
                        maxBoxW / Math.max(1, imgData.pixelWidth),
                        maxBoxH / Math.max(1, imgData.pixelHeight),
                        0.55
                    );
                    drawImgW = Math.max(36, imgData.pixelWidth * ratio);
                    drawImgH = Math.max(24, imgData.pixelHeight * ratio);
                }

                const propLines = variant.propEntries.length > 0
                    ? variant.propEntries.map(([k, v]) => `- ${k}: ${formatPropValue(v)}`)
                    : ["- Menggunakan konfigurasi default"];

                const textBlockHeight = 18 + propLines.length * 13 + 8;
                const cardHeight = Math.max(textBlockHeight, imgData ? drawImgH + 22 : 0) + 12;

                ensureSpace(cardHeight + 8);

                const isExtraPreset = !variant.isDefault;
                drawRect({
                    x: isExtraPreset ? marginLeft + 10 : marginLeft,
                    yTop: cursorY,
                    w: isExtraPreset ? contentWidth - 10 : contentWidth,
                    h: cardHeight,
                    fillRgb: isExtraPreset ? [0.97, 0.975, 0.99] : [0.985, 0.987, 0.992],
                    strokeRgb: isExtraPreset ? [0.8, 0.84, 0.92] : [0.87, 0.89, 0.92],
                    lineWidth: 0.65,
                });

                const cardLeft = isExtraPreset ? marginLeft + 10 : marginLeft;
                const cardWidth = isExtraPreset ? contentWidth - 10 : contentWidth;
                const innerTop = cursorY + 9;
                const prevCursor = cursorY;
                cursorY = innerTop;

                const numberPrefix = isExtraPreset
                    ? `${secIndex + 1}.${itemIdx + 1}.${varIdx}`
                    : `${secIndex + 1}.${itemIdx + 1}`;
                const badgeTag = isExtraPreset ? `[Preset] ${variant.label}` : `[Default] ${variant.label}`;

                drawText({
                    text: `${numberPrefix}  ${item.name}  ${badgeTag}`,
                    x: cardLeft + 10,
                    size: 10.2,
                    bold: true,
                    r: isExtraPreset ? 0.14 : 0.08,
                    g: isExtraPreset ? 0.24 : 0.09,
                    b: isExtraPreset ? 0.48 : 0.12,
                });
                cursorY += 16;

                for (const pLine of propLines) {
                    drawText({
                        text: pLine,
                        x: cardLeft + 16,
                        size: 8.8,
                        bold: false,
                        r: 0.24,
                        g: 0.27,
                        b: 0.32,
                    });
                    cursorY += 13;
                }

                if (imgData) {
                    const imgX = cardLeft + cardWidth - drawImgW - 12;
                    const imgYTop = innerTop + 4;
                    const imgYBottom = pageHeight - marginTop - imgYTop - drawImgH;

                    drawRect({
                        x: imgX - 3,
                        yTop: imgYTop - 3,
                        w: drawImgW + 6,
                        h: drawImgH + 6,
                        fillRgb: [0.09, 0.09, 0.11],
                        strokeRgb: [0.82, 0.84, 0.88],
                        lineWidth: 0.5,
                    });

                    const imgKey = `/Im${currentPage().images.length + 1}`;
                    currentPage().images.push({
                        key: imgKey,
                        bytes: imgData.bytes,
                        pixelWidth: imgData.pixelWidth,
                        pixelHeight: imgData.pixelHeight,
                    });
                    currentPage().commands.push(
                        `q ${drawImgW.toFixed(2)} 0 0 ${drawImgH.toFixed(2)} ${imgX.toFixed(2)} ${imgYBottom.toFixed(2)} cm ${imgKey} Do Q`
                    );
                }

                cursorY = prevCursor + cardHeight + 6;
            });

            cursorY += 4;
        });

        cursorY += 6;
    });

    const chunks = [];
    let byteOffset = 0;
    const offsets = [0];

    const pushBytes = (uint8) => {
        chunks.push(uint8);
        byteOffset += uint8.length;
    };

    const pushStr = (str) => {
        pushBytes(encoder.encode(str));
    };

    pushStr("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

    let nextId = 5;
    const pageMeta = pages.map((page) => {
        const pageId = nextId++;
        const contentId = nextId++;
        const imgEntries = page.images.map((im) => ({
            ...im,
            objId: nextId++,
        }));
        return { page, pageId, contentId, imgEntries };
    });

    const writeObjHeader = (id) => {
        offsets[id] = byteOffset;
        pushStr(`${id} 0 obj\n`);
    };

    writeObjHeader(1);
    pushStr("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    writeObjHeader(2);
    pushStr(
        `<< /Type /Pages /Kids [${pageMeta.map((p) => `${p.pageId} 0 R`).join(" ")}] /Count ${pageMeta.length} >>\nendobj\n`
    );

    writeObjHeader(3);
    pushStr("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");

    writeObjHeader(4);
    pushStr("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n");

    for (const pm of pageMeta) {
        const xObjDict =
            pm.imgEntries.length > 0
                ? `/XObject << ${pm.imgEntries.map((im) => `${im.key} ${im.objId} 0 R`).join(" ")} >>`
                : "";

        writeObjHeader(pm.pageId);
        pushStr(
            `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> ${xObjDict} >> /Contents ${pm.contentId} 0 R >>\nendobj\n`
        );

        const streamStr = pm.page.commands.join("\n");
        const streamBytes = encoder.encode(streamStr);
        writeObjHeader(pm.contentId);
        pushStr(`<< /Length ${streamBytes.length} >>\nstream\n`);
        pushBytes(streamBytes);
        pushStr("\nendstream\nendobj\n");

        for (const im of pm.imgEntries) {
            writeObjHeader(im.objId);
            pushStr(
                `<< /Type /XObject /Subtype /Image /Width ${im.pixelWidth} /Height ${im.pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`
            );
            pushBytes(im.bytes);
            pushStr("\nendstream\nendobj\n");
        }
    }

    const xrefOffset = byteOffset;
    const totalObjects = nextId;
    pushStr(`xref\n0 ${totalObjects}\n`);
    pushStr("0000000000 65535 f \n");
    for (let id = 1; id < totalObjects; id++) {
        pushStr(`${String(offsets[id] || 0).padStart(10, "0")} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjects} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

    return new Blob(chunks, { type: "application/pdf" });
}

export default function ComponentShowcase({ labPath = "/components" }) {
    const catalogComponents = useMemo(() => buildCatalogList(), []);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [presets, setPresets] = useState(() => getAllComponentPresets());
    const [activePresetMap, setActivePresetMap] = useState(() => getActivePresetMap());
    const [previewSearchMap, setPreviewSearchMap] = useState({});
    const [isExportingPdf, setIsExportingPdf] = useState(false);
    const previewNodeMapRef = useRef(new Map());

    useEffect(() => {
        const refreshFromStorage = () => {
            setPresets(getAllComponentPresets());
            setActivePresetMap(getActivePresetMap());
        };
        window.addEventListener("storage", refreshFromStorage);
        return () => window.removeEventListener("storage", refreshFromStorage);
    }, []);

    const categoryTabs = useMemo(
        () => ["All", ...new Set(catalogComponents.map((item) => item.category))],
        [catalogComponents]
    );

    const categoryMenuItems = useMemo(
        () => categoryTabs.map((cat) => ({ key: cat, label: cat })),
        [categoryTabs]
    );

    const activeCategoryIndex = useMemo(() => {
        const idx = categoryTabs.indexOf(selectedCategory);
        return idx >= 0 ? idx : 0;
    }, [categoryTabs, selectedCategory]);

    const visibleComponents = useMemo(() => {
        if (selectedCategory === "All") return catalogComponents;
        return catalogComponents.filter((item) => item.category === selectedCategory);
    }, [catalogComponents, selectedCategory]);

    const { smallComponents, mediumComponents, largeComponents } = useMemo(() => {
        const small = [];
        const medium = [];
        const large = [];
        for (const comp of visibleComponents) {
            const tier = getComponentSizeTier(comp.name);
            if (tier === "large") {
                large.push(comp);
            } else if (tier === "medium") {
                medium.push(comp);
            } else {
                small.push(comp);
            }
        }
        return {
            smallComponents: small,
            mediumComponents: medium,
            largeComponents: large,
        };
    }, [visibleComponents]);

    const baseDefaults = useMemo(() => createShowcaseDefaultSettings(), []);

    const getComponentPresets = (componentName) =>
        presets.filter((preset) => preset.componentName === componentName);

    const handleSetDefaultPreset = (componentName, presetId) => {
        const nextMap = setActiveComponentPreset(componentName, presetId);
        setActivePresetMap({ ...nextMap });
    };

    const handleDeletePreset = (presetId) => {
        const nextList = deleteComponentPreset(presetId);
        setPresets(nextList);
        setActivePresetMap({ ...getActivePresetMap() });
    };

    const handleOpenInLab = (componentName, presetId = null, mode = "edit") => {
        const query = new URLSearchParams();
        if (componentName) query.set("component", componentName);
        if (presetId && mode !== "new") query.set("presetId", presetId);
        if (mode === "new") query.set("newPreset", "1");
        const searchStr = query.toString();
        router.visit(searchStr ? `${labPath}?${searchStr}` : labPath);
    };

    const handleExportPdf = async () => {
        if (isExportingPdf) return;
        setIsExportingPdf(true);

        try {
            const latestPresets = getAllComponentPresets();
            const latestActiveMap = getActivePresetMap();
            const capturedImages = await capturePreviewImages(previewNodeMapRef.current);

            const byCategory = new Map();
            for (const comp of visibleComponents) {
                const compPresets = latestPresets.filter(
                    (preset) => preset.componentName === comp.name
                );
                const activeId = latestActiveMap[comp.name];

                const defaultPreset = activeId
                    ? compPresets.find((p) => p.id === activeId) || compPresets[0] || null
                    : compPresets[0] || null;

                const extraPresets = defaultPreset
                    ? compPresets.filter((p) => p.id !== defaultPreset.id)
                    : [];

                const variants = [
                    {
                        previewKey: `${comp.name}::default`,
                        isDefault: true,
                        label: defaultPreset ? defaultPreset.name : "Base Default",
                        propEntries: getComponentSpecificProps(
                            comp.name,
                            defaultPreset?.props || {},
                            baseDefaults
                        ),
                    },
                    ...extraPresets.map((preset) => ({
                        previewKey: `${comp.name}::preset::${preset.id}`,
                        isDefault: false,
                        label: preset.name,
                        propEntries: getComponentSpecificProps(
                            comp.name,
                            preset.props || {},
                            baseDefaults
                        ),
                    })),
                ];

                const itemRecord = {
                    name: comp.name,
                    category: comp.category,
                    variants,
                };

                if (!byCategory.has(comp.category)) {
                    byCategory.set(comp.category, []);
                }
                byCategory.get(comp.category).push(itemRecord);
            }

            const groupedSections = Array.from(byCategory.entries()).map(([category, items]) => ({
                category,
                items,
            }));

            const categorySlug = selectedCategory.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            const pdfBlob = buildStructuredPdfBlob({
                selectedCategory,
                groupedSections,
                capturedImages,
            });
            downloadBlobFile(pdfBlob, `component-showcase-${categorySlug}.pdf`);
        } catch (err) {
            console.error("Gagal membuat PDF showcase:", err);
        } finally {
            setIsExportingPdf(false);
        }
    };

    const renderComponentItem = (comp) => {
        const compPresets = getComponentPresets(comp.name);
        const activeId = activePresetMap[comp.name];

        const defaultPreset = activeId
            ? compPresets.find((p) => p.id === activeId) || compPresets[0] || null
            : compPresets[0] || null;

        const extraPresets = defaultPreset
            ? compPresets.filter((p) => p.id !== defaultPreset.id)
            : [];

        const defaultSettings = {
            ...baseDefaults,
            ...(defaultPreset?.props || {}),
        };

        const defaultPreviewKey = `${comp.name}::default`;

        return (
            <div key={comp.name} className="relative z-20 flex min-w-0 flex-col gap-3 overflow-visible">
                <div className="flex min-w-0 items-center justify-between gap-2">
                    <Typography
                        variant="h3"
                        size={16}
                        weight="semibold"
                        color="black"
                        highlight
                        highlightColor="#fff000"
                        className="truncate"
                    >
                        {comp.name}
                    </Typography>

                    <Button
                        width="auto"
                        size={28}
                        radius={8}
                        variant="outlined"
                        color="default"
                        onClick={() => handleOpenInLab(comp.name, null, "new")}
                    >
                        <Icon name="add" size={12} color="currentColor" />
                        <span>Preset</span>
                    </Button>
                </div>

                <div className="relative z-30 flex min-w-0 flex-col gap-1.5 overflow-visible">
                    <div className="flex min-w-0 items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <div className="flex min-w-0 items-center gap-1.5">
                            <Badge
                                label="Default"
                                size="xs"
                                variant="soft"
                                color="green"
                            />
                            <span className="truncate font-medium text-neutral-700 dark:text-neutral-200">
                                {defaultPreset ? defaultPreset.name : "Base Configuration"}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => handleOpenInLab(comp.name, defaultPreset?.id || null, "edit")}
                            className="inline-flex shrink-0 items-center gap-1 text-[11px] text-neutral-500 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                        >
                            <span>Edit</span>
                            <Icon name="arrowUpRight" size={11} color="currentColor" />
                        </button>
                    </div>

                    <div
                        ref={(el) => {
                            if (el) {
                                previewNodeMapRef.current.set(defaultPreviewKey, el);
                            } else {
                                previewNodeMapRef.current.delete(defaultPreviewKey);
                            }
                        }}
                        className="relative z-30 flex w-full min-w-0 items-center justify-start overflow-visible py-1"
                    >
                        <ComponentPreview
                            name={comp.name}
                            category={comp.category}
                            settings={defaultSettings}
                            previewSearch={previewSearchMap[comp.name] || ""}
                            setPreviewSearch={(val) =>
                                setPreviewSearchMap((prev) => ({ ...prev, [comp.name]: val }))
                            }
                            updateSetting={() => {}}
                        />
                    </div>
                </div>

                {extraPresets.map((preset) => {
                    const presetSettings = {
                        ...baseDefaults,
                        ...(preset.props || {}),
                    };

                    const isCustomPreset = preset.id
                        && !preset.id.startsWith("preset-button-")
                        && !preset.id.startsWith("preset-badge-")
                        && !preset.id.startsWith("preset-card-")
                        && !preset.id.startsWith("preset-dropdown-")
                        && !preset.id.startsWith("preset-slider-");

                    const presetPreviewKey = `${comp.name}::preset::${preset.id}`;

                    return (
                        <div key={preset.id} className="relative z-30 flex min-w-0 flex-col gap-1.5 overflow-visible border-t border-neutral-200/70 pt-2.5 dark:border-white/[0.07]">
                            <div className="flex min-w-0 items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                                <span className="truncate">{preset.name}</span>
                                <div className="flex shrink-0 items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => handleSetDefaultPreset(comp.name, preset.id)}
                                        className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600 transition hover:border-lime-500/50 hover:bg-lime-500/10 hover:text-lime-700 dark:border-white/10 dark:text-neutral-300 dark:hover:text-lime-300"
                                        title={`Jadikan "${preset.name}" sebagai Default`}
                                    >
                                        <span>Set Default</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleOpenInLab(comp.name, preset.id, "edit")}
                                        className="inline-flex items-center gap-1 text-[11px] text-neutral-500 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                                    >
                                        <span>Edit</span>
                                        <Icon name="arrowUpRight" size={11} color="currentColor" />
                                    </button>
                                    {isCustomPreset && (
                                        <button
                                            type="button"
                                            onClick={() => handleDeletePreset(preset.id)}
                                            className="inline-flex items-center text-[11px] text-neutral-500 transition hover:text-red-500 dark:text-neutral-400"
                                            aria-label={`Hapus preset ${preset.name}`}
                                        >
                                            <Icon name="delete" size={11} color="currentColor" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div
                                ref={(el) => {
                                    if (el) {
                                        previewNodeMapRef.current.set(presetPreviewKey, el);
                                    } else {
                                        previewNodeMapRef.current.delete(presetPreviewKey);
                                    }
                                }}
                                className="relative z-30 flex w-full min-w-0 items-center justify-start overflow-visible py-1"
                            >
                                <ComponentPreview
                                    name={comp.name}
                                    category={comp.category}
                                    settings={presetSettings}
                                    previewSearch={previewSearchMap[`${comp.name}-${preset.id}`] || ""}
                                    setPreviewSearch={(val) =>
                                        setPreviewSearchMap((prev) => ({
                                            ...prev,
                                            [`${comp.name}-${preset.id}`]: val,
                                        }))
                                    }
                                    updateSetting={() => {}}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <Section
            spacing={48}
            container
            containerSize={1280}
            containerPadding={28}
            variant="transparent"
            overflow="visible"
            className="relative z-20 overflow-visible !bg-transparent"
            contentClassName="relative z-20 !gap-10 min-w-0 w-full overflow-visible"
        >
            <header className="space-y-6">
                <div className="flex flex-col items-center justify-center gap-1 text-center">
                    <Typography variant="overline" size={12} color="muted" className="tracking-widest">
                        UI
                    </Typography>
                    <Typography variant="h1" as="h1" size={36} weight="semibold" className="tracking-tight">
                        Component Showcase
                    </Typography>
                </div>

                <Divider
                    mode="line"
                    orientation="horizontal"
                    lineStyle="solid"
                    color="#fff000"
                    thickness={5}
                    label="Web Design Elements"
                    labelAlign="center"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Menu
                        animation="gooey"
                        variant="unstyled"
                        color="auto"
                        size={34}
                        indicatorRadius={10}
                        items={categoryMenuItems}
                        activeIndex={activeCategoryIndex}
                        className="flex-wrap [&_.gooey-nav\_\_list]:!flex-wrap"
                        onChange={(idx) => {
                            const nextCat = categoryTabs[idx];
                            if (nextCat) setSelectedCategory(nextCat);
                        }}
                    />

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            width="auto"
                            size={34}
                            radius={10}
                            variant="outlined"
                            color="default"
                            disabled={isExportingPdf}
                            onClick={handleExportPdf}
                        >
                            <Icon name="download" size={13} color="currentColor" />
                            <span>{isExportingPdf ? "Membuat PDF..." : "Export PDF"}</span>
                        </Button>

                        <Button
                            width="auto"
                            size={34}
                            radius={10}
                            variant="outlined"
                            color="default"
                            onClick={() => router.visit(labPath)}
                        >
                            <Icon name="arrowLeft" size={13} color="currentColor" />
                            <span>Kembali ke Component Lab</span>
                        </Button>
                    </div>
                </div>
            </header>

            {smallComponents.length > 0 && (
                <Grid
                    mode="fixed"
                    columns={3}
                    columnGap={32}
                    rowGap={40}
                    align="start"
                    className="relative z-20 !grid-cols-1 md:!grid-cols-2 lg:!grid-cols-3 overflow-visible"
                >
                    {smallComponents.map(renderComponentItem)}
                </Grid>
            )}

            {mediumComponents.length > 0 && (
                <Grid
                    mode="fixed"
                    columns={2}
                    columnGap={32}
                    rowGap={40}
                    align="start"
                    className="relative z-20 !grid-cols-1 md:!grid-cols-2 overflow-visible"
                >
                    {mediumComponents.map(renderComponentItem)}
                </Grid>
            )}

            {largeComponents.length > 0 && (
                <Grid
                    mode="fixed"
                    columns={1}
                    rowGap={48}
                    align="start"
                    className="relative z-20 overflow-visible"
                >
                    {largeComponents.map(renderComponentItem)}
                </Grid>
            )}
        </Section>
    );
}

ComponentShowcase.layout = (page) => <PortfolioLayout>{page}</PortfolioLayout>;
