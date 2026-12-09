import Loading from '@/components/gabungan/feedback/Loading';
import EmptyState from '@/components/gabungan/feedback/EmptyState';
import Toast from '@/components/gabungan/feedback/Notifikasi';
import { useRef, useState } from 'react';
import Skeleton, {
    SkeletonText,
    SkeletonCard,
    SkeletonTable,
} from '@/components/gabungan/feedback/Skeleton';
import { normalizeThreeDSides, normalizeVariantName } from '@/components/gabungan/theme/Style';



const FLOATING_POSITION_ALIASES = {
    'top-left': 'top-left',
    topleft: 'top-left',
    'top-right': 'top-right',
    topright: 'top-right',
    'bottom-left': 'bottom-left',
    bottomleft: 'bottom-left',
    'bottom-right': 'bottom-right',
    bottomright: 'bottom-right',
};

function normalizeFloatingPosition(value) {
    const normalized = String(value || 'bottom-left')
        .trim()
        .toLowerCase()
        .replace(/[\s_]+/g, '-');

    return FLOATING_POSITION_ALIASES[normalized]
        || FLOATING_POSITION_ALIASES[normalized.replace(/-/g, '')]
        || 'bottom-left';
}

const CANVAS_STYLE = {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'minmax(0, 1fr)',
    width: '100%',
    height: 360,
    minHeight: 360,
    boxSizing: 'border-box',
    overflow: 'hidden',
    isolation: 'isolate',
};

const LOADING_CANVAS_PROPS = (settings) => ({
    message: settings.loadingMessage ?? 'Memuat data...',
    indicator: settings.loadingIndicator || 'gif',
    size: Number(settings.loadingSize ?? 44),
    color: settings.loadingColor || '#D0021B',
    messagePlacement: settings.loadingMessagePlacement || 'right',
});

function LoadingPreview({ settings = {} }) {
    const display = String(settings.loadingDisplay || 'inline').trim().toLowerCase();
    const loadingProps = LOADING_CANVAS_PROPS(settings);

    if (display === 'floating') {
        const position = normalizeFloatingPosition(settings.loadingFloatingPosition);

        return (
            <div style={CANVAS_STYLE}>
                <Loading
                    {...loadingProps}
                    display="floating"
                    floatingPosition={position}
                    previewMode
                />
            </div>
        );
    }

    if (display === 'overlay') {
        return (
            <div style={CANVAS_STYLE}>
                <Loading
                    {...loadingProps}
                    display="overlay"
                    overlayType={settings.loadingOverlayType || 'color'}
                    overlayColor={settings.loadingOverlayColor || '#FFFFFF'}
                    overlayOpacity={settings.loadingOverlayOpacity ?? 75}
                    overlayImage={settings.loadingOverlayImage || ''}
                    overlayImageFit={settings.loadingOverlayImageFit || 'cover'}
                    previewMode
                />
            </div>
        );
    }

    return (
        <div className="flex w-full min-w-0 items-center justify-center px-5 py-8" style={{ minHeight: 360 }}>
            <Loading {...loadingProps} display="inline" />
        </div>
    );
}

