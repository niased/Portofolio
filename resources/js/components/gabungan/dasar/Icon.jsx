import { useSyncExternalStore } from 'react';
import { Icon as Iconify } from '@iconify/react';
import IconPark from '@icon-park/react/es/all';
import '@icon-park/react/styles/index.css';

/**
 * Icon universal untuk aplikasi.
 *
 * - Alias UI/action memakai IconPark.
 * - Alias ilustratif memakai Fluent Emoji melalui Iconify.
 * - Nama IconPark resmi tetap bisa dipakai langsung, misalnya:
 *   <Icon name="ChartHistogram" />
 *   <Icon name="chart-histogram" />
 *
 * Props lama tetap didukung. `color` menjadi API warna yang lebih eksplisit:
 * - `color="auto"`: otomatis mengikuti warna teks tema gelap/terang (`var(--foreground)`).
 * - `color="theme"`: mengikuti warna brand/utama tema aktif (`var(--primary)`).
 * - `color="currentColor"`: mengikuti warna teks elemen induk.
 * - preset, HEX, dan CSS color juga didukung.
 * `fill` tetap didukung sebagai fallback untuk kompatibilitas.
 */

const ICONS = {
    // Dashboard
    dashboard: { type: 'Dashboard', library: 'iconpark' },
    home: { type: 'HomeTwo', library: 'iconpark' },

    // Master data — Fluent Emoji
    project: { icon: 'fluent-emoji:office-building', library: 'iconify' },
    pekerjaan: { icon: 'fluent-emoji:hammer-and-wrench', library: 'iconify' },
    barang: { icon: 'fluent-emoji:package', library: 'iconify' },
    gudang: { icon: 'fluent-emoji:warehouse', library: 'iconify' },
    users: { icon: 'fluent-emoji:people-holding-hands', library: 'iconify' },
    user: { icon: 'fluent-emoji:person', library: 'iconify' },

    // Monitoring
    rpm: { type: 'DashboardCar', library: 'iconpark' },
    lock: { type: 'Lock', library: 'iconpark' },
    unlock: { type: 'Unlock', library: 'iconpark' },
    chart: { type: 'ChartHistogram', library: 'iconpark' },
    database: { type: 'Database', library: 'iconpark' },

    // CRUD
    add: { type: 'Add', library: 'iconpark' },
    edit: { type: 'Edit', library: 'iconpark' },
    delete: { type: 'Delete', library: 'iconpark' },
    search: { type: 'Search', library: 'iconpark' },
    filter: { type: 'Filter', library: 'iconpark' },
    view: { type: 'PreviewOpen', library: 'iconpark' },
    download: { type: 'Download', library: 'iconpark' },
    upload: { type: 'Upload', library: 'iconpark' },
    refresh: { type: 'Refresh', library: 'iconpark' },

    // Actions
    close: { type: 'Close', library: 'iconpark' },
    check: { type: 'Check', library: 'iconpark' },

    // Navigation
    chevronDown: { type: 'Down', library: 'iconpark' },
    chevronUp: { type: 'Up', library: 'iconpark' },
    chevronLeft: { type: 'Left', library: 'iconpark' },
    chevronRight: { type: 'Right', library: 'iconpark' },

    // General
    calendar: { icon: 'fluent-emoji:calendar', library: 'iconify' },
    location: { icon: 'fluent-emoji:round-pushpin', library: 'iconify' },
    file: { type: 'FileText', library: 'iconpark' },
    folder: { icon: 'fluent-emoji:file-folder', library: 'iconify' },
    archive: { icon: 'fluent-emoji:file-cabinet', library: 'iconify' },
    clock: { icon: 'fluent-emoji:alarm-clock', library: 'iconify' },

    // Status
    alert: { icon: 'fluent-emoji:warning', library: 'iconify' },
    info: { type: 'Info', library: 'iconpark' },

    // More / system
    more: { type: 'More', library: 'iconpark' },
    moreHorizontal: { type: 'MoreApp', library: 'iconpark' },
    settings: { type: 'Setting', library: 'iconpark' },

    // Portfolio and navigation aliases
    github: { icon: 'simple-icons:github', library: 'iconify' },
    linkedin: { icon: 'simple-icons:linkedin', library: 'iconify' },
    mail: { icon: 'mdi:email-outline', library: 'iconify' },
    arrowUpRight: { icon: 'mdi:arrow-top-right', library: 'iconify' },
    arrowDownRight: { icon: 'mdi:arrow-bottom-right', library: 'iconify' },
    arrowLeft: { icon: 'mdi:arrow-left', library: 'iconify' },
    menu: { icon: 'mdi:menu', library: 'iconify' },
    sun: { icon: 'mdi:white-balance-sunny', library: 'iconify' },
    moon: { icon: 'mdi:weather-night', library: 'iconify' },
    externalLink: { icon: 'mdi:open-in-new', library: 'iconify' },
    link: { icon: 'mdi:link-variant', library: 'iconify' },
};

