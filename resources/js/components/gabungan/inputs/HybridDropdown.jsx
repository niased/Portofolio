import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Badge from '@/components/gabungan/dasar/Badge';
import CustomCard from '@/components/gabungan/dasar/CustomCard';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import { COLORS, getStyleColorValue, getVariantColorStyle, normalizeVariantName, normalizeThreeDSides } from '../theme/Style';

const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

const MAX_TRIGGER_WORDS = 14;

function truncateDisplayWords(value, maxWords = MAX_TRIGGER_WORDS) {
    // triggerLabel can be a React element (for example, an icon-only filter
    // button). Preserve non-string nodes instead of converting them to
    // "[object Object]".
    if (typeof value !== 'string') return value ?? '';

    const text = value.trim().replace(/\s+/g, ' ');
    if (!text) return '';

    const words = text.split(' ');
    return words.length > maxWords
        ? `${words.slice(0, maxWords).join(' ')}...`
        : text;
}

function normalizeColor(color, fallback = '#E5E7EB') {
    return typeof color === 'string' && HEX_COLOR_PATTERN.test(color.trim()) ? color.trim() : fallback;
}

function getReadableTextColor(hexColor) {
    const hex = normalizeColor(hexColor).replace('#', '').slice(0, 6);
    const expanded = hex.length === 3 ? hex.split('').map((char) => char + char).join('') : hex;
    const red = parseInt(expanded.slice(0, 2), 16);
    const green = parseInt(expanded.slice(2, 4), 16);
    const blue = parseInt(expanded.slice(4, 6), 16);
    const luminance = (red * 299 + green * 587 + blue * 114) / 1000;
    return luminance > 155 ? '#111827' : '#FFFFFF';
}




function getOptionValue(option) {
    if (typeof option === 'object' && option !== null) return String(option.value ?? option.id ?? '');
    return String(option ?? '');
}

function getSelectedValues(value, multiple) {
    if (multiple) {
        if (Array.isArray(value)) return value.map((item) => String(typeof item === 'object' && item !== null ? item.value ?? item.id ?? '' : item));
        return value === '' || value === null || value === undefined ? [] : [String(value)];
    }
    if (Array.isArray(value)) return value.length ? [String(value[0])] : [];
    return value === '' || value === null || value === undefined ? [] : [String(typeof value === 'object' && value !== null ? value.value ?? value.id ?? '' : value)];
}

/**
 * Universal HybridDropdown.
 * - mode="input": editable or read-only input connected to options.
 * - mode="menu": button trigger with a dropdown list.
 * - multiple: returns an array of selected option values.
 * - variant: visual treatment; each variant keeps its own effect.
 * - color: shared variant color; auto follows the active theme, HEX/palette uses the chosen color.
 * - selectedColor: independent Appearance color for the selected option background.
 * - `accentColor` remains as a legacy alias for `color`.
 */