function SkeletonPreview({ settings = {} }) {
    const radius = Math.max(0, Math.min(24, Number(settings.skeletonRadius ?? 8)));
    const color = settings.skeletonAutoColor ? 'auto' : (settings.skeletonColor || '#E5E7EB');
    const opacity = Math.max(0, Math.min(100, Number(settings.skeletonOpacity ?? 100)));
    const duration = Math.max(0.3, Math.min(5, Number(settings.skeletonDuration ?? 1.45)));
    const animate = settings.skeletonAnimate !== false;
    const animation = settings.skeletonAnimation || 'shimmer';
    const skeletonProps = { radius, color, opacity, duration, animate, animation };
    const panelStyle = { borderRadius: radius };

    return (
        <div
            className="grid w-full min-w-0 max-w-none grid-cols-1 gap-3 p-4 sm:gap-4 sm:p-5"
            style={{ width: '100%', maxWidth: 'none', minHeight: 360, boxSizing: 'border-box', alignContent: 'start' }}
        >
            <header className="flex min-w-0 items-center justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton {...skeletonProps} height={16} width="28%" />
                    <Skeleton {...skeletonProps} height={8} width="42%" />
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <Skeleton {...skeletonProps} height={28} width={76} />
                    <Skeleton {...skeletonProps} height={30} width={30} circle />
                </div>
            </header>

            <div className="grid min-w-0 grid-cols-3 gap-2 sm:gap-3">
                {[0, 1, 2].map((item) => (
                    <section
                        key={item}
                        className="min-w-0 border border-neutral-200/80 bg-white/70 p-3 dark:border-white/10 dark:bg-neutral-900/50 sm:p-4"
                        style={panelStyle}
                    >
                        <Skeleton {...skeletonProps} height={7} width="48%" />
                        <Skeleton {...skeletonProps} className="mt-3" height={18} width={item === 1 ? '58%' : '70%'} />
                        <Skeleton {...skeletonProps} className="mt-2" height={6} width="64%" />
                    </section>
                ))}
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-[1.35fr_0.85fr] sm:gap-4">
                <section
                    className="min-w-0 border border-neutral-200/80 bg-white/70 p-3 dark:border-white/10 dark:bg-neutral-900/50 sm:p-4"
                    style={panelStyle}
                >
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-2">
                            <Skeleton {...skeletonProps} height={9} width="34%" />
                            <Skeleton {...skeletonProps} height={6} width="22%" />
                        </div>
                        <Skeleton {...skeletonProps} height={22} width={62} />
                    </div>
                    <div className="flex h-24 items-end gap-2 sm:h-28 sm:gap-3">
                        {[38, 64, 48, 82, 58, 92, 70, 52, 76].map((height, index) => (
                            <div key={index} className="flex h-full min-w-0 flex-1 items-end">
                                <Skeleton {...skeletonProps} height={`${height}%`} width="100%" className="!min-h-[10px]" />
                            </div>
                        ))}
                    </div>
                    <div className="mt-3 flex justify-between gap-2">
                        {[0, 1, 2, 3, 4, 5, 6].map((item) => <Skeleton key={item} {...skeletonProps} height={5} width="8%" />)}
                    </div>
                </section>

                <SkeletonCard
                    showAvatar
                    avatarSize={36}
                    lines={3}
                    lineHeight={9}
                    gap={9}
                    titleWidth="60%"
                    subtitleWidth="42%"
                    {...skeletonProps}
                    className="!min-w-0 !border-neutral-200/80 !bg-white/70 !p-3 dark:!border-white/10 dark:!bg-neutral-900/50 sm:!p-4"
                />
            </div>

            <section
                className="min-w-0 overflow-hidden border border-neutral-200/80 bg-white/70 dark:border-white/10 dark:bg-neutral-900/50"
                style={panelStyle}
            >
                <div className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4">
                    <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton {...skeletonProps} height={9} width="22%" />
                        <Skeleton {...skeletonProps} height={6} width="34%" />
                    </div>
                    <Skeleton {...skeletonProps} height={22} width={68} />
                </div>
                <SkeletonTable rows={2} columns={5} showHeader headerHeight={8} cellHeight={8} {...skeletonProps} className="!rounded-none !border-0" />
            </section>
        </div>
    );
}

function EmptyStatePreview({ settings = {} }) {
    const showAction = Boolean(settings.emptyStateShowAction);
    const showSecondaryAction = Boolean(settings.emptyStateShowSecondaryAction);

    const action = showAction ? (
        <button
            type="button"
            className="inline-flex min-h-9 items-center justify-center rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white dark:focus-visible:ring-offset-neutral-950"
        >
            {settings.emptyStateActionLabel || 'Coba lagi'}
        </button>
    ) : null;

    const secondaryAction = showSecondaryAction ? (
        <button
            type="button"
            className="inline-flex min-h-9 items-center justify-center rounded-lg border border-neutral-300 bg-transparent px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-white/[0.06] dark:focus-visible:ring-offset-neutral-950"
        >
            {settings.emptyStateSecondaryActionLabel || 'Reset filter'}
        </button>
    ) : null;

    return (
        <div className="flex min-h-[360px] w-full min-w-0 items-center justify-center p-4 sm:p-6">
            <EmptyState
                title={settings.emptyStateTitle ?? 'Belum ada data'}
                description={settings.emptyStateDescription ?? 'Data yang ditampilkan akan muncul di sini setelah tersedia.'}
                variant={settings.emptyStateVariant || 'default'}
                surface={settings.emptyStateSurface || 'plain'}
                align={settings.emptyStateAlign || 'center'}
                icon={settings.emptyStateIcon || 'database'}
                iconSource={settings.emptyStateIconSource || 'icon'}
                iconImage={settings.emptyStateIconImage || ''}
                iconImageAlt={settings.emptyStateIconImageAlt || ''}
                iconSize={Number(settings.emptyStateIconSize ?? 24)}
                iconColor={settings.emptyStateIconColor || '#64748B'}
                showIcon={settings.emptyStateShowIcon !== false}
                showIconCard={settings.emptyStateShowIconCard !== false}
                iconCardVariant={settings.emptyStateIconCardVariant || 'neutral'}
                action={action}
                secondaryAction={secondaryAction}
            />
        </div>
    );
}


