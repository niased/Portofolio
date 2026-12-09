import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { router } from "@inertiajs/react";
import PortfolioLayout from "@/Layouts/PortfolioLayout";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";
import Button from "@/components/gabungan/dasar/Button";
import Badge from "@/components/gabungan/dasar/Badge";
import HybridDropdown from "@/components/gabungan/inputs/HybridDropdown";
import { Section } from "@/components/gabungan/layouts/Layout";
import Toast from "@/components/gabungan/feedback/Notifikasi";
import { componentGroups, allComponents, createDefaultSettings } from "./previews";
import ComponentPreview from "./ComponentLabPreview";
import ComponentPropsView from "./ComponentLabPropsView";
import { extractComponentProps, generateComponentJsx } from "./ComponentLabPropsGenerator";
import { ComponentCustomizePanel, AdvancedCustomizePanel, hasAdvancedCustomize } from "./ComponentLabControl";
import ComponentLabSaveModal from "./ComponentLabSaveModal.jsx";
import {
    getAllComponentPresets,
    getActivePresetMap,
    saveComponentPreset,
} from "./componentPresetsStorage.jsx";

const DASAR_CATEGORY = "Dasar";
const DATA_CATEGORY = "Data & Visualisasi";
const LAYOUT_CATEGORY = "Layout & Navigasi";

const MODAL_DEFAULTS = {
    modalMode: "standard",
    modalConfirmPreset: "danger",
    modalTitle: "Konfigurasi Sistem Modal",
    modalDescription: "Modal responsif dengan ukuran numerik dan tema gelap/terang otomatis.",
    modalVariant: "auto",
    modalColor: "auto",
    modalCustomColor: "",
    modalSize: 560,
    modalShape: "default",
    modalRadius: 16,
    modalPlacement: "center",
    modalDensity: "comfortable",
    modalLockBackdropClose: true,
    modalEyebrow: "KOMPONEN DASAR",
    modalBadge: "Baru",
    modalShowHeaderIcon: true,
    modalHeaderIcon: "settings",
    modalShowCloseButton: true,
    modalShowFooter: true,
    modalFooterAlign: "end",
    modalOverlay: "default",
    modalLayoutDivider: "visible",
    modalBodyLayout: "default",
    modalGradientDirection: "br",
    modalEffect: "none",
    modalEffectColor: "#3B82F6",
    modalEffectOpacity: 0.28,
    modalEffectOffsetX: 0,
    modalEffectOffsetY: 12,
    modalEffectBlur: 28,
    modalEffectSpread: 0,
    modalBorderEnabled: false,
    modalBorderColor: "#D4D4D8",
    modalBorderWidth: 2,
    modalBorderStyle: "solid",
    modalStack: false,
    modalStackShape: "default",
    modalStackFlipHorizontal: false,
    modalStackFlipVertical: false,
    modalStackColor: "",
    modalStackBorderColor: "",
    modalStackBorderWidth: 1,
    modalStackDepth: 2,
    modalStackOffset: 6,
    modalStackRotate: 0,
    modalStackTranslateX: 0,
    modalStackTranslateY: 0,
    modalStackOpacity: 0.85,
    modalCornerFrame: false,
    modalFrameStyle: "bracket",
    modalFrameLine: true,
    modalFramePositions: ["top-left", "top-right", "bottom-left", "bottom-right"],
    modalFrameMarker: "none",
    modalFrameIcon: "star",
    modalFrameColor: "#22D3EE",
    modalFrameSize: 16,
    modalFrameThickness: 2,
    modalFrameOffset: 0,
    modalFrameLineLength: 14,
    modalFlipHorizontal: false,
    modalFlipVertical: false,
};

const TOOLBAR_DEFAULTS = {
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
};

const MAP_DEFAULTS = {
    mapStyle: "dark",
    mapMarkerShape: "dot",
    mapCenter: "java",
    mapZoom: 6,
    mapHeight: 460,
    mapDataCount: 17,
    mapRouteOrigin: "-6.17540, 106.82720",
    mapRouteDestination: "-6.91750, 107.61910",
    mapPickTarget: null,
    mapSnapRouteToRoad: true,
    mapShowMarkers: true,
    mapShowPopups: true,
    mapShowRoute: true,
    mapShowTrackWaypoints: true,
    mapRouteColor: "#2563eb",
    mapRouteWidth: 4,
    mapEnableClustering: true,
    mapShowNavigationControl: true,
    mapShowCompassControl: true,
    mapShowCurrentLocationControl: true,
    mapShowTrackingMenu: true,
    mapShowAttribution: true,
    mapShowStyleControl: true,
    mapShowResetControl: true,
    mapShowClusterControl: true,
    mapShowStatusFilter: true,
    mapShowNoLocationCount: true,
    mapFitBoundsOnDataChange: false,
    mapEnableTrackingPlayback: true,
    mapFollowTracker: false,
};

