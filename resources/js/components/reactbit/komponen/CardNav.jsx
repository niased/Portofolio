'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import './CardNav.css';

const THEMES = {
  dark: {
    '--cn-panel': 'rgba(38, 35, 46, 0.72)',
    '--cn-solid': '#26232e',
    '--cn-edge': 'rgba(255, 255, 255, 0.08)',
    '--cn-highlight': 'rgba(255, 255, 255, 0.07)',
    '--cn-shadow': '0 24px 48px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)',
    '--cn-text': '#f4f4f5',
    '--cn-muted': 'rgba(244, 244, 245, 0.56)',
    '--cn-hover': 'rgba(255, 255, 255, 0.06)',
    '--cn-ring': 'rgba(244, 244, 245, 0.55)',
    '--cn-tile': 'linear-gradient(180deg, #34303d 0%, #27242f 100%)',
    '--cn-tile-rim':
      'inset 0 0 0 1px rgba(255, 255, 255, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 4px 10px -4px rgba(0, 0, 0, 0.6)',
  },
  light: {
    '--cn-panel': 'rgba(244, 244, 246, 0.84)',
    '--cn-solid': '#f4f4f6',
    '--cn-edge': 'rgba(24, 24, 27, 0.07)',
    '--cn-highlight': 'rgba(255, 255, 255, 0.95)',
    '--cn-shadow': '0 24px 48px -24px rgba(24, 24, 27, 0.3), 0 6px 16px -10px rgba(24, 24, 27, 0.16)',
    '--cn-text': '#18181b',
    '--cn-muted': 'rgba(24, 24, 27, 0.56)',
    '--cn-hover': 'rgba(24, 24, 27, 0.05)',
    '--cn-ring': 'rgba(24, 24, 27, 0.45)',
    '--cn-tile': 'linear-gradient(180deg, #ffffff 0%, #f8f8fa 100%)',
    '--cn-tile-rim':
      'inset 0 0 0 1px rgba(24, 24, 27, 0.07), inset 0 1px 0 rgba(255, 255, 255, 1), 0 4px 10px -5px rgba(24, 24, 27, 0.22)',
  }
};

const ROOT = 'card-nav';
const PANEL = 'card-nav__panel';
const RIM = 'card-nav__rim';
const BAR = 'card-nav__bar';
const MENU = 'card-nav__menu';
const BURGER = 'card-nav__burger';
const LINE_TOP = 'card-nav__line card-nav__line--top';
const LINE_BOTTOM = 'card-nav__line card-nav__line--bottom';
const MENU_LABEL = 'card-nav__menu-label';
const WORD_OPEN = 'card-nav__word card-nav__word--open';
const WORD_CLOSE = 'card-nav__word card-nav__word--close';
const CONTENT = 'card-nav__content';
const CARDS = 'card-nav__cards';
const CARD = 'card-nav__card';
const CARD_HEAD = 'card-nav__card-head';
const LABEL = 'card-nav__label';
const DESCRIPTION = 'card-nav__description';
const LINKS = 'card-nav__links';
const LINK = 'card-nav__link';
const ARROW = 'card-nav__arrow';
const ARROW_OUT = 'card-nav__arrow-icon card-nav__arrow-icon--out';
const ARROW_IN = 'card-nav__arrow-icon card-nav__arrow-icon--in';

const DEFAULT_ITEMS = [
  {
    label: 'About',
    description: 'The people and the story behind the studio.',
    links: [
      { label: 'Company', href: '#' },
      { label: 'Careers', href: '#' }
    ]
  },
  {
    label: 'Projects',
    description: 'Selected work from the last few years.',
    links: [
      { label: 'Featured', href: '#' },
      { label: 'Case studies', href: '#' }
    ]
  },
  {
    label: 'Contact',
    description: 'Say hello, we read everything.',
    links: [
      { label: 'Email', href: '#' },
      { label: 'X', href: '#' },
      { label: 'LinkedIn', href: '#' }
    ]
  }
];

const NARROW = 520;
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const easeOut = t => 1 - (1 - t) ** 3;