const ICON_COLORS = {
    red: '#D0021B',
    blue: '#3B82F6',
    purple: '#A855F7',
    green: '#10B981',
    amber: '#F59E0B',
    orange: '#F97316',
    yellow: '#EAB308',
    pink: '#EC4899',
    cyan: '#06B6D4',
    teal: '#14B8A6',
    indigo: '#6366F1',
    violet: '#8B5CF6',
    slate: '#64748B',
    gray: '#6B7280',
    white: '#FFFFFF',
    black: '#000000',
};

const THEME_COLORS = {
    light: 'var(--foreground, #0F172A)',
    dark: 'var(--foreground, #F8FAFC)',
};

const BRAND_THEME_COLORS = {
    light: 'var(--primary, #D0021B)',
    dark: 'var(--primary, #FFFFFF)',
};

const DEFAULT_FILL = 'auto';
const DARK_CLASS = 'dark';

function getThemeSnapshot() {
    if (typeof document === 'undefined') return 'light';
    return document.documentElement.classList.contains(DARK_CLASS) ? 'dark' : 'light';
}

function getServerThemeSnapshot() {
    return 'light';
}

/**
 * Shared theme subscription.
 * Satu MutationObserver dipakai bersama oleh semua Icon instance,
 * bukan membuat observer baru untuk setiap ikon.
 */
let themeObserver;
let previousTheme = getThemeSnapshot();
const themeListeners = new Set();

function notifyThemeListeners() {
    const nextTheme = getThemeSnapshot();
    if (nextTheme === previousTheme) return;

    previousTheme = nextTheme;
    themeListeners.forEach((listener) => listener());
}

function subscribeToTheme(listener) {
    themeListeners.add(listener);

    if (themeListeners.size === 1 && typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
        previousTheme = getThemeSnapshot();
        themeObserver = new MutationObserver(notifyThemeListeners);
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        });
    }

    return () => {
        themeListeners.delete(listener);

        if (themeListeners.size === 0 && themeObserver) {
            themeObserver.disconnect();
            themeObserver = undefined;
        }
    };
}

function normalizeIconParkName(name) {
    if (typeof name !== 'string' || !name.trim()) return null;

    const trimmedName = name.trim();

    // Pertahankan nama PascalCase resmi, misalnya ChartHistogram.
    if (/^[A-Z]/.test(trimmedName)) return trimmedName;

    // Terima kebab-case dan nama satu kata, misalnya chart-histogram / shopping.
    return trimmedName
        .split('-')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
}

function resolveFillColor(color, currentTheme) {
    if (typeof color !== 'string') return color ?? THEME_COLORS[currentTheme];

    const normalized = color.trim().toLowerCase();
    if (normalized === 'auto' || normalized === 'default') return THEME_COLORS[currentTheme];
    if (normalized === 'theme') return BRAND_THEME_COLORS[currentTheme];
    if (normalized === 'current' || normalized === 'currentcolor') return 'currentColor';

    return ICON_COLORS[color] ?? ICON_COLORS[normalized] ?? color;
}

