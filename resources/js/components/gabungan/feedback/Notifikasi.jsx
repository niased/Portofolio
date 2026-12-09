import { isValidElement, useCallback, useId, useMemo } from 'react';
import { notifications as mantineNotifications } from '@mantine/notifications';
import Icon from '@/components/gabungan/dasar/Icon';
import Loading from '@/components/gabungan/feedback/Loading';
import {
    getStyleColorValue,
    getVariantColorStyle,
    hexToRgba,
    normalizeThreeDSides,
    normalizeVariantName,
} from '@/components/gabungan/theme/Style';
import SwipeToast from '@/components/reactbit/micro/SwipeToast';

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const NOTIFICATION_TITLES = {
    success: 'Berhasil',
    error: 'Terjadi Kesalahan',
    warning: 'Perhatian',
    info: 'Informasi',
    loading: 'Memproses',
};

const NOTIFICATION_ICON_NAMES = {
    success: 'success',
    error: 'error',
    warning: 'alert',
    info: 'info',
    loading: 'refresh',
};

const NOTIFICATION_ACCENTS = {
    success: '#16A34A',
    error: '#DC2626',
    warning: '#D97706',
    info: '#2563EB',
    loading: '#2563EB',
};

const DARK_TEXT_VARIANTS = new Set(['default', 'soft', 'outlined', 'glass', 'unstyled']);

const POSITIONS = {
    'top-right': 'fixed right-5 top-5',
    'top-left': 'fixed left-5 top-5',
    'bottom-right': 'fixed bottom-5 right-5',
    'bottom-left': 'fixed bottom-5 left-5',
    'top-center': 'fixed left-1/2 top-5 -translate-x-1/2',
    'bottom-center': 'fixed bottom-5 left-1/2 -translate-x-1/2',
};

const PREVIEW_POSITIONS = {
    'top-right': { top: 16, right: 16 },
    'top-left': { top: 16, left: 16 },
    'bottom-right': { bottom: 16, right: 16 },
    'bottom-left': { bottom: 16, left: 16 },
    'top-center': { top: 16, left: '50%', transform: 'translateX(-50%)' },
    'bottom-center': { bottom: 16, left: '50%', transform: 'translateX(-50%)' },
};

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

let fallbackId = 0;

function createNotificationId() {
    fallbackId += 1;
    return `app-notification-${fallbackId}`;
}

function normalizeType(type) {
    return Object.prototype.hasOwnProperty.call(NOTIFICATION_ACCENTS, type) ? type : 'info';
}

function normalizeVariant(variant) {
    if (typeof variant === 'string' && variant.trim().toLowerCase() === 'outline') {
        return 'outlined';
    }
    return normalizeVariantName(variant, 'default');
}

function getDefaultIcon(type, accent) {
    const safeType = normalizeType(type);

    if (safeType === 'loading') {
        return (
            <Loading
                display="inline"
                indicator="spinner"
                size={18}
                color={accent || NOTIFICATION_ACCENTS.loading}
                message={null}
                className="!m-0 !gap-0 !p-0"
            />
        );
    }

    return (
        <Icon
            name={NOTIFICATION_ICON_NAMES[safeType] || 'info'}
            size={18}
            fill={accent || NOTIFICATION_ACCENTS[safeType]}
        />
    );
}

function resolveNotificationIcon(icon, type, accent) {
    const safeType = normalizeType(type);

    // Loading selalu memakai komponen Loading agar spinner tetap beranimasi.
    if (safeType === 'loading') return getDefaultIcon(safeType, accent);

    if (typeof icon === 'string' && icon.trim()) {
        return <Icon name={icon.trim()} size={18} fill={accent || NOTIFICATION_ACCENTS[safeType]} />;
    }

    return icon ?? getDefaultIcon(safeType, accent);
}