export default function HybridDropdown({
    value = '',
    options = [],
    onChange,
    placeholder = 'Ketik atau pilih...',
    searchPlaceholder = 'Cari opsi...',
    disabled = false,
    inputClassName = '',
    className = '',
    direction = 'auto',
    renderOption = null,
    allowCustom = true,
    mode = 'input',
    triggerLabel,
    triggerLeadingIcon = null,
    preserveEmptyTriggerLabel = false,
    triggerIcon = true,
    triggerIconSize = 16,
    menuClassName = '',
    optionClassName = '',
    activeOptionClassName = '',
    triggerClassName = '',
    accentColor = 'auto',
    color,
    selectedColor,
    closeOnSelect,
    align = 'auto',
    variant = 'default',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    radius = 10,
    size = 40,
    multiple = false,
    menuContent = null,
    menuWidth = null,
    showTriangle = true,
    showSelectedBackground = true,
    showSelectionCount = true,
    openOnHover = true,
    hoverCloseDelay = 140,
    anchorSelector = null,
    onOpenChange,
    style = {},
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [isPinnedOpen, setIsPinnedOpen] = useState(false);

    useEffect(() => {
        onOpenChange?.(isOpen);
    }, [isOpen, onOpenChange]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isInputFocused, setIsInputFocused] = useState(false);
    const containerRef = useRef(null);
    const triggerRef = useRef(null);
    const inputRef = useRef(null);
    const searchInputRef = useRef(null);
    const popupRef = useRef(null);
    const hoverTimeoutRef = useRef(null);
    const lastScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
    const scrollDirectionRef = useRef('down');
    const [popupPosition, setPopupPosition] = useState(null);
    const isMenuMode = mode === 'menu';
    const isFullWidth = /(?:^|\s)!?w-full(?:\s|$)/.test(className);
    const canType = !isMenuMode && allowCustom && !multiple;
    const shouldCloseOnSelect = closeOnSelect ?? !multiple;
    const safeSize = Math.max(28, Math.min(64, Number(size) || 40));
    const safeRadius = Math.max(0, Math.min(40, Number(radius) || 0));
    const safeVariant = normalizeVariantName(variant, 'default');

    const clearHoverTimeout = useCallback(() => {
        if (hoverTimeoutRef.current !== null && typeof window !== 'undefined') {
            window.clearTimeout(hoverTimeoutRef.current);
            hoverTimeoutRef.current = null;
        }
    }, []);

    const closeDropdown = useCallback(() => {
        clearHoverTimeout();
        setIsOpen(false);
        setIsPinnedOpen(false);
        setSearchQuery('');
        setIsInputFocused(false);
    }, [clearHoverTimeout]);

    const handleHoverEnter = useCallback(() => {
        if (!openOnHover || disabled) return;
        clearHoverTimeout();
        setIsOpen(true);
    }, [openOnHover, disabled, clearHoverTimeout]);

    const handleHoverLeave = useCallback(() => {
        if (!openOnHover || isPinnedOpen || disabled || typeof window === 'undefined') return;
        clearHoverTimeout();
        hoverTimeoutRef.current = window.setTimeout(() => {
            const hoverInsideTrigger = containerRef.current?.matches(':hover');
            const hoverInsidePopup = popupRef.current?.matches(':hover');
            const activeInPopup = popupRef.current?.contains(document.activeElement);
            const activeInInput = canType && inputRef.current === document.activeElement;

            if (!hoverInsideTrigger && !hoverInsidePopup && !activeInPopup && !activeInInput) {
                setIsOpen(false);
                setIsPinnedOpen(false);
                setSearchQuery('');
                setIsInputFocused(false);
            }
        }, Math.max(0, Number(hoverCloseDelay) || 0));
    }, [openOnHover, isPinnedOpen, disabled, hoverCloseDelay, clearHoverTimeout, canType]);

    useEffect(() => () => clearHoverTimeout(), [clearHoverTimeout]);

    // Match Input's default surface: the base background, border, and text
    // always follow the active Light/Dark theme. The color prop is still used
    // for focus/accent states, just like Input.
    const rawColor = color ?? accentColor ?? 'auto';
    const isAutoColor = String(rawColor ?? 'auto').toLowerCase() === 'auto';
    const resolvedColor = isAutoColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(rawColor, COLORS[rawColor] ? rawColor : 'blue');

    const isDefaultSurface = ['auto', 'default'].includes(safeVariant);
    const variantStyle = isDefaultSurface
        ? {
            backgroundColor: 'var(--background)',
            backgroundImage: 'none',
            borderColor: 'var(--border)',
            color: 'var(--foreground)',
        }
        : safeVariant === 'unstyled'
            ? {
                backgroundColor: 'transparent',
                backgroundImage: 'none',
                borderColor: 'transparent',
                boxShadow: 'none',
                color: 'var(--foreground)',
            }
            : {
                ...getVariantColorStyle({
                    variant: safeVariant,
                    color: resolvedColor,
                    gradientDirection,
                    threeDSides: normalizeThreeDSides(threeDSides),
                    threeDDepth: Number(threeDDepth ?? 4) || 4,
                    threeDBevel: Boolean(threeDBevel),
                }),
                color: ['soft', 'outlined'].includes(safeVariant)
                    ? resolvedColor
                    : isAutoColor
                        ? 'var(--primary-foreground)'
                        : getReadableTextColor(resolvedColor),
            };

    // Appearance selected background remains a separate color channel.
    const rawSelectedColor = selectedColor ?? 'auto';
    const isAutoSelectedColor = ['auto', 'theme'].includes(String(rawSelectedColor).toLowerCase());
    const resolvedSelectedColor = isAutoSelectedColor
        ? getStyleColorValue('auto')
        : getStyleColorValue(rawSelectedColor, COLORS[rawSelectedColor] ? rawSelectedColor : 'blue');

    const selectedValues = useMemo(() => getSelectedValues(value, multiple), [value, multiple]);

    const normalizedOptions = useMemo(() => {
        // Options are normally an array, but also accept newline-separated text.
        // Flatten multiline string entries to recover data saved by older versions.
        const sourceOptions = Array.isArray(options)
            ? options
            : typeof options === 'string'
                ? options.split(/\r?\n/)
                : [];

        const flattenedOptions = sourceOptions.flatMap((option) => {
            if (typeof option === 'string' && /\r?\n/.test(option)) {
                return option.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
            }
            return [option];
        });

        return flattenedOptions.map((opt) => {
            if (typeof opt === 'object' && opt !== null) {
                const val = String(opt.value ?? opt.id ?? '');
                const labelText = typeof opt.label === 'string' ? opt.label : (typeof opt.name === 'string' ? opt.name : val);
                return { value: val, label: opt.label ?? opt.name ?? val, labelText, subLabel: opt.subLabel ?? null, raw: opt };
            }
            const str = String(opt ?? '').trim();
            return { value: str, label: str, labelText: str, subLabel: null, raw: opt };
        }).filter((opt) => opt.value !== '');
    }, [options]);

    const selectedLabels = useMemo(() => selectedValues.map((selectedValue) => {
        const found = normalizedOptions.find((option) => option.value === selectedValue);
        return found?.labelText ?? selectedValue;
    }), [selectedValues, normalizedOptions]);

    const selectedOption = normalizedOptions.find((option) => option.value === selectedValues[0]);
    const selectedSummary = selectedLabels.join(', ');
    const selectedCountBadge = showSelectionCount && multiple && selectedValues.length > 0 ? (
        <Badge
            count={selectedValues.length}
            variant="filled"
            color="blue"
            size={20}
            shape="pill"
            borderEnabled
            borderColor="var(--background)"
            borderWidth={1}
            aria-label={`${selectedValues.length} pilihan dipilih`}
            className="pointer-events-none !absolute !-right-1.5 !-top-[10px] !z-[140] !-translate-x-1/2 shadow-md"
        />
    ) : null;
    const showSearch = normalizedOptions.length >= 5 && (isMenuMode || !canType);

    const filteredOptions = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return normalizedOptions;
        return normalizedOptions.filter((option) =>
            option.labelText.toLowerCase().includes(query) || option.value.toLowerCase().includes(query)
        );
    }, [normalizedOptions, searchQuery]);

    // Declare scroll behavior only after filteredOptions is initialized.
    const shouldScrollOptions = filteredOptions.length > 5;
    const optionListStyle = {
        maxHeight: shouldScrollOptions ? '200px' : undefined,
        overflowY: shouldScrollOptions ? 'auto' : 'visible',
        overscrollBehavior: 'contain',
    };

    const isBorderlessVariant = ['unstyled', 'gradient', '3d'].includes(safeVariant);
    const variantClasses = safeVariant === 'unstyled'
        ? 'border-0 border-transparent bg-transparent text-foreground placeholder:text-muted-foreground'
        : isBorderlessVariant
            ? 'border-0 text-foreground placeholder:text-muted-foreground'
            : 'border text-foreground placeholder:text-muted-foreground';

    const baseControlStyle = {
        '--hybrid-accent': resolvedColor,
        height: `${safeSize}px`,
        borderRadius: `${safeRadius}px`,
        ...variantStyle,
        ...(style?.color ? { color: style.color } : {}),
        ...(isOpen && safeVariant !== 'unstyled' ? { borderColor: resolvedColor, boxShadow: `0 0 0 1px ${resolvedColor}` } : {}),
    };

    const popupStyle = {
        '--hybrid-accent': resolvedColor,
        borderRadius: `${Math.max(8, safeRadius)}px`,
        position: 'fixed',
        zIndex: 2147483647,
        left: popupPosition?.left ?? 0,
        width: popupPosition?.width ?? 'max-content',
        maxHeight: popupPosition?.maxHeight ?? 'min(18rem, calc(100vh - 24px))',
        top: popupPosition?.top,
        bottom: popupPosition?.bottom,
        visibility: popupPosition ? 'visible' : 'hidden',
    };
    const selectedAccentStyle = showSelectedBackground
        ? {
            backgroundColor: `color-mix(in srgb, ${resolvedSelectedColor} 24%, var(--background))`,
            borderColor: `color-mix(in srgb, ${resolvedSelectedColor} 42%, var(--border))`,
            borderWidth: '1px',
            borderStyle: 'solid',
            color: 'var(--foreground)',
        }
        : { color: resolvedSelectedColor };

    const updatePopupPosition = useCallback((preferredDirection = direction) => {
        const trigger = triggerRef.current || containerRef.current;
        if (!trigger || typeof window === 'undefined') return;

        const rect = trigger.getBoundingClientRect();
        const anchorEl = anchorSelector ? trigger.closest(anchorSelector) : null;
        const verticalRect = anchorEl ? anchorEl.getBoundingClientRect() : rect;
        const viewportPadding = 12;
        const gap = 8;
        const estimatedMenuHeight = Math.min(
            popupRef.current?.scrollHeight ? popupRef.current.scrollHeight + 4 : 260,
            Math.max(120, window.innerHeight - viewportPadding * 2)
        );
        const spaceBelow = window.innerHeight - verticalRect.bottom - gap - viewportPadding;
        const spaceAbove = verticalRect.top - gap - viewportPadding;

        let placement = preferredDirection;
        if (placement === 'auto') {
            placement = scrollDirectionRef.current || 'down';
        }
        if (placement === 'down' && spaceBelow < Math.min(estimatedMenuHeight, 180) && spaceAbove > spaceBelow) {
            placement = 'up';
        } else if (placement === 'up' && spaceAbove < Math.min(estimatedMenuHeight, 180) && spaceBelow > spaceAbove) {
            placement = 'down';
        }

        const availableHeight = Math.max(100, placement === 'up' ? spaceAbove : spaceBelow);
        const requestedWidth = Number(menuWidth);
        const minimumMenuWidth = multiple ? 320 : 240;
        const defaultMenuWidth = Math.max(
            rect.width,
            trigger.offsetWidth,
            minimumMenuWidth
        );
        const maxAvailableWidth = Math.max(180, window.innerWidth - viewportPadding * 2);
        const width = Number.isFinite(requestedWidth) && requestedWidth > 0
            ? Math.min(Math.max(requestedWidth, minimumMenuWidth), maxAvailableWidth)
            : Math.min(defaultMenuWidth, maxAvailableWidth);
        const availableRight = window.innerWidth - rect.left - viewportPadding;
        const availableLeft = rect.right - viewportPadding;
        let left;

        if (multiple) {
            left = rect.left + (rect.width - width) / 2;
        } else if (align === 'end') {
            left = rect.right - width;
        } else if (align === 'auto') {
            left = availableRight >= width
                ? rect.left
                : availableLeft >= width
                    ? rect.right - width
                    : rect.left + (rect.width - width) / 2;
        } else {
            left = rect.left;
        }

        left = Math.max(viewportPadding, Math.min(left, window.innerWidth - width - viewportPadding));

        // Always point the tooltip-style diamond arrow toward the trigger center.
        const triggerCenter = rect.left + (rect.width / 2);
        const arrowInset = 10;
        const desiredArrowLeft = triggerCenter - left;

        // Keep the arrow inside the popup rounded corners when viewport clamping shifts it.
        const arrowLeft = Math.max(
            arrowInset,
            Math.min(desiredArrowLeft, width - arrowInset)
        );

        setPopupPosition({
            placement,
            left,
            width,
            arrowLeft,
            maxHeight: Math.min(estimatedMenuHeight, availableHeight),
            top: placement === 'down' ? verticalRect.bottom + gap : undefined,
            bottom: placement === 'up' ? window.innerHeight - verticalRect.top + gap : undefined,
        });
    }, [align, anchorSelector, direction, menuWidth, multiple]);

    useEffect(() => {
        if (!isOpen) {
            setPopupPosition(null);
            return undefined;
        }

        const updateFromScroll = () => {
            const currentY = window.scrollY;
            const delta = currentY - lastScrollYRef.current;
            if (Math.abs(delta) > 1) {
                scrollDirectionRef.current = delta > 0 ? 'down' : 'up';
                lastScrollYRef.current = currentY;
            }
            updatePopupPosition(direction === 'auto' ? scrollDirectionRef.current : direction);
        };
        const updateFromResize = () => updatePopupPosition(direction === 'auto' ? scrollDirectionRef.current : direction);

        lastScrollYRef.current = window.scrollY;
        updatePopupPosition(direction === 'auto' ? scrollDirectionRef.current : direction);
        window.addEventListener('scroll', updateFromScroll, true);
        window.addEventListener('resize', updateFromResize);
        const resizeObserver = typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(updateFromResize)
            : null;
        if (triggerRef.current) resizeObserver?.observe(triggerRef.current);
        if (popupRef.current) resizeObserver?.observe(popupRef.current);
        return () => {
            window.removeEventListener('scroll', updateFromScroll, true);
            window.removeEventListener('resize', updateFromResize);
            resizeObserver?.disconnect();
        };
    }, [isOpen, direction, updatePopupPosition]);

    useEffect(() => {
        const handlePointerDown = (event) => {
            const clickedInsideTrigger = containerRef.current?.contains(event.target);
            const clickedInsidePopup = popupRef.current?.contains(event.target);

            // Popup dirender melalui Portal ke document.body, jadi harus diperiksa
            // terpisah dari container trigger agar pilihan menu tidak langsung tertutup.
            if (!clickedInsideTrigger && !clickedInsidePopup) {
                closeDropdown();
            }
        };

        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, [closeDropdown]);

    useEffect(() => {
        if (isOpen && showSearch && !openOnHover) {
            const timer = window.setTimeout(() => searchInputRef.current?.focus(), 50);
            return () => window.clearTimeout(timer);
        }
        return undefined;
    }, [isOpen, showSearch, openOnHover]);

    const handleInputChange = (event) => {
        if (!canType || disabled) return;
        const nextValue = event.target.value;
        setSearchQuery(nextValue);
        onChange?.(nextValue);
        if (!isOpen) setIsOpen(true);
    };

    const handleSelectOption = (option) => {
        if (disabled) return;
        if (multiple) {
            const nextValues = selectedValues.includes(option.value)
                ? selectedValues.filter((item) => item !== option.value)
                : [...selectedValues, option.value];
            onChange?.(nextValues, option.raw || option);
            setSearchQuery('');
            if (shouldCloseOnSelect) closeDropdown();
            return;
        }
        onChange?.(option.value, option.raw || option);
        setSearchQuery('');
        if (shouldCloseOnSelect) closeDropdown();
    };

    const handleClear = (event) => {
        event.stopPropagation();
        onChange?.(multiple ? [] : '');
        setSearchQuery('');
        if (canType) inputRef.current?.focus();
    };

    const handleTriggerClick = () => {
        if (disabled) return;
        clearHoverTimeout();
        // Jika terbuka karena hover (belum di-pin lewat klik), klik pertama mem-pin dropdown tetap terbuka;
        // jika sudah di-pin (atau mode klik saja), klik berikutnya menutup dropdown.
        if (isOpen && openOnHover && !isPinnedOpen) {
            setIsPinnedOpen(true);
            return;
        }
        if (isOpen) {
            closeDropdown();
            return;
        }
        setIsOpen(true);
        setIsPinnedOpen(true);
    };

    const isSelected = (optionValue) => selectedValues.includes(String(optionValue));

    const renderTooltipArrow = () => showTriangle && (
        <span
            aria-hidden="true"
            className={[
                'pointer-events-none absolute z-20 -ml-1 h-2 w-2 rotate-45 rounded-[2px] bg-white dark:bg-neutral-900',
                popupPosition?.placement === 'up'
                    ? '-bottom-1 border-r border-b border-neutral-200 dark:border-neutral-700'
                    : '-top-1 border-l border-t border-neutral-200 dark:border-neutral-700',
            ].join(' ')}
            style={{
                left: `${popupPosition?.arrowLeft ?? 24}px`,
            }}
        />
    );

    const renderOptionContent = (option, selected) => (
        option.subLabel ? (
            <span className="flex w-full min-w-0 flex-col items-start overflow-hidden pr-2 leading-tight">
                <Typography
                    variant="span"
                    component="span"
                    display="block"
                    truncate
                    size="sm"
                    weight={selected ? "semibold" : "normal"}
                    color="inherit"
                    className="block w-full min-w-0 truncate"
                >
                    {option.label}
                </Typography>
                <Typography
                    variant="caption"
                    component="span"
                    display="block"
                    truncate
                    color="muted"
                    className="mt-0.5 block w-full min-w-0 truncate"
                >
                    {option.subLabel}
                </Typography>
            </span>
        ) : (
            <Typography
                variant="span"
                component="span"
                display="block"
                truncate
                size="sm"
                weight={selected ? "semibold" : "normal"}
                color="inherit"
                className="block w-full min-w-0 truncate"
            >
                {option.label}
            </Typography>
        )
    );

    const renderOptionsList = (compact = false) => (
        <div
            role="listbox"
            aria-multiselectable={multiple || undefined}
            className={[
                'w-full min-w-0',
                multiple ? 'grid grid-cols-2 gap-x-2 gap-y-2 p-1' : 'flex flex-col gap-1 p-2',
            ].filter(Boolean).join(' ')}
        >
            {filteredOptions.length === 0 ? (
                <Typography variant="muted" component="div" size="xs" color="muted" className="px-3 py-2.5">
                    {canType && searchQuery ? `Tidak ada opsi untuk “${searchQuery}”.` : 'Tidak ada opsi yang cocok.'}
                </Typography>
            ) : filteredOptions.map((option, index) => {
                const selected = isSelected(option.value);
                const rowClass = [
                    'flex w-full min-w-0 overflow-hidden items-center gap-2 rounded-lg px-3 text-left text-sm transition-colors',
                    multiple ? 'py-2' : 'py-2',
                    selected ? 'font-semibold' : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800',
                    optionClassName,
                    selected ? activeOptionClassName : '',
                ].filter(Boolean).join(' ');

                const optionContent = (
                    <div className="flex w-full min-w-0 flex-1 items-center gap-2 overflow-hidden">
                        {multiple && (
                            <input
                                type="checkbox"
                                checked={selected}
                                onChange={() => handleSelectOption(option)}
                                disabled={disabled}
                                className="size-4 shrink-0 cursor-pointer"
                                style={{ accentColor: resolvedSelectedColor }}
                            />
                        )}
                        <div className="min-w-0 flex-1 overflow-hidden">
                            {renderOption ? renderOption(option.raw, selected) : renderOptionContent(option, selected)}
                        </div>
                        {!multiple && selected && (
                            <Icon
                                name="check"
                                size={16}
                                color="currentColor"
                                className="ml-auto shrink-0"
                            />
                        )}
                    </div>
                );

                // Use CustomCard for the selected surface, with inner spacing
                // from the popup edge and between options so it reads as a card.
                if (selected && showSelectedBackground) {
                    return (
                        <CustomCard
                            key={`${option.value}-${index}`}
                            as={multiple ? 'label' : 'button'}
                            type={multiple ? undefined : 'button'}
                            role={multiple ? undefined : 'option'}
                            aria-selected={multiple ? undefined : true}
                            onClick={multiple ? undefined : () => handleSelectOption(option)}
                            title={option.labelText}
                            variant="default"
                            color="default"
                            radius={8}
                            borderEnabled={false}
                            padding="p-0"
                            gap="gap-0"
                            width="full"
                            surfaceClassName="!border-0 !bg-transparent !shadow-none"
                            contentClassName="w-full min-w-0 overflow-hidden"
                            className={`${rowClass} !flex-row !items-center !overflow-hidden !border-0 !shadow-none`}
                            style={selectedAccentStyle}
                        >
                            {optionContent}
                        </CustomCard>
                    );
                }

                if (multiple) {
                    return (
                        <label
                            key={`${option.value}-${index}`}
                            title={option.labelText}
                            className={`${rowClass} cursor-pointer`}
                            style={selected ? selectedAccentStyle : undefined}
                        >
                            {optionContent}
                        </label>
                    );
                }

                return (
                    <button
                        key={`${option.value}-${index}`}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        title={option.labelText}
                        onClick={() => handleSelectOption(option)}
                        style={selected ? selectedAccentStyle : undefined}
                        className={rowClass}
                    >
                        {optionContent}
                    </button>
                );
            })}
        </div>
    );

    const renderSearchField = (compact = false) => showSearch && (
        <div
            className={`relative ${compact ? 'p-1.5' : 'mb-1 border-b border-slate-100 p-1.5 dark:border-slate-800'}`}
            style={{ '--hybrid-accent': resolvedColor }}
        >
            <Icon name="search" size={14} color="currentColor" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className="h-8 w-full rounded-lg border border-neutral-200 bg-neutral-50 pl-8 pr-7 text-xs text-neutral-900 outline-none focus:border-[var(--hybrid-accent)] focus:ring-1 focus:ring-[var(--hybrid-accent)]/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
                onClick={(event) => event.stopPropagation()}
            />
            {searchQuery && (
                <button type="button" onClick={(event) => { event.stopPropagation(); setSearchQuery(''); searchInputRef.current?.focus(); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200">
                    <Icon name="close" size={14} color="currentColor" />
                </button>
            )}
        </div>
    );

    if (isMenuMode) {
        const rawTriggerLabel = preserveEmptyTriggerLabel && triggerLabel === ''
            ? ''
            : (triggerLabel || selectedSummary || placeholder);
        const triggerText = typeof rawTriggerLabel === 'string' && !multiple
            ? truncateDisplayWords(rawTriggerLabel)
            : rawTriggerLabel;
        const hasVisibleTriggerText = triggerText !== null
            && triggerText !== undefined
            && triggerText !== false
            && !(typeof triggerText === 'string' && !triggerText.trim());
        const leadingIconOnly = triggerLeadingIcon != null && !hasVisibleTriggerText && !triggerIcon;
        return (
            <div
                ref={containerRef}
                onMouseLeave={handleHoverLeave}
                className={`relative inline-flex ${isFullWidth ? 'w-full' : 'w-fit'} min-w-0 max-w-full ${className}`}
                style={{
                    width: isFullWidth ? '100%' : 'max-content',
                    maxWidth: isFullWidth ? '100%' : 'min(24rem, calc(100vw - 24px))',
                    ...style,
                }}
            >
                <button
                    ref={triggerRef}
                    type="button"
                    disabled={disabled}
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    title={typeof rawTriggerLabel === 'string' ? rawTriggerLabel : undefined}
                    onClick={handleTriggerClick}
                    style={{
                        ...baseControlStyle,
                        width: isFullWidth ? '100%' : 'max-content',
                        minWidth: leadingIconOnly ? `${safeSize}px` : `${safeSize * 2.5}px`,
                        maxWidth: '100%',
                    }}
                    className={[
                        'relative overflow-visible inline-flex min-w-0 max-w-full items-center justify-between gap-3 whitespace-nowrap px-3 text-sm outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:ring-2',
                        variantClasses,
                        safeVariant === 'unstyled' ? 'border-transparent' : '',
                        'focus-visible:ring-[var(--hybrid-accent)]',
                        triggerClassName,
                    ].filter(Boolean).join(' ')}
                >
                    <span className={`relative z-[1] inline-flex min-w-0 max-w-full items-center gap-2 overflow-visible ${leadingIconOnly ? 'flex-none justify-center' : 'flex-1'}`}>
                        {triggerLeadingIcon != null && (
                            <span className="inline-flex shrink-0 items-center justify-center" aria-hidden="true">
                                {triggerLeadingIcon}
                            </span>
                        )}
                        {triggerText !== null && triggerText !== undefined && triggerText !== false && !(typeof triggerText === 'string' && !triggerText.trim()) && (
                            React.isValidElement(triggerText) ? (
                                <span className="inline-flex min-w-0 max-w-full items-center overflow-visible">
                                    {triggerText}
                                </span>
                            ) : (
                                <Typography
                                    variant="span"
                                    component="span"
                                    display="block"
                                    truncate
                                    size="sm"
                                    color="inherit"
                                    className="block min-w-0 flex-1 truncate whitespace-nowrap text-left"
                                >
                                    {triggerText}
                                </Typography>
                            )
                        )}
                    </span>
                    {triggerIcon && (
                        <span
                            onMouseEnter={handleHoverEnter}
                            className="inline-flex shrink-0 items-center justify-center rounded p-0.5 transition-colors hover:bg-black/10 dark:hover:bg-white/10"
                        >
                            <Icon name="chevronDown" size={triggerIconSize} color="currentColor" className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                        </span>
                    )}
                    {selectedCountBadge}
                </button>

                {isOpen && !disabled && typeof document !== 'undefined' && createPortal(
                    <div
                        ref={popupRef}
                        role="presentation"
                        style={popupStyle}
                        onMouseEnter={handleHoverEnter}
                        onMouseLeave={handleHoverLeave}
                        onPointerDown={(event) => event.stopPropagation()}
                        className={[
                            'relative flex flex-col !overflow-visible border border-neutral-200 bg-white p-1.5 text-neutral-800 shadow-2xl dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100',
                            menuClassName,
                        ].filter(Boolean).join(' ')}
                    >
                        {renderTooltipArrow()}
                        <div className="relative z-[1] flex min-h-0 flex-1 flex-col overflow-hidden">
                        {menuContent
                            ? (typeof menuContent === 'function' ? menuContent({ close: closeDropdown }) : menuContent)
                            : <>
                                <div className="shrink-0">
                                    {renderSearchField(true)}
                                </div>
                                <div
                                    style={optionListStyle}
                                    className="min-h-0 w-full min-w-0 flex-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-400/50 dark:[&::-webkit-scrollbar-thumb]:bg-neutral-600"
                                >
                                    {renderOptionsList(true)}
                                </div>
                            </>}
                        </div>
                    </div>,
                    document.body
                )}
            </div>
        );
    }

    const inputDisplayValue = multiple
        ? (isInputFocused || isOpen ? searchQuery : selectedSummary)
        : (canType ? String(value ?? '') : truncateDisplayWords(selectedSummary));
    const hasSelection = selectedValues.length > 0;
    const inputStyle = {
        ...baseControlStyle,
        ...(safeVariant === 'unstyled' ? { borderColor: 'transparent' } : {}),
        ...(isOpen && safeVariant !== 'unstyled' ? { borderColor: resolvedColor, boxShadow: `0 0 0 1px ${resolvedColor}` } : {}),
    };

    return (
        <div
            ref={containerRef}
            onMouseLeave={handleHoverLeave}
            style={style}
            className={`relative w-full min-w-0 ${className}`}
        >
            <div className="relative flex min-w-0 items-center">
                <input
                    ref={inputRef}
                    type="text"
                    disabled={disabled}
                    readOnly={!canType}
                    value={inputDisplayValue}
                    title={inputDisplayValue}
                    onChange={handleInputChange}
                    onFocus={() => {
                        if (disabled) return;
                        clearHoverTimeout();
                        setIsInputFocused(true);
                        if (canType) {
                            setSearchQuery('');
                            setIsOpen(true);
                        }
                    }}
                    onClick={() => {
                        if (!disabled && !canType) handleTriggerClick();
                    }}
                    placeholder={placeholder}
                    style={inputStyle}
                    className={[
                        'w-full min-w-0 truncate border px-3 pr-14 text-sm outline-none transition-all disabled:cursor-not-allowed disabled:opacity-50',
                        variantClasses,
                        safeVariant === 'unstyled' ? 'border-transparent' : 'hover:border-neutral-400 dark:hover:border-neutral-600',
                        isOpen && safeVariant !== 'unstyled' ? 'border-[var(--hybrid-accent)]' : '',
                        !canType ? 'cursor-pointer select-none' : '',
                        inputClassName,
                    ].filter(Boolean).join(' ')}
                />
                <div className="absolute right-2 z-10 flex items-center gap-1">
                    {hasSelection && !disabled && (
                        <button type="button" aria-label="Clear selection" title="Clear selection" onClick={handleClear} className="rounded p-1 text-neutral-400 transition-colors hover:bg-black/5 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200">
                            <Icon name="close" size={14} color="currentColor" />
                        </button>
                    )}
                    <button
                        type="button"
                        disabled={disabled}
                        tabIndex={-1}
                        aria-label={isOpen ? 'Close options' : 'Open options'}
                        onMouseEnter={handleHoverEnter}
                        onClick={(event) => { event.stopPropagation(); handleTriggerClick(); }}
                        className="rounded p-1 text-neutral-400 transition-colors hover:bg-black/5 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200"
                    >
                        <Icon name="chevronDown" size={16} color="currentColor" className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                </div>
            </div>

            {isOpen && !disabled && typeof document !== 'undefined' && createPortal(
                <div
                    ref={popupRef}
                    style={popupStyle}
                    onMouseEnter={handleHoverEnter}
                    onMouseLeave={handleHoverLeave}
                    onPointerDown={(event) => event.stopPropagation()}
                    className={`relative flex flex-col !overflow-visible border border-neutral-200 bg-white p-1.5 text-xs shadow-2xl dark:border-neutral-700 dark:bg-neutral-900 ${menuClassName}`}
                >
                    {renderTooltipArrow()}
                    <div className="relative z-[1] flex min-h-0 flex-1 flex-col overflow-hidden">
                        <div className="shrink-0">
                            {renderSearchField(false)}
                        </div>
                        <div
                            style={optionListStyle}
                            className="min-h-0 w-full min-w-0 flex-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-400/50 dark:[&::-webkit-scrollbar-thumb]:bg-neutral-600"
                        >
                            {renderOptionsList(false)}
                            {canType && allowCustom && searchQuery && filteredOptions.length === 0 && (
                                <Typography variant="small" component="div" color={resolvedColor} className="truncate px-3 py-2">
                                    Nilai kustom dapat digunakan: <Typography variant="span" component="span" weight="bold" color="inherit">“{searchQuery}”</Typography>
                                </Typography>
                            )}
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}