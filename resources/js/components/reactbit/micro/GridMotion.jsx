'use client';

import { isValidElement, memo, useEffect, useMemo, useRef, useState } from 'react';

import './GridMotion.css';

const PRESETS = {
  showcase: {
    rows: 6,
    aspectRatio: 1.33,
    gap: 16,
    radius: 14,
    angle: -28,
    tilt: 34,
    speed: 22,
    direction: 'alternate',
    parallax: 0.55,
    spotlight: 0.7,
    dim: 0.25,
    fade: 0.35
  },
  gallery: {
    rows: 4,
    aspectRatio: 1.33,
    gap: 16,
    radius: 14,
    angle: -12,
    tilt: 0,
    speed: 24,
    direction: 'alternate',
    parallax: 0.5,
    spotlight: 0.6,
    dim: 0.35,
    fade: 0.5
  },
  default: {
    rows: 4,
    aspectRatio: 1.33,
    gap: 16,
    radius: 14,
    angle: -12,
    tilt: 0,
    speed: 24,
    direction: 'alternate',
    parallax: 0.5,
    spotlight: 0.6,
    dim: 0.35,
    fade: 0.5
  },
  subtle: {
    rows: 4,
    aspectRatio: 1.5,
    gap: 18,
    radius: 16,
    angle: -6,
    tilt: 0,
    speed: 12,
    direction: 'alternate',
    parallax: 0.3,
    spotlight: 0.45,
    dim: 0.45,
    fade: 0.6
  },
  dynamic: {
    rows: 6,
    aspectRatio: 1.25,
    gap: 12,
    radius: 12,
    angle: -18,
    tilt: 8,
    speed: 34,
    direction: 'alternate',
    parallax: 0.75,
    spotlight: 0.85,
    dim: 0.2,
    fade: 0.3
  }
};

const THEMES = {
  dark: {
    tile: '#262336',
    text: 'rgba(255, 255, 255, 0.88)',
    border: 'rgba(255, 255, 255, 0.12)'
  },
  light: {
    tile: '#f4f4f5',
    text: '#3f3f46',
    border: 'rgba(24, 24, 27, 0.08)'
  }
};

const DIRECTIONS = ['alternate', 'left', 'right'];
const IMAGE = /^(https?:\/\/|\/\/|\/|\.\.\/?|data:image\/|blob:)|\.(avif|gif|jpe?g|png|svg|webp)(\?.*)?$/i;
const INERTIA = [0.42, 0.32, 0.26, 0.22];
const PACE = [1, 0.86, 1.12, 0.94];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const smoothstep = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

const feather = (side, zone) => {
  const stops = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const alpha = t * t * t * (t * (t * 6 - 15) + 10);
    stops.push(`rgba(0, 0, 0, ${alpha.toFixed(4)}) ${(t * zone).toFixed(2)}%`);
  }
  const mirrored = stops.map((_, i) => {
    const t = (12 - i) / 12;
    const alpha = t * t * t * (t * (t * 6 - 15) + 10);
    return `rgba(0, 0, 0, ${alpha.toFixed(4)}) ${(100 - t * zone).toFixed(2)}%`;
  });
  return `linear-gradient(${side}, ${stops.join(', ')}, ${mirrored.join(', ')})`;
};

// Event-bus mini per slot: hanya 1 tile yang ter-update saat melewati pojok luar
// Tanpa pernah memicu re-render komponen induk GridMotion maupun puluhan tile lainnya.
function createTileChannel() {
  const listeners = new Map();
  const cycles = new Map();

  return {
    get(key) {
      return cycles.get(key) ?? 0;
    },
    set(key, nextCycle) {
      if (cycles.get(key) === nextCycle) return;
      cycles.set(key, nextCycle);
      const notify = listeners.get(key);
      if (notify) notify(nextCycle);
    },
    subscribe(key, fn) {
      listeners.set(key, fn);
      return () => {
        if (listeners.get(key) === fn) listeners.delete(key);
      };
    },
    reset() {
      cycles.clear();
    }
  };
}

