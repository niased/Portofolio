import Icon from "@/components/gabungan/dasar/Icon";
import Divider from "@/components/gabungan/layouts/Divider";
import {
    ComponentLabDasarBasicControls,
    ComponentLabDasarAdvancedControls,
} from "./controls/ComponentLabDasar";
import {
    ComponentLabInputsBasicControls,
    ComponentLabInputsAdvancedControls,
} from "./controls/ComponentLabInputs";
import {
    ComponentLabFeedbackBasicControls,
    ComponentLabFeedbackAdvancedControls,
} from "./controls/ComponentLabFeedback";
import {
    ComponentLabDataBasicControls,
    ComponentLabDataAdvancedControls,
} from "./controls/ComponentLabData";
import {
    ComponentLabLayoutBasicControls,
    ComponentLabLayoutAdvancedControls,
} from "./controls/ComponentLabLayout";

export {
    SelectControl,
    TextControl,
    TextareaControl,
    NumberControl,
    ColorPickerControl,
    RangeControl,
    ToggleControl,
} from "./controls/ComponentLabDasar";

const BASIC_CONTROL_REGISTRY = {
    Button: ComponentLabDasarBasicControls,
    CustomCard: ComponentLabDasarBasicControls,
    Typography: ComponentLabDasarBasicControls,
    Icon: ComponentLabDasarBasicControls,
    Badge: ComponentLabDasarBasicControls,
    Tooltip: ComponentLabDasarBasicControls,
    Modal: ComponentLabDasarBasicControls,
    Input: ComponentLabInputsBasicControls,
    Search: ComponentLabInputsBasicControls,
    HybridDropdown: ComponentLabInputsBasicControls,
    Checkbox: ComponentLabInputsBasicControls,
    Slider: ComponentLabInputsBasicControls,
    Loading: ComponentLabFeedbackBasicControls,
    Skeleton: ComponentLabFeedbackBasicControls,
    EmptyState: ComponentLabFeedbackBasicControls,
    Notifikasi: ComponentLabFeedbackBasicControls,
    Filter: ComponentLabDataBasicControls,
    Pagination: ComponentLabDataBasicControls,
    Chart: ComponentLabDataBasicControls,
    Tabel: ComponentLabDataBasicControls,
    TabelPivot: ComponentLabDataBasicControls,
    Toolbar: ComponentLabDataBasicControls,
    Map: ComponentLabDataBasicControls,
    Layout: ComponentLabLayoutBasicControls,
    Grid: ComponentLabLayoutBasicControls,
    Divider: ComponentLabLayoutBasicControls,
    ScrollDown: ComponentLabLayoutBasicControls,
    Sidebar: ComponentLabLayoutBasicControls,
    Navbar: ComponentLabLayoutBasicControls,
    Menu: ComponentLabLayoutBasicControls,
    Breadcrumb: ComponentLabLayoutBasicControls,
    Burger: ComponentLabLayoutBasicControls,
};

const ADVANCED_CONTROL_REGISTRY = {
    Button: ComponentLabDasarAdvancedControls,
    CustomCard: ComponentLabDasarAdvancedControls,
    Typography: ComponentLabDasarAdvancedControls,
    Icon: ComponentLabDasarAdvancedControls,
    Badge: ComponentLabDasarAdvancedControls,
    Tooltip: ComponentLabDasarAdvancedControls,
    Modal: ComponentLabDasarAdvancedControls,
    Input: ComponentLabInputsAdvancedControls,
    Search: ComponentLabInputsAdvancedControls,
    HybridDropdown: ComponentLabInputsAdvancedControls,
    Checkbox: ComponentLabInputsAdvancedControls,
    Slider: ComponentLabInputsAdvancedControls,
    Loading: ComponentLabFeedbackAdvancedControls,
    Skeleton: ComponentLabFeedbackAdvancedControls,
    EmptyState: ComponentLabFeedbackAdvancedControls,
    Notifikasi: ComponentLabFeedbackAdvancedControls,
    Filter: ComponentLabDataAdvancedControls,
    Pagination: ComponentLabDataAdvancedControls,
    Chart: ComponentLabDataAdvancedControls,
    Tabel: ComponentLabDataAdvancedControls,
    TabelPivot: ComponentLabDataAdvancedControls,
    Toolbar: ComponentLabDataAdvancedControls,
    Map: ComponentLabDataAdvancedControls,
    Layout: ComponentLabLayoutAdvancedControls,
    Grid: ComponentLabLayoutAdvancedControls,
    Divider: ComponentLabLayoutAdvancedControls,
    ScrollDown: ComponentLabLayoutAdvancedControls,
    Sidebar: ComponentLabLayoutAdvancedControls,
    Navbar: ComponentLabLayoutAdvancedControls,
    Menu: ComponentLabLayoutAdvancedControls,
    Breadcrumb: ComponentLabLayoutAdvancedControls,
    Burger: ComponentLabLayoutAdvancedControls,
};

