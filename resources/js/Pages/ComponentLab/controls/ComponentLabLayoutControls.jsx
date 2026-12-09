import { useEffect, useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import Input from '@/components/gabungan/inputs/Input';
import Checkbox from '@/components/gabungan/inputs/Checkbox';
import Slider from '@/components/gabungan/inputs/Slider';
import { ColorPickerControl as UniversalColorPickerControl } from '@/components/gabungan/theme/ColorPicker';
import { VARIANT_OPTIONS } from '@/components/gabungan/theme/Style';

const autoOrHexColorModeOptions = [
    { value: 'auto', label: 'Auto · Light / Dark' },
    { value: 'custom', label: 'Custom HEX' },
];

const sidebarModeOptions = [
    { value: 'dual', label: 'Dual (Rail + Panel)' },
    { value: 'single', label: 'Single sidebar' },
];

const sidebarRailLayoutOptions = [
    { value: 'vertical', label: 'Vertical (Icon + Label)' },
    { value: 'horizontal', label: 'Horizontal (Row)' },
    { value: 'icon', label: 'Icon only' },
];

const navbarTypeOptions = [
    { value: 'standard', label: 'Standard (Logo left)' },
    { value: 'centered', label: 'Centered logo' },
    { value: 'stacked', label: 'Stacked (2 rows)' },
];

const navbarStyleVariantOptions = [
    { value: 'default', label: 'Default' },
    { value: 'filled', label: 'Filled' },
    { value: 'soft', label: 'Soft' },
    { value: 'outlined', label: 'Outlined' },
    { value: 'glass', label: 'Glass' },
    { value: 'gradient', label: 'Gradient' },
    { value: '3d', label: '3D' },
    { value: 'duotone', label: 'Duotone' },
    { value: 'holographic', label: 'Holographic' },
];

const navbarMenuAlignOptions = [
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' },
];

const navbarActiveOptions = [
    { value: '/overview', label: 'Overview' },
    { value: '/components', label: 'Components' },
    { value: '/resources', label: 'Resources' },
];

const menuAnimationOptions = [
    { value: 'gooey', label: 'Gooey Nav (Liquid)' },
    { value: 'pill', label: 'Pill Nav (ReactBit)' },
    { value: 'card', label: 'Card Nav (ReactBit)' },
    { value: 'underline', label: 'Underline Nav' },
    { value: 'minimal', label: 'Minimal Tabs' },
];

const menuSurfaceVariantOptions = VARIANT_OPTIONS;

const gradientDirectionOptions = [
    { value: 'r', label: 'Left → Right' },
    { value: 'l', label: 'Right → Left' },
    { value: 't', label: 'Bottom → Top' },
    { value: 'b', label: 'Top → Bottom' },
    { value: 'tr', label: 'Bottom-Left → Top-Right' },
    { value: 'tl', label: 'Bottom-Right → Top-Left' },
    { value: 'br', label: 'Top-Left → Bottom-Right' },
    { value: 'bl', label: 'Top-Right → Bottom-Left' },
];

const threeDSideOptions = [
    { value: 'bottom', label: 'Bottom' },
    { value: 'top', label: 'Top' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
];

const menuEffectOptions = [
    { value: 'none', label: 'None' },
    { value: 'glow', label: 'Glow' },
    { value: 'neon', label: 'Neon' },
];

const pillHoverOptions = [
    { value: 'fill', label: 'Circle Fill Roll' },
    { value: 'glide', label: 'Spring Glide' },
    { value: 'none', label: 'None' },
];

const pillIndicatorOptions = [
    { value: 'dot', label: 'Bottom Dot' },
    { value: 'pill', label: 'Active Pill' },
    { value: 'none', label: 'None' },
];

const pillItemStyleOptions = [
    { value: 'default', label: 'Default' },
    { value: 'pill', label: 'Individual Tiles' },
];

const cardDisplayModeOptions = [
    { value: 'expand', label: 'Expand (Melebar menyatu)' },
    { value: 'dropdown', label: 'Dropdown (HybridDropdown)' },
];

const cardTriggerStyleOptions = [
    { value: 'burger-label', label: 'Burger + Label' },
    { value: 'burger', label: 'Burger icon only' },
    { value: 'label', label: 'Label text only' },
];

const cardOpenOnOptions = [
    { value: 'click', label: 'Click' },
    { value: 'hover', label: 'Hover' },
];

const cardEffectOptions = [
    { value: 'rise', label: 'Rise' },
    { value: 'unfold', label: 'Unfold (3D)' },
    { value: 'fade', label: 'Fade Blur' },
];

const menuLayerOptions = [
    { value: 'normal', label: 'Normal' },
    { value: 'elevated', label: 'Elevated' },
    { value: 'floating', label: 'Floating' },
    { value: 'sticky', label: 'Sticky' },
    { value: 'fixed', label: 'Fixed' },
];

const breadcrumbSeparatorOptions = [
    { value: 'chevronRight', label: 'Chevron right' },
    { value: '/', label: 'Slash (/)' },
    { value: '>', label: 'Angle (>)' },
    { value: '•', label: 'Dot (•)' },
    { value: 'arrowUpRight', label: 'Arrow up-right' },
];

const breadcrumbVariantOptions = [
    { value: 'plain', label: 'Plain' },
    { value: 'default', label: 'Card' },
    { value: 'soft', label: 'Soft' },
    { value: 'outlined', label: 'Outlined' },
];

const breadcrumbLevelOptions = [
    { value: '2', label: '2 levels' },
    { value: '3', label: '3 levels' },
    { value: '4', label: '4 levels' },
];

const burgerVariantOptions = [
    { value: 'default', label: 'Default' },
    { value: 'filled', label: 'Filled' },
    { value: 'soft', label: 'Soft' },
    { value: 'outlined', label: 'Outlined' },
    { value: 'ghost', label: 'Ghost' },
    { value: 'glass', label: 'Glass' },
    { value: 'gradient', label: 'Gradient' },
    { value: '3d', label: '3D' },
    { value: 'duotone', label: 'Duotone' },
    { value: 'holographic', label: 'Holographic' },
];

/* -------------------------------------------------------------------------- */
/* Shared UI Control Primitives                                               */
/* -------------------------------------------------------------------------- */

export function SelectControl({ label, value, onChange, options = [], mode = 'input', ...props }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <HybridDropdown
                mode={mode}
                value={value ?? ''}
                options={options}
                onChange={onChange}
                placeholder={`Pilih ${label.toLowerCase()}`}
                searchPlaceholder={`Cari ${label.toLowerCase()}...`}
                allowCustom={false}
                clearable={false}
                size={40}
                radius={8}
                className="w-full"
                {...props}
            />
        </label>
    );
}

export function TextControl({ label, value, onChange, placeholder, ...props }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <Input
                type="text"
                value={value ?? ''}
                onChange={(event) => onChange(event.currentTarget.value)}
                placeholder={placeholder}
                size="sm"
                radius={8}
                variant="auto"
                className="w-full"
                {...props}
            />
        </label>
    );
}

