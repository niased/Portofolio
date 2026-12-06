import { useEffect } from 'react';
import { cn } from '@/lib/utils';

const STYLE_ID = 'componentlab-skeleton-animation-styles-v2';
const ANIMATION_STYLES = `
@keyframes componentlab-skeleton-shimmer {
    0% { transform: translateX(-130%); }
    100% { transform: translateX(190%); }
}
@keyframes componentlab-skeleton-wave {
    0% { transform: translateX(-110%); }
    100% { transform: translateX(110%); }
}
@keyframes componentlab-skeleton-pulse {
    0%, 100% { opacity: .45; }
    50% { opacity: 1; }
}
.componentlab-skeleton {
    --skeleton-auto-base: #E2E8F0;
    position: relative;
    display: block;
    overflow: hidden;
    flex-shrink: 0;
}
.dark .componentlab-skeleton {
    --skeleton-auto-base: #334155;
}
.componentlab-skeleton--pulse {
    animation: componentlab-skeleton-pulse var(--skeleton-duration, 1.45s) ease-in-out infinite;
}
.componentlab-skeleton__shine {
    position: absolute;
    inset: 0 auto 0 0;
    width: 68%;
    pointer-events: none;
    background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,.72) 50%, transparent 100%);
    transform: translateX(-130%);
    animation: componentlab-skeleton-shimmer var(--skeleton-duration, 1.45s) ease-in-out infinite;
}
.dark .componentlab-skeleton__shine {
    background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,.22) 50%, transparent 100%);
}
.componentlab-skeleton--wave .componentlab-skeleton__shine {
    width: 100%;
    background: linear-gradient(
        105deg,
        transparent 15%,
        rgba(255,255,255,.42) 45%,
        rgba(255,255,255,.78) 50%,
        rgba(255,255,255,.42) 55%,
        transparent 85%
    );
    transform: translateX(-110%);
    animation: componentlab-skeleton-wave var(--skeleton-duration, 1.45s) cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
.dark .componentlab-skeleton--wave .componentlab-skeleton__shine {
    background: linear-gradient(
        105deg,
        transparent 15%,
        rgba(255,255,255,.12) 45%,
        rgba(255,255,255,.26) 50%,
        rgba(255,255,255,.12) 55%,
        transparent 85%
    );
}
@media (prefers-reduced-motion: reduce) {
    .componentlab-skeleton--pulse,
    .componentlab-skeleton__shine {
        animation: none !important;
    }
    .componentlab-skeleton__shine { display: none; }
}
`;

function useSkeletonAnimationStyles() {
    useEffect(() => {
        if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;

        const styleElement = document.createElement('style');
        styleElement.id = STYLE_ID;
        styleElement.textContent = ANIMATION_STYLES;
        document.head.appendChild(styleElement);
    }, []);
}

const clampNumber = (value, min, max, fallback) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

const VALID_ANIMATIONS = new Set(['shimmer', 'wave', 'pulse', 'static']);

const resolveAnimation = (animation, animate = true) => {
    if (animate === false) return 'static';
    if (VALID_ANIMATIONS.has(animation)) return animation;
    return 'shimmer';
};

const resolveSkeletonBackground = (color, opacity) => {
    const isAuto = color === 'auto';
    const baseColor = isAuto ? 'var(--skeleton-auto-base)' : color;

    if (!isAuto && opacity >= 100) {
        return baseColor;
    }

    return `color-mix(in srgb, ${baseColor} ${opacity}%, transparent)`;
};