const EdgeTile = memo(function EdgeTile({ slotKey, baseSeed, items, channel }) {
  const [cycle, setCycle] = useState(() => channel.get(slotKey));

  useEffect(() => {
    setCycle(channel.get(slotKey));
    return channel.subscribe(slotKey, setCycle);
  }, [channel, slotKey]);

  const count = items.length;
  if (!count) return null;

  const itemIndex = (baseSeed + cycle * 3) % count;
  const item = items[itemIndex];

  if (item === null || item === undefined || item === false) return null;

  if (typeof item === 'function') {
    const RenderItem = item;
    return (
      <div className="grid-motion__node">
        <RenderItem tick={cycle} seed={baseSeed + cycle * 7} />
      </div>
    );
  }

  if (isValidElement(item)) {
    return <div className="grid-motion__node">{item}</div>;
  }

  if (typeof item === 'object' && 'src' in item && typeof item.src === 'string') {
    return <img src={item.src} alt={item.alt ?? ''} draggable={false} decoding="async" />;
  }

  const text = String(item).trim();
  if (IMAGE.test(text)) {
    return <img src={text} alt="" draggable={false} decoding="async" />;
  }

  return <span className="grid-motion__text">{text}</span>;
});

const GridMotion = ({
  items = [],
  preset = 'default',
  rows,
  aspectRatio,
  gap,
  radius,
  angle,
  tilt,
  speed,
  direction,
  parallax,
  spotlight,
  dim,
  grayscale = false,
  fade,
  tileColor,
  textColor,
  theme = 'dark',
  autoRandomize = true,
  className = '',
  style
}) => {
  const rootRef = useRef(null);
  const planeRef = useRef(null);
  const channelRef = useRef(null);
  if (!channelRef.current) channelRef.current = createTileChannel();

  const motionRef = useRef({
    offsets: [],
    shifts: [],
    intro: 0,
    pointer: { x: 0, y: 0, active: false }
  });
  const [size, setSize] = useState({ width: 0, height: 0 });

  const presetKey = String(preset ?? 'default').toLowerCase();
  const base = PRESETS[presetKey] ?? PRESETS.default;
  const palette = THEMES[theme] ?? THEMES.dark;

  const resolvedRows = rows ?? base.rows;
  const resolvedAspect = aspectRatio ?? base.aspectRatio;
  const resolvedGap = gap ?? base.gap;
  const resolvedRadius = radius ?? base.radius;
  const resolvedAngle = angle ?? base.angle;
  const resolvedTilt = tilt ?? base.tilt;
  const resolvedSpeed = speed ?? base.speed;
  const resolvedDirection = direction ?? base.direction;
  const resolvedParallax = parallax ?? base.parallax;
  const resolvedSpotlight = spotlight ?? base.spotlight;
  const resolvedDim = dim ?? base.dim;
  const resolvedFade = fade ?? base.fade;

  const settings = {
    rows: clamp(Math.round(resolvedRows), 1, 12),
    aspect: clamp(resolvedAspect, 0.3, 4),
    gap: Math.max(0, resolvedGap),
    angle: resolvedAngle,
    tilt: clamp(resolvedTilt, 0, 75),
    speed: resolvedSpeed,
    direction: DIRECTIONS.includes(resolvedDirection) ? resolvedDirection : 'alternate',
    parallax: clamp(resolvedParallax, 0, 1),
    spotlight: clamp(resolvedSpotlight, 0, 1),
    dim: clamp(resolvedDim, 0, 1),
    fade: clamp(resolvedFade, 0, 1)
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const autoRandomizeRef = useRef(autoRandomize);
  autoRandomizeRef.current = autoRandomize;

  const layout = useMemo(() => {
    const { width, height } = size;
    if (!width || !height) return null;
    const turn = (settings.angle * Math.PI) / 180;
    const lean = (settings.tilt * Math.PI) / 180;
    const cos = Math.abs(Math.cos(turn));
    const sin = Math.abs(Math.sin(turn));
    // Batasi multiplier tilt agar tidak membuat kanvas raksasa di luar viewport
    const effectiveTilt = Math.min(lean, (24 * Math.PI) / 180);
    const planeHeight = ((width * sin + height * cos) / Math.max(0.5, Math.cos(effectiveTilt))) * 1.06;
    const planeWidth = (width * cos + height * sin) * (1 + Math.sin(effectiveTilt) * 0.45) * 1.06;
    const tileHeight = Math.max(20, (planeHeight - settings.gap * (settings.rows - 1)) / settings.rows);
    const tileWidth = tileHeight * settings.aspect;
    const step = tileWidth + settings.gap;
    const slotCount = Math.ceil(planeWidth / step) + 2;
    const span = slotCount * step;
    const startX = (planeWidth - span) / 2;

    return {
      planeWidth,
      planeHeight,
      tileWidth,
      tileHeight,
      step,
      slotCount,
      span,
      startX,
      top: (planeHeight - settings.rows * tileHeight - (settings.rows - 1) * settings.gap) / 2,
      perspective: Math.max(width, height) * 1.5
    };
  }, [size, settings.angle, settings.tilt, settings.rows, settings.gap, settings.aspect]);

  useEffect(() => {
    channelRef.current?.reset();
  }, [layout]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const updateSize = () => {
      const width = Math.round(root.clientWidth || root.getBoundingClientRect().width);
      const height = Math.round(root.clientHeight || root.getBoundingClientRect().height);
      if (width && height) {
        setSize(current => (current.width === width && current.height === height ? current : { width, height }));
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(root);
    const motion = motionRef.current;
    const onMove = event => {
      motion.pointer.x = event.clientX;
      motion.pointer.y = event.clientY;
      motion.pointer.active = true;
    };
    const onUp = event => {
      if (event.pointerType === 'touch') motion.pointer.active = false;
    };
    const onLeave = () => {
      motion.pointer.active = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('blur', onLeave);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('blur', onLeave);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const plane = planeRef.current;
    const channel = channelRef.current;
    if (!root || !plane || !layout || !channel) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const motion = motionRef.current;
    const rowEls = Array.from(plane.children);
    const tileEls = rowEls.map(row => Array.from(row.children));
    const spots = tileEls.map(list => new Float32Array(list.length));
    const written = tileEls.map(list => new Float32Array(list.length));
    const wrapCounts = tileEls.map(list => new Int32Array(list.length));
    const lastX = tileEls.map(list => new Float32Array(list.length).fill(NaN));

    // Cache bounding rect agar tidak memaksa layout reflow tiap frame!
    let cachedRect = root.getBoundingClientRect();
    let cachedClientW = root.clientWidth || 1;
    let cachedClientH = root.clientHeight || 1;
    const refreshBounds = () => {
      cachedRect = root.getBoundingClientRect();
      cachedClientW = root.clientWidth || 1;
      cachedClientH = root.clientHeight || 1;
    };
    window.addEventListener('scroll', refreshBounds, { passive: true });
    window.addEventListener('resize', refreshBounds, { passive: true });

    let raf = 0;
    let last = performance.now();
    let visible = true;
    let alive = true;
    if (motion.intro >= 1) plane.style.opacity = '1';

    const frame = now => {
      raf = 0;
      if (!alive) return;
      const s = settingsRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (motion.intro < 1) {
        motion.intro = Math.min(1, motion.intro + dt / 0.9);
        plane.style.opacity = String(1 - (1 - motion.intro) ** 3);
      }

      const scale = cachedRect.width ? cachedClientW / cachedRect.width : 1;
      const halfWidth = cachedClientW / 2 || 1;
      const halfHeight = cachedClientH / 2 || 1;
      const px = (motion.pointer.x - cachedRect.left) * scale - halfWidth;
      const py = (motion.pointer.y - cachedRect.top) * scale - halfHeight;
      const inside = motion.pointer.active && Math.abs(px) <= halfWidth && Math.abs(py) <= halfHeight;
      const lean = (s.tilt * Math.PI) / 180;
      const turn = (s.angle * Math.PI) / 180;
      const depth = layout.perspective;
      let flatY = py;
      let flatX = px;
      if (lean > 0.0001) {
        flatY = (py * depth) / (depth * Math.cos(lean) + py * Math.sin(lean));
        flatX = (px * (depth - flatY * Math.sin(lean))) / depth;
      }
      const planeX = flatX * Math.cos(turn) + flatY * Math.sin(turn);
      const planeY = -flatX * Math.sin(turn) + flatY * Math.cos(turn);
      const nudge = motion.pointer.active ? clamp(px / halfWidth, -1, 1) : 0;
      const reach = (0.6 + 2.2 * s.spotlight) * Math.max(layout.tileWidth, layout.tileHeight);
      const settle = 1 - Math.exp(-dt / 0.22);

      rowEls.forEach((_, r) => {
        const drift = s.direction === 'left' ? -1 : s.direction === 'right' ? 1 : r % 2 ? 1 : -1;
        if (motion.offsets[r] === undefined) {
          motion.offsets[r] = r * layout.step * 0.37;
          motion.shifts[r] = 0;
        }
        if (!reduce) motion.offsets[r] += s.speed * drift * PACE[r % PACE.length] * dt;
        const target = reduce ? 0 : s.parallax * layout.tileWidth * 1.2 * nudge * (r % 2 ? -1 : 1);
        motion.shifts[r] += (target - motion.shifts[r]) * (1 - Math.exp(-dt / INERTIA[r % INERTIA.length]));

        const rowDelta = motion.offsets[r] + motion.shifts[r];
        const rowY = layout.top + r * (layout.tileHeight + s.gap) + layout.tileHeight / 2 - layout.planeHeight / 2;
        const list = tileEls[r];
        const values = spots[r];
        const marks = written[r];
        const wraps = wrapCounts[r];
        const prevX = lastX[r];

        for (let k = 0; k < list.length; k++) {
          const rawPos = k * layout.step + rowDelta;
          const wrapIndex = Math.floor(rawPos / layout.span);
          const wrappedPos = rawPos - wrapIndex * layout.span;
          const tileX = layout.startX + wrappedPos;

          // Saat tile keluar pojok luar dan masuk dari pojok seberang, update HANYA channel slot tersebut
          if (wrapIndex !== wraps[k]) {
            wraps[k] = wrapIndex;
            if (autoRandomizeRef.current) {
              channel.set(`${r}-${k}`, Math.abs(wrapIndex));
            }
          }

          // Hanya tulis transform ke DOM jika posisi berubah >= 0.1px
          if (Number.isNaN(prevX[k]) || Math.abs(tileX - prevX[k]) >= 0.1) {
            prevX[k] = tileX;
            list[k].style.transform = `translate3d(${tileX.toFixed(1)}px, 0, 0)`;
          }

          let wanted = 0;
          if (inside && s.spotlight > 0) {
            const tileCenterX = tileX - layout.planeWidth / 2 + layout.tileWidth / 2;
            const distance = Math.hypot(tileCenterX - planeX, rowY - planeY) / reach;
            wanted = 1 - smoothstep(0.25, 1, distance);
          }
          values[k] += (wanted - values[k]) * settle;
          if (Math.abs(values[k] - marks[k]) > 0.008 || (wanted === 0 && values[k] < 0.008 && marks[k] !== 0)) {
            marks[k] = values[k] < 0.008 ? 0 : values[k];
            list[k].style.opacity = (1 - s.dim * (1 - marks[k])).toFixed(3);
          }
        }
      });

      if (visible) raf = requestAnimationFrame(frame);
    };

    const visibility = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      if (visible && !raf) {
        refreshBounds();
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    visibility.observe(root);
    raf = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      visibility.disconnect();
      window.removeEventListener('scroll', refreshBounds);
      window.removeEventListener('resize', refreshBounds);
    };
  }, [layout]);

  const mask =
    settings.fade > 0
      ? `${feather('to right', settings.fade * 34)}, ${feather('to bottom', settings.fade * 44)}`
      : undefined;

  return (
    <div
      ref={rootRef}
      className={`grid-motion${grayscale ? ' grid-motion--gray' : ''}${className ? ` ${className}` : ''}`}
      style={{
        '--gm-tile': tileColor ?? palette.tile,
        '--gm-text': textColor ?? palette.text,
        '--gm-border': palette.border,
        '--gm-radius': `${Math.max(0, resolvedRadius)}px`,
        perspective: layout && settings.tilt > 0 ? `${layout.perspective}px` : undefined,
        maskImage: mask,
        WebkitMaskImage: mask,
        maskComposite: mask ? 'intersect' : undefined,
        WebkitMaskComposite: mask ? 'source-in' : undefined,
        ...style
      }}
    >
      {layout && (
        <div
          ref={planeRef}
          className="grid-motion__plane"
          aria-hidden="true"
          style={{
            width: layout.planeWidth,
            height: layout.planeHeight,
            transform: `translate(-50%, -50%) rotateX(${settings.tilt}deg) rotateZ(${settings.angle}deg)`,
            '--gm-tile-w': `${layout.tileWidth}px`,
            '--gm-tile-h': `${layout.tileHeight}px`,
            '--gm-font': `${clamp(layout.tileHeight * 0.12, 12, 32)}px`
          }}
        >
          {Array.from({ length: settings.rows }, (_, r) => (
            <div
              key={r}
              className="grid-motion__row"
              style={{
                top: layout.top + r * (layout.tileHeight + settings.gap),
                height: layout.tileHeight
              }}
            >
              {Array.from({ length: layout.slotCount }, (_, k) => {
                const slotKey = `${r}-${k}`;
                const baseSeed = r * layout.slotCount + k;
                return (
                  <div
                    key={k}
                    className="grid-motion__tile"
                    style={{ opacity: 1 - settings.dim }}
                  >
                    <EdgeTile
                      slotKey={slotKey}
                      baseSeed={baseSeed}
                      items={items}
                      channel={channelRef.current}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GridMotion;
