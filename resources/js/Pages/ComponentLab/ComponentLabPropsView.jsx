import { useMemo, useState, useSyncExternalStore } from "react";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";
import Button from "@/components/gabungan/dasar/Button";
import Badge from "@/components/gabungan/dasar/Badge";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Divider from "@/components/gabungan/layouts/Divider";
import Tabel from "@/components/gabungan/tables/Tabel";
import {
    extractComponentProps,
    generateComponentJsx,
    formatJsxPropValue,
    formatColonPropValue,
    formatPropEntryDisplay,
} from "./ComponentLabPropsGenerator";

function getThemeSnapshot() {
    if (typeof document === "undefined") return "light";
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot() {
    return "light";
}

function subscribeTheme(callback) {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") {
        return () => {};
    }
    const observer = new MutationObserver(callback);
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
    });
    return () => observer.disconnect();
}

export default function ComponentPropsView({
    selectedComponent,
    settings,
    defaultSettings,
    touchedKeys = new Set(),
}) {
    const [copied, setCopied] = useState(false);
    const [showAllProps, setShowAllProps] = useState(false);
    const [propSyntax, setPropSyntax] = useState("=");

    const currentTheme = useSyncExternalStore(
        subscribeTheme,
        getThemeSnapshot,
        getServerThemeSnapshot
    );
    const isDark = currentTheme === "dark";

    const allPropEntries = useMemo(() => {
        const base = extractComponentProps(selectedComponent, settings, defaultSettings);
        return base.map((item) => ({
            ...item,
            isSelectedInCustomize: touchedKeys.has(item.settingKey),
            isShownInCustomized: item.isModified || touchedKeys.has(item.settingKey),
        }));
    }, [selectedComponent, settings, defaultSettings, touchedKeys]);

    const customizedEntries = useMemo(
        () => allPropEntries.filter((item) => item.isShownInCustomized),
        [allPropEntries]
    );

    const jsxCode = useMemo(() => {
        const source = !showAllProps ? customizedEntries : allPropEntries;
        return generateComponentJsx(selectedComponent, source, {
            onlyModified: false,
            propSyntax,
        });
    }, [selectedComponent, showAllProps, customizedEntries, allPropEntries, propSyntax]);

    const tableRows = useMemo(() => {
        const source = showAllProps ? allPropEntries : customizedEntries;

        return source.map((item) => {
            const formattedValue = propSyntax === ":"
                ? (item.isRawJsx ? item.value : formatColonPropValue(item.value))
                : (item.isRawJsx ? `{${item.value}}` : formatJsxPropValue(item.value));

            return {
                ...item,
                formattedValue,
                syntaxPreview: formatPropEntryDisplay(item, propSyntax),
                statusLabel: item.isModified ? "Customized" : "Default",
            };
        });
    }, [allPropEntries, customizedEntries, showAllProps, propSyntax]);

    const propColumns = useMemo(
        () => [
            {
                key: "propName",
                label: "Prop",
                width: 190,
                render: (row) => (
                    <Typography
                        as="span"
                        variant="span"
                        fontFamily="mono"
                        size={12}
                        weight="medium"
                        color="auto"
                        highlight={row.isShownInCustomized}
                        highlightColor="rgba(163, 230, 53, 0.22)"
                    >
                        {row.propName}
                    </Typography>
                ),
            },
            {
                key: "type",
                label: "Type",
                width: 110,
                render: (row) => (
                    <Badge
                        label={row.type}
                        size="xs"
                        variant="soft"
                        color="slate"
                    />
                ),
            },
            {
                key: "formattedValue",
                label: propSyntax === ":" ? "Value (:)" : "Current Value (=)",
                render: (row) => (
                    <Typography
                        as="span"
                        variant="span"
                        fontFamily="mono"
                        size={12}
                        color="muted"
                        className="block truncate"
                        title={row.syntaxPreview}
                    >
                        {row.formattedValue}
                    </Typography>
                ),
            },
            {
                key: "statusLabel",
                label: "Status",
                align: "right",
                width: 120,
                render: (row) => (
                    <Badge
                        label={row.statusLabel}
                        size="xs"
                        variant="soft"
                        color={row.isModified ? "green" : "slate"}
                    />
                ),
            },
        ],
        [propSyntax]
    );

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(jsxCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    };

    const tableThemeProps = isDark
        ? {
            headerVariant: "solid",
            headerColor: "#17161d",
            headerTextColor: "#a1a1aa",
            rowColor: "#121116",
            stripedRowColor: "#16151c",
            hoverColor: "#1e1c26",
            borderColor: "rgba(255, 255, 255, 0.08)",
            bodyTextColor: "#e4e4e7",
            paginationBackgroundColor: "#17161d",
            paginationTextColor: "#d4d4d8",
            paginationHoverColor: "#24222e",
            paginationActiveColor: "#a3e635",
            paginationActiveTextColor: "#09090b",
            paginationColor: "rgba(255, 255, 255, 0.1)",
        }
        : {
            headerVariant: "solid",
            headerColor: "#f4f4f5",
            headerTextColor: "#52525b",
            rowColor: "#ffffff",
            stripedRowColor: "#fafafa",
            hoverColor: "#f4f4f5",
            borderColor: "#e4e4e7",
            bodyTextColor: "#18181b",
            paginationBackgroundColor: "#ffffff",
            paginationTextColor: "#3f3f46",
            paginationHoverColor: "#f4f4f5",
            paginationActiveColor: "#18181b",
            paginationActiveTextColor: "#ffffff",
            paginationColor: "#e4e4e7",
        };

    return (
        <div className="flex min-h-[320px] w-full min-w-0 flex-col gap-5 bg-neutral-50 p-5 text-neutral-900 dark:bg-[#100f13] dark:text-neutral-100 sm:min-h-[380px] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        width="auto"
                        size={32}
                        radius={8}
                        variant={!showAllProps ? "filled" : "outlined"}
                        color={!showAllProps ? "auto" : "default"}
                        onClick={() => setShowAllProps(false)}
                        typographyProps={{ size: 12, weight: "medium" }}
                    >
                        <span>Customized</span>
                        <Badge
                            count={customizedEntries.length}
                            showZero
                            size="xs"
                            variant={!showAllProps ? "filled" : "soft"}
                            color="green"
                        />
                    </Button>

                    <Button
                        width="auto"
                        size={32}
                        radius={8}
                        variant={showAllProps ? "filled" : "outlined"}
                        color={showAllProps ? "auto" : "default"}
                        onClick={() => setShowAllProps(true)}
                        typographyProps={{ size: 12, weight: "medium" }}
                    >
                        <span>All props</span>
                        <Badge
                            count={allPropEntries.length}
                            showZero
                            size="xs"
                            variant={showAllProps ? "filled" : "soft"}
                            color={showAllProps ? "blue" : "slate"}
                        />
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div
                        role="group"
                        aria-label="Prop assignment syntax"
                        className="inline-flex items-center rounded-lg border border-neutral-200 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-900"
                    >
                        <button
                            type="button"
                            onClick={() => setPropSyntax("=")}
                            title="Format JSX (=)"
                            className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 font-mono text-xs font-medium transition ${
                                propSyntax === "="
                                    ? "bg-neutral-900 text-lime-300 dark:bg-lime-400/20 dark:text-lime-300"
                                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                            }`}
                        >
                            <span>=</span>
                            <span className="font-sans text-[11px]">JSX</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setPropSyntax(":")}
                            title="Format Key: Value (:)"
                            className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 font-mono text-xs font-medium transition ${
                                propSyntax === ":"
                                    ? "bg-neutral-900 text-lime-300 dark:bg-lime-400/20 dark:text-lime-300"
                                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                            }`}
                        >
                            <span>:</span>
                            <span className="font-sans text-[11px]">Map</span>
                        </button>
                    </div>

                    <Button
                        width="auto"
                        size={32}
                        radius={8}
                        variant="outlined"
                        color={copied ? "green" : "default"}
                        onClick={handleCopy}
                        typographyProps={{ size: 12, weight: "medium" }}
                    >
                        <Icon
                            name={copied ? "check" : "Copy"}
                            size={13}
                            color="currentColor"
                        />
                        <span>{copied ? "Copied!" : propSyntax === ":" ? "Copy Props (:)" : "Copy JSX (=)"}</span>
                    </Button>
                </div>
            </div>

            <Divider
                mode="frame"
                frameVariant="header"
                title={propSyntax === ":" ? "Props Output (:)" : "JSX Output (=)"}
                icon="file"
                surface="subtle"
                radius={12}
                padding={0}
                headerPaddingX={16}
                headerPaddingY={10}
                gap={0}
                actions={
                    <Typography variant="caption" size={11} color="muted">
                        {propSyntax === ":" ? "Format key: value" : "Format prop={value}"} ·{" "}
                        {showAllProps ? "Semua props aktif" : "Props yang di-customize & dipilih"}
                    </Typography>
                }
            >
                <pre className="max-h-60 overflow-x-auto p-4 font-mono text-xs leading-6 text-neutral-800 dark:text-lime-200/90">
                    <code>{jsxCode}</code>
                </pre>
            </Divider>

            {tableRows.length > 0 ? (
                <Tabel
                    key={`${showAllProps ? "all-props-table" : "customized-props-table"}-${propSyntax}`}
                    data={tableRows}
                    columns={propColumns}
                    getItemId={(item) => item.settingKey}
                    enableSearch={showAllProps}
                    enableFiltering={showAllProps}
                    enableSorting
                    enableClickToCopy
                    enablePagination={showAllProps && tableRows.length > 10}
                    pageSize={10}
                    pageSizeOptions={[10, 20, 50]}
                    paginationVariant="numbered"
                    paginationRadius={8}
                    radius={12}
                    cellPaddingX={16}
                    cellPaddingY={10}
                    emptyMessage="Belum ada prop yang cocok dengan pencarian atau filter."
                    {...tableThemeProps}
                />
            ) : (
                <CustomCard
                    variant="default"
                    padding={0}
                    gap={0}
                    radius={12}
                    className="overflow-hidden"
                >
                    <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
                        <Typography variant="body" size={12} weight="medium">
                            Belum ada prop yang diubah atau dipilih
                        </Typography>
                        <Divider spacing={8} lineStyle="fade" className="max-w-xs" />
                        <Typography variant="caption" size={11} color="muted">
                            Klik atau ubah pengaturan di panel Customize, atau klik{" "}
                            <Typography as="strong" variant="span" size={11} weight="semibold" color="auto">
                                All props
                            </Typography>{" "}
                            di atas untuk melihat seluruh konfigurasi bawaan.
                        </Typography>
                    </div>
                </CustomCard>
            )}
        </div>
    );
}