function renderToastFromInput(input = {}, id) {
    const type = normalizeType(input.type);

    return (
        <Toast
            isOpen
            inline
            type={type}
            title={input.title ?? NOTIFICATION_TITLES[type]}
            message={input.message ?? input.description ?? ''}
            action={input.action}
            actionLabel={input.actionLabel}
            onAction={input.onAction}
            onClose={(reason) => {
                mantineNotifications.hide(id);
                input.onClose?.(reason);
            }}
            duration={input.duration ?? (type === 'loading' ? 0 : 4000)}
            position={input.position ?? 'bottom-right'}
            dismissible={input.dismissible !== false}
            progress={input.progress !== false}
            showIcon={input.showIcon !== false}
            icon={input.icon}
            variant={input.variant || 'default'}
            gradientDirection={input.gradientDirection || 'br'}
            threeDSides={input.threeDSides || ['bottom']}
            threeDDepth={input.threeDDepth ?? 4}
            threeDBevel={input.threeDBevel === true}
            accentColor={input.accentColor || input.color || NOTIFICATION_ACCENTS[type]}
            textColor={input.textColor}
            fuseColor={input.fuseColor}
            width={input.width ?? 332}
            radius={input.radius ?? 12}
            slideMs={input.slideMs ?? 400}
            settleBounce={input.settleBounce ?? 0.36}
            swipeDistance={input.swipeDistance ?? 74}
            fuse={input.fuse || 'bottom'}
            pauseOnHover={input.pauseOnHover === true}
        />
    );
}

function createMantineNotificationPayload(id, input = {}) {
    return {
        id,
        title: '',
        message: '',
        position: input.position ?? 'bottom-right',
        autoClose: false,
        withCloseButton: false,
        allowClose: true,
        withBorder: false,
        renderNotification: (notification) => renderToastFromInput(input, notification.id),
    };
}

/* -------------------------------------------------------------------------- */
/* Imperative Notification API (Mount <Notifications /> once in app.jsx)       */
/* -------------------------------------------------------------------------- */

export function notify(input = {}) {
    const id = input.id ?? createNotificationId();
    mantineNotifications.show(createMantineNotificationPayload(id, input));
    return id;
}

export function updateNotification(id, input = {}) {
    if (!id) return notify(input);
    mantineNotifications.update(createMantineNotificationPayload(id, input));
    return id;
}

export function showSuccess(message, options = {}) {
    return notify({ ...options, type: 'success', message });
}

export function showError(message, options = {}) {
    return notify({ ...options, type: 'error', message });
}

export function showWarning(message, options = {}) {
    return notify({ ...options, type: 'warning', message });
}

export function showInfo(message, options = {}) {
    return notify({ ...options, type: 'info', message });
}

export function showLoading(message = 'Memproses...', options = {}) {
    return notify({
        duration: 0,
        progress: false,
        ...options,
        type: 'loading',
        message,
    });
}

export function dismissNotification(id) {
    if (id) mantineNotifications.hide(id);
}

export function dismissAllNotifications() {
    mantineNotifications.clean();
}

/* -------------------------------------------------------------------------- */
/* React Hook & Provider                                                      */
/* -------------------------------------------------------------------------- */

export function useNotification() {
    const notifyCallback = useCallback((input = {}) => notify(input), []);
    const updateCallback = useCallback((id, input = {}) => updateNotification(id, input), []);
    const showSuccessCallback = useCallback((message, options = {}) => showSuccess(message, options), []);
    const showErrorCallback = useCallback((message, options = {}) => showError(message, options), []);
    const showWarningCallback = useCallback((message, options = {}) => showWarning(message, options), []);
    const showInfoCallback = useCallback((message, options = {}) => showInfo(message, options), []);
    const showLoadingCallback = useCallback((message, options = {}) => showLoading(message, options), []);
    const dismissCallback = useCallback((id) => dismissNotification(id), []);
    const dismissAllCallback = useCallback(() => dismissAllNotifications(), []);

    return useMemo(() => ({
        notify: notifyCallback,
        update: updateCallback,
        updateNotification: updateCallback,
        showSuccess: showSuccessCallback,
        showError: showErrorCallback,
        showWarning: showWarningCallback,
        showInfo: showInfoCallback,
        showLoading: showLoadingCallback,
        dismiss: dismissCallback,
        dismissAll: dismissAllCallback,
    }), [
        notifyCallback,
        updateCallback,
        showSuccessCallback,
        showErrorCallback,
        showWarningCallback,
        showInfoCallback,
        showLoadingCallback,
        dismissCallback,
        dismissAllCallback,
    ]);
}

