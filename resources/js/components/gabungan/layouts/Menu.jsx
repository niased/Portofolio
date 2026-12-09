import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import GooeyNav from '@/components/reactbit/komponen/GooeyNav';
import PillNav from '@/components/reactbit/komponen/PillNav';
import CardNav from '@/components/reactbit/komponen/CardNav';
import {
    DEFAULT_MENU_ITEMS,
    DEFAULT_CARD_NAV_ITEMS,
    getMenuLogic,
} from './MenuLogic';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useResolvedTheme(themeProp) {
    const [detected, setDetected] = useState('dark');

    useEffect(() => {
        if (themeProp === 'dark' || themeProp === 'light') return undefined;
        if (typeof document === 'undefined') return undefined;

        const root = document.documentElement;
        const sync = () => {
            setDetected(root.classList.contains('dark') ? 'dark' : 'light');
        };
        sync();

        const observer = new MutationObserver(sync);
        observer.observe(root, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, [themeProp]);

    if (themeProp === 'dark' || themeProp === 'light') return themeProp;
    return detected;
}

function isCustomOrDropdownItem(item) {
    if (!item || typeof item !== 'object') return false;
    return (
        item.type === 'dropdown'
        || item.type === 'custom'
        || Array.isArray(item.options)
        || item.menuContent !== undefined
        || item.dropdown !== undefined
        || React.isValidElement(item.render)
        || typeof item.render === 'function'
    );
}

function renderMenuLabel(label, sizeSpec, typographyProps = {}, extraProps = {}) {
    if (label === null || label === undefined || label === '') return null;
    if (typeof label !== 'string' && typeof label !== 'number') return label;

    return (
        <Typography
            variant="span"
            as="span"
            size={sizeSpec.fontSizePx}
            weight="medium"
            color="inherit"
            leading="none"
            nowrap
            {...typographyProps}
            {...extraProps}
        >
            {label}
        </Typography>
    );
}

function renderDropdownItemTrigger({
    item,
    index,
    onSelect,
    sizeSpec,
    accentColor,
    triggerClassName = '',
    overlay = false,
    isOpen = false,
    onOpenChange,
    children,
}) {
    if (React.isValidElement(item.dropdown)) return item.dropdown;
    if (React.isValidElement(item.render)) return item.render;
    if (typeof item.render === 'function') return item.render({ sizeSpec, accentColor, content: children, overlay, isOpen });

    const showChevron = item.triggerIcon ?? true;
    const chevronSize = Math.max(12, sizeSpec.iconSize - 2);

    if (overlay) {
        return (
            <span className="inline-flex h-full items-center gap-1.5" style={{ color: 'inherit' }}>
                {children}
                {showChevron && (
                    <Icon
                        name="chevronDown"
                        size={chevronSize}
                        color="currentColor"
                        className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                )}
            </span>
        );
    }

    const dropdownProps = item.dropdownProps || (typeof item.dropdown === 'object' ? item.dropdown : {}) || {};

    return (
        <HybridDropdown
            mode="menu"
            variant="unstyled"
            size={Math.max(28, sizeSpec.height)}
            radius={10}
            anchorSelector='[data-slot="menu-frame"]'
            color={accentColor}
            selectedColor={accentColor}
            value={item.value}
            options={item.options || []}
            onChange={(val, meta) => {
                onSelect(index);
                item.onChange?.(val, meta);
            }}
            onOpenChange={onOpenChange}
            placeholder={item.placeholder || (typeof item.label === 'string' ? item.label : 'Pilih...')}
            triggerLabel={children}
            triggerIcon={showChevron}
            triggerIconSize={chevronSize}
            menuContent={item.menuContent}
            multiple={Boolean(item.multiple)}
            openOnHover={item.openOnHover ?? true}
            align={item.align || 'auto'}
            direction={item.direction || 'auto'}
            menuWidth={item.menuWidth ?? null}
            className="inline-flex h-full items-center"
            style={{ color: 'inherit' }}
            triggerClassName={`!h-full !min-w-0 !gap-1.5 !border-0 !bg-transparent !p-0 !shadow-none !font-inherit !text-inherit focus-visible:!ring-0 ${triggerClassName} ${item.triggerClassName || ''}`.trim()}
            {...dropdownProps}
        />
    );
}

function SlidingIndicatorMenu({
    items,
    current,
    onSelect,
    animation,
    theme,
    sizeSpec,
    pillColor,
    activeTextColor,
    indicatorRadius = 9999,
    hoverEffect,
    typographyProps = {},
}) {
    const containerRef = useRef(null);
    const itemRefs = useRef([]);
    const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });
    const [hoveredIndex, setHoveredIndex] = useState(-1);

    const isDark = theme === 'dark';
    const isUnderline = animation === 'underline';

    useIsomorphicLayoutEffect(() => {
        const updateIndicator = () => {
            const container = containerRef.current;
            const activeEl = itemRefs.current[current];
            if (!container || !activeEl) return;

            const containerRect = container.getBoundingClientRect();
            const activeRect = activeEl.getBoundingClientRect();
            setIndicator({
                left: activeRect.left - containerRect.left,
                width: activeRect.width,
                ready: true,
            });
        };

        updateIndicator();
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateIndicator) : null;
        if (observer && containerRef.current) observer.observe(containerRef.current);
        window.addEventListener('resize', updateIndicator);

        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', updateIndicator);
        };
    }, [current, items.length, animation, sizeSpec]);

    return (
        <nav
            aria-label="Navigation menu"
            className="relative inline-flex max-w-full select-none bg-transparent"
            style={{
                fontSize: sizeSpec.fontSize,
                ...(isUnderline
                    ? {
                        borderBottom: isDark
                            ? '1px solid rgba(255, 255, 255, 0.14)'
                            : '1px solid rgba(24, 24, 27, 0.14)',
                    }
                    : {}),
            }}
        >
            <div
                ref={containerRef}
                className="relative flex items-center whitespace-nowrap"
                style={{ gap: sizeSpec.gap }}
            >
                {indicator.ready && (
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={
                            isUnderline
                                ? {
                                    left: `${indicator.left}px`,
                                    width: `${indicator.width}px`,
                                    bottom: '-1px',
                                    height: '2.5px',
                                    backgroundColor: pillColor,
                                }
                                : {
                                    left: `${indicator.left}px`,
                                    width: `${indicator.width}px`,
                                    top: 0,
                                    bottom: 0,
                                    borderRadius: `${indicatorRadius}px`,
                                    backgroundColor: pillColor,
                                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.18)',
                                }
                        }
                    />
                )}

                {items.map((item, index) => {
                    const isActive = index === current;
                    const isHovered = hoverEffect && hoveredIndex === index && !isActive;

                    const textColor = isActive
                        ? (isUnderline ? pillColor : activeTextColor)
                        : isHovered
                            ? (isDark ? '#f4f4f5' : '#18181b')
                            : (isDark ? 'rgba(244, 244, 245, 0.7)' : 'rgba(39, 39, 42, 0.72)');

                    const itemBg = isHovered && !isUnderline
                        ? (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(24, 24, 27, 0.06)')
                        : 'transparent';

                    const renderIcon = () => {
                        if (!item.icon) return null;
                        if (typeof item.icon === 'string') {
                            return <Icon name={item.icon} size={sizeSpec.iconSize} color="currentColor" />;
                        }
                        return item.icon;
                    };

                    const baseClassName = 'relative z-10 inline-flex shrink-0 items-center gap-2 whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2';
                    const baseStyle = {
                        padding: `${sizeSpec.paddingY} ${sizeSpec.paddingX}`,
                        ...(isUnderline ? {} : { borderRadius: `${indicatorRadius}px` }),
                        color: textColor,
                        backgroundColor: itemBg,
                    };

                    if (item.renderTrigger) {
                        const content = (
                            <span className="inline-flex items-center gap-2 whitespace-nowrap">
                                {renderIcon()}
                                {item.label}
                            </span>
                        );

                        return (
                            <div
                                key={item.key ?? `${item.label}-${index}`}
                                ref={(el) => { itemRefs.current[index] = el; }}
                                onMouseEnter={() => setHoveredIndex(index)}
                                onMouseLeave={() => setHoveredIndex(-1)}
                                onClick={() => onSelect(index)}
                                className={baseClassName}
                                style={baseStyle}
                            >
                                {item.renderTrigger({ content, className: '' })}
                            </div>
                        );
                    }

                    const sharedProps = {
                        ref: (el) => { itemRefs.current[index] = el; },
                        'aria-current': isActive ? 'page' : undefined,
                        onMouseEnter: () => setHoveredIndex(index),
                        onMouseLeave: () => setHoveredIndex(-1),
                        onClick: (event) => {
                            if (!item.href || item.href === '#') event.preventDefault();
                            onSelect(index);
                        },
                        className: baseClassName,
                        style: baseStyle,
                    };

                    return item.href ? (
                        <a key={item.key ?? `${item.label}-${index}`} href={item.href} {...sharedProps}>
                            {renderIcon()}
                            {renderMenuLabel(item.label, sizeSpec, typographyProps, item.typographyProps)}
                        </a>
                    ) : (
                        <button key={item.key ?? `${item.label}-${index}`} type="button" {...sharedProps}>
                            {renderIcon()}
                            {renderMenuLabel(item.label, sizeSpec, typographyProps, item.typographyProps)}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}

export default function Menu({
    items,
    initialActiveIndex = 0,
    activeIndex,
    onChange,
    // Slot untuk menyisipkan komponen interaktif (mis. HybridDropdown, Input, Button) di dalam frame menu
    leftSlot,
    rightSlot,
    children,
    // ReactBit & indicator animation: 'gooey' | 'pill' | 'card' | 'underline' | 'minimal'
    animation = 'gooey',
    // Surface variant (mengikuti token Style.js): 'auto' | 'default' | 'filled' | 'flat' | 'soft' | 'outlined' | 'glass' | '3d' | 'duotone' | 'gradient' | 'inset' | 'holographic' | 'unstyled'
    variant = 'glass',
    color = 'auto',
    surfaceColor = 'auto',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    activeTextColor,
    theme = 'auto',
    // Tinggi menu dalam angka px (misal: 32, 38, 44, 52)
    size = 38,
    radius,
    indicatorRadius,
    borderEnabled,
    borderColor = 'var(--border)',
    borderWidth = 1,
    effect = 'none',
    effectColor,
    layer = 'normal',
    // Typography props untuk seluruh label item menu (fontFamily, weight, tracking, changeCase, dll.)
    fontFamily,
    fontWeight,
    typographyProps = {},
    // GooeyNav props
    animationTime = 600,
    particleCount = 15,
    timeVariance = 300,
    spread = 56,
    gooeyness = 0.5,
    wobble = 0.5,
    colors = [],
    hoverEffect = true,
    gooeyProps = {},
    // PillNav props
    pillHoverEffect = 'fill',
    pillIndicator = 'dot',
    pillItemStyle = 'default',
    pillBounce = 0.3,
    pillStretch = 0.5,
    pillNavProps = {},
    // CardNav props (Menu mode: 'expand' melebar menyatu | 'dropdown' via HybridDropdown)
    cardDisplayMode = 'expand',
    cardTriggerStyle = 'burger-label',
    cardMenuText = 'Menu',
    cardCloseText = 'Close',
    cardDropdownVariant,
    cardDropdownAlign = 'auto',
    cardDropdownDirection = 'auto',
    cardDropdownShowTriangle = true,
    cardOpenOn = 'click',
    cardEffect = 'rise',
    cardStagger = 0.12,
    cardBounce = 0.2,
    cardSpeed = 1,
    cardHeight = 168,
    cardMaxWidth = 760,
    cardMenuLabel = true,
    cardNavProps = {},
    className = '',
    style = {},
}) {
    const [innerIndex, setInnerIndex] = useState(initialActiveIndex);
    const [openDropdownIndex, setOpenDropdownIndex] = useState(null);
    const resolvedTheme = useResolvedTheme(theme);

    const isCardNav = String(animation).toLowerCase() === 'card';
    const isCardDropdown = isCardNav && cardDisplayMode === 'dropdown';
    const fallbackItems = isCardNav ? DEFAULT_CARD_NAV_ITEMS : DEFAULT_MENU_ITEMS;
    const rawItems = Array.isArray(items) && items.length > 0 ? items : fallbackItems;

    const safeItems = rawItems.length > 0 ? rawItems : fallbackItems;
    const current = Math.min(Math.max(0, activeIndex ?? innerIndex), safeItems.length - 1);

    const logic = getMenuLogic({
        animation,
        variant,
        color,
        surfaceColor,
        gradientDirection,
        threeDSides,
        threeDDepth,
        threeDBevel,
        activeTextColor,
        theme: resolvedTheme,
        size,
        radius,
        indicatorRadius,
        borderEnabled,
        borderColor,
        borderWidth,
        effect,
        effectColor,
        layer,
    });

    const handleSelect = (index) => {
        if (index === current) return;
        if (activeIndex === undefined) setInnerIndex(index);
        onChange?.(index, safeItems[index]);
    };

    const mergedTypographyProps = {
        ...(fontFamily ? { fontFamily } : {}),
        ...(fontWeight ? { weight: fontWeight } : {}),
        ...typographyProps,
    };

    const normalizedItems = safeItems.map((item, idx) => {
        const isDropdown = !isCardNav && isCustomOrDropdownItem(item);
        const labelNode = renderMenuLabel(item.label, logic.sizeSpec, mergedTypographyProps, item.typographyProps);

        return {
            ...item,
            isDropdown,
            label: labelNode,
            icon: typeof item.icon === 'string'
                ? <Icon name={item.icon} size={logic.sizeSpec.iconSize} color="currentColor" />
                : item.icon,
            ...(isDropdown
                ? {
                    renderTrigger: ({ content, className: navItemClass, overlay = false }) =>
                        renderDropdownItemTrigger({
                            item,
                            index: idx,
                            onSelect: handleSelect,
                            sizeSpec: logic.sizeSpec,
                            accentColor: logic.effectivePillColor,
                            triggerClassName: navItemClass,
                            overlay,
                            isOpen: openDropdownIndex === idx,
                            onOpenChange: (nextOpen) => {
                                setOpenDropdownIndex((prev) => (nextOpen ? idx : prev === idx ? null : prev));
                                item.onOpenChange?.(nextOpen);
                            },
                            children: content,
                        }),
                }
                : {}),
        };
    });

    const isUnstyled = logic.resolvedVariant === 'unstyled'
        || logic.resolvedVariant === 'flat'
        || logic.resolvedAnimation === 'underline'
        || isCardNav;
    const framePadding = isUnstyled ? 0 : logic.sizeSpec.framePaddingPx;

    const renderInnerNav = () => {
        if (logic.resolvedAnimation === 'gooey') {
            return (
                <GooeyNav
                    items={normalizedItems}
                    activeIndex={current}
                    onChange={(idx) => handleSelect(idx)}
                    theme={resolvedTheme}
                    color={logic.effectivePillColor}
                    activeTextColor={logic.resolvedActiveTextColor}
                    size={logic.sizeSpec.bucket}
                    frame={false}
                    indicatorRadius={logic.resolvedIndicatorRadius}
                    animationTime={animationTime}
                    particleCount={particleCount}
                    timeVariance={timeVariance}
                    spread={spread}
                    gooeyness={gooeyness}
                    wobble={wobble}
                    colors={colors}
                    hoverEffect={hoverEffect}
                    className="[&_.gooey-nav\_\_list]:!flex-nowrap"
                    style={{
                        '--gn-x': logic.sizeSpec.paddingX,
                        '--gn-y': logic.sizeSpec.paddingY,
                        '--gn-gap': logic.sizeSpec.gap,
                        '--gn-font': logic.sizeSpec.fontSize,
                    }}
                    {...gooeyProps}
                />
            );
        }

        if (logic.resolvedAnimation === 'pill') {
            const activeItem = normalizedItems[current];
            const innerBarHeight = Math.max(24, logic.sizeSpec.height);
            return (
                <PillNav
                    items={normalizedItems}
                    activeIndex={current}
                    activeHref={activeItem?.href}
                    defaultActiveIndex={current}
                    onItemClick={(item, idx, event) => {
                        if (!item.href || item.href === '#') event?.preventDefault?.();
                        handleSelect(idx);
                    }}
                    theme={resolvedTheme}
                    layout="joined"
                    surface="none"
                    itemStyle={pillItemStyle}
                    hoverEffect={pillHoverEffect}
                    indicator={pillIndicator}
                    indicatorRadius={logic.resolvedIndicatorRadius}
                    highlightColor={logic.effectivePillColor}
                    highlightTextColor={logic.resolvedActiveTextColor}
                    bounce={pillBounce}
                    stretch={pillStretch}
                    intro={false}
                    collapse="never"
                    style={{
                        '--pn-h': `${innerBarHeight}px`,
                        '--pn-pad': '0px',
                        '--pn-inner': `${innerBarHeight}px`,
                        '--pn-x': logic.sizeSpec.paddingX,
                        '--pn-font': logic.sizeSpec.fontSize,
                        '--pn-gap': logic.sizeSpec.gap,
                        '--pn-mark': `${logic.sizeSpec.iconSize}px`,
                    }}
                    {...pillNavProps}
                />
            );
        }

        if (logic.resolvedAnimation === 'card') {
            const barHeight = Math.max(36, logic.sizeSpec.height + 8);
            const normalizedCardItems = safeItems.map((card) => ({
                ...card,
                label: renderMenuLabel(
                    card.label,
                    { fontSizePx: Math.max(15, logic.sizeSpec.fontSizePx + 3) },
                    { weight: 'semibold', ...mergedTypographyProps },
                    card.typographyProps
                ),
                description: card.description ? (
                    <Typography
                        variant="muted"
                        as="p"
                        size={Math.max(11, logic.sizeSpec.fontSizePx - 1)}
                        color="inherit"
                        className="opacity-75"
                        {...(fontFamily ? { fontFamily } : {})}
                    >
                        {card.description}
                    </Typography>
                ) : card.description,
                links: Array.isArray(card.links)
                    ? card.links.map((link) => ({
                        ...link,
                        label: renderMenuLabel(link.label, logic.sizeSpec, mergedTypographyProps, link.typographyProps),
                    }))
                    : card.links,
            }));

            const isDefaultCardSurface =
                logic.resolvedVariant === 'auto' || logic.resolvedVariant === 'default';
            const cardSurface =
                logic.resolvedVariant === 'unstyled' || logic.resolvedVariant === 'flat'
                    ? 'unstyled'
                    : isDefaultCardSurface
                        ? 'default'
                        : logic.resolvedVariant === 'glass'
                            ? 'glass'
                            : 'solid';
            const resolvedCardSurfaceStyle =
                cardSurface === 'unstyled'
                    ? undefined
                    : isDefaultCardSurface
                        ? (borderEnabled !== undefined
                            ? {
                                borderColor: logic.surfaceStyle.borderColor,
                                borderWidth: logic.surfaceStyle.borderWidth,
                                borderStyle: logic.surfaceStyle.borderStyle,
                            }
                            : undefined)
                        : logic.surfaceStyle;
            const resolvedCardAccent =
                logic.isAutoColor || logic.isDefaultColor ? 'auto' : logic.effectivePillColor;

            return (
                <CardNav
                    items={normalizedCardItems}
                    displayMode={cardDisplayMode}
                    triggerStyle={cardTriggerStyle}
                    menuText={cardMenuText}
                    closeText={cardCloseText}
                    menuLabel={cardMenuLabel}
                    dropdownVariant={cardDropdownVariant || logic.resolvedVariant}
                    dropdownAlign={cardDropdownAlign}
                    dropdownDirection={cardDropdownDirection}
                    dropdownShowTriangle={cardDropdownShowTriangle}
                    theme={resolvedTheme}
                    surface={cardSurface}
                    surfaceColor={surfaceColor}
                    surfaceStyle={resolvedCardSurfaceStyle}
                    effectStyle={logic.effectStyle}
                    openOn={cardOpenOn}
                    cardEffect={cardEffect}
                    stagger={cardStagger}
                    bounce={cardBounce}
                    speed={cardSpeed}
                    cardHeight={cardHeight}
                    maxWidth={cardMaxWidth}
                    accentColor={resolvedCardAccent}
                    accentTextColor={logic.resolvedActiveTextColor}
                    intro={false}
                    style={{
                        '--cn-bar': `${barHeight}px`,
                        '--cn-radius': `${logic.resolvedRadius}px`,
                        '--cn-accent': logic.effectivePillColor,
                        fontSize: logic.sizeSpec.fontSize,
                    }}
                    {...cardNavProps}
                />
            );
        }

        return (
            <SlidingIndicatorMenu
                items={normalizedItems}
                current={current}
                onSelect={handleSelect}
                animation={logic.resolvedAnimation}
                theme={resolvedTheme}
                sizeSpec={logic.sizeSpec}
                pillColor={logic.effectivePillColor}
                activeTextColor={logic.resolvedActiveTextColor}
                indicatorRadius={logic.resolvedIndicatorRadius}
                hoverEffect={hoverEffect}
                typographyProps={mergedTypographyProps}
            />
        );
    };

    const hasTrailingSlot = !isCardNav && (rightSlot || children);

    return (
        <div
            data-slot="menu-frame"
            data-animation={logic.resolvedAnimation}
            data-variant={logic.resolvedVariant}
            className={`relative max-w-full overflow-visible transition-colors duration-200 ${
                isCardNav
                    ? (isCardDropdown ? 'inline-flex w-max items-center' : 'block w-full')
                    : 'inline-flex w-max items-center'
            } ${logic.layerClass} ${isCardNav ? '' : logic.surfaceClassName} ${className}`.trim()}
            style={{
                padding: `${framePadding}px`,
                gap: isCardNav ? undefined : logic.sizeSpec.gap,
                borderRadius: `${logic.resolvedRadius}px`,
                ...(isCardNav && !isCardDropdown ? { maxWidth: `${cardMaxWidth}px` } : {}),
                ...(isCardNav ? {} : logic.surfaceStyle),
                ...(isCardNav ? {} : logic.effectStyle),
                ...style,
            }}
        >
            {!isCardNav && leftSlot && (
                <div className="relative z-10 inline-flex shrink-0 items-center">
                    {leftSlot}
                </div>
            )}

            {renderInnerNav()}

            {hasTrailingSlot && (
                <div
                    className="relative z-10 inline-flex shrink-0 items-center"
                    style={{ gap: logic.sizeSpec.gap }}
                >
                    {rightSlot}
                    {children}
                </div>
            )}
        </div>
    );
}
