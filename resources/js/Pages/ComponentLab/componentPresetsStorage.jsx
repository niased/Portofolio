const STORAGE_KEY = "portfolio.component_lab.presets.v1";
const ACTIVE_DEFAULT_KEY = "portfolio.component_lab.active_defaults.v1";

export const BUILTIN_COMPONENT_PRESETS = [
    {
        id: "preset-button-primary",
        componentName: "Button",
        category: "Dasar",
        name: "Primary Solid",
        description: "Tombol utama standar dengan sudut membulat",
        props: {
            buttonLabel: "Get started",
            buttonVariant: "filled",
            buttonColor: "auto",
            buttonSize: 38,
            buttonRadius: 10,
        },
        touchedKeys: ["buttonLabel", "buttonVariant", "buttonColor", "buttonSize", "buttonRadius"],
    },
    {
        id: "preset-button-neon-outline",
        componentName: "Button",
        category: "Dasar",
        name: "Outlined Pill",
        description: "Tombol outline berbentuk kapsul untuk aksi sekunder",
        props: {
            buttonLabel: "Explore Docs",
            buttonVariant: "outlined",
            buttonColor: "lime",
            buttonSize: 38,
            buttonRadius: 9999,
        },
        touchedKeys: ["buttonLabel", "buttonVariant", "buttonColor", "buttonSize", "buttonRadius"],
    },
    {
        id: "preset-badge-status",
        componentName: "Badge",
        category: "Dasar",
        name: "Active Status",
        description: "Badge status dengan titik indikator menyala",
        props: {
            badgeLabel: "Operational",
            badgeVariant: "soft",
            badgeColor: "green",
            badgeDot: true,
            badgePulse: true,
        },
        touchedKeys: ["badgeLabel", "badgeVariant", "badgeColor", "badgeDot", "badgePulse"],
    },
    {
        id: "preset-card-glass",
        componentName: "CustomCard",
        category: "Dasar",
        name: "Glass Surface",
        description: "Kartu kaca semi-transparan dengan sudut halus",
        props: {
            cardTitle: "Analytics Overview",
            cardSubtitle: "Real-time metrics & telemetry",
            cardVariant: "glass",
            cardRadius: 16,
            cardPadding: 20,
        },
        touchedKeys: ["cardTitle", "cardSubtitle", "cardVariant", "cardRadius", "cardPadding"],
    },
    {
        id: "preset-dropdown-filter",
        componentName: "HybridDropdown",
        category: "Inputs",
        name: "Filter Menu",
        description: "Dropdown pencarian dan filter kompak",
        props: {
            dropdownMode: "menu",
            dropdownVariant: "default",
            dropdownSize: 36,
            dropdownRadius: 10,
        },
        touchedKeys: ["dropdownMode", "dropdownVariant", "dropdownSize", "dropdownRadius"],
    },
    {
        id: "preset-slider-accent",
        componentName: "Slider",
        category: "Inputs",
        name: "Range Control",
        description: "Slider nilai dengan label aktif",
        props: {
            sliderShowValue: true,
            sliderShowMinMax: true,
        },
        touchedKeys: ["sliderShowValue", "sliderShowMinMax"],
    },
];

function readCustomPresets() {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeCustomPresets(list) {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
        // Abaikan jika storage penuh
    }
}

export function getActivePresetMap() {
    if (typeof window === "undefined") return {};
    try {
        const raw = window.localStorage.getItem(ACTIVE_DEFAULT_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
}

export function setActiveComponentPreset(componentName, presetId) {
    if (typeof window === "undefined" || !componentName) return {};
    const current = getActivePresetMap();
    const next = { ...current, [componentName]: presetId };
    try {
        window.localStorage.setItem(ACTIVE_DEFAULT_KEY, JSON.stringify(next));
    } catch {
        // Abaikan
    }
    return next;
}

export function getAllComponentPresets() {
    const custom = readCustomPresets();
    const customById = new Map(custom.map((item) => [item.id, item]));
    const mergedBuiltins = BUILTIN_COMPONENT_PRESETS.map((builtin) =>
        customById.has(builtin.id) ? { ...builtin, ...customById.get(builtin.id) } : builtin
    );
    const builtinIds = new Set(BUILTIN_COMPONENT_PRESETS.map((item) => item.id));
    const extraCustom = custom.filter((item) => !builtinIds.has(item.id));
    return [...extraCustom, ...mergedBuiltins];
}

export function saveComponentPreset({
    id = null,
    componentName,
    category,
    name,
    description = "",
    props,
    touchedKeys = [],
    setAsDefault = false,
}) {
    const existing = readCustomPresets();
    const targetId = id || `preset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const existingItem = existing.find((item) => item.id === targetId);
    const nowIso = new Date().toISOString();

    const record = {
        id: targetId,
        componentName,
        category,
        name: name.trim() || `${componentName} Preset`,
        description: description.trim(),
        props: { ...(props || {}) },
        touchedKeys: Array.isArray(touchedKeys) ? [...touchedKeys] : [],
        createdAt: existingItem?.createdAt || nowIso,
        updatedAt: nowIso,
    };

    const nextList = existingItem
        ? existing.map((item) => (item.id === targetId ? record : item))
        : [record, ...existing];

    writeCustomPresets(nextList);

    if (setAsDefault) {
        setActiveComponentPreset(componentName, record.id);
    }

    return record;
}

export function deleteComponentPreset(presetId) {
    const existing = readCustomPresets();
    const next = existing.filter((item) => item.id !== presetId);
    writeCustomPresets(next);
    return getAllComponentPresets();
}