/** Compatibility wrapper: Mantine Notifications is mounted globally in app.jsx. */
export function NotificationProvider({ children }) {
    return children;
}

/* -------------------------------------------------------------------------- */
/* Controlled Toast Surface (App & Component Lab Preview)                     */
/* -------------------------------------------------------------------------- */

export function Toast({
    isOpen = true,
    type = 'success',
    title,
    message,
    description,
    onClose,
    duration = 4000,
    position = 'bottom-right',
    className = '',
    inline = false,
    showCloseButton = true,
    dismissible = showCloseButton,
    progress = true,
    showIcon = true,
    icon,
    action,
    actionLabel: actionLabelProp = '',
    onAction,
    variant = 'default',
    gradientDirection = 'br',
    threeDSides = ['bottom'],
    threeDDepth = 4,
    threeDBevel = false,
    accentColor,
    color,
    previewMode = false,
    previewStackItem = false,
    textColor,
    fuseColor,
    width = 332,
    radius = 12,
    slideMs = 400,
    settleBounce = 0.36,
    swipeDistance = 74,
    fuse = 'bottom',
    pauseOnHover = false,
}) {
    const toastId = useId();
    const safeType = normalizeType(type);
    const safeVariant = normalizeVariant(variant);
    const rawAccent = accentColor || color || NOTIFICATION_ACCENTS[safeType];
    const accent = getStyleColorValue(rawAccent, 'blue');
    const resolvedMessage = message ?? description ?? '';
    const isLightSurface = DARK_TEXT_VARIANTS.has(safeVariant);
    const resolvedTextColor = textColor || (isLightSurface ? '#1F2937' : '#FFFFFF');
    const iconColor = isLightSurface ? accent : (resolvedTextColor || '#FFFFFF');
    const resolvedIcon = showIcon ? resolveNotificationIcon(icon, safeType, iconColor) : null;
    const canDismiss = dismissible !== false && showCloseButton !== false;

    const isAnchoredPreview = previewMode && !previewStackItem;
    const isStackPreviewItem = previewMode && previewStackItem;
    const isInline = inline || isStackPreviewItem;

    const positionClass = POSITIONS[position] ?? POSITIONS['bottom-right'];
    const positionStyle = PREVIEW_POSITIONS[position] ?? PREVIEW_POSITIONS['bottom-right'];

    const resolvedActionLabel = isValidElement(action)
        ? String(action.props.children ?? '').trim()
        : typeof action === 'string'
            ? action
            : actionLabelProp;

    const handleAction = () => {
        if (isValidElement(action)) action.props.onClick?.();
        onAction?.();
    };

    const generatedSurfaceStyle = safeVariant === 'default'
        ? {
            backgroundColor: '#FFFFFF',
            backgroundImage: 'none',
            borderColor: hexToRgba(accent, 0.32),
            boxShadow: 'none',
        }
        : getVariantColorStyle({
            variant: safeVariant === 'auto' ? 'filled' : safeVariant,
            color: accent,
            gradientDirection,
            threeDSides: normalizeThreeDSides(threeDSides),
            threeDDepth: Number(threeDDepth ?? 4) || 4,
            threeDBevel: Boolean(threeDBevel),
        });

    const BORDERLESS_VARIANTS = new Set(['filled', 'gradient', '3d', 'duotone', 'holographic', 'unstyled']);
    const isBorderlessSurface = BORDERLESS_VARIANTS.has(safeVariant);
    const toastBackground = generatedSurfaceStyle.backgroundColor || '#FFFFFF';
    const toastBackgroundImage = generatedSurfaceStyle.backgroundImage || 'none';
    const toastBoxShadow = generatedSurfaceStyle.boxShadow || 'none';
    const borderColor = isBorderlessSurface
        ? 'transparent'
        : (generatedSurfaceStyle.borderColor || accent);
    const resolvedFuseColor = fuseColor || (isLightSurface ? accent : 'rgba(255, 255, 255, 0.78)');

    const safeWidth = Math.max(220, Number(width) || 332);
    const toastDuration = Math.max(0, Number(duration) || 0);
    const previewStackAlignment = position.endsWith('right')
        ? 'flex-end'
        : position.endsWith('left')
            ? 'flex-start'
            : 'center';

    const wrapperStyle = isAnchoredPreview
        ? {
            position: 'absolute',
            ...positionStyle,
            width: `min(${safeWidth}px, calc(100% - 32px))`,
            maxWidth: 'calc(100% - 32px)',
            zIndex: 30,
        }
        : isInline
            ? {
                position: 'relative',
                display: 'flex',
                justifyContent: previewStackItem ? previewStackAlignment : 'flex-start',
                width: '100%',
                minWidth: 0,
            }
            : {
                position: 'fixed',
                ...positionStyle,
                width: `min(${safeWidth}px, calc(100vw - 40px))`,
                maxWidth: 'calc(100vw - 40px)',
                zIndex: 99999,
            };

    return (
        <div
            className={`${isAnchoredPreview ? 'z-30' : isInline ? 'relative w-full min-w-0' : positionClass} ${className}`}
            style={{
                ...wrapperStyle,
                '--notification-border': borderColor,
                '--notification-accent': accent,
                '--notification-bg-image': toastBackgroundImage,
                '--notification-shadow': toastBoxShadow,
                ...(resolvedTextColor ? { '--notification-text': resolvedTextColor } : {}),
            }}
            data-toast-id={toastId}
            data-open={isOpen ? 'true' : 'false'}
        >
            <style>{`
                .notification-toast .swipe-toast__card {
                    box-sizing: border-box;
                    border: ${isBorderlessSurface ? '0 solid transparent' : '1px solid var(--notification-border, transparent)'} !important;
                    background-image: var(--notification-bg-image, none) !important;
                    background-origin: border-box;
                    background-clip: border-box;
                }
                .notification-toast--outlined .swipe-toast__card {
                    background: transparent !important;
                    background-image: none !important;
                    border-width: 1.5px !important;
                    color: var(--notification-text, #1F2937);
                }
                .dark .notification-toast--outlined .swipe-toast__card {
                    color: var(--notification-text, #F8FAFC);
                }
                .notification-toast--glass .swipe-toast__card {
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                }
                .notification-toast--3d .swipe-toast__card {
                    box-shadow: var(--notification-shadow, none) !important;
                }
                .notification-toast--unstyled .swipe-toast__card {
                    background: transparent !important;
                    background-image: none !important;
                    box-shadow: none !important;
                }
            `}</style>
            <SwipeToast
                title={title ?? NOTIFICATION_TITLES[safeType]}
                description={resolvedMessage}
                icon={resolvedIcon}
                actionLabel={resolvedActionLabel}
                onAction={handleAction}
                open={isOpen}
                onClose={onClose}
                background={toastBackground}
                color={resolvedTextColor}
                fuseColor={resolvedFuseColor}
                width={width}
                radius={radius}
                slideMs={slideMs}
                settleBounce={settleBounce}
                swipeDistance={swipeDistance}
                duration={toastDuration}
                fuse={progress ? fuse : 'none'}
                pauseOnHover={pauseOnHover}
                closeButton={canDismiss}
                inline
                dismissible={canDismiss}
                className={`notification-toast notification-toast--${safeVariant}`}
            />
        </div>
    );
}

export default Toast;
