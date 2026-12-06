import React, { useEffect, useMemo, useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import Burger from '@/components/gabungan/layouts/Burger';
import { getStyleColorValue, hexToRgba } from '@/components/gabungan/theme/Style';
import { cn } from '@/lib/utils';

const DEFAULT_RAIL_WIDTH_VERTICAL = 72;
const DEFAULT_RAIL_WIDTH_HORIZONTAL = 144;
const DEFAULT_RAIL_WIDTH_ICON = 56;
const DEFAULT_PANEL_WIDTH = 220;
const DEFAULT_SINGLE_ICON_WIDTH = 60;

const resolveDefaultRailWidth = (railLayout) => {
    if (railLayout === 'horizontal') return DEFAULT_RAIL_WIDTH_HORIZONTAL;
    if (railLayout === 'icon') return DEFAULT_RAIL_WIDTH_ICON;
    return DEFAULT_RAIL_WIDTH_VERTICAL;
};

const Sidebar = React.forwardRef(function Sidebar(
    {
        mode = 'dual',
        railLayout = 'vertical',
        railWidth,
        panelWidth = DEFAULT_PANEL_WIDTH,
        sections = [],
        footerItems = [],
        brand,
        activeSectionId: activeSectionIdProp,
        defaultSectionId,
        onSectionChange,
        activeItemId: activeItemIdProp,
        defaultItemId,
        onItemChange,
        panelOpen: panelOpenProp,
        defaultPanelOpen = true,
        onPanelOpenChange,
        collapsiblePanel = true,
        toggleOutside = true,
        // Props khusus Single Sidebar: icon-only & burger toggle
        iconOnly = false,
        singleIconOnly,
        withBurger = false,
        burgerOpened: burgerOpenedProp,
        defaultBurgerOpened = true,
        onBurgerToggle,
        burgerProps = {},
        color = 'auto',
        withBorder = true,
        compact = false,
        className = '',
        railClassName = '',
        panelClassName = '',
        style,
        ...props
    },
    ref
) {
    const isSingleIconOnly = Boolean(singleIconOnly ?? iconOnly);

    const firstSectionId = sections[0]?.id ?? '';
    const [internalSectionId, setInternalSectionId] = useState(defaultSectionId || firstSectionId);
    const activeSectionId = activeSectionIdProp !== undefined ? activeSectionIdProp : internalSectionId;

    const currentSection = useMemo(
        () => sections.find((item) => item.id === activeSectionId) ?? sections[0] ?? null,
        [sections, activeSectionId]
    );

    const firstItemId = useMemo(() => {
        const groups = currentSection?.groups ?? [];
        for (const group of groups) {
            if (group.items?.length) return group.items[0].id;
        }
        return '';
    }, [currentSection]);

    const [internalItemId, setInternalItemId] = useState(defaultItemId || firstItemId);
    const activeItemId = activeItemIdProp !== undefined ? activeItemIdProp : internalItemId;

    const isPanelControlled = typeof panelOpenProp === 'boolean';
    const [internalPanelOpen, setInternalPanelOpen] = useState(defaultPanelOpen);
    const isPanelOpen = mode === 'dual'
        ? (isPanelControlled ? panelOpenProp : internalPanelOpen)
        : true;

    const isBurgerControlled = typeof burgerOpenedProp === 'boolean';
    const [internalBurgerOpened, setInternalBurgerOpened] = useState(defaultBurgerOpened);
    const isSingleOpen = isBurgerControlled ? burgerOpenedProp : internalBurgerOpened;

    const [collapsedGroups, setCollapsedGroups] = useState({});

    useEffect(() => {
        if (activeSectionIdProp === undefined && sections.length && !sections.some((s) => s.id === internalSectionId)) {
            setInternalSectionId(sections[0].id);
        }
    }, [sections, activeSectionIdProp, internalSectionId]);

    const setPanelOpen = (next) => {
        const resolved = typeof next === 'function' ? next(isPanelOpen) : next;
        if (!isPanelControlled) setInternalPanelOpen(resolved);
        onPanelOpenChange?.(resolved);
    };

    const setSingleOpen = (next) => {
        const resolved = typeof next === 'function' ? next(isSingleOpen) : next;
        if (!isBurgerControlled) {
            setInternalBurgerOpened(resolved);
        }
        onBurgerToggle?.(resolved);
    };

    const handleToggleBurger = () => {
        setSingleOpen((open) => !open);
    };

    const handleCloseFromLogo = () => {
        if (withBurger && isSingleOpen) {
            setSingleOpen(false);
        }
    };

    const handleSelectSection = (section) => {
        if (!section) return;
        if (activeSectionIdProp === undefined) {
            setInternalSectionId(section.id);
        }
        onSectionChange?.(section.id, section);

        if (mode === 'dual' && !isPanelOpen) {
            setPanelOpen(true);
        }
    };

    const handleSelectItem = (item, event) => {
        item?.onClick?.(event);
        if (activeItemIdProp === undefined) {
            setInternalItemId(item.id);
        }
        onItemChange?.(item.id, item);
    };

    const toggleGroup = (groupId) => {
        setCollapsedGroups((prev) => ({
            ...prev,
            [groupId]: !prev[groupId],
        }));
    };

    const normalizedColor = String(color ?? 'auto').trim();
    const isAutoColor = !normalizedColor
        || normalizedColor.toLowerCase() === 'auto'
        || normalizedColor.toLowerCase() === 'default';
    const resolvedAccent = isAutoColor ? 'var(--primary)' : getStyleColorValue(normalizedColor);

    const activePillStyle = {
        color: resolvedAccent,
        backgroundColor: resolvedAccent.startsWith('#')
            ? hexToRgba(resolvedAccent, 0.14)
            : `color-mix(in srgb, ${resolvedAccent} 14%, transparent)`,
        borderColor: resolvedAccent.startsWith('#')
            ? hexToRgba(resolvedAccent, 0.35)
            : `color-mix(in srgb, ${resolvedAccent} 35%, transparent)`,
    };

    const hasCustomRailWidth = railWidth !== undefined && railWidth !== null && railWidth !== '' && Number.isFinite(Number(railWidth));
    const computedRailWidth = hasCustomRailWidth
        ? Math.max(48, Number(railWidth))
        : resolveDefaultRailWidth(railLayout);

    const hasCustomPanelWidth = panelWidth !== undefined && panelWidth !== null && panelWidth !== '' && Number.isFinite(Number(panelWidth));
    const computedPanelWidth = hasCustomPanelWidth
        ? Math.max(48, Number(panelWidth))
        : (isSingleIconOnly ? DEFAULT_SINGLE_ICON_WIDTH : DEFAULT_PANEL_WIDTH);

    const isCompactSingleMode = !isDualOrIconCheck(isSingleIconOnly, computedPanelWidth);
    const borderClass = withBorder ? 'border-neutral-200 dark:border-white/10' : 'border-transparent';

    const renderBurgerButton = () => {
        if (!withBurger) return null;

        return (
            <Burger
                opened={false}
                onClick={handleToggleBurger}
                size={16}
                lineSize={1.75}
                withBox
                variant="ghost"
                boxSize={30}
                radius={8}
                aria-label={isSingleOpen ? 'Tutup sidebar' : 'Buka sidebar'}
                title={isSingleOpen ? 'Tutup sidebar' : 'Buka sidebar'}
                {...burgerProps}
            />
        );
    };

    const renderBrandBadge = (sizeClass = 'size-8', iconSize = 15, titleAttr) => {
        if (!brand?.icon && !brand?.title) return null;
        const canCloseOnClick = withBurger && isSingleOpen;

        const badgeContent = (
            <span
                className={cn(
                    'grid shrink-0 place-items-center rounded-lg border transition',
                    sizeClass,
                    canCloseOnClick && 'cursor-pointer hover:brightness-110 active:scale-95'
                )}
                style={activePillStyle}
            >
                <Icon name={brand.icon || 'layers'} size={iconSize} color="currentColor" />
            </span>
        );

        if (canCloseOnClick) {
            return (
                <button
                    type="button"
                    onClick={handleCloseFromLogo}
                    title={brand?.title ? `${brand.title} (Klik untuk menutup sidebar)` : 'Klik untuk menutup sidebar'}
                    aria-label={brand?.title ? `Tutup sidebar dari logo ${brand.title}` : 'Tutup sidebar dari logo'}
                    className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
                >
                    {badgeContent}
                </button>
            );
        }

        return (
            <span title={titleAttr || brand?.title} className="shrink-0">
                {badgeContent}
            </span>
        );
    };

    const renderSecondaryGroups = (groups = [], compactIcons = false) => (
        <div className={cn(compactIcons ? 'space-y-2' : 'space-y-3')}>
            {groups.map((group, groupIndex) => {
                const groupKey = group.id || `group-${groupIndex}`;
                const isGroupOpen = compactIcons
                    ? true
                    : (collapsedGroups[groupKey] === undefined
                        ? group.defaultOpen !== false
                        : !collapsedGroups[groupKey]);

                return (
                    <div key={groupKey} className="space-y-1">
                        {!compactIcons && group.label && (
                            group.collapsible ? (
                                <button
                                    type="button"
                                    onClick={() => toggleGroup(groupKey)}
                                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1 text-left transition hover:bg-neutral-100 dark:hover:bg-white/[0.06]"
                                >
                                    <Typography
                                        variant="overline"
                                        size={compact ? 9 : 10}
                                        weight="semibold"
                                        color="muted"
                                        className="truncate"
                                    >
                                        {group.label}
                                    </Typography>
                                    <Icon
                                        name={isGroupOpen ? 'chevronUp' : 'chevronDown'}
                                        size={12}
                                        className="shrink-0 text-neutral-400"
                                    />
                                </button>
                            ) : (
                                <div className="flex items-center justify-between gap-2 px-2 py-1">
                                    <Typography
                                        variant="overline"
                                        size={compact ? 9 : 10}
                                        weight="semibold"
                                        color="muted"
                                        className="truncate"
                                    >
                                        {group.label}
                                    </Typography>
                                    {group.meta && (
                                        <Typography variant="caption" size={10} color="muted">
                                            {group.meta}
                                        </Typography>
                                    )}
                                </div>
                            )
                        )}

                        {isGroupOpen && (
                            <div className={cn('space-y-0.5', compactIcons && 'flex flex-col items-center gap-1')}>
                                {(group.items ?? []).map((item) => {
                                    const isActive = item.active !== undefined ? item.active : item.id === activeItemId;
                                    const itemIcon = item.icon || 'folder';

                                    if (compactIcons) {
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                title={item.label}
                                                aria-label={item.label}
                                                onClick={(event) => handleSelectItem(item, event)}
                                                className={cn(
                                                    'grid size-9 place-items-center rounded-xl border border-transparent transition-colors',
                                                    isActive
                                                        ? 'font-semibold'
                                                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
                                                )}
                                                style={isActive ? activePillStyle : undefined}
                                            >
                                                <Icon
                                                    name={itemIcon}
                                                    size={compact ? 15 : 16}
                                                    color="currentColor"
                                                    className="shrink-0"
                                                />
                                            </button>
                                        );
                                    }

                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={(event) => handleSelectItem(item, event)}
                                            className={cn(
                                                'flex w-full items-start gap-2.5 rounded-lg text-left transition-colors',
                                                compact ? 'px-2 py-1.5' : 'px-2.5 py-2',
                                                isActive
                                                    ? 'font-semibold'
                                                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
                                            )}
                                            style={isActive ? activePillStyle : undefined}
                                        >
                                            {item.icon && (
                                                <Icon
                                                    name={item.icon}
                                                    size={compact ? 14 : 15}
                                                    color="currentColor"
                                                    className="mt-0.5 shrink-0"
                                                />
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-1.5">
                                                    <Typography
                                                        variant="span"
                                                        size={compact ? 12 : 13}
                                                        weight={isActive ? 'semibold' : 'medium'}
                                                        color="inherit"
                                                        className="block truncate"
                                                    >
                                                        {item.label}
                                                    </Typography>
                                                    {item.external && (
                                                        <Icon name="arrowUpRight" size={12} className="shrink-0 opacity-60" />
                                                    )}
                                                </div>
                                                {item.description && (
                                                    <Typography
                                                        variant="caption"
                                                        size={10}
                                                        color="muted"
                                                        className="block truncate"
                                                    >
                                                        {item.description}
                                                    </Typography>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );

    if (mode === 'single') {
        const allGroups = sections.flatMap((section) => section.groups ?? []);
        const effectiveSingleIconOnly = isSingleIconOnly || computedPanelWidth <= 84;

        if (withBurger && !isSingleOpen) {
            return (
                <div
                    ref={ref}
                    data-slot="sidebar"
                    data-mode="single"
                    data-icon-only={effectiveSingleIconOnly}
                    data-open="false"
                    className={cn('flex h-full shrink-0 items-start p-2.5', className)}
                    style={style}
                >
                    {renderBurgerButton()}
                </div>
            );
        }

        return (
            <aside
                {...props}
                ref={ref}
                data-slot="sidebar"
                data-mode="single"
                data-icon-only={effectiveSingleIconOnly}
                data-open={isSingleOpen}
                className={cn(
                    'flex h-full min-h-0 shrink-0 flex-col border-r bg-white dark:bg-neutral-950',
                    borderClass,
                    panelClassName,
                    className
                )}
                style={{ width: `${computedPanelWidth}px`, ...style }}
            >
                {(brand || withBurger) && (
                    <div
                        className={cn(
                            'flex shrink-0 items-center border-b py-2.5',
                            effectiveSingleIconOnly ? 'flex-col justify-center gap-2 px-1.5' : 'justify-between gap-2 px-3',
                            borderClass
                        )}
                    >
                        {effectiveSingleIconOnly ? (
                            <>
                                {renderBurgerButton()}
                                {renderBrandBadge('size-8', 15, brand?.title)}
                            </>
                        ) : (
                            <>
                                {brand && (
                                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                        {renderBrandBadge('size-7', 15)}
                                        <div className="min-w-0 flex-1">
                                            <Typography variant="span" size={13} weight="bold" className="block truncate">
                                                {brand.title}
                                            </Typography>
                                            {brand.subtitle && (
                                                <Typography variant="caption" size={10} color="muted" className="block truncate">
                                                    {brand.subtitle}
                                                </Typography>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {renderBurgerButton()}
                            </>
                        )}
                    </div>
                )}

                <div className={cn('min-h-0 flex-1 overflow-y-auto', effectiveSingleIconOnly ? 'p-1.5' : 'p-2.5')}>
                    {renderSecondaryGroups(allGroups, effectiveSingleIconOnly)}
                </div>
            </aside>
        );
    }

    const isIconRail = railLayout === 'icon' || computedRailWidth <= 64;
    const isHorizontalRail = railLayout === 'horizontal' && !isIconRail && computedRailWidth >= 112;

    return (
        <aside
            {...props}
            ref={ref}
            data-slot="sidebar"
            data-mode="dual"
            data-panel-open={isPanelOpen}
            className={cn(
                'group/sidebar relative flex h-full min-h-0 shrink-0 select-none overflow-visible',
                className
            )}
            style={style}
        >
            {/* Primary Navigation Rail (Kolom 1) */}
            <div
                className={cn(
                    'flex h-full min-h-0 shrink-0 flex-col border-r bg-neutral-50/95 dark:bg-[#0B0C10]',
                    borderClass,
                    railClassName
                )}
                style={{ width: `${computedRailWidth}px` }}
            >
                {brand && (
                    <div
                        className={cn(
                            'flex shrink-0 items-center border-b px-2 py-2.5',
                            isHorizontalRail ? 'justify-start gap-2 px-3' : 'justify-center',
                            borderClass
                        )}
                    >
                        {renderBrandBadge('size-8', 16, brand.title)}
                        {isHorizontalRail && (
                            <Typography variant="span" size={13} weight="bold" className="truncate">
                                {brand.title}
                            </Typography>
                        )}
                    </div>
                )}

                <nav
                    aria-label="Primary sidebar navigation"
                    className={cn(
                        'min-h-0 flex-1 space-y-1 overflow-y-auto',
                        isHorizontalRail ? 'p-2' : 'p-1.5'
                    )}
                >
                    {sections.map((section) => {
                        const isActive = currentSection?.id === section.id;

                        return (
                            <button
                                key={section.id}
                                type="button"
                                title={section.label}
                                onClick={() => handleSelectSection(section)}
                                className={cn(
                                    'group relative flex w-full border border-transparent transition-all',
                                    isHorizontalRail
                                        ? 'flex-row items-center justify-start gap-2.5 rounded-lg px-2.5 py-2 text-left'
                                        : isIconRail
                                            ? 'flex-col items-center justify-center rounded-xl py-2.5'
                                            : 'flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center',
                                    isActive
                                        ? 'font-semibold'
                                        : 'text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white'
                                )}
                                style={isActive ? activePillStyle : undefined}
                            >
                                <Icon
                                    name={section.icon || 'folder'}
                                    size={isHorizontalRail ? 16 : 18}
                                    color="currentColor"
                                    className="shrink-0"
                                />
                                {!isIconRail && (
                                    <span
                                        className={cn(
                                            'block max-w-full truncate leading-tight',
                                            isHorizontalRail ? 'text-xs' : 'text-[10px]'
                                        )}
                                    >
                                        {section.label}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                {footerItems.length > 0 && (
                    <div className={cn('shrink-0 space-y-1 border-t p-1.5', borderClass)}>
                        {footerItems.map((footerItem) => (
                            <button
                                key={footerItem.id}
                                type="button"
                                title={footerItem.label}
                                onClick={footerItem.onClick}
                                className={cn(
                                    'flex w-full items-center rounded-lg text-neutral-500 transition hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white',
                                    isHorizontalRail
                                        ? 'justify-start gap-2.5 px-2.5 py-1.5 text-xs'
                                        : 'justify-center py-2'
                                )}
                            >
                                <Icon name={footerItem.icon || 'settings'} size={16} color="currentColor" />
                                {isHorizontalRail && (
                                    <span className="truncate">{footerItem.label}</span>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Secondary Contextual Panel (Kolom 2: Detail sub-menu) */}
            {isPanelOpen && currentSection && (
                <div
                    className={cn(
                        'flex h-full min-h-0 flex-col border-r bg-white dark:bg-[#111319]',
                        borderClass,
                        panelClassName
                    )}
                    style={{ width: `${computedPanelWidth}px` }}
                >
                    <div className={cn('shrink-0 border-b px-3 py-2.5', borderClass)}>
                        <Typography variant="span" size={compact ? 13 : 14} weight="bold" className="block truncate">
                            {currentSection.panelTitle || currentSection.label}
                        </Typography>
                        {currentSection.panelSubtitle && (
                            <Typography variant="caption" size={10} color="muted" className="mt-0.5 block truncate">
                                {currentSection.panelSubtitle}
                            </Typography>
                        )}
                        {currentSection.action && (
                            <button
                                type="button"
                                onClick={currentSection.action.onClick}
                                className={cn(
                                    'mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:bg-neutral-100 dark:hover:bg-white/[0.06]',
                                    borderClass
                                )}
                            >
                                {currentSection.action.icon && (
                                    <Icon name={currentSection.action.icon} size={13} />
                                )}
                                <span>{currentSection.action.label}</span>
                            </button>
                        )}
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto py-2.5 pl-2.5 pr-3.5">
                        {renderSecondaryGroups(currentSection.groups, false)}
                    </div>
                </div>
            )}

            {/* Tombol Collapse / Expand (< / >) di luar garis tepi kanan sidebar */}
            {collapsiblePanel && (
                <button
                    type="button"
                    onClick={() => setPanelOpen((open) => !open)}
                    aria-label={isPanelOpen ? 'Tutup panel sidebar' : 'Buka panel sidebar'}
                    title={isPanelOpen ? 'Collapse sidebar panel' : 'Expand sidebar panel'}
                    className={cn(
                        'pointer-events-none absolute top-1/2 z-30 grid size-6 -translate-y-1/2 place-items-center rounded-full border bg-white text-neutral-600 opacity-0 shadow-md antialiased transition-all duration-150 hover:scale-105 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:pointer-events-auto focus-visible:opacity-100 group-hover/sidebar:pointer-events-auto group-hover/sidebar:opacity-100 group-focus-within/sidebar:pointer-events-auto group-focus-within/sidebar:opacity-100 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 dark:hover:text-white',
                        toggleOutside ? '-right-3' : '-right-2',
                        borderClass
                    )}
                >
                    <Icon name={isPanelOpen ? 'chevronLeft' : 'chevronRight'} size={12} />
                </button>
            )}
        </aside>
    );
});

function isDualOrIconCheck(isSingleIconOnly, computedPanelWidth) {
    return !isSingleIconOnly && computedPanelWidth > 84;
}

Sidebar.displayName = 'Sidebar';

export {
    Sidebar,
    DEFAULT_RAIL_WIDTH_VERTICAL,
    DEFAULT_RAIL_WIDTH_HORIZONTAL,
    DEFAULT_RAIL_WIDTH_ICON,
    DEFAULT_PANEL_WIDTH,
    DEFAULT_SINGLE_ICON_WIDTH,
};

export default Sidebar;