const MENU_DEFAULTS = {
    menuAnimation: "gooey",
    menuVariant: "glass",
    menuColor: "auto",
    menuSurfaceColor: "auto",
    menuTheme: "auto",
    menuSize: 38,
    menuRadius: 48,
    menuIndicatorRadius: 48,
    menuBorderEnabled: false,
    menuEffect: "none",
    menuShowIcons: false,
    menuHoverEffect: true,
    menuWithDropdown: false,
    menuLayer: "normal",
    menuAnimationTime: 600,
    menuParticleCount: 15,
    menuTimeVariance: 300,
    menuSpread: 56,
    menuGooeyness: 0.5,
    menuWobble: 0.5,
    menuPillHoverEffect: "fill",
    menuPillIndicator: "dot",
    menuPillItemStyle: "default",
    menuPillBounce: 0.3,
    menuPillStretch: 0.5,
    menuCardDisplayMode: "expand",
    menuCardTriggerStyle: "burger-label",
    menuCardMenuText: "Menu",
    menuCardOpenOn: "click",
    menuCardEffect: "rise",
    menuCardStagger: 0.12,
    menuCardBounce: 0.2,
    menuCardSpeed: 1,
    menuCardHeight: 168,
};

const SCROLLDOWN_DEFAULTS = {
    scrollDownThreshold: 24,
    scrollDownHeight: 420,
    scrollDownShowNavbar: true,
    scrollDownShowFloatingNavbar: true,
    scrollDownShowFooter: true,
    scrollDownNavbarTitle: "Portfolio Workspace",
    scrollDownFloatingLabel: "Quick Jump · Scroll Active",
    scrollDownItemCount: 6,
};

const createComponentLabSettings = () => ({
    ...MODAL_DEFAULTS,
    ...MENU_DEFAULTS,
    ...SCROLLDOWN_DEFAULTS,
    ...createDefaultSettings(),
    ...TOOLBAR_DEFAULTS,
    ...MAP_DEFAULTS,
});

function isSameSettingValue(a, b) {
    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every((item, idx) => item === b[idx]);
    }
    return a === b;
}

const REMOVED_COMPONENTS = new Set(["AppShell", "AppShale"]);
const LOCAL_DASAR_COMPONENTS = ["Modal"];
const LOCAL_DATA_COMPONENTS = ["Toolbar", "Map"];
const LOCAL_LAYOUT_COMPONENTS = ["Menu", "ScrollDown"];
const LOCAL_COMPONENT_NAMES = [...LOCAL_DASAR_COMPONENTS, ...LOCAL_DATA_COMPONENTS, ...LOCAL_LAYOUT_COMPONENTS];

const resolvedLayoutCategoryTitle =
    componentGroups.find((group) => group.items?.includes("Navbar") || group.items?.includes("Layout"))?.title
    || LAYOUT_CATEGORY;

const componentGroupsForLab = (() => {
    const hasDasarGroup = componentGroups.some((group) => group.title === DASAR_CATEGORY);
    const hasDataGroup = componentGroups.some((group) => group.title === DATA_CATEGORY);
    const hasLayoutGroup = componentGroups.some((group) => group.title === resolvedLayoutCategoryTitle);

    let groups = componentGroups.map((group) => {
        const cleanItems = (group.items ?? []).filter((item) => !REMOVED_COMPONENTS.has(item));
        if (group.title === DASAR_CATEGORY) {
            return { ...group, items: [...new Set([...cleanItems, ...LOCAL_DASAR_COMPONENTS])] };
        }
        if (group.title === DATA_CATEGORY) {
            return { ...group, items: [...new Set([...cleanItems, ...LOCAL_DATA_COMPONENTS])] };
        }
        if (group.title === resolvedLayoutCategoryTitle) {
            return { ...group, items: [...new Set([...cleanItems, ...LOCAL_LAYOUT_COMPONENTS])] };
        }
        return { ...group, items: cleanItems };
    });

    if (!hasDasarGroup) groups = [{ title: DASAR_CATEGORY, items: LOCAL_DASAR_COMPONENTS }, ...groups];
    if (!hasDataGroup) groups = [...groups, { title: DATA_CATEGORY, items: LOCAL_DATA_COMPONENTS }];
    if (!hasLayoutGroup) groups = [...groups, { title: resolvedLayoutCategoryTitle, items: LOCAL_LAYOUT_COMPONENTS }];
    return groups;
})();

const localComponentInfo = {
    Modal: {
        ...(allComponents.find((item) => item.name === "Modal") ?? {}),
        name: "Modal",
        category: DASAR_CATEGORY,
        description: "Dialog modal responsif (Standard, FormModal, ConfirmModal) dengan ukuran numerik dan tema otomatis.",
    },
    Toolbar: {
        ...(allComponents.find((item) => item.name === "Toolbar") ?? {}),
        name: "Toolbar",
        category: DATA_CATEGORY,
        description: "Universal toolbar untuk tabel, dashboard, laporan, dan halaman data.",
    },
    Map: {
        ...(allComponents.find((item) => item.name === "Map") ?? {}),
        name: "Map",
        category: DATA_CATEGORY,
        description: "Peta interaktif Leaflet dengan marker, clustering, status, popup, dan route tracking.",
    },
    Menu: {
        ...(allComponents.find((item) => item.name === "Menu") ?? {}),
        name: "Menu",
        category: resolvedLayoutCategoryTitle,
        description: "Navigasi interaktif ReactBit (GooeyNav, PillNav, CardNav) dengan bingkai permukaan CustomCard dan ukuran numerik.",
    },
    ScrollDown: {
        ...(allComponents.find((item) => item.name === "ScrollDown") ?? {}),
        name: "ScrollDown",
        category: resolvedLayoutCategoryTitle,
        description: "Wrapper viewport yang memisahkan area scroll konten di bawah navbar dengan floating nav dan footer di dasar dokumen.",
    },
};