function getReadableInkHex(colorValue, fallback = '#ffffff') {
  if (typeof colorValue !== 'string') return fallback;
  const trimmed = colorValue.trim();
  const match = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(trimmed);
  if (!match) return fallback;
  let hex = match[1];
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (r * 299 + g * 587 + b * 114) / 1000;
  return luminance > 155 ? '#18181b' : '#ffffff';
}

function resolveTriggerMode(triggerStyle, menuLabel) {
  if (triggerStyle === 'burger' || triggerStyle === 'label' || triggerStyle === 'burger-label') {
    return triggerStyle;
  }
  return menuLabel === false ? 'burger' : 'burger-label';
}

function DropdownCardsContent({
  items,
  vars,
  cardEffect,
  stagger,
  speed,
  LinkComponent,
  onLinkClick,
  close
}) {
  const containerRef = useRef(null);
  const cardRefs = useRef([]);
  const [isNarrowPopup, setIsNarrowPopup] = useState(false);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const measure = () => setIsNarrowPopup(el.offsetWidth < NARROW);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const cards = cardRefs.current.filter(Boolean);
    if (!cards.length) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const safeSpeed = clamp(speed, 0.2, 3);
    const safeStagger = clamp(stagger, 0, 0.3) * 1000;
    const duration = Math.round(340 / safeSpeed);

    cards.forEach((card, index) => {
      const delay = Math.round((index * safeStagger) / safeSpeed);
      let keyframes;
      if (cardEffect === 'unfold') {
        keyframes = [
          { opacity: 0, transform: 'translateY(-8px) rotateX(-55deg)' },
          { opacity: 1, transform: 'translateY(0) rotateX(0deg)' }
        ];
      } else if (cardEffect === 'fade') {
        keyframes = [
          { opacity: 0, transform: 'translateY(6px)', filter: 'blur(5px)' },
          { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' }
        ];
      } else {
        keyframes = [
          { opacity: 0, transform: 'translateY(16px) scale(0.97)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' }
        ];
      }
      card.animate(keyframes, {
        duration,
        delay,
        easing: EASE_OUT,
        fill: 'backwards'
      });
    });
  }, [items.length, cardEffect, stagger, speed]);

  const anchor = (target, props, children) => {
    if (!target.href) {
      return (
        <button type="button" {...props}>
          {children}
        </button>
      );
    }
    return (
      <LinkComponent href={target.href} {...props}>
        {children}
      </LinkComponent>
    );
  };

  return (
    <div
      ref={containerRef}
      className="card-nav__dropdown-body"
      data-narrow={isNarrowPopup ? '' : undefined}
      style={vars}
    >
      <div className={CARDS}>
        {items.map((item, index) => (
          <div
            key={`${item.label}-${index}`}
            ref={element => {
              cardRefs.current[index] = element;
            }}
            className={CARD}
            data-tinted={item.bgColor ? '' : undefined}
            style={item.bgColor ? { background: item.bgColor, color: item.textColor } : undefined}
          >
            <div className={CARD_HEAD}>
              <span className={LABEL}>{item.label}</span>
              {item.description && <p className={DESCRIPTION}>{item.description}</p>}
            </div>
            <ul className={LINKS}>
              {(item.links ?? []).map((link, linkIndex) => (
                <li key={`${link.label}-${linkIndex}`}>
                  {anchor(
                    link,
                    {
                      className: LINK,
                      'aria-label': link.ariaLabel,
                      onClick: event => {
                        if (!link.href || link.href === '#') event.preventDefault();
                        onLinkClick?.(link, item, event);
                        close?.();
                      }
                    },
                    <>
                      <span className={ARROW} aria-hidden="true">
                        <HugeiconsIcon className={ARROW_OUT} icon={ArrowUpRight01Icon} size={14} strokeWidth={2} />
                        <HugeiconsIcon className={ARROW_IN} icon={ArrowUpRight01Icon} size={14} strokeWidth={2} />
                      </span>
                      {link.label}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

const CardNav = ({
  items = DEFAULT_ITEMS,
  displayMode = 'expand',
  triggerStyle = 'burger-label',
  menuText = 'Menu',
  closeText = 'Close',
  menuLabel = true,
  dropdownVariant = 'default',
  dropdownAlign = 'auto',
  dropdownDirection = 'auto',
  dropdownShowTriangle = true,
  theme = 'dark',
  surface = 'glass',
  surfaceColor = 'auto',
  surfaceStyle,
  effectStyle,
  openOn = 'click',
  cardEffect = 'rise',
  stagger = 0.12,
  bounce = 0.2,
  speed = 1,
  cardHeight = 168,
  maxWidth = 760,
  accentColor,
  accentTextColor,
  intro = false,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  linkComponent: LinkComponent = 'a',
  onLinkClick,
  ariaLabel = 'Menu',
  className = '',
  style
}) => {
  const contentId = useId();
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const menuRef = useRef(null);
  const cardRefs = useRef([]);
  const engineRef = useRef(null);
  const leaveRef = useRef(0);
  const barRef = useRef(null);
  const introRef = useRef(intro);
  const [openState, setOpenState] = useState(defaultOpen);
  const [narrow, setNarrow] = useState(false);
  const [shown, setShown] = useState(defaultOpen);

  const controlled = openProp !== undefined;
  const open = controlled ? openProp : openState;
  const isDropdownMode = displayMode === 'dropdown';
  const resolvedTrigger = resolveTriggerMode(triggerStyle, menuLabel);
  const showBurger = resolvedTrigger === 'burger-label' || resolvedTrigger === 'burger';
  const showLabel = resolvedTrigger === 'burger-label' || resolvedTrigger === 'label';
  const openWord = menuText || 'Menu';
  const closeWord = closeText || openWord;

  const settings = {
    open,
    cardEffect,
    stagger: clamp(stagger, 0, 0.3),
    bounce: clamp(bounce, 0, 1),
    speed: clamp(speed, 0.2, 3)
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const palette = THEMES[theme] ?? THEMES.dark;
  const normalizedAccent = String(accentColor ?? '').trim();
  const lowerAccent = normalizedAccent.toLowerCase();
  const hasCustomAccent = Boolean(normalizedAccent && lowerAccent !== 'auto' && lowerAccent !== 'default');
  const resolvedTileText = hasCustomAccent
    ? (accentTextColor || getReadableInkHex(normalizedAccent, '#ffffff'))
    : undefined;

  const vars = {
    ...palette,
    '--cn-max': `${maxWidth}px`,
    '--cn-bar': '48px',
    '--cn-inset': '6px',
    '--cn-gap': '8px',
    '--cn-radius': '16px',
    '--cn-card': `${cardHeight}px`,
    ...(hasCustomAccent
      ? {
          '--cn-accent': normalizedAccent,
          '--cn-tile': `linear-gradient(180deg, color-mix(in srgb, ${normalizedAccent} 88%, #ffffff) 0%, ${normalizedAccent} 100%)`,
          '--cn-tile-rim': `inset 0 0 0 1px color-mix(in srgb, ${normalizedAccent} 60%, #ffffff), inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 8px 18px -8px color-mix(in srgb, ${normalizedAccent} 55%, #000000)`,
          '--cn-tile-text': resolvedTileText,
          '--cn-tile-muted': `color-mix(in srgb, ${resolvedTileText} 78%, transparent)`,
        }
      : {})
  };

  // Surface handling:
  // - 'default' / 'auto': pure theme surface (no custom color tint)
  // - 'glass': frosted glass (supports custom colored glass via surfaceStyle)
  // - 'unstyled' / 'flat': transparent without frame
  // - 'solid': filled / soft / outlined / gradient / 3d / duotone / holographic
  if (surface === 'default' || surface === 'auto') {
    vars['--cn-panel'] = `var(--card, ${palette['--cn-solid']})`;
    vars['--cn-edge'] = `var(--border, ${palette['--cn-edge']})`;
    vars['--cn-text'] = `var(--foreground, ${palette['--cn-text']})`;
    vars['--cn-blur'] = 'none';
  } else if (surface === 'glass') {
    vars['--cn-blur'] = 'blur(20px) saturate(1.6)';
  } else if (surface === 'solid') {
    vars['--cn-panel'] = palette['--cn-solid'];
    vars['--cn-blur'] = 'none';
  } else if (surface === 'unstyled' || surface === 'flat') {
    vars['--cn-panel'] = 'transparent';
    vars['--cn-blur'] = 'none';
    vars['--cn-shadow'] = 'none';
    vars['--cn-edge'] = 'transparent';
    vars['--cn-highlight'] = 'transparent';
  }

  const setOpen = next => {
    if (next === open) return;
    if (!controlled) setOpenState(next);
    onOpenChange?.(next);
  };
  const setOpenRef = useRef(setOpen);
  setOpenRef.current = setOpen;

  useEffect(() => {
    if (isDropdownMode) return undefined;
    const root = rootRef.current;
    const panel = panelRef.current;
    const content = contentRef.current;
    if (!root || !panel || !content) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const measureBounds = () => {
      const bar = parseFloat(getComputedStyle(panel).getPropertyValue('--cn-bar')) || 48;
      const inset = parseFloat(getComputedStyle(panel).getPropertyValue('--cn-inset')) || 6;
      const triggerW = menuRef.current ? Math.ceil(menuRef.current.offsetWidth + inset * 2) : 112;
      const expandedW = Math.max(triggerW, root.offsetWidth || maxWidth);
      return {
        bar,
        inset,
        collapsedWidth: Math.min(triggerW, expandedW),
        expandedWidth: expandedW,
        height: content.offsetHeight
      };
    };

    const initial = measureBounds();
    const state = {
      p: settingsRef.current.open ? 1 : 0,
      v: 0,
      ...initial
    };
    let raf = 0;
    let last = 0;

    const render = () => {
      const s = settingsRef.current;
      const clampedP = Math.max(0, state.p);
      const widthProgress = Math.min(1, clampedP);
      const currentWidth = state.collapsedWidth + widthProgress * (state.expandedWidth - state.collapsedWidth);
      panel.style.width = `${currentWidth}px`;
      panel.style.height = `${state.bar + clampedP * state.height}px`;
      content.style.width = `${state.expandedWidth}px`;

      const cards = cardRefs.current.filter(Boolean);
      const count = cards.length;
      const lag = count > 1 ? Math.min(s.stagger, 0.7 / (count - 1)) : 0;
      const span = 1 - lag * (count - 1);
      cards.forEach((card, index) => {
        const local = clamp((state.p - index * lag) / Math.max(span, 0.05), 0, 1);
        const e = easeOut(local);
        if (s.cardEffect === 'unfold') {
          card.style.transform = `translateY(${(1 - e) * -10}px) rotateX(${(1 - e) * -72}deg)`;
          card.style.opacity = `${clamp(local * 1.8, 0, 1)}`;
          card.style.filter = '';
        } else if (s.cardEffect === 'fade') {
          card.style.transform = `translateY(${(1 - e) * 6}px)`;
          card.style.opacity = `${e}`;
          card.style.filter = e < 0.999 ? `blur(${(1 - e) * 6}px)` : '';
        } else {
          card.style.transform = `translateY(${(1 - e) * 26}px) scale(${0.97 + 0.03 * e})`;
          card.style.opacity = `${e}`;
          card.style.filter = '';
        }
      });
    };

    const refresh = () => {
      Object.assign(state, measureBounds());
      render();
    };

    const tick = now => {
      raf = 0;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const target = s.open ? 1 : 0;
      if (reduce) {
        state.p = target;
        state.v = 0;
      } else {
        const k = 160 * s.speed * s.speed;
        const zeta = s.open ? 1 - 0.68 * s.bounce : 1;
        const steps = Math.ceil(dt / (1 / 240));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          state.v += (-k * (state.p - target) - 2 * zeta * Math.sqrt(k) * state.v) * h;
          state.p += state.v * h;
        }
      }
      const done = Math.abs(state.p - target) < 0.0005 && Math.abs(state.v) < 0.002;
      if (done) {
        state.p = target;
        state.v = 0;
      }
      render();
      if (done && target === 0) setShown(false);
      if (!done) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    engineRef.current = { wake, refresh };

    refresh();
    const observer = new ResizeObserver(refresh);
    observer.observe(content);
    observer.observe(root);
    if (menuRef.current) observer.observe(menuRef.current);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      engineRef.current = null;
    };
  }, [isDropdownMode, items.length, narrow, resolvedTrigger, openWord, closeWord, maxWidth]);

  useLayoutEffect(() => {
    if (isDropdownMode) return;
    if (open) setShown(true);
    engineRef.current?.refresh();
    engineRef.current?.wake();
  }, [open, isDropdownMode]);

  useEffect(() => {
    if (!isDropdownMode) engineRef.current?.refresh();
  });

  useLayoutEffect(() => {
    if (isDropdownMode) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => setNarrow(root.offsetWidth < NARROW);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [isDropdownMode]);

  useEffect(() => {
    if (isDropdownMode || !open) return undefined;
    const onPointerDown = event => {
      const target = event.target;
      if (target instanceof Node && panelRef.current?.contains(target)) return;
      setOpenRef.current(false);
    };
    const onKeyDown = event => {
      if (event.key !== 'Escape') return;
      setOpenRef.current(false);
      menuRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, isDropdownMode]);

  useEffect(() => () => window.clearTimeout(leaveRef.current), []);

  useLayoutEffect(() => {
    if (isDropdownMode) return;
    const panel = panelRef.current;
    const bar = barRef.current;
    if (!panel || !bar || !introRef.current) return;
    introRef.current = false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    panel.animate(
      [
        { opacity: 0, transform: 'translateY(-6px) scale(0.96)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ],
      { duration: 480, easing: EASE_OUT, fill: 'backwards' }
    );
  }, [isDropdownMode]);

  const hover = openOn === 'hover';

  const onPointerEnter = event => {
    if (!hover || event.pointerType === 'touch') return;
    window.clearTimeout(leaveRef.current);
    setOpen(true);
  };

  const onPointerLeave = event => {
    if (!hover || event.pointerType === 'touch') return;
    window.clearTimeout(leaveRef.current);
    leaveRef.current = window.setTimeout(() => setOpenRef.current(false), 160);
  };

  const renderBurgerGlyph = (isOpened) => (
    <span className={BURGER} data-open={isOpened ? '' : undefined} aria-hidden="true">
      <span className={LINE_TOP} />
      <span className={LINE_BOTTOM} />
    </span>
  );

  const renderAnimatedWordLabel = () => (
    <span className={MENU_LABEL}>
      <span className={WORD_OPEN} aria-hidden={open}>
        {openWord}
      </span>
      <span className={WORD_CLOSE} aria-hidden={!open}>
        {closeWord}
      </span>
    </span>
  );

  // Mode 2: Dropdown melayang menggunakan komponen HybridDropdown
  if (isDropdownMode) {
    const mergedVars = { ...vars, ...style };
    const parsedBarHeight = parseFloat(mergedVars['--cn-bar']) || 48;
    const parsedRadius = parseFloat(mergedVars['--cn-radius']) || 14;
    const isDefaultSurface = surface === 'default' || surface === 'auto';
    const resolvedHybridVariant = isDefaultSurface ? 'default' : dropdownVariant;
    const resolvedHybridColor = isDefaultSurface ? 'auto' : (surfaceColor || 'auto');

    return (
      <div
        ref={rootRef}
        className={[ROOT, `${ROOT}--dropdown`, className].filter(Boolean).join(' ')}
        data-open={open ? '' : undefined}
        style={mergedVars}
      >
        <HybridDropdown
          mode="menu"
          variant={resolvedHybridVariant}
          color={resolvedHybridColor}
          size={parsedBarHeight}
          radius={parsedRadius}
          openOnHover={hover}
          align={dropdownAlign}
          direction={dropdownDirection}
          menuWidth={maxWidth}
          showTriangle={dropdownShowTriangle}
          onOpenChange={nextOpen => setOpen(nextOpen)}
          triggerLeadingIcon={showBurger ? renderBurgerGlyph(open) : null}
          triggerLabel={
            resolvedTrigger === 'burger'
              ? ''
              : resolvedTrigger === 'burger-label'
                ? renderAnimatedWordLabel()
                : openWord
          }
          preserveEmptyTriggerLabel={resolvedTrigger === 'burger'}
          triggerIcon={resolvedTrigger === 'label'}
          triggerClassName={surface === 'glass' ? 'backdrop-blur-xl' : ''}
          style={!isDefaultSurface && (surfaceStyle || effectStyle) ? { ...surfaceStyle, ...effectStyle } : undefined}
          menuClassName={[
            '!p-2',
            surface === 'glass' ? '!backdrop-blur-xl' : '',
            isDefaultSurface ? '!bg-card !text-card-foreground !border-border' : '',
          ].filter(Boolean).join(' ')}
          menuContent={({ close }) => (
            <DropdownCardsContent
              items={items}
              vars={mergedVars}
              cardEffect={cardEffect}
              stagger={stagger}
              speed={speed}
              LinkComponent={LinkComponent}
              onLinkClick={onLinkClick}
              close={close}
            />
          )}
        />
      </div>
    );
  }

  // Mode 1: Melebar menyatu (compact trigger -> unified card panel)
  const anchor = (target, props, children) => {
    if (!target.href) {
      return (
        <button type="button" {...props}>
          {children}
        </button>
      );
    }
    return (
      <LinkComponent href={target.href} {...props}>
        {children}
      </LinkComponent>
    );
  };

  return (
    <div
      ref={rootRef}
      className={[ROOT, `${ROOT}--expand`, className].filter(Boolean).join(' ')}
      data-open={open ? '' : undefined}
      data-shown={shown || open ? '' : undefined}
      data-narrow={narrow ? '' : undefined}
      style={{ ...vars, ...style }}
    >
      <nav
        ref={panelRef}
        className={PANEL}
        style={{ ...surfaceStyle, ...effectStyle }}
        aria-label={ariaLabel}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        <div ref={barRef} className={BAR}>
          <button
            ref={menuRef}
            type="button"
            className={MENU}
            data-icon-only={resolvedTrigger === 'burger' ? '' : undefined}
            aria-expanded={open}
            aria-controls={contentId}
            aria-label={resolvedTrigger === 'burger' ? (open ? closeWord : openWord) : undefined}
            onClick={() => setOpen(!open)}
          >
            {showBurger && renderBurgerGlyph(open)}
            {showLabel && renderAnimatedWordLabel()}
          </button>
        </div>

        <div ref={contentRef} id={contentId} className={CONTENT} aria-hidden={!open}>
          <div className={CARDS}>
            {items.map((item, index) => (
              <div
                key={`${item.label}-${index}`}
                ref={element => {
                  cardRefs.current[index] = element;
                }}
                className={CARD}
                data-tinted={item.bgColor || hasCustomAccent ? '' : undefined}
                style={item.bgColor ? { background: item.bgColor, color: item.textColor } : undefined}
              >
                <div className={CARD_HEAD}>
                  <span className={LABEL}>{item.label}</span>
                  {item.description && <p className={DESCRIPTION}>{item.description}</p>}
                </div>
                <ul className={LINKS}>
                  {(item.links ?? []).map((link, linkIndex) => (
                    <li key={`${link.label}-${linkIndex}`}>
                      {anchor(
                        link,
                        {
                          className: LINK,
                          'aria-label': link.ariaLabel,
                          tabIndex: open ? undefined : -1,
                          onClick: event => {
                            if (!link.href || link.href === '#') event.preventDefault();
                            onLinkClick?.(link, item, event);
                            setOpen(false);
                          }
                        },
                        <>
                          <span className={ARROW} aria-hidden="true">
                            <HugeiconsIcon className={ARROW_OUT} icon={ArrowUpRight01Icon} size={14} strokeWidth={2} />
                            <HugeiconsIcon className={ARROW_IN} icon={ArrowUpRight01Icon} size={14} strokeWidth={2} />
                          </span>
                          {link.label}
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <span className={RIM} />
      </nav>
    </div>
  );
};

export default CardNav;
