import {
    SelectControl,
    TextControl,
    RangeControl,
    ToggleControl,
    AccordionGroup,
    AutoOrHexColorControl,
    ComponentLabNavigationBasicControls,
    ComponentLabNavigationAdvancedControls,
} from './ComponentLabLayoutControls';

const layoutAlignOptions = [
    { value: 'stretch', label: 'Stretch' },
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' },
];

const layoutVariantOptions = [
    { value: 'default', label: 'Default' },
    { value: 'filled', label: 'Filled' },
    { value: 'soft', label: 'Soft' },
    { value: 'outlined', label: 'Outlined' },
    { value: 'glass', label: 'Glass' },
    { value: 'gradient', label: 'Gradient' },
    { value: '3d', label: '3D' },
    { value: 'duotone', label: 'Duotone' },
    { value: 'holographic', label: 'Holographic' },
    { value: 'image', label: 'Image' },
];

const gradientDirectionOptions = [
    { value: 'r', label: 'Right (→)' },
    { value: 'l', label: 'Left (←)' },
    { value: 't', label: 'Top (↑)' },
    { value: 'b', label: 'Bottom (↓)' },
    { value: 'tr', label: 'Top right (↗)' },
    { value: 'tl', label: 'Top left (↖)' },
    { value: 'br', label: 'Bottom right (↘)' },
    { value: 'bl', label: 'Bottom left (↙)' },
];

