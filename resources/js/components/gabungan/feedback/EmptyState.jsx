import React, { cloneElement, isValidElement, useEffect, useState } from 'react';
import Icon from '@/components/gabungan/dasar/Icon';
import { cn } from '@/lib/utils';

const clamp = (value, min, max, fallback) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

const SURFACE_CLASSES = {
    plain: '',
    dashed: 'rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 dark:border-slate-700/80 dark:bg-white/[0.02]',
    card: 'rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/75',
};

/**
 * EmptyState — state kosong universal.
 * `icon` menerima nama dari komponen Icon universal atau komponen React lama.
 * `iconSource="image"` menggunakan `iconImage` sebagai src gambar (webp/png/jpg/svg)
 * dengan fallback otomatis ke Icon jika gambar gagal dimuat.
 */
export default function EmptyState({
    title = 'Belum ada data',
    description = 'Data yang ditampilkan akan muncul di sini setelah tersedia.',
    icon = 'database',
    iconSource = 'icon',
    iconImage = '',
    iconImageAlt = '',
    iconImageFit = 'contain',
    action,
    secondaryAction,
    variant = 'default',
    surface = 'plain',
    align = 'center',
    showIcon = true,
    showIconCard = true,
    iconCardVariant = 'neutral',
    iconSize,
    iconColor = '#64748B',
    className = '',
    iconClassName = '',
    titleClassName = '',
    descriptionClassName = '',
    ...props
}) {
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        setImgError(false);
    }, [iconImage, iconSource]);

    const compact = variant === 'compact';
    const resolvedIconSize = clamp(iconSize ?? (compact ? 20 : 24), 14, 96, compact ? 20 : 24);
    const leftAligned = align === 'left';
    const trimmedImage = typeof iconImage === 'string' ? iconImage.trim() : '';
    const useImage = iconSource === 'image' && trimmedImage.length > 0 && !imgError;
    const iconIsElement = isValidElement(icon);
    const isComponentType = typeof icon === 'function' || (typeof icon === 'object' && icon !== null && (icon.$$typeof || icon.render));
    const IconComponent = !useImage && !iconIsElement && isComponentType ? icon : null;
    const iconName = typeof icon === 'string' && icon.trim() ? icon.trim() : 'database';
    const containerSize = Math.max(compact ? 44 : 56, resolvedIconSize + 16);
    const surfaceClass = SURFACE_CLASSES[surface] || SURFACE_CLASSES.plain;
    const isTintedCard = iconCardVariant === 'tinted';

    let iconContent;
    if (useImage) {
        iconContent = (
            <img
                src={trimmedImage}
                alt={iconImageAlt}
                aria-hidden={iconImageAlt ? undefined : true}
                loading="lazy"
                draggable="false"
                onError={() => setImgError(true)}
                className={cn(
                    'block shrink-0',
                    iconImageFit === 'cover' ? 'rounded-lg object-cover' : 'object-contain',
                )}
                style={{ width: resolvedIconSize, height: resolvedIconSize }}
            />
        );
    } else if (iconIsElement) {
        iconContent = cloneElement(icon, {
            size: resolvedIconSize,
            'aria-hidden': true,
            style: { color: iconColor, ...(icon.props?.style || {}) },
        });
    } else if (IconComponent) {
        iconContent = <IconComponent size={resolvedIconSize} color={iconColor} aria-hidden="true" />;
    } else {
        iconContent = (
            <Icon
                name={iconName}
                size={resolvedIconSize}
                fill={iconColor}
                style={{ color: iconColor }}
                aria-hidden="true"
            />
        );
    }

    const iconCardStyle = isTintedCard
        ? {
            width: containerSize,
            height: containerSize,
            color: iconColor,
            backgroundColor: `color-mix(in srgb, ${iconColor} 12%, transparent)`,
            borderColor: `color-mix(in srgb, ${iconColor} 28%, transparent)`,
        }
        : {
            width: containerSize,
            height: containerSize,
            color: iconColor,
        };

    return (
        <section
            {...props}
            className={cn(
                'flex w-full flex-col',
                leftAligned ? 'items-start text-left' : 'items-center text-center',
                compact ? 'gap-2.5 px-4 py-7' : 'gap-3 px-5 py-10 sm:px-8 sm:py-14',
                surfaceClass,
                className,
            )}
            aria-label={typeof title === 'string' ? title : 'Status data kosong'}
        >
            {showIcon && (
                showIconCard ? (
                    <div
                        className={cn(
                            'flex shrink-0 items-center justify-center border',
                            !isTintedCard && 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900',
                            compact ? 'rounded-xl' : 'rounded-2xl',
                            iconClassName,
                        )}
                        style={iconCardStyle}
                    >
                        {iconContent}
                    </div>
                ) : (
                    <div className={cn('flex shrink-0 items-center justify-center', iconClassName)} style={{ color: iconColor }}>
                        {iconContent}
                    </div>
                )
            )}

            <div className="w-full max-w-lg">
                <h3 className={cn('text-sm font-semibold text-slate-900 dark:text-slate-100 sm:text-base', titleClassName)}>
                    {title}
                </h3>
                {description && (
                    <p className={cn('mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400', descriptionClassName)}>
                        {description}
                    </p>
                )}
            </div>

            {(action || secondaryAction) && (
                <div className={cn('mt-1.5 flex flex-wrap items-center gap-2.5', leftAligned ? 'justify-start' : 'justify-center')}>
                    {action}
                    {secondaryAction}
                </div>
            )}
        </section>
    );
}