const NOTIFICATION_PREVIEW_COLORS = {
    success: '#16A34A',
    error: '#DC2626',
    warning: '#D97706',
    info: '#2563EB',
    loading: '#2563EB',
};

const NOTIFICATION_PREVIEW_ICONS = {
    success: 'success',
    error: 'error',
    warning: 'alert',
    info: 'info',
    loading: 'refresh',
};

const MAX_NOTIFICATION_PREVIEW_STACK = 3;

const NOTIFICATION_LIGHT_VARIANTS = new Set(['default', 'soft', 'outlined', 'glass', 'unstyled']);

function createNotificationPreviewItem(settings, id) {
    const type = settings.notificationType || 'success';
    const rawVariant = settings.notificationVariant === 'outline' ? 'outlined' : (settings.notificationVariant || 'default');
    const variant = normalizeVariantName(rawVariant, 'default');
    const isLightVariant = NOTIFICATION_LIGHT_VARIANTS.has(variant);
    const color = settings.notificationColor || NOTIFICATION_PREVIEW_COLORS[type] || '#2563EB';
    return {
        id,
        type,
        title: settings.notificationTitle ?? 'Berhasil',
        message: settings.notificationMessage ?? 'Perubahan berhasil disimpan.',
        position: settings.notificationPosition || 'bottom-right',
        color,
        isLightVariant,
        showIcon: settings.notificationShowIcon !== false,
        iconName: settings.notificationIcon || NOTIFICATION_PREVIEW_ICONS[type] || 'info',
        showAction: Boolean(settings.notificationShowAction),
        actionLabel: settings.notificationActionLabel || 'Lihat detail',
        duration: Number(settings.notificationDuration ?? 4000),
        dismissible: settings.notificationDismissible !== false,
        progress: settings.notificationProgress !== false,
        variant,
        gradientDirection: settings.notificationGradientDirection || 'br',
        threeDSides: normalizeThreeDSides(settings.notificationThreeDSides),
        threeDDepth: Number(settings.notificationThreeDDepth ?? 4) || 4,
        textColor: settings.notificationTextColor || (isLightVariant ? '#1F2937' : '#FFFFFF'),
        fuseColor: settings.notificationFuseColor || color,
        width: Number(settings.notificationWidth ?? 332),
        radius: Number(settings.notificationRadius ?? 12),
        slideMs: Number(settings.notificationSlideMs ?? 400),
        settleBounce: Number(settings.notificationSettleBounce ?? 0.36),
        swipeDistance: Number(settings.notificationSwipeDistance ?? 74),
        fuse: settings.notificationFuse || 'bottom',
        pauseOnHover: settings.notificationPauseOnHover === true,
        closeButton: settings.notificationDismissible !== false,
    };
}

function getNotificationStackStyle(position) {
    const safePosition = String(position || 'bottom-right').toLowerCase();
    const isTop = safePosition.startsWith('top');
    const isLeft = safePosition.endsWith('left');
    const isRight = safePosition.endsWith('right');
    const isCenter = safePosition.endsWith('center');

    return {
        position: 'absolute',
        top: isTop ? 12 : undefined,
        bottom: isTop ? undefined : 12,
        left: isLeft ? 12 : isCenter ? '50%' : undefined,
        right: isRight ? 12 : undefined,
        transform: isCenter ? 'translateX(-50%)' : undefined,
        display: 'flex',
        flexDirection: isTop ? 'column' : 'column-reverse',
        alignItems: 'stretch',
        gap: 10,
        width: 'min(360px, calc(100% - 24px))',
        maxHeight: 'calc(100% - 24px)',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 20,
    };
}