export function ColorPickerControl({ label, value, onChange, fallback = '#D0021B', ...props }) {
    return (
        <UniversalColorPickerControl
            label={label}
            value={value || fallback}
            onChange={onChange}
            fallback={fallback}
            {...props}
        />
    );
}

export function RangeControl({ label, value, onChange, min = 0, max = 100, step = 1, suffix = 'px', disabled = false }) {
    return (
        <Slider
            type="basic"
            label={label}
            value={Number(value ?? min)}
            onChange={onChange}
            min={min}
            max={max}
            step={step}
            valueSuffix={suffix}
            showValue
            showMinMax
            disabled={disabled}
            size={5}
            thumbSize={16}
        />
    );
}

export function ToggleControl({ label, checked, onChange, disabled = false }) {
    return (
        <Checkbox
            label={label}
            checked={Boolean(checked)}
            onChange={(event) => onChange(event.currentTarget.checked)}
            disabled={disabled}
            size={16}
            radius={4}
            variant="auto"
            className="w-fit"
            labelClassName="!text-xs !font-semibold !text-neutral-700 dark:!text-neutral-200"
        />
    );
}

export function AccordionGroup({ title, children, defaultOpen = false }) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <section className="border-b border-neutral-200 last:border-b-0 dark:border-white/10">
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((current) => !current)}
                className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 dark:text-neutral-100 dark:hover:bg-white/[0.035]"
            >
                <span>{title}</span>
                <Icon name={open ? 'chevronUp' : 'chevronDown'} size={15} className="shrink-0 text-neutral-400" />
            </button>
            {open && (
                <div className="grid grid-cols-1 gap-3 px-4 pb-4 pt-1 sm:grid-cols-2">
                    {children}
                </div>
            )}
        </section>
    );
}

export function AutoOrHexColorControl({
    label = 'Color',
    pickerLabel = 'Custom HEX color',
    value = 'auto',
    onChange,
    fallback = '#D0021B',
}) {
    const isCustomHex = typeof value === 'string' && value.startsWith('#');
    const [lastHex, setLastHex] = useState(isCustomHex ? value : fallback);

    useEffect(() => {
        if (typeof value === 'string' && value.startsWith('#')) {
            setLastHex(value);
        }
    }, [value]);

    const handleModeChange = (mode) => {
        if (mode === 'custom') {
            onChange(lastHex || fallback);
        } else {
            onChange('auto');
        }
    };

    if (isCustomHex) {
        return (
            <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2">
                <SelectControl
                    label={label}
                    value="custom"
                    onChange={handleModeChange}
                    options={autoOrHexColorModeOptions}
                />
                <ColorPickerControl
                    label={pickerLabel}
                    value={value}
                    onChange={(nextHex) => {
                        setLastHex(nextHex);
                        onChange(nextHex);
                    }}
                    fallback={fallback}
                />
            </div>
        );
    }

    return (
        <SelectControl
            label={label}
            value="auto"
            onChange={handleModeChange}
            options={autoOrHexColorModeOptions}
        />
    );
}

/* -------------------------------------------------------------------------- */
/* Navigation Controls (Sidebar, Navbar, Menu, Breadcrumb, Burger)            */
/* -------------------------------------------------------------------------- */

