import dasarDefaults from "../data/dasar-data";
import inputsDefaults from "../data/inputs-data";
import feedbackDefaults from "../data/feedback-data";
import visualisasiDefaults from "../data/data-visualisasi-data";
import layoutDefaults from "../data/layout-navigasi-data";

export const componentGroups = [
    {
        title: "Dasar",
        icon: "view-grid-card",
        description: "Komponen visual inti.",
        items: ["Button", "CustomCard", "Typography", "Icon", "Badge", "Tooltip", "Modal"],
    },
    {
        title: "Inputs",
        icon: "horizontal-tidy-up",
        description: "Input, pencarian, pilihan, dan kontrol nilai.",
        items: ["Input", "Search", "HybridDropdown", "Checkbox", "Slider"],
    },
    {
        title: "Feedback",
        icon: "inbox",
        description: "Status dan umpan balik antarmuka.",
        items: ["Loading", "Skeleton", "EmptyState", "Notifikasi"],
    },
    {
        title: "Data & Visualisasi",
        icon: "data-display",
        description: "Tabel, filter, pagination, pivot, dan chart universal.",
        items: ["Tabel", "Filter", "Pagination", "TabelPivot", "Chart", "Toolbar", "Map"],
    },
    {
        title: "Layout & Navigasi",
        icon: "layout-four",
        description: "Struktur halaman dan navigasi.",
        items: ["Layout", "Grid", "Divider", "Sidebar", "Navbar", "Menu", "ScrollDown", "Breadcrumb", "Burger"],
    },
];

export const allComponents = componentGroups.flatMap((group) =>
    group.items.map((name) => ({ name, category: group.title }))
);

export function createDefaultSettings() {
    return {
        ...dasarDefaults,
        ...inputsDefaults,
        ...feedbackDefaults,
        ...visualisasiDefaults,
        ...layoutDefaults,
    };
}