export function Skeleton({
    className = '',
    animate = true,
    animation = 'shimmer',
    duration = 1.45,
    radius = 8,
    color = '#E5E7EB',
    opacity = 100,
    count = 1,
    countGap = 10,
    loading = true,
    children,
    width,
    height,
    circle = false,
    style = {},
    ...props
}) {
    useSkeletonAnimationStyles();

    const animationMode = resolveAnimation(animation, animate);
    const safeDuration = clampNumber(duration, 0.3, 5, 1.45);
    const safeRadius = clampNumber(radius, 0, 64, 8);
    const safeOpacity = clampNumber(opacity, 0, 100, 100);
    const safeCount = Math.floor(clampNumber(count, 1, 20, 1));
    const safeGap = clampNumber(countGap, 0, 48, 10);
    const safeColor = typeof color === 'string' && color.trim() ? color.trim() : '#E5E7EB';
    const backgroundColor = resolveSkeletonBackground(safeColor, safeOpacity);
    const hasChildren = children !== undefined && children !== null;

    if (hasChildren) {
        if (!loading) return children;

        return (
            <div
                {...props}
                aria-busy="true"
                className={cn('relative inline-block max-w-full', className)}
                style={style}
            >
                <div className="invisible pointer-events-none select-none" aria-hidden="true">
                    {children}
                </div>
                <div
                    aria-hidden="true"
                    className={cn(
                        'componentlab-skeleton absolute inset-0',
                        animationMode === 'pulse' && 'componentlab-skeleton--pulse',
                        animationMode === 'wave' && 'componentlab-skeleton--wave',
                    )}
                    style={{
                        borderRadius: circle ? '50%' : safeRadius,
                        backgroundColor,
                        '--skeleton-duration': `${safeDuration}s`,
                    }}
                >
                    {(animationMode === 'shimmer' || animationMode === 'wave') && (
                        <span className="componentlab-skeleton__shine" aria-hidden="true" />
                    )}
                </div>
            </div>
        );
    }

    if (safeCount > 1) {
        return (
            <div
                {...props}
                className={cn('flex min-w-0 flex-col', className)}
                style={{ gap: safeGap, ...style }}
                aria-hidden={props['aria-hidden'] ?? true}
            >
                {Array.from({ length: safeCount }, (_, index) => (
                    <Skeleton
                        key={index}
                        animate={animate}
                        animation={animationMode}
                        duration={safeDuration}
                        radius={safeRadius}
                        color={safeColor}
                        opacity={safeOpacity}
                        width={width ?? (index === safeCount - 1 ? '76%' : '100%')}
                        height={height ?? 12}
                        circle={circle}
                    />
                ))}
            </div>
        );
    }

    const skeletonStyle = {
        width,
        height,
        borderRadius: circle ? '50%' : safeRadius,
        backgroundColor,
        '--skeleton-duration': `${safeDuration}s`,
        ...style,
    };

    return (
        <div
            {...props}
            aria-hidden={props['aria-hidden'] ?? true}
            className={cn(
                'componentlab-skeleton max-w-full',
                animationMode === 'pulse' && 'componentlab-skeleton--pulse',
                animationMode === 'wave' && 'componentlab-skeleton--wave',
                className,
            )}
            style={skeletonStyle}
        >
            {(animationMode === 'shimmer' || animationMode === 'wave') && (
                <span className="componentlab-skeleton__shine" aria-hidden="true" />
            )}
        </div>
    );
}

export function SkeletonText({
    lines = 3,
    lineHeight = 12,
    lastLineWidth = '68%',
    gap = 10,
    radius = 8,
    color = '#E5E7EB',
    opacity = 100,
    duration = 1.45,
    className = '',
    animate = true,
    animation = 'shimmer',
}) {
    const safeLines = Math.floor(clampNumber(lines, 1, 12, 3));
    const safeLineHeight = clampNumber(lineHeight, 4, 48, 12);
    const safeGap = clampNumber(gap, 0, 48, 10);

    return (
        <div
            className={cn('flex min-w-0 flex-col', className)}
            style={{ gap: safeGap }}
            aria-hidden="true"
        >
            {Array.from({ length: safeLines }, (_, index) => (
                <Skeleton
                    key={index}
                    height={safeLineHeight}
                    width={index === safeLines - 1 ? lastLineWidth : '100%'}
                    animate={animate}
                    animation={animation}
                    duration={duration}
                    radius={radius}
                    color={color}
                    opacity={opacity}
                />
            ))}
        </div>
    );
}