function NotificationPreview({ settings = {} }) {
    const nextIdRef = useRef(0);
    const [notifications, setNotifications] = useState([]);
    const [completedActionIds, setCompletedActionIds] = useState(() => new Set());

    // Keep only instance IDs in state. All visual props are read from the latest
    // settings on every render, so customizing never clears an active toast.
    const addNotification = () => {
        const id = ++nextIdRef.current;
        setNotifications((current) => [...current, id].slice(-MAX_NOTIFICATION_PREVIEW_STACK));
        setCompletedActionIds((current) => {
            const next = new Set(current);
            next.delete(id);
            return next;
        });
    };

    const removeNotification = (id) => {
        setNotifications((current) => current.filter((item) => item !== id));
        setCompletedActionIds((current) => {
            const next = new Set(current);
            next.delete(id);
            return next;
        });
    };

    const clearNotifications = () => {
        setNotifications([]);
        setCompletedActionIds(new Set());
    };

    const position = settings.notificationPosition || 'bottom-right';
    const currentNotification = createNotificationPreviewItem(settings, 0);

    return (
        <div className="flex h-full min-h-[360px] w-full min-w-0 flex-col gap-3" style={{ height: 360 }}>
            <div className="flex shrink-0 items-center justify-center gap-2 pt-1">
                <button
                    type="button"
                    onClick={addNotification}
                    className="inline-flex min-h-10 items-center justify-center rounded-full bg-neutral-100 px-5 text-sm font-medium text-neutral-800 shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
                >
                    Show toast
                </button>
                {notifications.length > 0 && (
                    <button
                        type="button"
                        onClick={clearNotifications}
                        className="inline-flex min-h-10 items-center justify-center rounded-full border border-neutral-200 px-4 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/[0.06]"
                    >
                        Clear all
                    </button>
                )}
            </div>

            <div className="relative min-h-0 w-full flex-1 overflow-hidden">
                {notifications.length > 0 ? (
                    <div style={getNotificationStackStyle(position)}>
                        {notifications.map((id) => {
                            const notification = { ...currentNotification, id };
                            const action = notification.showAction ? (
                                <button
                                    type="button"
                                    onClick={() => setCompletedActionIds((current) => new Set(current).add(id))}
                                    className="inline-flex min-h-7 items-center rounded-md px-2.5 text-xs font-semibold transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                                    style={{ color: notification.isLightVariant ? notification.color : notification.textColor }}
                                >
                                    {completedActionIds.has(id) ? 'Aksi dipilih' : notification.actionLabel}
                                </button>
                            ) : null;

                            return (
                                <Toast
                                    key={id}
                                    className="pointer-events-auto"
                                    previewMode
                                    previewStackItem
                                    isOpen
                                    textColor={notification.textColor}
                                    fuseColor={notification.fuseColor}
                                    width={notification.width}
                                    radius={notification.radius}
                                    slideMs={notification.slideMs}
                                    settleBounce={notification.settleBounce}
                                    swipeDistance={notification.swipeDistance}
                                    fuse={notification.fuse}
                                    pauseOnHover={notification.pauseOnHover}
                                    type={notification.type}
                                    title={notification.title}
                                    message={notification.message}
                                    position={notification.position}
                                    duration={notification.duration}
                                    dismissible={notification.dismissible}
                                    showCloseButton={notification.dismissible}
                                    progress={notification.progress}
                                    showIcon={notification.showIcon}
                                    icon={notification.showIcon ? notification.iconName : null}
                                    variant={notification.variant}
                                    gradientDirection={notification.gradientDirection}
                                    threeDSides={notification.threeDSides}
                                    threeDDepth={notification.threeDDepth}
                                    accentColor={notification.color}
                                    action={action}
                                    onClose={() => removeNotification(id)}
                                />
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex h-full items-center justify-center text-center">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">Belum ada toast aktif</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function FeedbackPreview({ name, settings }) {
    switch (name) {
        case 'Loading':
            return <LoadingPreview settings={settings} />;
        case 'Skeleton':
            return <SkeletonPreview settings={settings} />;
        case 'EmptyState':
            return <EmptyStatePreview settings={settings} />;
        case 'Notifikasi':
            return <NotificationPreview settings={settings} />;
        default:
            return (
                <div className="w-full px-5 py-8 text-center">
                    <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">{name}</p>
                    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">Preview untuk komponen ini belum tersedia.</p>
                </div>
            );
    }
}
