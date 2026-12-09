import { useEffect, useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import Input from '@/components/gabungan/inputs/Input';
import Checkbox from '@/components/gabungan/inputs/Checkbox';
import Slider from '@/components/gabungan/inputs/Slider';
import { ColorPickerControl as UniversalColorPickerControl } from '@/components/gabungan/theme/ColorPicker';
import { VARIANT_OPTIONS, normalizeThreeDSides, normalizeVariantName } from '@/components/gabungan/theme/Style';

const displayOptions = [
    { value: 'inline', label: 'Inline' },
    { value: 'floating', label: 'Floating' },
    { value: 'overlay', label: 'Overlay' },
];

const indicatorOptions = [
    { value: 'spinner', label: 'Spinner' },
    { value: 'gif', label: 'GIF' },
    { value: 'dots', label: 'Dots' },
    { value: 'bars', label: 'Bars' },
];

const messagePlacementOptions = [
    { value: 'right', label: 'Beside indicator' },
    { value: 'bottom', label: 'Below indicator' },
];

const floatingPositionOptions = [
    { value: 'bottom-left', label: 'Bottom left' },
    { value: 'bottom-right', label: 'Bottom right' },
    { value: 'top-left', label: 'Top left' },
    { value: 'top-right', label: 'Top right' },
];

const loadingOverlayTypeOptions = [
    { value: 'color', label: 'Color' },
    { value: 'image', label: 'Image (.webp / .png / .jpg)' },
];

const loadingOverlayImageFitOptions = [
    { value: 'cover', label: 'Cover' },
    { value: 'contain', label: 'Contain' },
    { value: 'fill', label: 'Fill' },
];

const skeletonAnimationOptions = [
    { value: 'shimmer', label: 'Shimmer' },
    { value: 'wave', label: 'Wave' },
    { value: 'pulse', label: 'Pulse' },
    { value: 'static', label: 'Static' },
];

const emptyStateVariantOptions = [
    { value: 'default', label: 'Default' },
    { value: 'compact', label: 'Compact' },
];

const emptyStateSurfaceOptions = [
    { value: 'plain', label: 'Plain' },
    { value: 'dashed', label: 'Dashed border' },
    { value: 'card', label: 'Card' },
];

const emptyStateIconSourceOptions = [
    { value: 'icon', label: 'Universal Icon' },
    { value: 'image', label: 'Image (.webp / .png / .jpg)' },
];

const emptyStateIconCardVariantOptions = [
    { value: 'neutral', label: 'Neutral' },
    { value: 'tinted', label: 'Tinted (follow icon color)' },
];

const emptyStateAlignOptions = [
    { value: 'center', label: 'Center' },
    { value: 'left', label: 'Left' },
];

const notificationTypeOptions = [
    { value: 'success', label: 'Success' },
    { value: 'error', label: 'Error' },
    { value: 'warning', label: 'Warning' },
    { value: 'info', label: 'Info' },
    { value: 'loading', label: 'Loading' },
];

const notificationPositionOptions = [
    { value: 'top-right', label: 'Top right' },
    { value: 'top-left', label: 'Top left' },
    { value: 'top-center', label: 'Top center' },
    { value: 'bottom-right', label: 'Bottom right' },
    { value: 'bottom-left', label: 'Bottom left' },
    { value: 'bottom-center', label: 'Bottom center' },
];

const notificationVariantOptions = VARIANT_OPTIONS;
const NOTIFICATION_LIGHT_VARIANTS = new Set(['default', 'soft', 'outlined', 'glass', 'unstyled']);

const gradientDirectionOptions = [
    { value: 'r', label: 'To right →' },
    { value: 'l', label: 'To left ←' },
    { value: 't', label: 'To top ↑' },
    { value: 'b', label: 'To bottom ↓' },
    { value: 'tr', label: 'Top right ↗' },
    { value: 'tl', label: 'Top left ↖' },
    { value: 'br', label: 'Bottom right ↘' },
    { value: 'bl', label: 'Bottom left ↙' },
];

const threeDSideOptions = [
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
];

function NotificationGradientControls({ settings, updateSetting }) {
    return (
        <SelectControl
            label="Gradient direction"
            value={settings.notificationGradientDirection || 'br'}
            onChange={(value) => updateSetting('notificationGradientDirection', value)}
            options={gradientDirectionOptions}
        />
    );
}

function NotificationThreeDControls({ settings, updateSetting }) {
    const selectedSides = normalizeThreeDSides(settings.notificationThreeDSides);

    const toggleSide = (side, checked) => {
        const next = checked
            ? Array.from(new Set([...selectedSides, side]))
            : selectedSides.filter((item) => item !== side);
        updateSetting('notificationThreeDSides', next.length > 0 ? next : ['bottom']);
    };

    return (
        <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="space-y-1.5">
                <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">3D extrusion side</span>
                <div className="grid grid-cols-2 gap-2">
                    {threeDSideOptions.map((option) => {
                        const checked = selectedSides.includes(option.value);
                        return (
                            <Checkbox
                                key={option.value}
                                label={option.label}
                                checked={checked}
                                onChange={(e) => toggleSide(option.value, e.currentTarget.checked)}
                                size={14}
                                radius={4}
                                variant="auto"
                                className="min-w-0 max-w-full"
                                labelClassName="!text-xs !font-medium !text-neutral-700 dark:!text-neutral-200"
                            />
                        );
                    })}
                </div>
            </div>
            <RangeControl
                label="3D depth"
                value={Number(settings.notificationThreeDDepth ?? 4)}
                onChange={(value) => updateSetting('notificationThreeDDepth', value)}
                min={1}
                max={12}
                suffix="px"
            />
        </div>
    );
}

const notificationTypeColors = {
    success: '#16A34A',
    error: '#DC2626',
    warning: '#D97706',
    info: '#2563EB',
    loading: '#2563EB',
};

const notificationTypeTitles = {
    success: 'Berhasil',
    error: 'Terjadi Kesalahan',
    warning: 'Perhatian',
    info: 'Informasi',
    loading: 'Memproses',
};

const notificationTypeIcons = {
    success: 'success',
    error: 'error',
    warning: 'alert',
    info: 'info',
    loading: 'refresh',
};


function SelectControl({ label, value, onChange, options = [], mode = "input", ...props }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <HybridDropdown
                mode={mode}
                value={value ?? ""}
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

function TextControl({ label, value, onChange, placeholder, ...props }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <Input
                type="text"
                value={value ?? ""}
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

function ColorPickerControl({ label, value, onChange, fallback = "#D0021B", ...props }) {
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

function RangeControl({ label, value, onChange, min = 0, max = 100, step = 1, suffix = "", disabled = false }) {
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

function ToggleControl({ label, checked, onChange, disabled = false }) {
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

function AccordionGroup({ title, children, defaultOpen = false }) {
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
            {open && <div className="grid gap-3 px-4 pb-4 pt-1">{children}</div>}
        </section>
    );
}

function IconNameControl({ value, onApply }) {
    const [draft, setDraft] = useState(value || 'database');

    useEffect(() => {
        setDraft(value || 'database');
    }, [value]);

    const apply = () => {
        const nextValue = draft.trim();
        if (nextValue) onApply(nextValue);
    };

    return (
        <label className="grid min-w-0 gap-1.5">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Icon name</span>
            <Input
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.currentTarget.value)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        apply();
                    }
                }}
                onBlur={apply}
                placeholder="database, inbox, search, ph:tray..."
                size="sm"
                radius={8}
                variant="auto"
                className="w-full"
            />
            <span className="text-[10px] leading-4 text-neutral-500 dark:text-neutral-400">Gunakan nama/alias dari Icon universal, lalu tekan Enter.</span>
        </label>
    );
}

function EmptyStateBasicControls({ settings, updateSetting }) {
    const showAction = Boolean(settings.emptyStateShowAction);
    const showSecondaryAction = Boolean(settings.emptyStateShowSecondaryAction);

    return (
        <div className="col-span-full space-y-4">
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <TextControl
                    label="Title"
                    value={settings.emptyStateTitle ?? ''}
                    onChange={(value) => updateSetting('emptyStateTitle', value)}
                    placeholder="Belum ada data"
                />
                <TextControl
                    label="Description"
                    value={settings.emptyStateDescription ?? ''}
                    onChange={(value) => updateSetting('emptyStateDescription', value)}
                    placeholder="Jelaskan kondisi data kosong"
                />
                <SelectControl
                    label="Variant"
                    value={settings.emptyStateVariant || 'default'}
                    onChange={(value) => updateSetting('emptyStateVariant', value)}
                    options={emptyStateVariantOptions}
                />
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                <div className="flex flex-wrap items-center gap-3">
                    <ToggleControl
                        label="Primary action"
                        checked={showAction}
                        onChange={(value) => updateSetting('emptyStateShowAction', value)}
                    />
                    {showAction && (
                        <div className="w-44">
                            <Input
                                type="text"
                                value={settings.emptyStateActionLabel ?? 'Coba lagi'}
                                onChange={(event) => updateSetting('emptyStateActionLabel', event.currentTarget.value)}
                                placeholder="Label tombol utama"
                                size="sm"
                                radius={8}
                                variant="auto"
                                className="w-full"
                            />
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <ToggleControl
                        label="Secondary action"
                        checked={showSecondaryAction}
                        onChange={(value) => updateSetting('emptyStateShowSecondaryAction', value)}
                    />
                    {showSecondaryAction && (
                        <div className="w-44">
                            <Input
                                type="text"
                                value={settings.emptyStateSecondaryActionLabel ?? 'Reset filter'}
                                onChange={(event) => updateSetting('emptyStateSecondaryActionLabel', event.currentTarget.value)}
                                placeholder="Label tombol kedua"
                                size="sm"
                                radius={8}
                                variant="auto"
                                className="w-full"
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}


function NotificationBasicControls({ settings, updateSetting }) {
    const type = settings.notificationType || 'success';
    const showAction = Boolean(settings.notificationShowAction);

    return (
        <div className="col-span-full space-y-4">
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <SelectControl
                    label="Type"
                    value={type}
                    onChange={(value) => {
                        const currentDefaultTitle = notificationTypeTitles[type] || 'Berhasil';
                        const nextDefaultTitle = notificationTypeTitles[value] || 'Informasi';
                        const currentTitle = settings.notificationTitle ?? '';
                        updateSetting('notificationType', value);
                        if (!currentTitle || currentTitle === currentDefaultTitle) updateSetting('notificationTitle', nextDefaultTitle);
                        updateSetting('notificationColor', '');
                        updateSetting('notificationFuseColor', '');
                    }}
                    options={notificationTypeOptions}
                />
                <TextControl
                    label="Title"
                    value={settings.notificationTitle ?? ''}
                    onChange={(value) => updateSetting('notificationTitle', value)}
                    placeholder="Berhasil"
                />
                <TextControl
                    label="Message"
                    value={settings.notificationMessage ?? ''}
                    onChange={(value) => updateSetting('notificationMessage', value)}
                    placeholder="Perubahan berhasil disimpan."
                />
            </div>

            <div className="grid min-w-0 grid-cols-1 items-start gap-4 sm:grid-cols-2">
                <SelectControl
                    label="Position"
                    value={settings.notificationPosition || 'bottom-right'}
                    onChange={(value) => updateSetting('notificationPosition', value)}
                    options={notificationPositionOptions}
                />
                <RangeControl
                    label="Duration"
                    value={Number(settings.notificationDuration ?? 4000)}
                    onChange={(value) => updateSetting('notificationDuration', value)}
                    min={0}
                    max={10000}
                    step={500}
                    suffix="ms"
                />
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                <div className="flex flex-wrap items-center gap-3">
                    <ToggleControl
                        label="Show action"
                        checked={showAction}
                        onChange={(value) => updateSetting('notificationShowAction', value)}
                    />
                    {showAction && (
                        <div className="w-52 max-w-full">
                            <Input
                                type="text"
                                value={settings.notificationActionLabel ?? 'Lihat detail'}
                                onChange={(event) => updateSetting('notificationActionLabel', event.currentTarget.value)}
                                placeholder="Lihat detail"
                                size="sm"
                                radius={8}
                                variant="auto"
                                className="w-full"
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export function ComponentLabFeedbackBasicControls({ selectedComponent, settings, updateSetting }) {
    if (selectedComponent === 'Notifikasi') {
        return <NotificationBasicControls settings={settings} updateSetting={updateSetting} />;
    }

    if (selectedComponent === 'EmptyState') {
        return <EmptyStateBasicControls settings={settings} updateSetting={updateSetting} />;
    }

    if (selectedComponent === 'Skeleton') {
        const autoColor = Boolean(settings.skeletonAutoColor);

        return (
            <div className="col-span-full grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                <RangeControl
                    label="Radius"
                    value={Number(settings.skeletonRadius ?? 8)}
                    onChange={(value) => updateSetting('skeletonRadius', value)}
                    min={0}
                    max={24}
                    suffix="px"
                />
                <RangeControl
                    label="Opacity"
                    value={Number(settings.skeletonOpacity ?? 100)}
                    onChange={(value) => updateSetting('skeletonOpacity', value)}
                    min={10}
                    max={100}
                    suffix="%"
                />
                <ColorPickerControl
                    label="Skeleton color"
                    value={settings.skeletonColor || '#E5E7EB'}
                    onChange={(value) => updateSetting('skeletonColor', value)}
                    fallback="#E5E7EB"
                    disabled={autoColor}
                />
                <ToggleControl
                    label="Auto theme color"
                    checked={autoColor}
                    onChange={(value) => updateSetting('skeletonAutoColor', value)}
                />
            </div>
        );
    }

    if (selectedComponent !== 'Loading') return null;

    const indicator = settings.loadingIndicator || 'gif';

    return (
        <div className="col-span-full grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <TextControl
                label="Message"
                value={settings.loadingMessage ?? ''}
                onChange={(value) => updateSetting('loadingMessage', value)}
                placeholder="Memuat data..."
            />
            <SelectControl
                label="Display"
                value={settings.loadingDisplay || 'floating'}
                onChange={(value) => updateSetting('loadingDisplay', value)}
                options={displayOptions}
            />
            <SelectControl
                label="Indicator"
                value={indicator}
                onChange={(value) => updateSetting('loadingIndicator', value)}
                options={indicatorOptions}
            />
            <RangeControl
                label="Size"
                value={Number(settings.loadingSize ?? 44)}
                onChange={(value) => updateSetting('loadingSize', value)}
                min={16}
                max={80}
                suffix="px"
            />
            {indicator !== 'gif' && (
                <ColorPickerControl
                    label="Indicator color"
                    value={settings.loadingColor || '#D0021B'}
                    onChange={(value) => updateSetting('loadingColor', value)}
                    fallback="#D0021B"
                />
            )}
            <SelectControl
                label="Message position"
                value={settings.loadingMessagePlacement || 'right'}
                onChange={(value) => updateSetting('loadingMessagePlacement', value)}
                options={messagePlacementOptions}
            />
        </div>
    );
}

export function ComponentLabFeedbackAdvancedControls({ selectedComponent, settings, updateSetting }) {

    if (selectedComponent === 'Notifikasi') {
        const type = settings.notificationType || 'success';
        const rawVariant = settings.notificationVariant === 'outline' ? 'outlined' : (settings.notificationVariant || 'default');
        const variant = normalizeVariantName(rawVariant, 'default');
        const isLightVariant = NOTIFICATION_LIGHT_VARIANTS.has(variant);
        const defaultTextColor = isLightVariant ? '#1F2937' : '#FFFFFF';
        const defaultColor = notificationTypeColors[type] || notificationTypeColors.info;
        const showIcon = settings.notificationShowIcon !== false;

        return (
            <>
                <AccordionGroup title="Appearance" defaultOpen>
                    <SelectControl
                        label="Variant"
                        value={variant}
                        onChange={(value) => updateSetting('notificationVariant', value)}
                        options={notificationVariantOptions}
                    />
                    {variant === '3d' && <NotificationThreeDControls settings={settings} updateSetting={updateSetting} />}
                    {variant === 'gradient' && <NotificationGradientControls settings={settings} updateSetting={updateSetting} />}
                    <ColorPickerControl
                        label="Accent color"
                        value={settings.notificationColor || defaultColor}
                        onChange={(value) => updateSetting('notificationColor', value)}
                        fallback={defaultColor}
                    />
                    <div className="pt-1">
                        <ToggleControl
                            label="Show icon"
                            checked={showIcon}
                            onChange={(value) => updateSetting('notificationShowIcon', value)}
                        />
                    </div>
                    {showIcon && (
                        <IconNameControl
                            value={settings.notificationIcon || notificationTypeIcons[type] || 'info'}
                            onApply={(value) => updateSetting('notificationIcon', value)}
                        />
                    )}
                </AccordionGroup>
                <AccordionGroup title="Surface style" defaultOpen>
                    <div className="grid grid-cols-2 gap-3">
                        <ColorPickerControl
                            label="Text color"
                            value={settings.notificationTextColor || defaultTextColor}
                            onChange={(value) => updateSetting('notificationTextColor', value)}
                            fallback={defaultTextColor}
                        />
                        <ColorPickerControl
                            label="Fuse color"
                            value={settings.notificationFuseColor || defaultColor}
                            onChange={(value) => updateSetting('notificationFuseColor', value)}
                            fallback={defaultColor}
                        />
                    </div>
                    <RangeControl
                        label="Width"
                        value={Number(settings.notificationWidth ?? 332)}
                        onChange={(value) => updateSetting('notificationWidth', value)}
                        min={260}
                        max={520}
                        step={4}
                        suffix="px"
                    />
                    <RangeControl
                        label="Radius"
                        value={Number(settings.notificationRadius ?? 12)}
                        onChange={(value) => updateSetting('notificationRadius', value)}
                        min={0}
                        max={32}
                        suffix="px"
                    />
                    <SelectControl
                        label="Fuse position"
                        value={settings.notificationFuse || 'bottom'}
                        onChange={(value) => updateSetting('notificationFuse', value)}
                        options={[{ value: 'bottom', label: 'Bottom' }, { value: 'top', label: 'Top' }]}
                    />
                </AccordionGroup>
                <AccordionGroup title="Micro interaction" defaultOpen>
                    <RangeControl
                        label="Slide duration"
                        value={Number(settings.notificationSlideMs ?? 400)}
                        onChange={(value) => updateSetting('notificationSlideMs', value)}
                        min={120}
                        max={900}
                        step={20}
                        suffix="ms"
                    />
                    <RangeControl
                        label="Settle bounce"
                        value={Number(settings.notificationSettleBounce ?? 0.36) * 100}
                        onChange={(value) => updateSetting('notificationSettleBounce', value / 100)}
                        min={0}
                        max={90}
                        step={1}
                        suffix="%"
                    />
                    <RangeControl
                        label="Swipe distance"
                        value={Number(settings.notificationSwipeDistance ?? 74)}
                        onChange={(value) => updateSetting('notificationSwipeDistance', value)}
                        min={24}
                        max={180}
                        suffix="px"
                    />
                </AccordionGroup>
                <AccordionGroup title="Behavior" defaultOpen>
                    <ToggleControl
                        label="Pause on hover"
                        checked={settings.notificationPauseOnHover === true}
                        onChange={(value) => updateSetting('notificationPauseOnHover', value)}
                    />
                    <ToggleControl
                        label="Dismissible"
                        checked={settings.notificationDismissible !== false}
                        onChange={(value) => updateSetting('notificationDismissible', value)}
                    />
                    <ToggleControl
                        label="Progress indicator"
                        checked={settings.notificationProgress !== false}
                        onChange={(value) => updateSetting('notificationProgress', value)}
                    />
                </AccordionGroup>
            </>
        );
    }

    if (selectedComponent === 'EmptyState') {
        const showIcon = settings.emptyStateShowIcon !== false;
        const showIconCard = settings.emptyStateShowIconCard !== false;
        const iconSource = settings.emptyStateIconSource || 'icon';

        return (
            <>
                <AccordionGroup title="Media & Icon" defaultOpen>
                    <ToggleControl
                        label="Show icon"
                        checked={showIcon}
                        onChange={(value) => updateSetting('emptyStateShowIcon', value)}
                    />
                    {showIcon && (
                        <>
                            <SelectControl
                                label="Source"
                                value={iconSource}
                                onChange={(value) => updateSetting('emptyStateIconSource', value)}
                                options={emptyStateIconSourceOptions}
                            />
                            {iconSource === 'image' ? (
                                <>
                                    <TextControl
                                        label="Image source (.webp)"
                                        value={settings.emptyStateIconImage ?? ''}
                                        onChange={(value) => updateSetting('emptyStateIconImage', value)}
                                        placeholder="/images/empty-state.webp atau URL gambar"
                                    />
                                    <label className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/[0.06]">
                                        <span>Pilih file .webp</span>
                                        <input
                                            type="file"
                                            accept="image/webp,image/*"
                                            className="hidden"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0];
                                                if (!file) return;
                                                const objectUrl = URL.createObjectURL(file);
                                                updateSetting('emptyStateIconImage', objectUrl);
                                                event.target.value = '';
                                            }}
                                        />
                                    </label>
                                    <TextControl
                                        label="Image alt"
                                        value={settings.emptyStateIconImageAlt ?? ''}
                                        onChange={(value) => updateSetting('emptyStateIconImageAlt', value)}
                                        placeholder="Deskripsi singkat gambar"
                                    />
                                    <RangeControl
                                        label="Image size"
                                        value={Number(settings.emptyStateIconSize ?? 40)}
                                        onChange={(value) => updateSetting('emptyStateIconSize', value)}
                                        min={16}
                                        max={96}
                                        suffix="px"
                                    />
                                </>
                            ) : (
                                <>
                                    <IconNameControl
                                        value={settings.emptyStateIcon || 'database'}
                                        onApply={(value) => updateSetting('emptyStateIcon', value)}
                                    />
                                    <RangeControl
                                        label="Icon size"
                                        value={Number(settings.emptyStateIconSize ?? 24)}
                                        onChange={(value) => updateSetting('emptyStateIconSize', value)}
                                        min={16}
                                        max={64}
                                        suffix="px"
                                    />
                                    <ColorPickerControl
                                        label="Icon color"
                                        value={settings.emptyStateIconColor || '#64748B'}
                                        onChange={(value) => updateSetting('emptyStateIconColor', value)}
                                        fallback="#64748B"
                                    />
                                </>
                            )}
                            <ToggleControl
                                label="Show icon card"
                                checked={showIconCard}
                                onChange={(value) => updateSetting('emptyStateShowIconCard', value)}
                            />
                            {showIconCard && (
                                <SelectControl
                                    label="Icon card style"
                                    value={settings.emptyStateIconCardVariant || 'neutral'}
                                    onChange={(value) => updateSetting('emptyStateIconCardVariant', value)}
                                    options={emptyStateIconCardVariantOptions}
                                />
                            )}
                        </>
                    )}
                </AccordionGroup>
                <AccordionGroup title="Container & Layout" defaultOpen>
                    <SelectControl
                        label="Surface style"
                        value={settings.emptyStateSurface || 'plain'}
                        onChange={(value) => updateSetting('emptyStateSurface', value)}
                        options={emptyStateSurfaceOptions}
                    />
                    <SelectControl
                        label="Alignment"
                        value={settings.emptyStateAlign || 'center'}
                        onChange={(value) => updateSetting('emptyStateAlign', value)}
                        options={emptyStateAlignOptions}
                    />
                </AccordionGroup>
            </>
        );
    }

    if (selectedComponent === 'Skeleton') {
        const animate = settings.skeletonAnimate !== false;
        const animation = settings.skeletonAnimation || 'shimmer';

        return (
            <AccordionGroup title="Animation" defaultOpen>
                <ToggleControl
                    label="Animate"
                    checked={animate}
                    onChange={(value) => updateSetting('skeletonAnimate', value)}
                />
                <SelectControl
                    label="Animation"
                    value={animation}
                    onChange={(value) => updateSetting('skeletonAnimation', value)}
                    options={skeletonAnimationOptions}
                    disabled={!animate}
                />
                <RangeControl
                    label="Duration"
                    value={Number(settings.skeletonDuration ?? 1.45)}
                    onChange={(value) => updateSetting('skeletonDuration', value)}
                    min={0.4}
                    max={3}
                    step={0.05}
                    suffix="s"
                    disabled={!animate || animation === 'static'}
                />
            </AccordionGroup>
        );
    }

    if (selectedComponent !== 'Loading') return null;

    const display = settings.loadingDisplay || 'floating';

    if (display === 'inline') {
        return <p className="px-4 py-5 text-xs leading-5 text-neutral-500 dark:text-neutral-400">Inline ditampilkan mengikuti alur konten.</p>;
    }

    return (
        <>
            {display === 'floating' && (
                <AccordionGroup title="Floating position" defaultOpen>
                    <SelectControl
                        label="Position"
                        value={settings.loadingFloatingPosition || 'bottom-left'}
                        onChange={(value) => updateSetting('loadingFloatingPosition', value)}
                        options={floatingPositionOptions}
                    />
                </AccordionGroup>
            )}
            {display === 'overlay' && (() => {
                const overlayType = settings.loadingOverlayType || 'color';

                return (
                    <AccordionGroup title="Overlay appearance" defaultOpen>
                        <SelectControl
                            label="Background type"
                            value={overlayType}
                            onChange={(value) => updateSetting('loadingOverlayType', value)}
                            options={loadingOverlayTypeOptions}
                        />
                        {overlayType === 'image' ? (
                            <>
                                <TextControl
                                    label="Image source (.webp)"
                                    value={settings.loadingOverlayImage ?? ''}
                                    onChange={(value) => updateSetting('loadingOverlayImage', value)}
                                    placeholder="/images/loading-overlay.webp atau URL gambar"
                                />
                                <label className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/[0.06]">
                                    <span>Pilih file .webp</span>
                                    <input
                                        type="file"
                                        accept="image/webp,image/*"
                                        className="hidden"
                                        onChange={(event) => {
                                            const file = event.target.files?.[0];
                                            if (!file) return;
                                            const objectUrl = URL.createObjectURL(file);
                                            updateSetting('loadingOverlayImage', objectUrl);
                                            event.target.value = '';
                                        }}
                                    />
                                </label>
                                <SelectControl
                                    label="Image fit"
                                    value={settings.loadingOverlayImageFit || 'cover'}
                                    onChange={(value) => updateSetting('loadingOverlayImageFit', value)}
                                    options={loadingOverlayImageFitOptions}
                                />
                            </>
                        ) : (
                            <ColorPickerControl
                                label="Overlay color"
                                value={settings.loadingOverlayColor || '#FFFFFF'}
                                onChange={(value) => updateSetting('loadingOverlayColor', value)}
                                fallback="#1F2937"
                            />
                        )}
                        <RangeControl
                            label="Overlay opacity"
                            value={Number(settings.loadingOverlayOpacity ?? 75)}
                            onChange={(value) => updateSetting('loadingOverlayOpacity', value)}
                            min={0}
                            max={100}
                            suffix="%"
                        />
                    </AccordionGroup>
                );
            })()}
        </>
    );
}