function resolveFill(fill, currentTheme) {
    if (Array.isArray(fill)) return fill.map((color) => resolveFillColor(color, currentTheme));
    return resolveFillColor(fill, currentTheme);
}

function resolveIconColor(color, currentTheme, fallback = DEFAULT_FILL) {
    const requestedColor = color ?? fallback;
    const normalized = typeof requestedColor === 'string' ? requestedColor.trim().toLowerCase() : '';

    if (normalized === 'auto' || normalized === 'default') return THEME_COLORS[currentTheme];
    if (normalized === 'theme') return BRAND_THEME_COLORS[currentTheme];
    if (normalized === 'current' || normalized === 'currentcolor') return 'currentColor';

    return resolveFill(requestedColor, currentTheme);
}

const PHOSPHOR_WEIGHT_SUFFIXES = {
    thin: '-thin',
    light: '-light',
    regular: '',
    bold: '-bold',
    fill: '-fill',
    duotone: '-duotone',
};

/** Accepts Phosphor website slugs (airplane), React exports (AirplaneIcon),
 * and explicit Iconify names (ph:airplane). */
function normalizePhosphorName(name) {
    if (typeof name !== 'string' || !name.trim()) return null;

    let value = name.trim();
    if (/^ph:/i.test(value)) value = value.slice(3);
    value = value.replace(/Icon$/i, '');
    value = value
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/[\s_]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase();

    return value || null;
}

function isPhosphorName(name) {
    return typeof name === 'string' && (/^ph:/i.test(name.trim()) || /Icon$/i.test(name.trim()));
}

export default function Icon({
    name,
    size = 20,
    className,
    theme = 'filled',
    fill = DEFAULT_FILL,
    strokeWidth = 4,
    iconLibrary = 'auto',
    phosphorWeight = 'regular',
    phosphorColor,
    color,
    ...props
}) {
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getThemeSnapshot,
        getServerThemeSnapshot,
    );

    const normalizedInput = typeof name === 'string' ? name.trim() : '';
    const alias = normalizedInput ? ICONS[normalizedInput] : undefined;
    const shouldUsePhosphor = iconLibrary === 'phosphor'
        || (iconLibrary === 'auto' && !alias && isPhosphorName(normalizedInput));

    if (shouldUsePhosphor) {
        const phosphorName = normalizePhosphorName(normalizedInput);
        if (!phosphorName) return null;

        const weightSuffix = PHOSPHOR_WEIGHT_SUFFIXES[phosphorWeight] ?? '';
        const requestedColor = color ?? phosphorColor ?? (Array.isArray(fill) ? fill[0] : fill);
        const iconColor = resolveIconColor(requestedColor, currentTheme);

        return (
            <Iconify
                icon={`ph:${phosphorName}${weightSuffix}`}
                width={size}
                height={size}
                color={iconColor}
                className={className}
                {...props}
            />
        );
    }

    const directIconParkType = alias ? null : normalizeIconParkName(normalizedInput);

    if (!alias && !directIconParkType) {
        if (import.meta.env?.DEV) {
            console.warn(
                `[Icon] Ikon "${String(name ?? '')}" tidak ditemukan. Gunakan alias, nama resmi IconPark, atau nama Phosphor dengan prefix ph:.`,
            );
        }
        return null;
    }

    // Ikon Fluent Emoji/Iconify mempertahankan warna aslinya.
    if (alias?.library === 'iconify') {
        return (
            <Iconify
                icon={alias.icon}
                width={size}
                height={size}
                color={color !== undefined ? resolveIconColor(color, currentTheme) : undefined}
                className={className}
                {...props}
            />
        );
    }

    const iconParkType = alias?.library === 'iconpark' ? alias.type : directIconParkType;
    const iconColor = resolveIconColor(color, currentTheme, fill);

    return (
        <IconPark
            type={iconParkType}
            theme={theme}
            size={size}
            fill={iconColor}
            strokeWidth={strokeWidth}
            className={className}
            {...props}
        />
    );
}

export { ICONS, ICON_COLORS, THEME_COLORS, BRAND_THEME_COLORS, normalizePhosphorName };