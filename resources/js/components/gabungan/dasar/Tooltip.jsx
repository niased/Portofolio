'use client';

import React, {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { COLORS, getStyleColorValue, normalizeVariantName, normalizeThreeDSides, getVariantColorStyle } from '../theme/Style';
import Typography from '@/components/gabungan/dasar/Typography';

import './Tooltip.css';

const EASE_OUT = [0.23, 1, 0.32, 1];
const LEAN_SPRING = { stiffness: 260, damping: 22, mass: 0.4 };
const FULL_LEAN_SPEED = 1200;
const SIGN = { top: 1, bottom: -1, left: -1, right: 1 };
const ORIGIN = {
  top: 'center bottom',
  bottom: 'center top',
  left: 'right center',
  right: 'left center',
};
const LEGACY_SIZES = {
  sm: { font: 11.5, px: 8, py: 5 },
  md: { font: 13, px: 10, py: 6 },
  lg: { font: 14.5, px: 12, py: 7 },
};
const MARGIN = 8;
const HOLD_SLOP = 10;
const SWAP = 0.14;
const SWAP_SHIFT = 10;
const RISE = 4;
const GRACE = 80;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const horizontal = (side) => side === 'top' || side === 'bottom';

const anchorOf = (rect, side, gap) => {
  if (side === 'top') return [rect.left + rect.width / 2, rect.top - gap];
  if (side === 'bottom') return [rect.left + rect.width / 2, rect.bottom + gap];
  if (side === 'left') return [rect.left - gap, rect.top + rect.height / 2];
  return [rect.right + gap, rect.top + rect.height / 2];
};

const layoutOf = (x, y, width, height, side) => {
  if (horizontal(side)) {
    const X = clamp(x - width / 2, MARGIN, Math.max(MARGIN, window.innerWidth - MARGIN - width));
    return { X, Y: side === 'top' ? y - height : y };
  }
  const Y = clamp(y - height / 2, MARGIN, Math.max(MARGIN, window.innerHeight - MARGIN - height));
  return { X: side === 'left' ? x - width : x, Y };
};

function getReadableTextColor(color) {
  if (typeof color !== 'string' || !color.startsWith('#')) return '#FFFFFF';
  let hex = color.slice(1);
  if (hex.length === 3) hex = hex.split('').map((part) => part + part).join('');
  if (!/^[\da-f]{6}$/i.test(hex)) return '#FFFFFF';

  const red = parseInt(hex.slice(0, 2), 16);
  const green = parseInt(hex.slice(2, 4), 16);
  const blue = parseInt(hex.slice(4, 6), 16);
  const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
  return brightness > 155 ? '#111827' : '#FFFFFF';
}

function resolveTooltipAppearance({
  variant = 'auto',
  color = 'auto',
  gradient = false,
  gradientDirection = 'br',
  threeDSides = ['bottom'],
  threeDDepth = 4,
  threeDBevel = false,
  surfaceColor,
  inkColor,
  borderColor,
}) {
  const baseVariant = normalizeVariantName(variant, 'auto');
  const normalizedVariant = gradient && (baseVariant === 'auto' || baseVariant === 'default' || baseVariant === 'filled')
    ? 'gradient'
    : baseVariant;
  const normalizedColor = String(color ?? 'auto').trim();
  const lowerColor = normalizedColor.toLowerCase();
  const isAutoColor = !normalizedColor || lowerColor === 'auto' || lowerColor === 'theme';
  const isNeutralDefault = lowerColor === 'default';

  const resolvedColor = isAutoColor
    ? getStyleColorValue('auto')
    : (isNeutralDefault ? '#334155' : getStyleColorValue(normalizedColor, COLORS[normalizedColor] ? normalizedColor : 'default'));

  let computedSurface = 'var(--popover, var(--card))';
  let computedBg = null;
  let computedArrowSurface = null;
  let computedInk = 'var(--popover-foreground, var(--card-foreground))';
  let computedBorder = 'var(--border)';
  let computedBackdrop = 'none';
  let computedShadow = '0 1px 2px rgba(0, 0, 0, 0.1), 0 8px 24px -8px rgba(0, 0, 0, 0.35)';

  if (normalizedVariant === 'filled') {
    if (isAutoColor) {
      computedSurface = 'var(--primary)';
      computedInk = 'var(--primary-foreground)';
      computedBorder = 'transparent';
    } else {
      computedSurface = resolvedColor;
      computedInk = getReadableTextColor(resolvedColor);
      computedBorder = 'transparent';
    }
  } else if (normalizedVariant === 'soft') {
    computedSurface = `color-mix(in srgb, ${resolvedColor} 16%, var(--popover, var(--card)))`;
    computedInk = isAutoColor ? 'var(--primary)' : resolvedColor;
    computedBorder = `color-mix(in srgb, ${resolvedColor} 32%, transparent)`;
  } else if (normalizedVariant === 'outlined') {
    computedSurface = 'var(--popover, var(--card))';
    computedInk = isAutoColor ? 'var(--primary)' : resolvedColor;
    computedBorder = isAutoColor ? 'var(--primary)' : resolvedColor;
  } else if (normalizedVariant === 'gradient') {
    const styleObj = getVariantColorStyle({
      variant: 'gradient',
      color: isAutoColor ? 'auto' : (isNeutralDefault ? '#334155' : normalizedColor),
      gradientDirection,
    });
    computedSurface = styleObj.backgroundColor || resolvedColor;
    computedBg = styleObj.backgroundImage || computedSurface;
    computedArrowSurface = computedSurface;
    computedInk = isAutoColor ? 'var(--primary-foreground, #FFFFFF)' : (lowerColor === 'white' ? '#0F172A' : '#FFFFFF');
    computedBorder = 'transparent';
  } else if (normalizedVariant === '3d') {
    const sides = normalizeThreeDSides(threeDSides);
    const depth = Number(threeDDepth ?? 4) || 4;
    const styleObj = getVariantColorStyle({
      variant: '3d',
      color: isAutoColor ? 'auto' : (isNeutralDefault ? '#1e293b' : normalizedColor),
      threeDSides: sides,
      threeDDepth: depth,
      threeDBevel: Boolean(threeDBevel),
    });
    computedSurface = styleObj.backgroundColor || resolvedColor;
    computedArrowSurface = computedSurface;
    computedInk = styleObj.color || (isAutoColor ? 'var(--primary-foreground, #FFFFFF)' : getReadableTextColor(resolvedColor));
    computedBorder = 'transparent';
    computedShadow = styleObj.boxShadow || 'none';
  } else if (normalizedVariant === 'duotone') {
    const styleObj = getVariantColorStyle({
      variant: 'duotone',
      color: isAutoColor ? 'auto' : (isNeutralDefault ? '#334155' : normalizedColor),
    });
    computedSurface = styleObj.backgroundColor || resolvedColor;
    computedBg = styleObj.backgroundImage || computedSurface;
    computedArrowSurface = computedSurface;
    computedInk = isAutoColor ? 'var(--primary-foreground, #FFFFFF)' : (lowerColor === 'white' ? '#0F172A' : '#FFFFFF');
    computedBorder = styleObj.borderColor || 'rgb(255 255 255 / 20%)';
  } else if (normalizedVariant === 'holographic') {
    const styleObj = getVariantColorStyle({
      variant: 'holographic',
      color: isAutoColor ? 'auto' : (isNeutralDefault ? '#334155' : normalizedColor),
    });
    computedSurface = styleObj.backgroundColor || resolvedColor;
    computedBg = styleObj.backgroundImage || computedSurface;
    computedArrowSurface = computedSurface;
    computedInk = isAutoColor ? 'var(--primary-foreground, #FFFFFF)' : (lowerColor === 'white' ? '#0F172A' : '#FFFFFF');
    computedBorder = styleObj.borderColor || 'rgb(255 255 255 / 30%)';
  } else if (normalizedVariant === 'glass') {
    computedSurface = `color-mix(in srgb, ${resolvedColor} 14%, color-mix(in srgb, var(--popover, var(--card)) 74%, transparent))`;
    computedInk = isAutoColor ? 'var(--foreground)' : resolvedColor;
    computedBorder = `color-mix(in srgb, ${resolvedColor} 30%, transparent)`;
    computedBackdrop = 'blur(14px)';
  } else if (normalizedVariant === 'unstyled') {
    computedSurface = 'transparent';
    computedArrowSurface = 'transparent';
    computedInk = isAutoColor ? 'var(--foreground)' : resolvedColor;
    computedBorder = 'transparent';
    computedShadow = 'none';
  } else {
    // 'auto' | 'default'
    if (isAutoColor || isNeutralDefault) {
      computedSurface = 'var(--popover, var(--card))';
      computedInk = 'var(--popover-foreground, var(--card-foreground))';
      computedBorder = 'var(--border)';
    } else {
      computedSurface = `color-mix(in srgb, ${resolvedColor} 14%, var(--popover, var(--card)))`;
      computedInk = 'var(--popover-foreground, var(--card-foreground))';
      computedBorder = `color-mix(in srgb, ${resolvedColor} 38%, var(--border))`;
    }
  }

  const finalSurface = surfaceColor || computedSurface;
  const finalBg = surfaceColor ? surfaceColor : (computedBg || finalSurface);
  const finalArrowSurface = surfaceColor ? surfaceColor : (computedArrowSurface || finalSurface);

  return {
    surface: finalSurface,
    bg: finalBg,
    arrowSurface: finalArrowSurface,
    ink: inkColor || computedInk,
    border: borderColor || (surfaceColor ? 'transparent' : computedBorder),
    shadow: computedShadow,
    backdrop: computedBackdrop,
  };
}

function resolveSizePreset(size) {
  if (typeof size === 'string' && LEGACY_SIZES[size]) {
    return LEGACY_SIZES[size];
  }
  const parsed = Number(size);
  const safeFont = Number.isFinite(parsed) ? Math.max(10, Math.min(32, parsed)) : 13;
  return {
    font: safeFont,
    px: Math.round(safeFont * 0.8),
    py: Math.round(safeFont * 0.48),
  };
}

const LAYER = {
  enter: ({ dir, across }) => ({
    opacity: dir === 0 ? 1 : 0,
    x: across ? 0 : SWAP_SHIFT * dir,
    y: across ? SWAP_SHIFT * dir : 0,
    filter: dir === 0 ? 'blur(0px)' : 'blur(3px)',
  }),
  show: { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' },
  exit: ({ dir, across }) => ({
    opacity: 0,
    x: across ? 0 : -SWAP_SHIFT * dir,
    y: across ? -SWAP_SHIFT * dir : 0,
    filter: 'blur(3px)',
  }),
};

const GroupContext = createContext(null);

export const TooltipGroup = forwardRef(function TooltipGroup(
  { delay = 400, warmWindow = 300, travel = 320, lean = 0, onWarmChange, children },
  ref
) {
  const reduce = useReducedMotion();
  const id = useId();
  const [current, setCurrent] = useState(null);
  const [state, setState] = useState('closed');
  const st = useRef({
    state: 'closed',
    current: null,
    mode: 'cold',
    instant: false,
    warmUntil: -Infinity,
    warm: false,
    swap: { dir: 0, across: false },
    closeTimer: undefined,
    leaveTimer: undefined,
    warmTimer: undefined,
  });
  const textRef = useRef(null);
  const api = useRef({ show: () => {}, hide: () => {} });

  const ax = useMotionValue(0);
  const ay = useMotionValue(0);
  const w = useMotionValue(0);
  const h = useMotionValue(0);
  const presence = useMotionValue(0);
  const vx = useVelocity(ax);
  const vy = useVelocity(ay);
  const speed = useTransform([vx, vy], ([a, b]) =>
    st.current.current && !horizontal(st.current.current.side) ? b : a
  );
  const leanUnit = useSpring(
    useTransform(speed, [-FULL_LEAN_SPEED, 0, FULL_LEAN_SPEED], [1, 0, -1], { clamp: true }),
    LEAN_SPRING
  );
  const leanDeg = reduce ? 0 : lean;

  const place = useTransform([ax, ay, w, h], ([x, y, width, height]) => {
    const side = st.current.current ? st.current.current.side : 'top';
    const { X, Y } = layoutOf(x, y, width, height, side);
    return `translate(${X}px, ${Y}px)`;
  });
  const arrowAt = useTransform([ax, ay, w, h], ([x, y, width, height]) => {
    const side = st.current.current ? st.current.current.side : 'top';
    const { X, Y } = layoutOf(x, y, width, height, side);
    return horizontal(side) ? clamp(x - X, 10, width - 10) : clamp(y - Y, 10, height - 10);
  });
  const pop = useTransform([presence, leanUnit], ([p, l]) => {
    const c = st.current.current;
    const side = c ? c.side : 'top';
    if (reduce || !c) return 'none';
    const scale = c.popScale + (1 - c.popScale) * p;
    const rise = (1 - p) * RISE * SIGN[side] * (side === 'left' ? -1 : 1);
    const rotate = l * leanDeg * SIGN[side];
    const tx = horizontal(side) ? 0 : rise;
    const ty = horizontal(side) ? rise : 0;
    return `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rotate}deg)`;
  });
  const blur = useTransform(presence, (p) => {
    const c = st.current.current;
    return reduce || !c ? 'none' : `blur(${c.popBlur * (1 - p)}px)`;
  });

  const isWarm = () => st.current.state !== 'closed' || now() < st.current.warmUntil;
  const notify = () => {
    const next = isWarm();
    if (next === st.current.warm) return;
    st.current.warm = next;
    onWarmChange?.(next);
  };

  const finishClose = () => {
    st.current.state = 'closed';
    st.current.current = null;
    setState('closed');
    setCurrent(null);
    notify();
  };

  api.current.show = (payload, mode) => {
    clearTimeout(st.current.closeTimer);
    clearTimeout(st.current.leaveTimer);
    const prev = st.current.current;
    const fresh = st.current.state === 'closed';
    if (prev && prev.id !== payload.id && prev.trigger && payload.trigger) {
      const [px, py] = anchorOf(prev.trigger.getBoundingClientRect(), prev.side, prev.gap);
      const [nx, ny] = anchorOf(payload.trigger.getBoundingClientRect(), payload.side, payload.gap);
      const across = !horizontal(payload.side);
      st.current.swap = { dir: Math.sign(across ? ny - py : nx - px) || 1, across };
    } else {
      st.current.swap = { dir: 0, across: !horizontal(payload.side) };
    }
    st.current.mode = fresh ? mode : mode === 'instant' ? 'instant' : 'move';
    st.current.instant = mode === 'instant';
    st.current.current = payload;
    st.current.state = 'open';
    setCurrent(payload);
    setState('open');
    notify();
  };

  const beginClose = (instant) => {
    const c = st.current.current;
    if (!c || st.current.state !== 'open') return;
    st.current.state = 'closing';
    setState('closing');
    st.current.warmUntil = now() + c.warmWindow;
    clearTimeout(st.current.warmTimer);
    st.current.warmTimer = setTimeout(notify, c.warmWindow + 1);
    if (instant) {
      presence.jump(0);
      finishClose();
      return;
    }
    const closeMs = Math.round(c.popDuration * 0.8);
    animate(presence, 0, { duration: closeMs / 1000, ease: EASE_OUT });
    st.current.closeTimer = setTimeout(finishClose, closeMs);
  };

  api.current.hide = (tooltipId, instant) => {
    const c = st.current.current;
    if (!c || c.id !== tooltipId || st.current.state !== 'open') return;
    clearTimeout(st.current.leaveTimer);
    if (instant || st.current.instant) {
      beginClose(true);
      return;
    }
    st.current.leaveTimer = setTimeout(() => beginClose(false), GRACE);
  };

  const group = useMemo(
    () => ({
      id,
      delay,
      warmWindow,
      activeId: current ? current.id : null,
      isWarm,
      show: (payload, mode) => api.current.show(payload, mode),
      hide: (tooltipId, instant) => api.current.hide(tooltipId, instant),
      reset: () => {
        if (st.current.current) api.current.hide(st.current.current.id, true);
        st.current.warmUntil = -Infinity;
        clearTimeout(st.current.warmTimer);
        notify();
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, delay, warmWindow, current]
  );
  useImperativeHandle(ref, () => ({ reset: group.reset }), [group]);

  useLayoutEffect(() => {
    const c = st.current.current;
    const text = textRef.current;
    if (!c || !c.trigger || !text || state !== 'open') return;
    const [tx, ty] = anchorOf(c.trigger.getBoundingClientRect(), c.side, c.gap);
    const tw = text.offsetWidth + c.px * 2;
    const th = text.offsetHeight + c.py * 2;
    const mode = st.current.mode;
    if (mode === 'move' && !reduce && travel > 0) {
      const spring = { type: 'spring', duration: travel / 1000, bounce: 0.1 };
      animate(ax, tx, spring);
      animate(ay, ty, spring);
      animate(w, tw, spring);
      animate(h, th, spring);
      animate(presence, 1, { duration: 0.12, ease: EASE_OUT });
      return;
    }
    ax.jump(tx);
    ay.jump(ty);
    w.jump(tw);
    h.jump(th);
    if (mode === 'cold') {
      presence.jump(0);
      animate(presence, 1, { duration: c.popDuration / 1000, ease: EASE_OUT });
    } else {
      presence.jump(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, state]);

  useEffect(() => {
    if (state === 'closed') return undefined;
    let raf = 0;
    const follow = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const c = st.current.current;
        if (!c || !c.trigger) return;
        const [tx, ty] = anchorOf(c.trigger.getBoundingClientRect(), c.side, c.gap);
        ax.jump(tx);
        ay.jump(ty);
      });
    };
    const onHidden = () => {
      if (document.visibilityState === 'hidden' && st.current.current) {
        api.current.hide(st.current.current.id, true);
      }
    };
    window.addEventListener('scroll', follow, { capture: true, passive: true });
    window.addEventListener('resize', follow);
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', follow, { capture: true });
      window.removeEventListener('resize', follow);
      document.removeEventListener('visibilitychange', onHidden);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useEffect(
    () => () => {
      clearTimeout(st.current.closeTimer);
      clearTimeout(st.current.leaveTimer);
      clearTimeout(st.current.warmTimer);
    },
    []
  );

  const canPortal = typeof document !== 'undefined';
  const side = current ? current.side : 'top';
  const arrowStyle = horizontal(side) ? { left: arrowAt } : { top: arrowAt };

  const renderContentNode = (node, typographyProps = {}) => {
    if (typeof node === 'string' || typeof node === 'number') {
      const hasScaleOverride = Boolean(
        typographyProps?.fontFamily ||
        typographyProps?.size ||
        typographyProps?.weight ||
        typographyProps?.leading
      );
      return (
        <Typography
          as="span"
          variant="span"
          color="inherit"
          inherit={!hasScaleOverride}
          {...typographyProps}
        >
          {node}
        </Typography>
      );
    }
    if (isValidElement(node) && node.type === Typography && node.props.color === undefined) {
      return cloneElement(node, {
        as: node.props.as || 'span',
        variant: node.props.variant || 'span',
        color: 'inherit',
      });
    }
    return node;
  };

  return (
    <GroupContext.Provider value={group}>
      {children}
      {state !== 'closed' && current && canPortal
        ? createPortal(
            <motion.span
              id={id}
              role="tooltip"
              className={['warm-tooltip', current.tooltipClassName].filter(Boolean).join(' ')}
              data-side={side}
              style={{
                transform: place,
                width: w,
                height: h,
                '--wt-surface': current.surfaceColor,
                '--wt-bg': current.bgColor || current.surfaceColor,
                '--wt-arrow-surface': current.arrowSurfaceColor || current.surfaceColor,
                '--wt-ink': current.inkColor,
                '--wt-border': current.borderColor,
                '--wt-shadow': current.boxShadow,
                '--wt-backdrop': current.backdropFilter,
                '--wt-radius': `${current.radius}px`,
                '--wt-font': `${current.font}px`,
                '--wt-origin': ORIGIN[side],
                ...current.style,
              }}
            >
              <motion.span
                className="warm-tooltip__box"
                style={{ transform: pop, opacity: presence, filter: blur }}
              >
                <AnimatePresence initial={false} custom={st.current.swap}>
                  <motion.span
                    key={current.id}
                    className="warm-tooltip__layer"
                    custom={st.current.swap}
                    variants={LAYER}
                    initial="enter"
                    animate="show"
                    exit="exit"
                    transition={{ duration: reduce ? 0 : SWAP, ease: EASE_OUT }}
                  >
                    <span
                      ref={(el) => {
                        if (el) textRef.current = el;
                      }}
                      className="warm-tooltip__text"
                    >
                      {renderContentNode(current.content, current.typographyProps)}
                    </span>
                  </motion.span>
                </AnimatePresence>
                {current.arrow ? (
                  <motion.span
                    className="warm-tooltip__arrow"
                    data-side={side}
                    style={arrowStyle}
                    aria-hidden="true"
                  />
                ) : null}
              </motion.span>
            </motion.span>,
            document.body
          )
        : null}
    </GroupContext.Provider>
  );
});

function Trigger({
  content,
  children,
  side,
  open,
  delay,
  warmWindow,
  variant,
  color,
  gradient,
  gradientDirection,
  threeDSides,
  threeDDepth,
  threeDBevel,
  surfaceColor,
  inkColor,
  borderColor,
  size,
  radius,
  gap,
  arrow,
  popDuration,
  popScale,
  popBlur,
  showFuse,
  longPress,
  disabled,
  typographyProps,
  className,
  tooltipClassName,
  style,
}) {
  const group = useContext(GroupContext);
  const id = useId();
  const triggerRef = useRef(null);
  const [fuse, setFuse] = useState('idle');
  const [pressing, setPressing] = useState(false);
  const t = useRef({ open: undefined, press: undefined, press0: null, suppressClick: false });
  const preset = resolveSizePreset(size);
  const coldDelay = delay ?? group.delay;
  const active = group.activeId === id;

  const appearance = useMemo(
    () =>
      resolveTooltipAppearance({
        variant,
        color,
        gradient,
        gradientDirection,
        threeDSides,
        threeDDepth,
        threeDBevel,
        surfaceColor,
        inkColor,
        borderColor,
      }),
    [variant, color, gradient, gradientDirection, threeDSides, threeDDepth, threeDBevel, surfaceColor, inkColor, borderColor]
  );

  const payload = () => ({
    id,
    trigger: triggerRef.current,
    content,
    side,
    gap,
    arrow,
    surfaceColor: appearance.surface,
    bgColor: appearance.bg,
    arrowSurfaceColor: appearance.arrowSurface,
    inkColor: appearance.ink,
    borderColor: appearance.border,
    boxShadow: appearance.shadow,
    backdropFilter: appearance.backdrop,
    radius: Math.max(0, Number(radius) || 0),
    font: preset.font,
    px: preset.px,
    py: preset.py,
    popDuration,
    popScale,
    popBlur,
    typographyProps,
    tooltipClassName,
    style,
    warmWindow: warmWindow ?? group.warmWindow,
  });

  const hide = (instant) => {
    clearTimeout(t.current.open);
    setFuse('idle');
    group.hide(id, instant);
  };

  const arm = () => {
    if (group.isWarm()) {
      group.show(payload(), 'warm');
      return;
    }
    setFuse('arming');
    t.current.open = setTimeout(() => {
      setFuse('idle');
      group.show(payload(), 'cold');
    }, coldDelay);
  };

  const cancelPress = () => {
    clearTimeout(t.current.press);
    if (!t.current.press0) return;
    t.current.press0 = null;
    setPressing(false);
    setFuse('idle');
  };

  useEffect(() => {
    if (disabled) {
      cancelPress();
      hide(true);
      return;
    }
    if (open === true) {
      group.show(payload(), 'instant');
    } else if (open === false) {
      hide(true);
    } else if (active) {
      group.show(payload(), 'instant');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    disabled,
    open,
    content,
    side,
    gap,
    arrow,
    radius,
    size,
    appearance.surface,
    appearance.bg,
    appearance.arrowSurface,
    appearance.ink,
    appearance.border,
    appearance.shadow,
    appearance.backdrop,
  ]);

  useEffect(() => {
    if (!active || open === true) return undefined;
    const onOutside = (e) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target)) hide(false);
    };
    document.addEventListener('pointerdown', onOutside, true);
    return () => document.removeEventListener('pointerdown', onOutside, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, open]);

  useEffect(
    () => () => {
      clearTimeout(t.current.open);
      clearTimeout(t.current.press);
    },
    []
  );

  const isControlled = typeof open === 'boolean';
  const handlers =
    disabled || isControlled
      ? {}
      : {
          onPointerEnter: (e) => {
            if (e.pointerType !== 'touch' && e.buttons === 0) arm();
          },
          onPointerLeave: (e) => {
            if (e.pointerType !== 'touch') hide(false);
          },
          onPointerDown: (e) => {
            if (e.pointerType === 'mouse') {
              hide(false);
              return;
            }
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {}
            t.current.press0 = { x: e.clientX, y: e.clientY, id: e.pointerId };
            setPressing(true);
            setFuse('arming');
            t.current.press = setTimeout(() => {
              t.current.suppressClick = true;
              t.current.press0 = null;
              setPressing(false);
              setFuse('idle');
              group.show(payload(), 'cold');
            }, longPress);
          },
          onPointerMove: (e) => {
            const p = t.current.press0;
            if (p && p.id === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > HOLD_SLOP) {
              cancelPress();
            }
          },
          onPointerUp: cancelPress,
          onPointerCancel: cancelPress,
          onContextMenu: (e) => {
            if (t.current.press0) e.preventDefault();
          },
          onClickCapture: (e) => {
            if (!t.current.suppressClick) return;
            t.current.suppressClick = false;
            e.preventDefault();
            e.stopPropagation();
          },
          onFocus: (e) => {
            if (e.target.matches?.(':focus-visible')) group.show(payload(), 'instant');
          },
          onBlur: () => hide(true),
          onKeyDown: (e) => {
            if (e.key === 'Escape') hide(true);
          },
        };

  const triggerNode = isValidElement(children) ? (
    cloneElement(children, {
      'aria-describedby': active ? group.id : children.props?.['aria-describedby'],
    })
  ) : (
    <span
      tabIndex={disabled ? undefined : 0}
      aria-describedby={active ? group.id : undefined}
      className="inline-flex items-center"
    >
      {children}
    </span>
  );

  return (
    <span
      ref={triggerRef}
      className={`warm-tooltip__trigger${className ? ` ${className}` : ''}`}
      data-pressing={pressing ? '' : undefined}
      style={{
        '--wt-surface': appearance.surface,
        '--wt-fuse-ms': `${t.current.press0 ? longPress : coldDelay}ms`,
      }}
      {...handlers}
    >
      {triggerNode}
      {showFuse ? (
        <span className="warm-tooltip__fuse" data-side={side} data-fuse={fuse} aria-hidden="true" />
      ) : null}
    </span>
  );
}

export default function Tooltip({
  content,
  children,
  side = 'top',
  open,
  delay,
  warmWindow,
  variant = 'auto',
  color = 'auto',
  gradient = false,
  gradientDirection = 'br',
  threeDSides = ['bottom'],
  threeDDepth = 4,
  threeDBevel = false,
  surfaceColor,
  inkColor,
  borderColor,
  size = 13,
  radius = 8,
  gap = 8,
  arrow = true,
  popDuration = 160,
  popScale = 0.94,
  popBlur = 4,
  showFuse = false,
  longPress = 500,
  disabled = false,
  typographyProps = {},
  className = '',
  tooltipClassName = '',
  style = {},
}) {
  const context = useContext(GroupContext);
  const triggerProps = {
    content,
    children,
    side,
    open,
    delay,
    warmWindow,
    variant,
    color,
    gradient,
    gradientDirection,
    threeDSides,
    threeDDepth,
    threeDBevel,
    surfaceColor,
    inkColor,
    borderColor,
    size,
    radius,
    gap,
    arrow,
    popDuration,
    popScale,
    popBlur,
    showFuse,
    longPress,
    disabled,
    typographyProps,
    className,
    tooltipClassName,
    style,
  };

  if (context) return <Trigger {...triggerProps} />;

  return (
    <TooltipGroup delay={delay} warmWindow={warmWindow}>
      <Trigger {...triggerProps} />
    </TooltipGroup>
  );
}

export {
  Tooltip,
  TooltipGroup as WarmTooltipGroup,
  Tooltip as WarmTooltip,
};