const allComponentsForLab = [
    ...allComponents.filter((item) => !REMOVED_COMPONENTS.has(item.name) && !LOCAL_COMPONENT_NAMES.includes(item.name)),
    ...LOCAL_COMPONENT_NAMES.map((name) => localComponentInfo[name]),
];

function ComponentLab({ showcasePath = "/components/showcase" }) {
    const [activeCategory, setActiveCategory] = useState("All components");
    const [selectedComponent, setSelectedComponent] = useState("Button");
    const [previewTab, setPreviewTab] = useState("preview");
    const defaultSettings = useMemo(() => createComponentLabSettings(), []);
    const [settings, setSettings] = useState(createComponentLabSettings);
    const [touchedKeys, setTouchedKeys] = useState(() => new Set());
    const [previewSearch, setPreviewSearch] = useState("");
    const [saveModalOpen, setSaveModalOpen] = useState(false);
    const [savedPresetsCount, setSavedPresetsCount] = useState(() => getAllComponentPresets().length);
    const [editingPreset, setEditingPreset] = useState(null);
    const [editingIsDefault, setEditingIsDefault] = useState(false);
    const [toastState, setToastState] = useState(null);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const params = new URLSearchParams(window.location.search);
        const presetId = params.get("presetId");
        const queryComponent = params.get("component");
        const isNewPreset = params.get("newPreset") === "1";

        if (presetId && !isNewPreset) {
            const matchedPreset = getAllComponentPresets().find((item) => item.id === presetId);
            if (matchedPreset && !REMOVED_COMPONENTS.has(matchedPreset.componentName)) {
                const activeMap = getActivePresetMap();
                const compPresets = getAllComponentPresets().filter(
                    (item) => item.componentName === matchedPreset.componentName
                );
                const resolvedDefaultId = activeMap[matchedPreset.componentName] || compPresets[0]?.id || null;

                setSelectedComponent(matchedPreset.componentName);
                setEditingPreset(matchedPreset);
                setEditingIsDefault(resolvedDefaultId === matchedPreset.id);
                if (matchedPreset.category) {
                    setActiveCategory(matchedPreset.category);
                }
                const baseDefaults = createComponentLabSettings();
                const presetProps = matchedPreset.props || {};
                const explicitlySelectedKeys = Array.isArray(matchedPreset.touchedKeys)
                    ? matchedPreset.touchedKeys
                    : [];
                const changedPresetKeys = Object.keys(presetProps).filter(
                    (key) => !isSameSettingValue(presetProps[key], baseDefaults[key])
                );

                setTouchedKeys(new Set([...explicitlySelectedKeys, ...changedPresetKeys]));
                setSettings({
                    ...baseDefaults,
                    ...presetProps,
                });
                return;
            }
        }

        if (queryComponent && allComponentsForLab.some((item) => item.name === queryComponent)) {
            setSelectedComponent(queryComponent);
            setEditingPreset(null);
            setEditingIsDefault(false);
            setTouchedKeys(new Set());
        }
    }, []);

    const categoryOptions = useMemo(() => [
        { value: "All components", label: "All components" },
        ...componentGroupsForLab.map((group) => ({
            value: group.title,
            label: group.title,
        })),
    ], []);

    const componentOptions = useMemo(() => {
        const available = activeCategory === "All components"
            ? allComponentsForLab.map((item) => item.name)
            : componentGroupsForLab.find((group) => group.title === activeCategory)?.items ?? [];
        return available.map((name) => ({ value: name, label: name }));
    }, [activeCategory]);

    const activeInfo = allComponentsForLab.find((item) => item.name === selectedComponent) ?? allComponentsForLab[0];
    const showAdvancedCustomize = hasAdvancedCustomize(selectedComponent);
    const isPivotComponent = selectedComponent === "TabelPivot";

    const updateSetting = (key, value) => {
        setTouchedKeys((current) => {
            const next = new Set(current);
            next.add(key);
            return next;
        });
        setSettings((current) => ({ ...current, [key]: value }));
    };

    const extractedProps = useMemo(
        () => extractComponentProps(selectedComponent, settings, defaultSettings),
        [selectedComponent, settings, defaultSettings]
    );

    const activeCustomizedEntries = useMemo(
        () => extractedProps.filter((item) => item.isModified || touchedKeys.has(item.settingKey)),
        [extractedProps, touchedKeys]
    );

    const customizedPropsCount = activeCustomizedEntries.length;

    const currentJsxCode = useMemo(
        () => generateComponentJsx(selectedComponent, activeCustomizedEntries, { onlyModified: false }),
        [selectedComponent, activeCustomizedEntries]
    );

    const handleGoShowcase = () => {
        if (typeof window === "undefined") return;
        router.visit(showcasePath);
    };

    const notifyPresetSaved = (title, message) => {
        setToastState({
            id: Date.now(),
            title,
            message,
        });
    };

    const getRelevantTouchedKeys = () => {
        const relevantSettingKeys = new Set(extractedProps.map((item) => item.settingKey));
        return Array.from(touchedKeys).filter((key) => relevantSettingKeys.has(key));
    };

    const handleQuickUpdateEditedPreset = () => {
        if (!editingPreset) return;
        const updated = saveComponentPreset({
            id: editingPreset.id,
            name: editingPreset.name,
            description: editingPreset.description,
            componentName: selectedComponent,
            category: activeInfo.category,
            props: settings,
            touchedKeys: getRelevantTouchedKeys(),
            setAsDefault: editingIsDefault,
        });
        setEditingPreset(updated);
        setSavedPresetsCount(getAllComponentPresets().length);
        notifyPresetSaved(
            "Preset Diperbarui",
            `"${updated.name}" berhasil disimpan.`
        );
    };

    const handleSavePreset = (payload) => {
        const isUpdate = Boolean(payload.id || editingPreset?.id);
        const saved = saveComponentPreset({
            ...payload,
            id: payload.id ?? editingPreset?.id ?? null,
            props: settings,
            touchedKeys: getRelevantTouchedKeys(),
        });
        if (editingPreset) {
            setEditingPreset(saved);
            setEditingIsDefault(Boolean(payload.setAsDefault));
        }
        setSavedPresetsCount(getAllComponentPresets().length);
        notifyPresetSaved(
            isUpdate ? "Preset Diperbarui" : "Preset Tersimpan",
            `"${saved.name}" disimpan ke Showcase.`
        );
    };

    const selectComponent = (name) => {
        if (!name || name === selectedComponent) return;
        setSelectedComponent(name);
        setEditingPreset(null);
        setEditingIsDefault(false);
        setTouchedKeys(new Set());
        setSettings(createComponentLabSettings());
        setPreviewSearch("");
    };

    const selectCategory = (category) => {
        if (!category) return;
        setActiveCategory(category);
        const group = componentGroupsForLab.find((item) => item.title === category);
        if (group?.items?.length && !group.items.includes(selectedComponent)) {
            selectComponent(group.items[0]);
        }
    };

    const resetComponentSettings = () => {
        const defaults = createComponentLabSettings();
        if (selectedComponent === "TabelPivot") {
            const basicPivotKeys = [
                "pivotLevelCount", "pivotAggregate", "pivotHeaderVariant", "pivotRowVariant",
                "pivotZoom", "pivotIndentation", "pivotLabelWidth", "pivotFontSize",
                "pivotCellPaddingX", "pivotCellPaddingY", "pivotRadius",
            ];
            const basicPivotDefaults = Object.fromEntries(basicPivotKeys.map((key) => [key, defaults[key]]));
            setTouchedKeys((current) => {
                const next = new Set(current);
                basicPivotKeys.forEach((k) => next.delete(k));
                return next;
            });
            setSettings((current) => ({ ...current, ...basicPivotDefaults }));
            return;
        }
        const prefixesByComponent = {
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
            EmptyState: ["empty"],
            Notifikasi: ["notification"],
            Tabel: ["table"],
            TabelPivot: ["pivot"],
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
            ScrollDown: ["scrollDown"],
            Breadcrumb: ["breadcrumb"],
            Burger: ["burger"],
        };
        const prefixes = prefixesByComponent[selectedComponent] ?? [];
        const matchedKeys = Object.keys(defaults).filter((key) => prefixes.some((prefix) => key.startsWith(prefix)));
        const componentDefaults = Object.fromEntries(
            matchedKeys.map((key) => [key, defaults[key]])
        );
        setTouchedKeys((current) => {
            const next = new Set(current);
            matchedKeys.forEach((k) => next.delete(k));
            return next;
        });
        setSettings((current) => ({ ...current, ...componentDefaults }));
    };

    const resetAdvancedSettings = () => {
        const defaults = createComponentLabSettings();
        const advancedKeysByComponent = {
            Button: ["buttonBg", "buttonBgProps", "buttonBgOpacity", "buttonAnim", "buttonAnimProps", "buttonAnimOpacity", "buttonEffect", "buttonEffectColor", "buttonEffectOpacity", "buttonEffectOffsetX", "buttonEffectOffsetY", "buttonEffectBlur", "buttonEffectSpread", "buttonGradient", "buttonGradientDirection", "buttonLayer", "buttonAttached", "buttonFlipHorizontal", "buttonFlipVertical", "buttonHover", "buttonSelected", "buttonDisabled", "buttonLoading", "buttonLoadingLabel", "buttonCornerFrame", "buttonFrameStyle", "buttonFrameLine", "buttonFramePositions", "buttonFrameMarker", "buttonFrameIcon", "buttonFrameColor", "buttonFrameSize", "buttonFrameThickness", "buttonFrameOffset", "buttonFrameLineLength"],
            CustomCard: ["cardBg", "cardBgProps", "cardBgOpacity", "cardAnim", "cardAnimProps", "cardAnimOpacity", "cardEffect", "cardEffectColor", "cardEffectOpacity", "cardEffectOffsetX", "cardEffectOffsetY", "cardEffectBlur", "cardEffectSpread", "cardGradientDirection", "cardLayer", "cardFlipHorizontal", "cardFlipVertical", "cardStack", "cardStackShape", "cardStackFlipHorizontal", "cardStackFlipVertical", "cardStackColor", "cardStackBorderColor", "cardStackBorderWidth", "cardStackDepth", "cardStackOffset", "cardStackRotate", "cardStackTranslateX", "cardStackTranslateY", "cardStackOpacity", "cardImageEnabled", "cardImageUrl", "cardImageAlt", "cardImagePosition", "cardImageFit", "cardImageSize", "cardCornerFrame", "cardFrameStyle", "cardFrameLine", "cardFramePositions", "cardFrameMarker", "cardFrameIcon", "cardFrameColor", "cardFrameSize", "cardFrameThickness", "cardFrameOffset", "cardFrameLineLength"],
            Typography: ["typographyLeading", "typographyTracking", "typographyDisplay", "typographyLineClamp", "typographyItalic", "typographyUnderline", "typographyStrikethrough", "typographyUppercase", "typographyLowercase", "typographyCapitalize", "typographyTruncate", "typographyNoWrap", "typographyBalance", "typographyPretty", "typographyInline"],
            Icon: ["iconTheme", "iconStrokeWidth"],
            Badge: ["badgeAnim", "badgeAnimProps", "badgeAnimOpacity", "badgeCountMode", "badgeCount", "badgeMax", "badgeShowZero", "badgeDot", "badgePulse", "badgeDotColor", "badgeLeftIcon", "badgeRightIcon", "badgeRemovable", "badgeRemoveLabel", "badgeGradient", "badgeGradientDirection", "badgeEffect", "badgeEffectColor", "badgeEffectOpacity", "badgeEffectOffsetX", "badgeEffectOffsetY", "badgeEffectBlur", "badgeEffectSpread", "badgeBorderEnabled", "badgeBorderColor", "badgeBorderWidth", "badgeBorderStyle", "badgeLayer", "badgeFlipHorizontal", "badgeFlipVertical", "badgeDisabled"],
            Tooltip: ["tooltipArrow", "tooltipGap", "tooltipGroupDemo", "tooltipDelay", "tooltipWarmWindow", "tooltipTravel", "tooltipLean", "tooltipPopDuration", "tooltipPopScale", "tooltipPopBlur", "tooltipShowFuse", "tooltipLongPress", "tooltipDisabled"],
            Modal: ["modalEyebrow", "modalBadge", "modalShowHeaderIcon", "modalHeaderIcon", "modalShowCloseButton", "modalShowFooter", "modalFooterAlign", "modalOverlay", "modalLayoutDivider", "modalBodyLayout", "modalGradientDirection", "modalEffect", "modalEffectColor", "modalEffectOpacity", "modalEffectOffsetX", "modalEffectOffsetY", "modalEffectBlur", "modalEffectSpread", "modalBorderEnabled", "modalBorderColor", "modalBorderWidth", "modalBorderStyle", "modalStack", "modalStackShape", "modalStackFlipHorizontal", "modalStackFlipVertical", "modalStackColor", "modalStackBorderColor", "modalStackBorderWidth", "modalStackDepth", "modalStackOffset", "modalStackRotate", "modalStackTranslateX", "modalStackTranslateY", "modalStackOpacity", "modalCornerFrame", "modalFrameStyle", "modalFrameLine", "modalFramePositions", "modalFrameMarker", "modalFrameIcon", "modalFrameColor", "modalFrameSize", "modalFrameThickness", "modalFrameOffset", "modalFrameLineLength", "modalFlipHorizontal", "modalFlipVertical"],
            Input: ["inputName", "inputId", "inputAutoComplete", "inputAriaLabel", "inputAutoFocus", "inputMinLength", "inputMaxLength", "inputLeadingIconEnabled", "inputLeadingIcon", "inputTrailingIconEnabled", "inputTrailingIcon", "inputErrorEnabled", "inputErrorMessage", "inputSuccessEnabled", "inputSuccessMessage"],
            Checkbox: ["checkboxIndeterminate", "checkboxDisabled", "checkboxRequired", "checkboxErrorEnabled", "checkboxErrorMessage"],
            Slider: ["sliderShowValue", "sliderShowMinMax", "sliderShowMarks", "sliderDisabled"],
            Tabel: ["tableEnableSearch", "tableEnableFiltering", "tableEnableSorting", "tableEnableColumnVisibility", "tableEnableColumnReordering", "tableEnableColumnResizing", "tableEnableDensity", "tableEnableZoom", "tableEnableFullscreen", "tableEnableClickToCopy", "tableDensity"],
            TabelPivot: [
                "pivotHeaderColor", "pivotHeaderGradientTo", "pivotHeaderTextColor", "pivotRowColor",
                "pivotStripedRowColor", "pivotHoverColor", "pivotBorderColor", "pivotGrandTotalBackground",
                "pivotGrandTotalTextColor", "pivotFooterTextColor", "pivotRowLabelHeader",
                "pivotGrandTotalLabel", "pivotFooterText", "pivotDefaultExpanded", "pivotShowExpandControls",
                "pivotStickyHeader", "pivotShowGrandTotal", "pivotShowFooter",
            ],
            Filter: ["filterVariant", "filterGradientDirection", "filterThreeDSides", "filterThreeDDepth", "filterThreeDBevel", "filterColor", "filterSize", "filterRadius", "filterTriggerLabel", "filterShowIcon", "filterTriggerIcon", "filterResetLabel", "filterClearAllLabel", "filterActiveSuffix"],
            Pagination: ["paginationRadius", "paginationBorderColor", "paginationBackgroundColor", "paginationTextColor", "paginationHoverColor", "paginationActiveColor", "paginationActiveTextColor"],
            Chart: ["chartShowLegend", "chartShowTooltip", "chartShowXAxis", "chartShowYAxis", "chartShowGrid", "chartXAxisLabel", "chartYAxisLabel", "chartGridColor", "chartTextColor", "chartColor1", "chartColor2", "chartColor3", "chartColor4", "chartColor5", "chartColor6", "chartCurveType", "chartWithDots", "chartAreaType", "chartBarMode", "chartBarType", "chartBarGroup1Type", "chartBarGroup2Type", "chartBarOrientation", "chartDonutSize", "chartDonutThickness", "chartPieSize", "chartShowLabels", "chartShowLabelsLine", "chartLabelsPosition", "chartLabelsType", "chartCompositeSeries1Type", "chartCompositeSeries2Type", "chartCompositeSeries3Type", "chartScatterTitle", "chartScatterDescription", "chartScatterXAxisLabel", "chartScatterYAxisLabel", "chartScatterSeries1Symbol", "chartScatterSeries2Symbol"],
            Toolbar: ["toolbarShowSort", "toolbarShowExport", "toolbarShowReset", "toolbarShowZoom", "toolbarShowFullscreen", "toolbarShowSelectionActions", "toolbarShowColumnManager", "toolbarShowMoreOptions", "toolbarSelectedCount", "toolbarSortOrder", "toolbarZoomLevel"],
            Map: [
                "mapMarkerShape", "mapRouteOrigin", "mapRouteDestination", "mapPickTarget",
                "mapSnapRouteToRoad", "mapShowMarkers", "mapShowPopups", "mapShowRoute",
                "mapShowTrackWaypoints", "mapRouteColor", "mapRouteWidth", "mapEnableClustering",
                "mapShowNavigationControl", "mapShowCompassControl", "mapShowCurrentLocationControl",
                "mapShowTrackingMenu", "mapShowAttribution",
                "mapShowStyleControl", "mapShowResetControl", "mapShowClusterControl",
                "mapShowStatusFilter", "mapShowNoLocationCount", "mapFitBoundsOnDataChange",
                "mapEnableTrackingPlayback", "mapFollowTracker",
            ],
            Layout: [
                "layoutVariant", "layoutColor", "layoutImage", "layoutImageOverlay",
                "layoutImagePosition", "layoutRadius", "layoutBorderWidth",
                "layoutContainerSize", "layoutContainerPadding", "layoutContainerFluid", "layoutContainerCentered",
            ],
            Grid: ["gridAlign", "gridJustify", "gridItemCount", "gridRowGap", "gridColumnGap"],
            Divider: ["dividerLabelAlign", "dividerIcon", "dividerSubtitle", "dividerSurface", "dividerSurfaceColor", "dividerRadius", "dividerPadding", "dividerGap", "dividerSpacing"],
            Sidebar: ["sidebarRailWidth", "sidebarToggleOutside", "sidebarSingleIconOnly", "sidebarWithBurger", "sidebarBurgerOpened", "sidebarColor", "sidebarCompact", "sidebarWithBorder"],
            Navbar: ["navbarBrandName", "navbarTagline", "navbarLogoSrc", "navbarActiveItem", "navbarMenuAlign", "navbarItemGap", "navbarFontSize", "navbarIconSize", "navbarVariant", "navbarColor", "navbarRadius", "navbarEffect", "navbarWithBorder", "navbarContainer", "navbarContainerSize", "navbarCtaLabel", "navbarCtaVariant", "navbarCtaSize", "navbarCtaRadius"],
            Menu: ["menuAnimationTime", "menuParticleCount", "menuTimeVariance", "menuSpread", "menuGooeyness", "menuWobble", "menuPillHoverEffect", "menuPillIndicator", "menuPillItemStyle", "menuPillBounce", "menuPillStretch", "menuCardDisplayMode", "menuCardTriggerStyle", "menuCardMenuText", "menuCardOpenOn", "menuCardEffect", "menuCardStagger", "menuCardBounce", "menuCardSpeed", "menuCardHeight", "menuTheme", "menuSurfaceColor", "menuEffect", "menuLayer", "menuRadius", "menuIndicatorRadius"],
            ScrollDown: ["scrollDownNavbarTitle", "scrollDownFloatingLabel"],
            Breadcrumb: ["breadcrumbLevels", "breadcrumbCurrentLabel", "breadcrumbColor", "breadcrumbActiveColor", "breadcrumbVariant", "breadcrumbSurfaceColor", "breadcrumbPaddingX", "breadcrumbPaddingY", "breadcrumbRadius"],
            Burger: ["burgerTransitionDuration", "burgerDisabled", "burgerVariant", "burgerVariantColor", "burgerBoxSize", "burgerRadius"],
        };
        const keys = advancedKeysByComponent[selectedComponent] ?? [];
        const advancedDefaults = Object.fromEntries(keys.map((key) => [key, defaults[key]]));
        setTouchedKeys((current) => {
            const next = new Set(current);
            keys.forEach((k) => next.delete(k));
            return next;
        });
        setSettings((current) => ({ ...current, ...advancedDefaults }));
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
            contentClassName="relative z-20 !gap-7 sm:!gap-9 min-w-0 w-full overflow-visible"
        >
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

            <div className={`relative z-20 grid min-w-0 grid-cols-1 items-start gap-4 overflow-visible ${isPivotComponent ? "md:grid-cols-[minmax(0,1fr)_minmax(300px,340px)]" : showAdvancedCustomize ? "xl:grid-cols-[minmax(0,1fr)_minmax(380px,420px)]" : "xl:grid-cols-1"}`}>
                <main className="relative z-20 min-w-0 space-y-4 overflow-visible">
                    <div className="relative z-30 flex min-w-0 flex-wrap items-center justify-between gap-3 overflow-visible">
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                            <div className="w-full min-w-0 sm:w-[190px]">
                                <HybridDropdown
                                    mode="menu"
                                    value={activeCategory}
                                    options={categoryOptions}
                                    onChange={selectCategory}
                                    placeholder="Pilih kategori"
                                    allowCustom={false}
                                    variant="default"
                                    color="auto"
                                    size={36}
                                    radius={8}
                                    className="w-full"
                                    triggerClassName="!h-9 !w-full !min-w-0 !justify-between !text-xs"
                                    menuClassName="!z-[100]"
                                />
                            </div>

                            <div className="w-full min-w-0 sm:w-[210px]">
                                <HybridDropdown
                                    mode="menu"
                                    value={selectedComponent}
                                    options={componentOptions}
                                    onChange={selectComponent}
                                    placeholder="Pilih komponen"
                                    searchPlaceholder="Cari komponen..."
                                    allowCustom={false}
                                    variant="default"
                                    color="auto"
                                    size={36}
                                    radius={8}
                                    className="w-full"
                                    triggerClassName="!h-9 !w-full !min-w-0 !justify-between !text-xs"
                                    menuClassName="!z-[100]"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-medium text-neutral-400">
                                {allComponentsForLab.length} components
                            </span>

                            {editingPreset ? (
                                <>
                                    <Button
                                        width="auto"
                                        size={32}
                                        radius={8}
                                        variant="filled"
                                        color="green"
                                        onClick={handleQuickUpdateEditedPreset}
                                        typographyProps={{ size: 12, weight: "medium" }}
                                    >
                                        <Icon name="check" size={13} color="currentColor" />
                                        <span>Update &ldquo;{editingPreset.name}&rdquo;</span>
                                    </Button>

                                    <Button
                                        width="auto"
                                        size={32}
                                        radius={8}
                                        variant="outlined"
                                        color="default"
                                        onClick={() => setSaveModalOpen(true)}
                                        typographyProps={{ size: 12, weight: "medium" }}
                                    >
                                        <span>Edit Info</span>
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    width="auto"
                                    size={32}
                                    radius={8}
                                    variant="outlined"
                                    color="default"
                                    onClick={() => setSaveModalOpen(true)}
                                    typographyProps={{ size: 12, weight: "medium" }}
                                >
                                    <Icon name="add" size={13} color="currentColor" />
                                    <span>Save Preset</span>
                                </Button>
                            )}

                            <Button
                                width="auto"
                                size={32}
                                radius={8}
                                variant="filled"
                                color="auto"
                                onClick={handleGoShowcase}
                                typographyProps={{ size: 12, weight: "medium" }}
                            >
                                <span>Showcase</span>
                                <Badge
                                    count={savedPresetsCount}
                                    showZero
                                    size="xs"
                                    variant="soft"
                                    color="green"
                                />
                            </Button>
                        </div>
                    </div>

                    <section className="relative z-30 overflow-visible rounded-2xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900/60">
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border-b border-neutral-200 px-5 py-4 dark:border-white/10 sm:px-6">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">
                                    <span>{previewTab === "preview" ? "Preview" : "Props"}</span>
                                    <Icon name="chevronRight" size={12} />
                                    <span>{activeInfo.category}</span>
                                    {editingPreset && (
                                        <>
                                            <Icon name="chevronRight" size={12} />
                                            <span className="text-amber-500">
                                                Editing: {editingPreset.name}
                                            </span>
                                        </>
                                    )}
                                </div>
                                <h2 className="mt-1.5 truncate text-base font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                                    {selectedComponent}
                                </h2>
                            </div>

                            <div
                                role="tablist"
                                aria-label="Preview mode"
                                className="inline-flex items-center rounded-xl border border-neutral-200 bg-neutral-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={previewTab === "preview"}
                                    onClick={() => setPreviewTab("preview")}
                                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition ${
                                        previewTab === "preview"
                                            ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-neutral-100"
                                            : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                                    }`}
                                >
                                    <Icon name="layers" size={13} />
                                    <span>Preview</span>
                                </button>

                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={previewTab === "props"}
                                    onClick={() => setPreviewTab("props")}
                                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition ${
                                        previewTab === "props"
                                            ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-neutral-100"
                                            : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                                    }`}
                                >
                                    <Icon name="code" size={13} />
                                    <span>Props</span>
                                    {customizedPropsCount > 0 && (
                                        <span className="rounded-md bg-lime-500/20 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-lime-700 dark:text-lime-300">
                                            {customizedPropsCount}
                                        </span>
                                    )}
                                </button>
                            </div>
                        </div>

                        {previewTab === "preview" ? (
                            <div className="relative z-30 flex min-h-[320px] min-w-0 items-center justify-center overflow-visible rounded-b-2xl bg-neutral-50 p-4 text-neutral-950 transition-colors duration-200 dark:bg-[#100f13] dark:text-white sm:min-h-[380px] sm:p-6">
                                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-2xl opacity-[0.035]" style={{ backgroundImage: "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
                                <div className="relative z-40 flex w-full min-w-0 items-center justify-center overflow-visible rounded-lg border border-neutral-200 bg-white/80 p-4 text-neutral-950 shadow-lg transition-colors duration-200 dark:border-white/10 dark:bg-neutral-900/60 dark:text-white sm:p-6">
                                    <ComponentPreview
                                        name={selectedComponent}
                                        category={activeInfo.category}
                                        settings={settings}
                                        previewSearch={previewSearch}
                                        setPreviewSearch={setPreviewSearch}
                                        updateSetting={updateSetting}
                                    />
                                </div>
                            </div>
                        ) : (
                            <ComponentPropsView
                                selectedComponent={selectedComponent}
                                settings={settings}
                                defaultSettings={defaultSettings}
                                touchedKeys={touchedKeys}
                            />
                        )}
                    </section>

                    <ComponentCustomizePanel
                        selectedComponent={selectedComponent}
                        settings={settings}
                        updateSetting={updateSetting}
                        onReset={resetComponentSettings}
                    />
                </main>

                {isPivotComponent ? (
                    <aside className="relative z-20 min-w-0 self-start md:sticky md:top-6 md:max-h-[calc(100vh-3rem)] md:overflow-y-auto md:overscroll-contain md:col-start-2 md:row-start-1">
                        <AdvancedCustomizePanel
                            selectedComponent={selectedComponent}
                            settings={settings}
                            updateSetting={updateSetting}
                            onReset={resetAdvancedSettings}
                            className="w-full"
                        />
                    </aside>
                ) : showAdvancedCustomize && (
                    <aside className="relative z-20 min-w-0 self-start xl:sticky xl:top-6 xl:col-start-2 xl:row-start-1">
                        <AdvancedCustomizePanel
                            selectedComponent={selectedComponent}
                            settings={settings}
                            updateSetting={updateSetting}
                            onReset={resetAdvancedSettings}
                            className="w-full"
                        />
                    </aside>
                )}
            </div>

            <ComponentLabSaveModal
                open={saveModalOpen}
                onClose={() => setSaveModalOpen(false)}
                onSave={handleSavePreset}
                selectedComponent={selectedComponent}
                category={activeInfo.category}
                modifiedPropsCount={customizedPropsCount}
                jsxCode={currentJsxCode}
                editingPreset={editingPreset}
                isDefaultPreset={editingIsDefault}
            />

            {typeof document !== "undefined" && toastState && createPortal(
                <Toast
                    key={toastState.id}
                    isOpen
                    type="success"
                    position="bottom-right"
                    width={360}
                    title={toastState.title}
                    message={toastState.message}
                    actionLabel="Lihat di Showcase"
                    onAction={handleGoShowcase}
                    duration={4200}
                    onClose={() => setToastState(null)}
                />,
                document.body
            )}
        </Section>
    );
}

ComponentLab.layout = (page) => <PortfolioLayout>{page}</PortfolioLayout>;

export default ComponentLab;