export function SkeletonCard({
    className = '',
    showAvatar = false,
    avatarSize = 44,
    lines = 3,
    lineHeight = 12,
    gap = 10,
    animate = true,
    animation = 'shimmer',
    duration = 1.45,
    titleWidth = '48%',
    subtitleWidth = '30%',
    radius = 8,
    color = '#E5E7EB',
    opacity = 100,
}) {
    const safeAvatarSize = clampNumber(avatarSize, 16, 120, 44);
    const safeRadius = clampNumber(radius, 0, 64, 8);

    return (
        <div
            className={cn('w-full min-w-0 border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5', className)}
            style={{ borderRadius: safeRadius }}
            aria-hidden="true"
        >
            <div className="mb-4 flex items-center gap-3">
                {showAvatar && (
                    <Skeleton
                        height={safeAvatarSize}
                        width={safeAvatarSize}
                        circle
                        animate={animate}
                        animation={animation}
                        duration={duration}
                        radius={safeRadius}
                        color={color}
                        opacity={opacity}
                    />
                )}
                <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton height={14} width={titleWidth} animate={animate} animation={animation} duration={duration} radius={safeRadius} color={color} opacity={opacity} />
                    <Skeleton height={10} width={subtitleWidth} animate={animate} animation={animation} duration={duration} radius={safeRadius} color={color} opacity={opacity} />
                </div>
            </div>
            <SkeletonText
                lines={lines}
                lineHeight={lineHeight}
                gap={gap}
                radius={safeRadius}
                color={color}
                opacity={opacity}
                duration={duration}
                animate={animate}
                animation={animation}
            />
        </div>
    );
}

export function SkeletonTable({
    rows = 3,
    columns = 4,
    showHeader = true,
    headerHeight = 12,
    cellHeight = 11,
    className = '',
    animate = true,
    animation = 'shimmer',
    duration = 1.45,
    radius = 8,
    color = '#E5E7EB',
    opacity = 100,
}) {
    const safeRows = Math.floor(clampNumber(rows, 1, 20, 3));
    const safeColumns = Math.floor(clampNumber(columns, 1, 12, 4));
    const safeHeaderHeight = clampNumber(headerHeight, 4, 48, 12);
    const safeCellHeight = clampNumber(cellHeight, 4, 48, 11);
    const safeRadius = clampNumber(radius, 0, 64, 8);

    return (
        <div
            className={cn('w-full min-w-0 overflow-hidden border border-slate-200 dark:border-slate-800', className)}
            style={{ borderRadius: safeRadius }}
            role="status"
            aria-label="Memuat tabel"
        >
            {showHeader && (
                <div
                    className="grid gap-4 border-b border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40"
                    style={{ gridTemplateColumns: `repeat(${safeColumns}, minmax(0, 1fr))` }}
                    aria-hidden="true"
                >
                    {Array.from({ length: safeColumns }, (_, index) => (
                        <Skeleton key={`head-${index}`} height={safeHeaderHeight} width="70%" animate={animate} animation={animation} duration={duration} radius={safeRadius} color={color} opacity={opacity} />
                    ))}
                </div>
            )}
            {Array.from({ length: safeRows }, (_, rowIndex) => (
                <div
                    key={`row-${rowIndex}`}
                    className="grid gap-4 border-b border-slate-100 p-4 last:border-b-0 dark:border-slate-800/70"
                    style={{ gridTemplateColumns: `repeat(${safeColumns}, minmax(0, 1fr))` }}
                    aria-hidden="true"
                >
                    {Array.from({ length: safeColumns }, (_, columnIndex) => (
                        <Skeleton
                            key={`cell-${rowIndex}-${columnIndex}`}
                            height={safeCellHeight}
                            width={columnIndex === 0 ? '82%' : '64%'}
                            animate={animate}
                            animation={animation}
                            duration={duration}
                            radius={safeRadius}
                            color={color}
                            opacity={opacity}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}

export default Skeleton;