export const hasAdvancedCustomize = selectedComponent => Boolean(ADVANCED_CONTROL_REGISTRY[selectedComponent]);

export function ComponentCustomizePanel({ selectedComponent, settings, updateSetting, onReset, className = "" }) {
    const BasicControls = BASIC_CONTROL_REGISTRY[selectedComponent];
    const componentHasControls = Boolean(BasicControls);

    return (
        <Divider
            mode="frame"
            frameVariant="header"
            headerDivider={false}
            title={selectedComponent === "Tabel" ? "Customize tabel" : "Customize component"}
            surface="filled"
            surfaceColor="auto"
            radius={16}
            headerPaddingX={20}
            headerPaddingY={14}
            padding={16}
            className={`relative z-30 overflow-visible bg-white dark:bg-neutral-900/60 ${className}`}
            actions={(
                <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-neutral-100"
                    aria-label="Reset component settings"
                    title="Reset component settings"
                >
                    <Icon name="refresh" size={13} />
                    <span>Reset</span>
                </button>
            )}
        >
            <Divider
                mode="frame"
                frameVariant="box"
                surface="subtle"
                surfaceColor="auto"
                radius={20}
                padding={30}
                className="overflow-visible"
            >
                <div className={selectedComponent === "Tabel" ? "block" : "grid min-h-0 grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
                    {BasicControls && (
                        <BasicControls
                            selectedComponent={selectedComponent}
                            settings={settings}
                            updateSetting={updateSetting}
                        />
                    )}

                    {!componentHasControls && (
                        <div className="col-span-full rounded-lg border border-dashed border-neutral-200 px-4 py-6 text-center dark:border-white/10">
                            <p className="text-xs font-medium text-neutral-700 dark:text-neutral-200">No component-specific controls yet</p>
                            <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                                Preview untuk {selectedComponent} tetap tersedia. Pengaturan props bisa ditambahkan ke modul kategorinya nanti.
                            </p>
                        </div>
                    )}
                </div>
            </Divider>
        </Divider>
    );
}

export function AdvancedCustomizePanel({ selectedComponent, settings, updateSetting, onReset, className = "" }) {
    const AdvancedControls = ADVANCED_CONTROL_REGISTRY[selectedComponent];
    const hasAdvancedControls = Boolean(AdvancedControls);
    if (!hasAdvancedControls) return null;

    return (
        <section className={`flex h-full min-w-0 max-h-[calc(100vh-3rem)] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900/60 ${className}`}>
            <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-4 py-4 dark:border-white/10 sm:px-5">
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">Customize</h2>
                <button
                    type="button"
                    onClick={onReset}
                    className="grid size-8 shrink-0 place-items-center rounded-lg border border-neutral-200 text-neutral-600 transition hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/[0.06]"
                    aria-label="Reset advanced settings"
                    title="Reset advanced settings"
                >
                    <Icon name="refresh" size={13} />
                </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                {AdvancedControls ? (
                    <AdvancedControls selectedComponent={selectedComponent} settings={settings} updateSetting={updateSetting} />
                ) : (
                    <div className="px-4 py-5 text-xs text-neutral-500">Tidak ada pengaturan lanjutan.</div>
                )}
            </div>
        </section>
    );
}
