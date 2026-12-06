// Mapping prefix key di state `settings` untuk setiap komponen
const COMPONENT_PREFIXES = {
    Button: ["button"],
    CustomCard: ["card"],
    Typography: ["typography"],
    Icon: ["icon"],
    Badge: ["badge"],
    Tooltip: ["tooltip"],
    Modal: ["modal"],
    Input: ["input"],
    Search: ["search"],
    HybridDropdown: ["dropdown"],
    Checkbox: ["checkbox"],
    Slider: ["slider"],
    Loading: ["loading"],
    Skeleton: ["skeleton"],
    EmptyState: ["emptyState", "empty"],
    Notifikasi: ["notification"],
    Tabel: ["table"],
    TabelPivot: ["pivot", "tableHeader", "tableRow", "tableStripedRow", "tableHover", "tableBorder", "tableBody"],
    Filter: ["filter"],
    Pagination: ["pagination"],
    Chart: ["chart"],
    Toolbar: ["toolbar"],
    Map: ["map"],
    Layout: ["layout"],
    Grid: ["grid"],
    Divider: ["divider"],
    Sidebar: ["sidebar"],
    Navbar: ["navbar"],
    Menu: ["menu"],
    Breadcrumb: ["breadcrumb"],
    Burger: ["burger"],
};

// Nama tag JSX asli jika berbeda dari nama di dropdown ComponentLab
const COMPONENT_TAG_NAMES = {
    Notifikasi: "Toast",
};

// Key internal khusus simulasi preview yang bukan props asli komponen
const INTERNAL_PREVIEW_ONLY_KEYS = new Set([
    "mapDataCount",
    "mapPickTarget",
    "tableDataCount",
    "filterCount",
    "tooltipGroupDemo",
    "skeletonAutoColor",
    "emptyStateShowAction",
    "emptyStateActionLabel",
    "emptyStateShowSecondaryAction",
    "emptyStateSecondaryActionLabel",
    "notificationShowAction",
    "notificationActionLabel",
    "layoutItemCount",
    "layoutUseSection",
    "layoutUseContainer",
    "gridItemCount",
    "gridSplitGap",
    "gridHighlightSpan",
    "menuWithDropdown",
    "menuCardShowCta",
    "breadcrumbLevels",
    "breadcrumbCurrentLabel",
    "burgerWithBox",
]);

// Override nama prop khusus jika nama prop asli tidak sekadar membuang prefix
const PROP_NAME_OVERRIDES = {
    Map: {
        mapStyle: "mapStyle",
        mapMarkerShape: "markerShape",
        mapCenter: "center",
        mapZoom: "zoom",
        mapHeight: "height",
    },
    Notifikasi: {
        notificationColor: "accentColor",
    },
    TabelPivot: {
        tableHeaderVariant: "headerVariant",
        tableHeaderColor: "headerColor",
        tableHeaderGradientTo: "headerGradientTo",
        tableHeaderTextColor: "headerTextColor",
        tableRowColor: "rowColor",
        tableStripedRowColor: "stripedRowColor",
        tableHoverColor: "hoverColor",
        tableBorderColor: "borderColor",
        tableBodyTextColor: "bodyTextColor",
    },
    Navbar: {
        navbarActiveItem: "activeHref",
    },
};

function toPropName(componentName, settingKey) {
    const customMap = PROP_NAME_OVERRIDES[componentName];
    if (customMap && customMap[settingKey]) {
        return customMap[settingKey];
    }

    const prefixes = COMPONENT_PREFIXES[componentName] ?? [];
    for (const prefix of prefixes) {
        if (settingKey.startsWith(prefix) && settingKey.length > prefix.length) {
            const remainder = settingKey.slice(prefix.length);
            return remainder.charAt(0).toLowerCase() + remainder.slice(1);
        }
    }

    return settingKey;
}

function isEqualValue(a, b) {
    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every((item, idx) => item === b[idx]);
    }
    return a === b;
}

export function formatJsxPropValue(value) {
    if (typeof value === "string") return `"${value.replace(/"/g, '\\"')}"`;
    if (typeof value === "number" || typeof value === "boolean") return `{${value}}`;
    if (value === null) return "{null}";
    if (value === undefined) return "{undefined}";
    return `{${JSON.stringify(value)}}`;
}