const threeDSidesOptions = [
    { value: 'bottom', label: 'Bottom' },
    { value: 'top', label: 'Top' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
    { value: 'bottom-right', label: 'Bottom + Right' },
    { value: 'bottom-left', label: 'Bottom + Left' },
];

const layoutImagePositionOptions = [
    { value: 'center', label: 'Center' },
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
];

const gridModeOptions = [
    { value: 'fixed', label: 'Fixed columns' },
    { value: 'adaptive', label: 'Adaptive (min width)' },
];

const gridAxisAlignOptions = [
    { value: 'stretch', label: 'Stretch' },
    { value: 'start', label: 'Start' },
    { value: 'center', label: 'Center' },
    { value: 'end', label: 'End' },
];

const dividerModeOptions = [
    { value: 'frame', label: 'Frame (pembungkus section)' },
    { value: 'line', label: 'Line (garis pemisah)' },
];

const dividerFrameVariantOptions = [
    { value: 'header', label: 'Header + garis pemisah' },
    { value: 'box', label: 'Box (sub-bingkai)' },
    { value: 'fieldset', label: 'Fieldset (judul di garis)' },
];

const dividerOrientationOptions = [
    { value: 'horizontal', label: 'Horizontal' },
    { value: 'vertical', label: 'Vertical' },
];

const dividerLineStyleOptions = [
    { value: 'solid', label: 'Solid' },
    { value: 'dashed', label: 'Dashed' },
    { value: 'dotted', label: 'Dotted' },
    { value: 'double', label: 'Double' },
    { value: 'fade', label: 'Fade (memudar)' },
    { value: 'gradient', label: 'Gradient' },
];

const dividerSurfaceOptions = [
    { value: 'subtle', label: 'Subtle (tint lembut)' },
    { value: 'tinted', label: 'Tinted (tint medium)' },
    { value: 'filled', label: 'Filled (isi penuh)' },
    { value: 'transparent', label: 'Transparent (border saja)' },
];

const dividerLabelAlignOptions = [
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' },
];

/* -------------------------------------------------------------------------- */
/* Bottom Panel: Basic Controls (Layout, Grid, Divider + Navigation)          */
/* -------------------------------------------------------------------------- */

export function ComponentLabLayoutBasicControls({ selectedComponent, settings, updateSetting }) {
    if (selectedComponent === 'Layout') {
        const useSection = settings.layoutUseSection !== false;
        const useContainer = !useSection || settings.layoutUseContainer !== false;
        const isFluid = Boolean(settings.layoutContainerFluid);

        return (
            <div className="col-span-full space-y-4">
                {useSection ? (
                    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <RangeControl
                            label="Vertical spacing"
                            value={Number(settings.layoutSpacing ?? 28)}
                            onChange={(value) => updateSetting('layoutSpacing', value)}
                            min={0}
                            max={80}
                            step={4}
                            suffix="px"
                        />
                        <RangeControl
                            label="Content gap"
                            value={Number(settings.layoutGap ?? 14)}
                            onChange={(value) => updateSetting('layoutGap', value)}
                            min={0}
                            max={40}
                            step={2}
                            suffix="px"
                        />
                        <SelectControl
                            label="Alignment"
                            value={settings.layoutAlign || 'stretch'}
                            onChange={(value) => updateSetting('layoutAlign', value)}
                            options={layoutAlignOptions}
                        />
                    </div>
                ) : (
                    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <RangeControl
                            label="Max width (size)"
                            value={Number(settings.layoutContainerSize ?? 680)}
                            onChange={(value) => updateSetting('layoutContainerSize', value)}
                            min={280}
                            max={1200}
                            step={20}
                            suffix="px"
                            disabled={isFluid}
                        />
                        <RangeControl
                            label="Padding (gutter)"
                            value={Number(settings.layoutContainerPadding ?? 20)}
                            onChange={(value) => updateSetting('layoutContainerPadding', value)}
                            min={0}
                            max={64}
                            step={2}
                            suffix="px"
                        />
                        <RangeControl
                            label="Content gap"
                            value={Number(settings.layoutGap ?? 14)}
                            onChange={(value) => updateSetting('layoutGap', value)}
                            min={0}
                            max={40}
                            step={2}
                            suffix="px"
                        />
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                    <ToggleControl
                        label="Section wrapper"
                        checked={useSection}
                        onChange={(value) => updateSetting('layoutUseSection', value)}
                    />
                    {useSection ? (
                        <ToggleControl
                            label="Inner Container"
                            checked={useContainer}
                            onChange={(value) => updateSetting('layoutUseContainer', value)}
                        />
                    ) : (
                        <>
                            <ToggleControl
                                label="Fluid (100% width)"
                                checked={isFluid}
                                onChange={(value) => updateSetting('layoutContainerFluid', value)}
                            />
                            <ToggleControl
                                label="Centered"
                                checked={settings.layoutContainerCentered !== false}
                                onChange={(value) => updateSetting('layoutContainerCentered', value)}
                                disabled={isFluid}
                            />
                        </>
                    )}
                </div>
            </div>
        );
    }

    if (selectedComponent === 'Grid') {
        const mode = settings.gridMode || 'fixed';
        const isAdaptive = mode === 'adaptive';

        return (
            <div className="col-span-full space-y-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <SelectControl
                        label="Grid mode"
                        value={mode}
                        onChange={(value) => updateSetting('gridMode', value)}
                        options={gridModeOptions}
                    />
                    {isAdaptive ? (
                        <RangeControl
                            label="Min item width"
                            value={Number(settings.gridMinItemWidth ?? 180)}
                            onChange={(value) => updateSetting('gridMinItemWidth', value)}
                            min={120}
                            max={360}
                            step={10}
                            suffix="px"
                        />
                    ) : (
                        <RangeControl
                            label="Columns"
                            value={Number(settings.gridColumns ?? 3)}
                            onChange={(value) => updateSetting('gridColumns', value)}
                            min={1}
                            max={6}
                            step={1}
                            suffix=" col"
                        />
                    )}
                    <RangeControl
                        label="Gap"
                        value={Number(settings.gridGap ?? 14)}
                        onChange={(value) => updateSetting('gridGap', value)}
                        min={0}
                        max={40}
                        step={2}
                        suffix="px"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                    <ToggleControl
                        label="Featured item (colSpan: 2)"
                        checked={Boolean(settings.gridHighlightSpan)}
                        onChange={(value) => updateSetting('gridHighlightSpan', value)}
                    />
                    <ToggleControl
                        label="Custom row & column gap"
                        checked={Boolean(settings.gridSplitGap)}
                        onChange={(value) => updateSetting('gridSplitGap', value)}
                    />
                </div>
            </div>
        );
    }

    if (selectedComponent === 'Divider') {
        const mode = settings.dividerMode || 'frame';
        const isFrame = mode === 'frame';
        const isHeaderFrame = isFrame && (settings.dividerFrameVariant || 'header') === 'header';
        const isVertical = !isFrame && (settings.dividerOrientation || 'horizontal') === 'vertical';

        return (
            <div className="col-span-full space-y-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <SelectControl
                        label="Mode"
                        value={mode}
                        onChange={(value) => updateSetting('dividerMode', value)}
                        options={dividerModeOptions}
                    />
                    {isFrame ? (
                        <SelectControl
                            label="Frame variant"
                            value={settings.dividerFrameVariant || 'header'}
                            onChange={(value) => updateSetting('dividerFrameVariant', value)}
                            options={dividerFrameVariantOptions}
                        />
                    ) : (
                        <SelectControl
                            label="Orientation"
                            value={settings.dividerOrientation || 'horizontal'}
                            onChange={(value) => updateSetting('dividerOrientation', value)}
                            options={dividerOrientationOptions}
                        />
                    )}
                    <SelectControl
                        label="Line style"
                        value={settings.dividerLineStyle || 'solid'}
                        onChange={(value) => updateSetting('dividerLineStyle', value)}
                        options={dividerLineStyleOptions}
                    />
                    <TextControl
                        label={isFrame ? 'Title' : 'Label'}
                        value={settings.dividerTitle ?? 'Customize'}
                        onChange={(value) => updateSetting('dividerTitle', value)}
                        placeholder={isFrame ? 'Customize' : 'Atau lanjutkan dengan'}
                        disabled={isVertical}
                    />
                    <AutoOrHexColorControl
                        label="Color"
                        pickerLabel="Custom HEX color"
                        value={settings.dividerColor || 'auto'}
                        onChange={(value) => updateSetting('dividerColor', value)}
                        fallback="#3B82F6"
                    />
                    <RangeControl
                        label="Thickness"
                        value={Number(settings.dividerThickness ?? 1)}
                        onChange={(value) => updateSetting('dividerThickness', value)}
                        min={1}
                        max={6}
                        step={1}
                        suffix="px"
                    />
                </div>

                {isFrame && (
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                        <ToggleControl
                            label="Header divider"
                            checked={settings.dividerHeaderDivider !== false}
                            onChange={(value) => updateSetting('dividerHeaderDivider', value)}
                            disabled={!isHeaderFrame}
                        />
                        <ToggleControl
                            label="Collapsible"
                            checked={Boolean(settings.dividerCollapsible)}
                            onChange={(value) => updateSetting('dividerCollapsible', value)}
                            disabled={!isHeaderFrame}
                        />
                    </div>
                )}
            </div>
        );
    }

    if (selectedComponent === 'ScrollDown') {
        return (
            <div className="col-span-full space-y-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                        value={Number(settings.scrollDownHeight ?? 420)}
                        onChange={(value) => updateSetting('scrollDownHeight', value)}
                        min={280}
                        max={640}
                        step={20}
                        suffix="px"
                    />
                    <RangeControl
                        label="Sample blocks"
                        value={Number(settings.scrollDownItemCount ?? 6)}
                        onChange={(value) => updateSetting('scrollDownItemCount', value)}
                        min={2}
                        max={12}
                        step={1}
                        suffix=""
                    />
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3.5 dark:border-white/10">
                    <ToggleControl
                        label="Top navbar slot"
                        checked={settings.scrollDownShowNavbar !== false}
                        onChange={(value) => updateSetting('scrollDownShowNavbar', value)}
                    />
                    <ToggleControl
                        label="Sticky floating navbar"
                        checked={settings.scrollDownShowFloatingNavbar !== false}
                        onChange={(value) => updateSetting('scrollDownShowFloatingNavbar', value)}
                    />
                    <ToggleControl
                        label="Bottom footer slot"
                        checked={settings.scrollDownShowFooter !== false}
                        onChange={(value) => updateSetting('scrollDownShowFooter', value)}
                    />
                </div>
            </div>
        );
    }

    return (
        <ComponentLabNavigationBasicControls
            selectedComponent={selectedComponent}
            settings={settings}
            updateSetting={updateSetting}
        />
    );
}

/* -------------------------------------------------------------------------- */
/* Right Panel: Advanced Controls (Layout, Grid, Divider + Navigation)        */
/* -------------------------------------------------------------------------- */

export function ComponentLabLayoutAdvancedControls({ selectedComponent, settings, updateSetting }) {
    if (selectedComponent === 'Layout') {
        const useSection = settings.layoutUseSection !== false;
        const useContainer = !useSection || settings.layoutUseContainer !== false;
        const isFluid = Boolean(settings.layoutContainerFluid);
        const activeLayoutVariant = settings.layoutVariant || 'default';
        const isImageVariant = activeLayoutVariant === 'image';

        return (
            <>
                {useSection && (
                    <AccordionGroup title="Section Surface & Style" defaultOpen>
                        <SelectControl
                            label="Variant"
                            value={activeLayoutVariant}
                            onChange={(value) => updateSetting('layoutVariant', value)}
                            options={layoutVariantOptions}
                        />
                        {(activeLayoutVariant === 'gradient' || activeLayoutVariant === 'duotone') && (
                            <SelectControl
                                label="Gradient direction"
                                value={settings.layoutGradientDirection || 'br'}
                                onChange={(value) => updateSetting('layoutGradientDirection', value)}
                                options={gradientDirectionOptions}
                            />
                        )}
                        {activeLayoutVariant === '3d' && (
                            <>
                                <SelectControl
                                    label="3D sides"
                                    value={Array.isArray(settings.layoutThreeDSides) ? settings.layoutThreeDSides.join('-') : (settings.layoutThreeDSides || 'bottom')}
                                    onChange={(value) => updateSetting('layoutThreeDSides', String(value).split('-'))}
                                    options={threeDSidesOptions}
                                />
                                <RangeControl
                                    label="3D depth"
                                    value={Number(settings.layoutThreeDDepth ?? 4)}
                                    onChange={(value) => updateSetting('layoutThreeDDepth', value)}
                                    min={1}
                                    max={12}
                                    step={1}
                                    suffix="px"
                                />
                                <div className="flex items-center pt-1 sm:col-span-2">
                                    <ToggleControl
                                        label="3D top bevel highlight"
                                        checked={Boolean(settings.layoutThreeDBevel)}
                                        onChange={(value) => updateSetting('layoutThreeDBevel', value)}
                                    />
                                </div>
                            </>
                        )}
                        <AutoOrHexColorControl
                            label={isImageVariant ? 'Overlay tint' : 'Color'}
                            pickerLabel={isImageVariant ? 'Overlay HEX color' : 'Custom HEX color'}
                            value={settings.layoutColor || 'auto'}
                            onChange={(value) => updateSetting('layoutColor', value)}
                            fallback="#2563EB"
                        />

                        {isImageVariant && (
                            <>
                                <div className="sm:col-span-2">
                                    <TextControl
                                        label="Background image URL"
                                        value={settings.layoutImage ?? ''}
                                        onChange={(value) => updateSetting('layoutImage', value)}
                                        placeholder="https://..."
                                    />
                                </div>
                                <SelectControl
                                    label="Image position"
                                    value={settings.layoutImagePosition || 'center'}
                                    onChange={(value) => updateSetting('layoutImagePosition', value)}
                                    options={layoutImagePositionOptions}
                                />
                                <RangeControl
                                    label="Overlay opacity"
                                    value={Math.round(Number(settings.layoutImageOverlay ?? 0.5) * 100)}
                                    onChange={(value) => updateSetting('layoutImageOverlay', value / 100)}
                                    min={0}
                                    max={90}
                                    step={5}
                                    suffix="%"
                                />
                            </>
                        )}

                        <RangeControl
                            label="Radius"
                            value={Number(settings.layoutRadius ?? 16)}
                            onChange={(value) => updateSetting('layoutRadius', value)}
                            min={0}
                            max={32}
                            step={2}
                            suffix="px"
                        />
                        <RangeControl
                            label="Border width"
                            value={Number(settings.layoutBorderWidth ?? 1)}
                            onChange={(value) => updateSetting('layoutBorderWidth', value)}
                            min={0}
                            max={4}
                            step={1}
                            suffix="px"
                        />
                    </AccordionGroup>
                )}

                <AccordionGroup title="Container Dimensions" defaultOpen>
                    <RangeControl
                        label="Max width (size)"
                        value={Number(settings.layoutContainerSize ?? 680)}
                        onChange={(value) => updateSetting('layoutContainerSize', value)}
                        min={280}
                        max={1200}
                        step={20}
                        suffix="px"
                        disabled={!useContainer || isFluid}
                    />
                    <RangeControl
                        label="Padding (gutter)"
                        value={Number(settings.layoutContainerPadding ?? 20)}
                        onChange={(value) => updateSetting('layoutContainerPadding', value)}
                        min={0}
                        max={64}
                        step={2}
                        suffix="px"
                        disabled={!useContainer}
                    />
                    <div className="flex items-center pt-1">
                        <ToggleControl
                            label="Fluid (100% width)"
                            checked={isFluid}
                            onChange={(value) => updateSetting('layoutContainerFluid', value)}
                            disabled={!useContainer}
                        />
                    </div>
                    <div className="flex items-center pt-1">
                        <ToggleControl
                            label="Centered"
                            checked={settings.layoutContainerCentered !== false}
                            onChange={(value) => updateSetting('layoutContainerCentered', value)}
                            disabled={!useContainer || isFluid}
                        />
                    </div>
                </AccordionGroup>
            </>
        );
    }

    if (selectedComponent === 'Grid') {
        const splitGap = Boolean(settings.gridSplitGap);

        return (
            <AccordionGroup title="Alignment & Tracks" defaultOpen>
                <SelectControl
                    label="Align items (vertical)"
                    value={settings.gridAlign || 'stretch'}
                    onChange={(value) => updateSetting('gridAlign', value)}
                    options={gridAxisAlignOptions}
                />
                <SelectControl
                    label="Justify items (horizontal)"
                    value={settings.gridJustify || 'stretch'}
                    onChange={(value) => updateSetting('gridJustify', value)}
                    options={gridAxisAlignOptions}
                />
                <RangeControl
                    label="Preview items"
                    value={Number(settings.gridItemCount ?? 6)}
                    onChange={(value) => updateSetting('gridItemCount', value)}
                    min={2}
                    max={9}
                    step={1}
                    suffix=" item"
                />
                {splitGap && (
                    <>
                        <RangeControl
                            label="Row gap"
                            value={Number(settings.gridRowGap ?? 16)}
                            onChange={(value) => updateSetting('gridRowGap', value)}
                            min={0}
                            max={48}
                            step={2}
                            suffix="px"
                        />
                        <RangeControl
                            label="Column gap"
                            value={Number(settings.gridColumnGap ?? 14)}
                            onChange={(value) => updateSetting('gridColumnGap', value)}
                            min={0}
                            max={48}
                            step={2}
                            suffix="px"
                        />
                    </>
                )}
            </AccordionGroup>
        );
    }

    if (selectedComponent === 'Divider') {
        const mode = settings.dividerMode || 'frame';
        const isFrame = mode === 'frame';
        const isVertical = !isFrame && (settings.dividerOrientation || 'horizontal') === 'vertical';
        const isFieldset = isFrame && (settings.dividerFrameVariant || 'header') === 'fieldset';

        if (!isFrame) {
            return (
                <AccordionGroup title="Label & Spacing" defaultOpen>
                    <SelectControl
                        label="Label alignment"
                        value={settings.dividerLabelAlign || 'center'}
                        onChange={(value) => updateSetting('dividerLabelAlign', value)}
                        options={dividerLabelAlignOptions}
                        disabled={isVertical}
                    />
                    <TextControl
                        label="Icon"
                        value={settings.dividerIcon ?? ''}
                        onChange={(value) => updateSetting('dividerIcon', value)}
                        placeholder="layers"
                        disabled={isVertical}
                    />
                    <RangeControl
                        label="Spacing (margin)"
                        value={Number(settings.dividerSpacing ?? 0)}
                        onChange={(value) => updateSetting('dividerSpacing', value)}
                        min={0}
                        max={48}
                        step={2}
                        suffix="px"
                    />
                </AccordionGroup>
            );
        }

        return (
            <>
                <AccordionGroup title="Header Details" defaultOpen>
                    <TextControl
                        label="Subtitle"
                        value={settings.dividerSubtitle ?? ''}
                        onChange={(value) => updateSetting('dividerSubtitle', value)}
                        placeholder="Atur tampilan komponen di bawah ini"
                        disabled={isFieldset}
                    />
                    <TextControl
                        label="Icon"
                        value={settings.dividerIcon ?? ''}
                        onChange={(value) => updateSetting('dividerIcon', value)}
                        placeholder="settings"
                    />
                </AccordionGroup>

                <AccordionGroup title="Frame Surface & Spacing" defaultOpen>
                    <SelectControl
                        label="Surface"
                        value={settings.dividerSurface || 'subtle'}
                        onChange={(value) => updateSetting('dividerSurface', value)}
                        options={dividerSurfaceOptions}
                    />
                    <AutoOrHexColorControl
                        label="Surface color (override)"
                        pickerLabel="Surface HEX color"
                        value={settings.dividerSurfaceColor || 'auto'}
                        onChange={(value) => updateSetting('dividerSurfaceColor', value)}
                        fallback="#3B82F6"
                    />
                    <RangeControl
                        label="Radius"
                        value={Number(settings.dividerRadius ?? 16)}
                        onChange={(value) => updateSetting('dividerRadius', value)}
                        min={0}
                        max={32}
                        step={2}
                        suffix="px"
                    />
                    <RangeControl
                        label="Padding"
                        value={Number(settings.dividerPadding ?? 20)}
                        onChange={(value) => updateSetting('dividerPadding', value)}
                        min={8}
                        max={40}
                        step={2}
                        suffix="px"
                    />
                    <RangeControl
                        label="Gap"
                        value={Number(settings.dividerGap ?? 14)}
                        onChange={(value) => updateSetting('dividerGap', value)}
                        min={4}
                        max={32}
                        step={2}
                        suffix="px"
                    />
                    <RangeControl
                        label="Spacing (margin)"
                        value={Number(settings.dividerSpacing ?? 0)}
                        onChange={(value) => updateSetting('dividerSpacing', value)}
                        min={0}
                        max={48}
                        step={2}
                        suffix="px"
                    />
                </AccordionGroup>
            </>
        );
    }

    if (selectedComponent === 'ScrollDown') {
        return (
            <AccordionGroup title="Navbar & Floating Labels" defaultOpen>
                <TextControl
                    label="Top navbar title"
                    value={settings.scrollDownNavbarTitle ?? 'Portfolio Workspace'}
                    onChange={(value) => updateSetting('scrollDownNavbarTitle', value)}
                    placeholder="Portfolio Workspace"
                    disabled={settings.scrollDownShowNavbar === false}
                />
                <TextControl
                    label="Floating navbar text"
                    value={settings.scrollDownFloatingLabel ?? 'Quick Jump · Scroll Active'}
                    onChange={(value) => updateSetting('scrollDownFloatingLabel', value)}
                    placeholder="Quick Jump · Scroll Active"
                    disabled={settings.scrollDownShowFloatingNavbar === false}
                />
            </AccordionGroup>
        );
    }

    return (
        <ComponentLabNavigationAdvancedControls
            selectedComponent={selectedComponent}
            settings={settings}
            updateSetting={updateSetting}
        />
    );
}