export function ComponentLabNavigationBasicControls({ selectedComponent, settings, updateSetting }) {
    if (selectedComponent === 'ScrollDown') {
        const variant = settings.scrollDownVariant || 'default';
        const isGradient = variant === 'gradient';
        const is3D = variant === '3d';

        return (
            <div className="col-span-full space-y-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <SelectControl
                        label="Variant"
                        value={variant}
                        onChange={(value) => updateSetting('scrollDownVariant', value)}
                        options={VARIANT_OPTIONS}
                    />
                    <AutoOrHexColorControl
                        label="Color"
                        pickerLabel="Custom HEX color"
                        value={settings.scrollDownColor || 'auto'}
                        onChange={(value) => updateSetting('scrollDownColor', value)}
                        fallback="#3B82F6"
                    />
                    <RangeControl
                        label="Scroll threshold"
                        value={Number(settings.scrollDownThreshold ?? 24)}
                        onChange={(value) => updateSetting('scrollDownThreshold', value)}
                        min={0}
                        max={160}
                        step={4}
                        suffix="px"
                    />
                    <RangeControl
                        label="Viewport height"
                        value={Number(settings.scrollDownHeight ?? 360)}
                        onChange={(value) => updateSetting('scrollDownHeight', value)}
                        min={240}
                        max={560}
                        step={20}
                        suffix="px"
                    />
                </div>

                {(isGradient || is3D) && (
                    <div className="grid min-w-0 grid-cols-1 gap-4 border-t border-neutral-200/70 pt-3.5 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/10">
                        {isGradient && (
                            <SelectControl
                                label="Gradient direction"
                                value={settings.scrollDownGradientDirection || 'br'}
                                onChange={(value) => updateSetting('scrollDownGradientDirection', value)}
                                options={gradientDirectionOptions}
                            />
                        )}
                        {is3D && (
                            <>
                                <SelectControl
                                    label="3D extrusion side"
                                    value={Array.isArray(settings.scrollDownThreeDSides) ? (settings.scrollDownThreeDSides[0] || 'bottom') : 'bottom'}
                                    onChange={(value) => updateSetting('scrollDownThreeDSides', [value])}
                                    options={threeDSideOptions}
                                />
                                <RangeControl
                                    label="3D depth"
                                    value={Number(settings.scrollDownThreeDDepth ?? 4)}
                                    onChange={(value) => updateSetting('scrollDownThreeDDepth', value)}
                                    min={1}
                                    max={12}
                                    step={1}
                                    suffix="px"
                                />
                                <div className="flex items-center pt-4">
                                    <ToggleControl
                                        label="3D top bevel"
                                        checked={Boolean(settings.scrollDownThreeDBevel)}
                                        onChange={(value) => updateSetting('scrollDownThreeDBevel', value)}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                    <ToggleControl
                        label="Show navbar"
                        checked={settings.scrollDownShowNavbar !== false}
                        onChange={(value) => updateSetting('scrollDownShowNavbar', value)}
                    />
                    <ToggleControl
                        label="Show floatingNavbar"
                        checked={settings.scrollDownShowFloatingNavbar !== false}
                        onChange={(value) => updateSetting('scrollDownShowFloatingNavbar', value)}
                    />
                    <ToggleControl
                        label="Show footer"
                        checked={settings.scrollDownShowFooter !== false}
                        onChange={(value) => updateSetting('scrollDownShowFooter', value)}
                    />
                </div>
            </div>
        );
    }

    if (selectedComponent === 'Sidebar') {
        const mode = settings.sidebarMode || 'dual';
        const isDual = mode === 'dual';
        const isSingleIconOnly = !isDual && Boolean(settings.sidebarSingleIconOnly);
        const isBurgerEnabled = !isDual && Boolean(settings.sidebarWithBurger);

        return (
            <div className="col-span-full space-y-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <SelectControl
                        label="Sidebar mode"
                        value={mode}
                        onChange={(value) => updateSetting('sidebarMode', value)}
                        options={sidebarModeOptions}
                    />
                    <SelectControl
                        label="Rail layout"
                        value={settings.sidebarRailLayout || 'horizontal'}
                        onChange={(value) => {
                            updateSetting('sidebarRailLayout', value);
                            const presetWidth = value === 'horizontal' ? 144 : value === 'icon' ? 56 : 72;
                            updateSetting('sidebarRailWidth', presetWidth);
                        }}
                        options={sidebarRailLayoutOptions}
                        disabled={!isDual}
                    />
                    <RangeControl
                        label="Panel width"
                        value={Number(settings.sidebarPanelWidth ?? 210)}
                        onChange={(value) => updateSetting('sidebarPanelWidth', value)}
                        min={56}
                        max={280}
                        step={4}
                        suffix="px"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                    {isDual ? (
                        <>
                            <ToggleControl
                                label="Secondary panel open"
                                checked={settings.sidebarPanelOpen !== false}
                                onChange={(value) => updateSetting('sidebarPanelOpen', value)}
                            />
                            <ToggleControl
                                label="Collapsible (< / > button)"
                                checked={settings.sidebarCollapsible !== false}
                                onChange={(value) => updateSetting('sidebarCollapsible', value)}
                            />
                            <ToggleControl
                                label="Toggle outside edge"
                                checked={settings.sidebarToggleOutside !== false}
                                onChange={(value) => updateSetting('sidebarToggleOutside', value)}
                                disabled={settings.sidebarCollapsible === false}
                            />
                        </>
                    ) : (
                        <>
                            <ToggleControl
                                label="Icon only"
                                checked={isSingleIconOnly}
                                onChange={(value) => updateSetting('sidebarSingleIconOnly', value)}
                            />
                            <ToggleControl
                                label="Burger toggle"
                                checked={isBurgerEnabled}
                                onChange={(value) => updateSetting('sidebarWithBurger', value)}
                            />
                            <ToggleControl
                                label="Sidebar open"
                                checked={settings.sidebarBurgerOpened !== false}
                                onChange={(value) => updateSetting('sidebarBurgerOpened', value)}
                                disabled={!isBurgerEnabled}
                            />
                        </>
                    )}
                </div>
            </div>
        );
    }

    if (selectedComponent === 'Navbar') {
        const currentType = ['standard', 'centered', 'stacked'].includes(settings.navbarType)
            ? settings.navbarType
            : 'standard';
        const showCta = settings.navbarShowCta !== false;
        const showBurger = settings.navbarBurger !== false;

        return (
            <div className="col-span-full space-y-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <SelectControl
                        label="Navbar type"
                        value={currentType}
                        onChange={(value) => updateSetting('navbarType', value)}
                        options={navbarTypeOptions}
                    />
                    <SelectControl
                        label="Menu alignment"
                        value={settings.navbarMenuAlign || 'center'}
                        onChange={(value) => updateSetting('navbarMenuAlign', value)}
                        options={navbarMenuAlignOptions}
                        disabled={currentType === 'centered'}
                    />
                    <RangeControl
                        label="Height"
                        value={Number(settings.navbarHeight ?? 64)}
                        onChange={(value) => updateSetting('navbarHeight', value)}
                        min={48}
                        max={88}
                        step={2}
                        suffix="px"
                    />
                    <RangeControl
                        label="Horizontal padding"
                        value={Number(settings.navbarPaddingX ?? 20)}
                        onChange={(value) => updateSetting('navbarPaddingX', value)}
                        min={8}
                        max={40}
                        step={2}
                        suffix="px"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                    <ToggleControl
                        label="Show action button"
                        checked={showCta}
                        onChange={(value) => updateSetting('navbarShowCta', value)}
                    />
                    <ToggleControl
                        label="Show mobile burger"
                        checked={showBurger}
                        onChange={(value) => {
                            updateSetting('navbarBurger', value);
                            if (!value) updateSetting('navbarMobilePreview', false);
                        }}
                    />
                    <ToggleControl
                        label="Mobile drawer preview"
                        checked={showBurger && Boolean(settings.navbarMobilePreview)}
                        onChange={(value) => updateSetting('navbarMobilePreview', value)}
                        disabled={!showBurger}
                    />
                </div>
            </div>
        );
    }

    if (selectedComponent === 'Menu') {
        const animation = settings.menuAnimation || 'gooey';
        const isUnderline = animation === 'underline';
        const isCard = animation === 'card';
        const variant = settings.menuVariant || 'glass';
        const isGradient = variant === 'gradient';
        const is3D = variant === '3d';

        return (
            <div className="col-span-full space-y-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <SelectControl
                        label="Animation"
                        value={animation}
                        onChange={(value) => updateSetting('menuAnimation', value)}
                        options={menuAnimationOptions}
                    />
                    <SelectControl
                        label="Frame variant"
                        value={variant}
                        onChange={(value) => updateSetting('menuVariant', value)}
                        options={menuSurfaceVariantOptions}
                        disabled={isUnderline}
                    />
                    <RangeControl
                        label="Size"
                        value={Number(settings.menuSize ?? 38)}
                        onChange={(value) => updateSetting('menuSize', value)}
                        min={26}
                        max={64}
                        step={2}
                        suffix="px"
                    />
                    <AutoOrHexColorControl
                        label="Surface color"
                        pickerLabel="Custom HEX color"
                        value={settings.menuSurfaceColor || 'auto'}
                        onChange={(value) => updateSetting('menuSurfaceColor', value)}
                        fallback="#18181B"
                    />
                </div>

                {(isGradient || is3D) && (
                    <div className="grid min-w-0 grid-cols-1 gap-4 border-t border-neutral-200/70 pt-3.5 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/10">
                        {isGradient && (
                            <SelectControl
                                label="Gradient direction"
                                value={settings.menuGradientDirection || 'br'}
                                onChange={(value) => updateSetting('menuGradientDirection', value)}
                                options={gradientDirectionOptions}
                            />
                        )}
                        {is3D && (
                            <>
                                <SelectControl
                                    label="3D extrusion side"
                                    value={Array.isArray(settings.menuThreeDSides) ? (settings.menuThreeDSides[0] || 'bottom') : 'bottom'}
                                    onChange={(value) => updateSetting('menuThreeDSides', [value])}
                                    options={threeDSideOptions}
                                />
                                <RangeControl
                                    label="3D depth"
                                    value={Number(settings.menuThreeDDepth ?? 4)}
                                    onChange={(value) => updateSetting('menuThreeDDepth', value)}
                                    min={1}
                                    max={12}
                                    step={1}
                                    suffix="px"
                                />
                                <div className="flex items-center pt-4">
                                    <ToggleControl
                                        label="3D top bevel"
                                        checked={Boolean(settings.menuThreeDBevel)}
                                        onChange={(value) => updateSetting('menuThreeDBevel', value)}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                    <ToggleControl
                        label="Frame border"
                        checked={Boolean(settings.menuBorderEnabled)}
                        onChange={(value) => updateSetting('menuBorderEnabled', value)}
                        disabled={isUnderline || variant === 'unstyled'}
                    />
                    {!isCard && (
                        <>
                            <ToggleControl
                                label="Show item icons"
                                checked={Boolean(settings.menuShowIcons)}
                                onChange={(value) => updateSetting('menuShowIcons', value)}
                            />
                            <ToggleControl
                                label="Hover highlight"
                                checked={settings.menuHoverEffect !== false}
                                onChange={(value) => updateSetting('menuHoverEffect', value)}
                            />
                            <ToggleControl
                                label="Include dropdown (HybridDropdown)"
                                checked={Boolean(settings.menuWithDropdown)}
                                onChange={(value) => updateSetting('menuWithDropdown', value)}
                            />
                        </>
                    )}
                </div>
            </div>
        );
    }

    if (selectedComponent === 'Breadcrumb') {
        return (
            <div className="col-span-full space-y-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <RangeControl
                        label="Text & icon size"
                        value={Number(settings.breadcrumbSize ?? 14)}
                        onChange={(value) => updateSetting('breadcrumbSize', value)}
                        min={11}
                        max={20}
                        step={1}
                        suffix="px"
                    />
                    <RangeControl
                        label="Item gap"
                        value={Number(settings.breadcrumbGap ?? 8)}
                        onChange={(value) => updateSetting('breadcrumbGap', value)}
                        min={2}
                        max={20}
                        step={1}
                        suffix="px"
                    />
                    <SelectControl
                        label="Separator"
                        value={settings.breadcrumbSeparator || 'chevronRight'}
                        onChange={(value) => updateSetting('breadcrumbSeparator', value)}
                        options={breadcrumbSeparatorOptions}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                    <ToggleControl
                        label="Show home icon"
                        checked={settings.breadcrumbShowHomeIcon !== false}
                        onChange={(value) => updateSetting('breadcrumbShowHomeIcon', value)}
                    />
                </div>
            </div>
        );
    }

    if (selectedComponent === 'Burger') {
        return (
            <div className="col-span-full space-y-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <RangeControl
                        label="Icon size"
                        value={Number(settings.burgerSize ?? 22)}
                        onChange={(value) => updateSetting('burgerSize', value)}
                        min={16}
                        max={40}
                        step={1}
                        suffix="px"
                    />
                    <RangeControl
                        label="Line thickness"
                        value={Number(settings.burgerLineSize ?? 2)}
                        onChange={(value) => updateSetting('burgerLineSize', value)}
                        min={1}
                        max={6}
                        step={1}
                        suffix="px"
                    />
                    <AutoOrHexColorControl
                        label="Icon color"
                        pickerLabel="Icon HEX color"
                        value={settings.burgerColor || 'auto'}
                        onChange={(value) => updateSetting('burgerColor', value)}
                        fallback="#F5F5F5"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                    <ToggleControl
                        label="Opened state (X)"
                        checked={Boolean(settings.burgerOpened)}
                        onChange={(value) => updateSetting('burgerOpened', value)}
                    />
                    <ToggleControl
                        label="Button container"
                        checked={settings.burgerWithBox !== false}
                        onChange={(value) => updateSetting('burgerWithBox', value)}
                    />
                </div>
            </div>
        );
    }

    return null;
}

export function ComponentLabNavigationAdvancedControls({ selectedComponent, settings, updateSetting }) {
    if (selectedComponent === 'ScrollDown') {
        const variant = settings.scrollDownVariant || 'default';
        const isGradient = variant === 'gradient';
        const is3D = variant === '3d';

        return (
            <>
                {(isGradient || is3D) && (
                    <AccordionGroup title="Variant Appearance" defaultOpen>
                        {isGradient && (
                            <SelectControl
                                label="Gradient direction"
                                value={settings.scrollDownGradientDirection || 'br'}
                                onChange={(value) => updateSetting('scrollDownGradientDirection', value)}
                                options={gradientDirectionOptions}
                            />
                        )}
                        {is3D && (
                            <>
                                <SelectControl
                                    label="3D extrusion side"
                                    value={Array.isArray(settings.scrollDownThreeDSides) ? (settings.scrollDownThreeDSides[0] || 'bottom') : 'bottom'}
                                    onChange={(value) => updateSetting('scrollDownThreeDSides', [value])}
                                    options={threeDSideOptions}
                                />
                                <RangeControl
                                    label="3D depth"
                                    value={Number(settings.scrollDownThreeDDepth ?? 4)}
                                    onChange={(value) => updateSetting('scrollDownThreeDDepth', value)}
                                    min={1}
                                    max={12}
                                    step={1}
                                    suffix="px"
                                />
                                <div className="flex items-center pt-1">
                                    <ToggleControl
                                        label="3D top bevel"
                                        checked={Boolean(settings.scrollDownThreeDBevel)}
                                        onChange={(value) => updateSetting('scrollDownThreeDBevel', value)}
                                    />
                                </div>
                            </>
                        )}
                    </AccordionGroup>
                )}

                <AccordionGroup title="Navbar & Floating Labels" defaultOpen>
                    <TextControl
                        label="Top navbar title"
                        value={settings.scrollDownNavbarTitle ?? 'Header Slot (Fixed Top)'}
                        onChange={(value) => updateSetting('scrollDownNavbarTitle', value)}
                        placeholder="Header Slot (Fixed Top)"
                        disabled={settings.scrollDownShowNavbar === false}
                    />
                    <TextControl
                        label="Floating navbar text"
                        value={settings.scrollDownFloatingLabel ?? 'Floating Navbar Active'}
                        onChange={(value) => updateSetting('scrollDownFloatingLabel', value)}
                        placeholder="Floating Navbar Active"
                        disabled={settings.scrollDownShowFloatingNavbar === false}
                    />
                </AccordionGroup>
            </>
        );
    }

    if (selectedComponent === 'Sidebar') {
        return (
            <AccordionGroup title="Rail & Accent Style" defaultOpen>
                <RangeControl
                    label="Rail width"
                    value={Number(settings.sidebarRailWidth ?? ((settings.sidebarRailLayout || 'horizontal') === 'horizontal' ? 144 : (settings.sidebarRailLayout || 'horizontal') === 'icon' ? 56 : 72))}
                    onChange={(value) => updateSetting('sidebarRailWidth', value)}
                    min={52}
                    max={180}
                    step={4}
                    suffix="px"
                    disabled={(settings.sidebarMode || 'dual') !== 'dual'}
                />
                <AutoOrHexColorControl
                    label="Accent color"
                    pickerLabel="Accent HEX color"
                    value={settings.sidebarColor || 'auto'}
                    onChange={(value) => updateSetting('sidebarColor', value)}
                    fallback="#2563EB"
                />
                <div className="flex items-center pt-1">
                    <ToggleControl
                        label="Compact density"
                        checked={Boolean(settings.sidebarCompact)}
                        onChange={(value) => updateSetting('sidebarCompact', value)}
                    />
                </div>
                <div className="flex items-center pt-1">
                    <ToggleControl
                        label="With border"
                        checked={settings.sidebarWithBorder !== false}
                        onChange={(value) => updateSetting('sidebarWithBorder', value)}
                    />
                </div>
            </AccordionGroup>
        );
    }

    if (selectedComponent === 'Navbar') {
        const showCta = settings.navbarShowCta !== false;
        const useContainer = Boolean(settings.navbarContainer);

        return (
            <>
                <AccordionGroup title="Style & Color" defaultOpen>
                    <SelectControl
                        label="Variant (Style)"
                        value={settings.navbarVariant || 'default'}
                        onChange={(value) => updateSetting('navbarVariant', value)}
                        options={navbarStyleVariantOptions}
                    />
                    <AutoOrHexColorControl
                        label="Color"
                        pickerLabel="Custom HEX color"
                        value={settings.navbarColor || 'auto'}
                        onChange={(value) => updateSetting('navbarColor', value)}
                        fallback="#D0021B"
                    />
                    <RangeControl
                        label="Radius"
                        value={Number(settings.navbarRadius ?? 14)}
                        onChange={(value) => updateSetting('navbarRadius', value)}
                        min={0}
                        max={32}
                        step={2}
                        suffix="px"
                    />
                </AccordionGroup>

                <AccordionGroup title="Brand & Action" defaultOpen>
                    <TextControl
                        label="Brand name (AppLogo)"
                        value={settings.navbarBrandName ?? 'Logo name'}
                        onChange={(value) => updateSetting('navbarBrandName', value)}
                        placeholder="Logo name"
                    />
                    <TextControl
                        label="Tagline (AppLogo)"
                        value={settings.navbarTagline ?? 'Tagline'}
                        onChange={(value) => updateSetting('navbarTagline', value)}
                        placeholder="Tagline"
                    />
                    <TextControl
                        label="Logo image URL"
                        value={settings.navbarLogoSrc ?? ''}
                        onChange={(value) => updateSetting('navbarLogoSrc', value)}
                        placeholder="https://example.com/logo.png"
                    />
                    <TextControl
                        label="Action button label"
                        value={settings.navbarCtaLabel ?? 'Sign in'}
                        onChange={(value) => updateSetting('navbarCtaLabel', value)}
                        placeholder="Sign in"
                        disabled={!showCta}
                    />
                </AccordionGroup>

                <AccordionGroup title="Navigation & Typography" defaultOpen>
                    <SelectControl
                        label="Active menu"
                        value={settings.navbarActiveItem || '/components'}
                        onChange={(value) => updateSetting('navbarActiveItem', value)}
                        options={navbarActiveOptions}
                    />
                    <RangeControl
                        label="Menu item gap"
                        value={Number(settings.navbarItemGap ?? 6)}
                        onChange={(value) => updateSetting('navbarItemGap', value)}
                        min={0}
                        max={24}
                        step={2}
                        suffix="px"
                    />
                    <RangeControl
                        label="Font size"
                        value={Number(settings.navbarFontSize ?? 14)}
                        onChange={(value) => updateSetting('navbarFontSize', value)}
                        min={12}
                        max={18}
                        step={1}
                        suffix="px"
                    />
                    <RangeControl
                        label="Icon size"
                        value={Number(settings.navbarIconSize ?? 16)}
                        onChange={(value) => updateSetting('navbarIconSize', value)}
                        min={12}
                        max={24}
                        step={1}
                        suffix="px"
                    />
                </AccordionGroup>

                <AccordionGroup title="Inner Container">
                    <div className="flex items-center pt-1">
                        <ToggleControl
                            label="Wrap with Container"
                            checked={useContainer}
                            onChange={(value) => updateSetting('navbarContainer', value)}
                        />
                    </div>
                    <RangeControl
                        label="Container max width"
                        value={Number(settings.navbarContainerSize ?? 1280)}
                        onChange={(value) => updateSetting('navbarContainerSize', value)}
                        min={640}
                        max={1440}
                        step={40}
                        suffix="px"
                        disabled={!useContainer}
                    />
                </AccordionGroup>
            </>
        );
    }

    if (selectedComponent === 'Menu') {
        const animation = settings.menuAnimation || 'gooey';
        const isGooey = animation === 'gooey';
        const isPill = animation === 'pill';
        const isCard = animation === 'card';
        const isUnderline = animation === 'underline';
        const showIndicatorRadius = !isCard && !isUnderline;

        return (
            <>
                <AccordionGroup title="Active Indicator & Style" defaultOpen>
                    <AutoOrHexColorControl
                        label={isCard ? 'Card accent color' : 'Active indicator color'}
                        pickerLabel="Custom HEX color"
                        value={settings.menuColor || 'auto'}
                        onChange={(value) => updateSetting('menuColor', value)}
                        fallback="#3B82F6"
                    />
                    {showIndicatorRadius && (
                        <RangeControl
                            label="Indicator radius"
                            value={Math.min(48, Number(settings.menuIndicatorRadius ?? 48))}
                            onChange={(value) => updateSetting('menuIndicatorRadius', value)}
                            min={0}
                            max={48}
                            step={2}
                            suffix="px"
                        />
                    )}
                    <SelectControl
                        label="Effect"
                        value={settings.menuEffect || 'none'}
                        onChange={(value) => updateSetting('menuEffect', value)}
                        options={menuEffectOptions}
                    />
                    <SelectControl
                        label="Layer"
                        value={settings.menuLayer || 'normal'}
                        onChange={(value) => updateSetting('menuLayer', value)}
                        options={menuLayerOptions}
                    />
                    <RangeControl
                        label="Frame radius"
                        value={Math.min(48, Number(settings.menuRadius ?? 48))}
                        onChange={(value) => updateSetting('menuRadius', value)}
                        min={0}
                        max={48}
                        step={2}
                        suffix="px"
                    />
                </AccordionGroup>

                {isGooey && (
                    <AccordionGroup title="Gooey Liquid Physics" defaultOpen>
                        <RangeControl
                            label="Animation time"
                            value={Number(settings.menuAnimationTime ?? 600)}
                            onChange={(value) => updateSetting('menuAnimationTime', value)}
                            min={200}
                            max={1500}
                            step={50}
                            suffix="ms"
                        />
                        <RangeControl
                            label="Particle count"
                            value={Number(settings.menuParticleCount ?? 15)}
                            onChange={(value) => updateSetting('menuParticleCount', value)}
                            min={0}
                            max={30}
                            step={1}
                            suffix=""
                        />
                        <RangeControl
                            label="Time variance"
                            value={Number(settings.menuTimeVariance ?? 300)}
                            onChange={(value) => updateSetting('menuTimeVariance', value)}
                            min={0}
                            max={800}
                            step={25}
                            suffix="ms"
                        />
                        <RangeControl
                            label="Particle spread"
                            value={Number(settings.menuSpread ?? 56)}
                            onChange={(value) => updateSetting('menuSpread', value)}
                            min={10}
                            max={120}
                            step={2}
                            suffix="px"
                        />
                        <RangeControl
                            label="Gooeyness (viscosity)"
                            value={Math.round(Number(settings.menuGooeyness ?? 0.5) * 100)}
                            onChange={(value) => updateSetting('menuGooeyness', value / 100)}
                            min={0}
                            max={100}
                            step={5}
                            suffix="%"
                        />
                        <RangeControl
                            label="Spring wobble"
                            value={Math.round(Number(settings.menuWobble ?? 0.5) * 100)}
                            onChange={(value) => updateSetting('menuWobble', value / 100)}
                            min={0}
                            max={100}
                            step={5}
                            suffix="%"
                        />
                    </AccordionGroup>
                )}

                {isPill && (
                    <AccordionGroup title="PillNav Physics & Motion" defaultOpen>
                        <SelectControl
                            label="Hover effect"
                            value={settings.menuPillHoverEffect || 'fill'}
                            onChange={(value) => updateSetting('menuPillHoverEffect', value)}
                            options={pillHoverOptions}
                        />
                        <SelectControl
                            label="Active indicator"
                            value={settings.menuPillIndicator || 'dot'}
                            onChange={(value) => updateSetting('menuPillIndicator', value)}
                            options={pillIndicatorOptions}
                        />
                        <SelectControl
                            label="Item style"
                            value={settings.menuPillItemStyle || 'default'}
                            onChange={(value) => updateSetting('menuPillItemStyle', value)}
                            options={pillItemStyleOptions}
                        />
                        <RangeControl
                            label="Spring bounce"
                            value={Math.round(Number(settings.menuPillBounce ?? 0.3) * 100)}
                            onChange={(value) => updateSetting('menuPillBounce', value / 100)}
                            min={0}
                            max={100}
                            step={5}
                            suffix="%"
                        />
                        <RangeControl
                            label="Elastic stretch"
                            value={Math.round(Number(settings.menuPillStretch ?? 0.5) * 100)}
                            onChange={(value) => updateSetting('menuPillStretch', value / 100)}
                            min={0}
                            max={100}
                            step={5}
                            suffix="%"
                        />
                    </AccordionGroup>
                )}

                {isCard && (
                    <AccordionGroup title="Card Menu & Motion" defaultOpen>
                        <SelectControl
                            label="Menu mode"
                            value={settings.menuCardDisplayMode || 'expand'}
                            onChange={(value) => updateSetting('menuCardDisplayMode', value)}
                            options={cardDisplayModeOptions}
                        />
                        <SelectControl
                            label="Trigger style"
                            value={settings.menuCardTriggerStyle || 'burger-label'}
                            onChange={(value) => updateSetting('menuCardTriggerStyle', value)}
                            options={cardTriggerStyleOptions}
                        />
                        <TextControl
                            label="Trigger label"
                            value={settings.menuCardMenuText ?? 'Menu'}
                            onChange={(value) => updateSetting('menuCardMenuText', value)}
                            placeholder="Menu"
                            disabled={(settings.menuCardTriggerStyle || 'burger-label') === 'burger'}
                        />
                        <SelectControl
                            label="Trigger on"
                            value={settings.menuCardOpenOn || 'click'}
                            onChange={(value) => updateSetting('menuCardOpenOn', value)}
                            options={cardOpenOnOptions}
                        />
                        <SelectControl
                            label="Card reveal effect"
                            value={settings.menuCardEffect || 'rise'}
                            onChange={(value) => updateSetting('menuCardEffect', value)}
                            options={cardEffectOptions}
                        />
                        <RangeControl
                            label="Card height"
                            value={Number(settings.menuCardHeight ?? 168)}
                            onChange={(value) => updateSetting('menuCardHeight', value)}
                            min={120}
                            max={260}
                            step={8}
                            suffix="px"
                        />
                        <RangeControl
                            label="Animation speed"
                            value={Math.round(Number(settings.menuCardSpeed ?? 1) * 100)}
                            onChange={(value) => updateSetting('menuCardSpeed', value / 100)}
                            min={40}
                            max={200}
                            step={10}
                            suffix="%"
                        />
                        <RangeControl
                            label="Spring bounce"
                            value={Math.round(Number(settings.menuCardBounce ?? 0.2) * 100)}
                            onChange={(value) => updateSetting('menuCardBounce', value / 100)}
                            min={0}
                            max={100}
                            step={5}
                            suffix="%"
                        />
                    </AccordionGroup>
                )}
            </>
        );
    }

    if (selectedComponent === 'Breadcrumb') {
        const variant = settings.breadcrumbVariant || 'plain';

        return (
            <>
                <AccordionGroup title="Items & Colors" defaultOpen>
                    <SelectControl
                        label="Path depth"
                        value={String(settings.breadcrumbLevels ?? 3)}
                        onChange={(value) => updateSetting('breadcrumbLevels', Number(value))}
                        options={breadcrumbLevelOptions}
                    />
                    <TextControl
                        label="Current page label"
                        value={settings.breadcrumbCurrentLabel ?? 'Button'}
                        onChange={(value) => updateSetting('breadcrumbCurrentLabel', value)}
                        placeholder="Button"
                    />
                    <ColorPickerControl
                        label="Link color"
                        value={settings.breadcrumbColor || '#64748B'}
                        onChange={(value) => updateSetting('breadcrumbColor', value)}
                        fallback="#64748B"
                    />
                    <ColorPickerControl
                        label="Active color"
                        value={settings.breadcrumbActiveColor || '#D0021B'}
                        onChange={(value) => updateSetting('breadcrumbActiveColor', value)}
                        fallback="#D0021B"
                    />
                </AccordionGroup>

                <AccordionGroup title="Container Surface" defaultOpen>
                    <SelectControl
                        label="Surface variant"
                        value={variant}
                        onChange={(value) => updateSetting('breadcrumbVariant', value)}
                        options={breadcrumbVariantOptions}
                    />
                    {variant !== 'plain' && (
                        <>
                            {variant !== 'default' && (
                                <ColorPickerControl
                                    label="Surface color"
                                    value={settings.breadcrumbSurfaceColor || '#2563EB'}
                                    onChange={(value) => updateSetting('breadcrumbSurfaceColor', value)}
                                    fallback="#2563EB"
                                />
                            )}
                            <RangeControl
                                label="Padding X"
                                value={Number(settings.breadcrumbPaddingX ?? 12)}
                                onChange={(value) => updateSetting('breadcrumbPaddingX', value)}
                                min={4}
                                max={28}
                                step={2}
                                suffix="px"
                            />
                            <RangeControl
                                label="Padding Y"
                                value={Number(settings.breadcrumbPaddingY ?? 8)}
                                onChange={(value) => updateSetting('breadcrumbPaddingY', value)}
                                min={2}
                                max={20}
                                step={2}
                                suffix="px"
                            />
                            <RangeControl
                                label="Radius"
                                value={Number(settings.breadcrumbRadius ?? 10)}
                                onChange={(value) => updateSetting('breadcrumbRadius', value)}
                                min={0}
                                max={24}
                                step={2}
                                suffix="px"
                            />
                        </>
                    )}
                </AccordionGroup>
            </>
        );
    }

    if (selectedComponent === 'Burger') {
        const withBox = settings.burgerWithBox !== false;

        return (
            <>
                <AccordionGroup title="Animation & State" defaultOpen>
                    <RangeControl
                        label="Transition duration"
                        value={Number(settings.burgerTransitionDuration ?? 250)}
                        onChange={(value) => updateSetting('burgerTransitionDuration', value)}
                        min={0}
                        max={600}
                        step={25}
                        suffix="ms"
                    />
                    <div className="flex items-end pb-1">
                        <ToggleControl
                            label="Disabled"
                            checked={Boolean(settings.burgerDisabled)}
                            onChange={(value) => updateSetting('burgerDisabled', value)}
                        />
                    </div>
                </AccordionGroup>

                {withBox && (
                    <AccordionGroup title="Button Container" defaultOpen>
                        <SelectControl
                            label="Container variant"
                            value={settings.burgerVariant || 'default'}
                            onChange={(value) => updateSetting('burgerVariant', value)}
                            options={burgerVariantOptions}
                        />
                        <AutoOrHexColorControl
                            label="Container color"
                            pickerLabel="Container HEX color"
                            value={settings.burgerVariantColor || 'auto'}
                            onChange={(value) => updateSetting('burgerVariantColor', value)}
                            fallback="#D0021B"
                        />
                        <RangeControl
                            label="Box size"
                            value={Number(settings.burgerBoxSize ?? 48)}
                            onChange={(value) => updateSetting('burgerBoxSize', value)}
                            min={32}
                            max={72}
                            step={2}
                            suffix="px"
                        />
                        <RangeControl
                            label="Radius"
                            value={Number(settings.burgerRadius ?? 12)}
                            onChange={(value) => updateSetting('burgerRadius', value)}
                            min={0}
                            max={36}
                            step={2}
                            suffix="px"
                        />
                    </AccordionGroup>
                )}
            </>
        );
    }

    return null;
}