export function formatColonPropValue(value) {
    if (typeof value === "string") return `"${value.replace(/"/g, '\\"')}"`;
    if (typeof value === "number" || typeof value === "boolean") return `${value}`;
    if (value === null) return "null";
    if (value === undefined) return "undefined";
    return JSON.stringify(value);
}

export function formatPropEntryDisplay(item, syntax = "=") {
    if (syntax === ":") {
        if (item.isRawJsx) {
            return `${item.propName}: ${item.value}`;
        }
        return `${item.propName}: ${formatColonPropValue(item.value)}`;
    }

    if (item.isRawJsx) {
        return `${item.propName}={${item.value}}`;
    }
    if (typeof item.value === "boolean") {
        return item.value ? item.propName : `${item.propName}={false}`;
    }
    return `${item.propName}=${formatJsxPropValue(item.value)}`;
}

export function extractComponentProps(selectedComponent, settings, defaultSettings) {
    const prefixes = COMPONENT_PREFIXES[selectedComponent] ?? [];
    const entries = [];

    Object.entries(settings).forEach(([key, value]) => {
        if (INTERNAL_PREVIEW_ONLY_KEYS.has(key)) return;
        const belongsToComponent = prefixes.some((prefix) => key.startsWith(prefix));
        if (!belongsToComponent) return;

        // Khusus Skeleton jika auto theme color aktif
        if (selectedComponent === "Skeleton" && key === "skeletonColor" && settings.skeletonAutoColor) {
            value = "auto";
        }

        const defaultValue = defaultSettings?.[key];
        const isModified = !isEqualValue(value, defaultValue);
        const propName = toPropName(selectedComponent, key);

        entries.push({
            settingKey: key,
            propName,
            value,
            defaultValue,
            type: Array.isArray(value) ? "array" : value === null ? "null" : typeof value,
            isModified,
        });
    });

    // Prop ReactNode dinamis untuk EmptyState
    if (selectedComponent === "EmptyState" && settings.emptyStateShowAction) {
        entries.push({
            settingKey: "emptyStateShowAction",
            propName: "action",
            value: `<Button>${settings.emptyStateActionLabel || "Coba lagi"}</Button>`,
            defaultValue: null,
            type: "ReactNode",
            isModified: true,
            isRawJsx: true,
        });
    }

    if (selectedComponent === "EmptyState" && settings.emptyStateShowSecondaryAction) {
        entries.push({
            settingKey: "emptyStateShowSecondaryAction",
            propName: "secondaryAction",
            value: `<Button variant="outline">${settings.emptyStateSecondaryActionLabel || "Reset filter"}</Button>`,
            defaultValue: null,
            type: "ReactNode",
            isModified: true,
            isRawJsx: true,
        });
    }

    // Prop ReactNode dinamis untuk Notifikasi / Toast
    if (selectedComponent === "Notifikasi" && settings.notificationShowAction) {
        entries.push({
            settingKey: "notificationShowAction",
            propName: "action",
            value: `<Button size="xs">${settings.notificationActionLabel || "Lihat detail"}</Button>`,
            defaultValue: null,
            type: "ReactNode",
            isModified: true,
            isRawJsx: true,
        });
    }

    return entries;
}

export function generateComponentJsx(
    selectedComponent,
    propEntries,
    { onlyModified = true, propSyntax = "=" } = {}
) {
    const tagName = COMPONENT_TAG_NAMES[selectedComponent] || selectedComponent;
    const filtered = onlyModified
        ? propEntries.filter((item) => item.isModified)
        : propEntries.filter((item) => item.value !== "" && item.value !== null && item.value !== undefined);

    if (propSyntax === ":") {
        if (filtered.length === 0) {
            return `{\n  // ${tagName}\n}`;
        }

        const formattedEntries = filtered.map((item) => {
            if (item.isRawJsx) {
                return `  ${item.propName}: ${item.value},`;
            }
            return `  ${item.propName}: ${formatColonPropValue(item.value)},`;
        });

        return `{\n${formattedEntries.join("\n")}\n}`;
    }

    if (filtered.length === 0) {
        return `<${tagName} />`;
    }

    const formattedProps = filtered.map((item) => {
        if (item.isRawJsx) {
            return `    ${item.propName}={${item.value}}`;
        }
        if (typeof item.value === "boolean") {
            return item.value ? `    ${item.propName}` : `    ${item.propName}={false}`;
        }
        return `    ${item.propName}=${formatJsxPropValue(item.value)}`;
    });

    return `<${tagName}\n${formattedProps.join("\n")}\n/>`;
}
