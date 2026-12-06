import React from 'react';
import { Loader } from '@mantine/core';
import loadingGif from '../../../../images/loading.gif';
import { cn } from '@/lib/utils';
// Sesuaikan path import CustomCard ini jika letak foldernya berbeda di project-mu
import CustomCard from '@/components/gabungan/dasar/CustomCard';

const FLOATING_POSITIONS = {
    'bottom-left': 'bottom-5 left-5',
    'bottom-right': 'bottom-5 right-5',
    'top-left': 'top-5 left-5',
    'top-right': 'top-5 right-5',
};

function normalizeHexColor(color, fallback = '#FFFFFF') {
    if (typeof color !== 'string') return fallback;
    const value = color.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(value)) return value;
    if (/^#[0-9a-fA-F]{3}$/.test(value)) {
        return `#${value.slice(1).split('').map((part) => part + part).join('')}`;
    }
    return fallback;
}

function hexToRgba(color, opacity) {
    const hex = normalizeHexColor(color);
    const alpha = Math.max(0, Math.min(100, Number(opacity) || 0)) / 100;
    const red = Number.parseInt(hex.slice(1, 3), 16);
    const green = Number.parseInt(hex.slice(3, 5), 16);
    const blue = Number.parseInt(hex.slice(5, 7), 16);
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function LoadingIndicator({ indicator, size, color, imageClassName }) {
    if (indicator === 'gif') {
        return (
            <img
                src={loadingGif}
                alt=""
                aria-hidden="true"
                className={cn('shrink-0 object-contain', imageClassName)}
                style={{ width: size, height: size }}
            />
        );
    }

    if (indicator === 'dots') {
        const dotSize = Math.max(4, Math.round(size * 0.16));
        return (
            <span className="inline-flex shrink-0 items-center justify-center gap-1" aria-hidden="true" style={{ height: size }}>
                {[0, 1, 2].map((index) => (
                    <span
                        key={index}
                        className="animate-bounce rounded-full"
                        style={{
                            width: dotSize,
                            height: dotSize,
                            backgroundColor: color,
                            animationDelay: `${index * 130}ms`,
                            animationDuration: '700ms',
                        }}
                    />
                ))}
            </span>
        );
    }

    if (indicator === 'bars') {
        const barWidth = Math.max(3, Math.round(size * 0.12));
        return (
            <span className="inline-flex shrink-0 items-center justify-center gap-1" aria-hidden="true" style={{ height: size }}>
                {[0, 1, 2].map((index) => (
                    <span
                        key={index}
                        className="animate-pulse rounded-full"
                        style={{
                            width: barWidth,
                            height: Math.max(10, Math.round(size * (index === 1 ? 0.72 : 0.46))),
                            backgroundColor: color,
                            animationDelay: `${index * 120}ms`,
                            animationDuration: '750ms',
                        }}
                    />
                ))}
            </span>
        );
    }

    return <Loader size={size} color={color} aria-hidden="true" />;
}

/**
 * Universal loading indicator.
 * display: inline | floating | overlay
 * indicator: spinner | gif | dots | bars
 * previewMode confines floating/overlay examples to their preview frame.
 */
export default function Loading({
    message = 'Memuat data...',
    display = 'floating',
    indicator = 'gif',
    size = 44,
    color = '#D0021B',
    messagePlacement = 'right',
    floatingPosition = 'bottom-left',
    overlayType,
    overlayColor = '#FFFFFF',
    overlayOpacity = 75,
    overlayImage = '',
    overlayImageFit = 'cover',
    previewMode = false,
    cardProps = {},
    className = '',
    overlayClassName = '',
    imageClassName = '',
    role = 'status',
    ...props
}) {
    const isOverlay = display === 'overlay';
    const isFloating = display === 'floating';
    const isStacked = messagePlacement === 'bottom';
    const safeSize = Math.max(12, Math.min(120, Number(size) || 44));
    const safeOverlayOpacity = Math.max(0, Math.min(100, Number(overlayOpacity) ?? 75));
    const trimmedOverlayImage = typeof overlayImage === 'string' ? overlayImage.trim() : '';
    const isImageOverlay = overlayType === 'image' || (overlayType !== 'color' && Boolean(trimmedOverlayImage));
    const hasValidOverlayImage = isImageOverlay && Boolean(trimmedOverlayImage);
    const safeOverlayImageFit = ['cover', 'contain', 'fill'].includes(overlayImageFit) ? overlayImageFit : 'cover';

    const content = (
        <>
            <LoadingIndicator
                indicator={indicator}
                size={safeSize}
                color={color}
                imageClassName={imageClassName}
            />
            {message && <span className="min-w-0 break-words">{message}</span>}
        </>
    );

    if (isFloating) {
        const {
            className: customCardClassName,
            contentClassName: customContentClassName,
            ...restCardProps
        } = cardProps;

        return (
            <CustomCard
                variant="default"
                radius={12}
                padding="px-3.5 py-2.5"
                gap="sm"
                {...restCardProps}
                {...props}
                role={role}
                aria-live="polite"
                aria-busy="true"
                aria-label={message || 'Memuat data'}
                className={cn(
                    previewMode ? 'absolute z-40' : 'fixed z-[100]',
                    FLOATING_POSITIONS[floatingPosition] || FLOATING_POSITIONS['bottom-left'],
                    'w-fit max-w-[calc(100vw-2.5rem)] text-sm font-medium',
                    className,
                    customCardClassName,
                )}
                contentClassName={cn(
                    'items-center',
                    isStacked ? 'flex-col text-center' : 'flex-row',
                    customContentClassName,
                )}
            >
                {content}
            </CustomCard>
        );
    }

    const displayClasses = isOverlay
        ? (previewMode ? 'absolute inset-0 isolate z-40 justify-center p-6' : 'fixed inset-0 isolate z-[10000] justify-center p-6')
        : 'relative w-fit max-w-full';

    const overlayStyle = isOverlay && !hasValidOverlayImage
        ? { backgroundColor: hexToRgba(overlayColor, safeOverlayOpacity) }
        : undefined;

    return (
        <div
            {...props}
            role={role}
            aria-live="polite"
            aria-busy="true"
            aria-label={message || 'Memuat data'}
            className={cn(
                'flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200',
                isStacked && 'flex-col text-center',
                displayClasses,
                className,
                isOverlay && overlayClassName,
            )}
            style={{ ...props.style, ...overlayStyle }}
        >
            {isOverlay && hasValidOverlayImage && (
                <img
                    src={trimmedOverlayImage}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10 h-full w-full select-none"
                    style={{
                        objectFit: safeOverlayImageFit,
                        opacity: safeOverlayOpacity / 100,
                    }}
                />
            )}
            {content}
        </div>
    );
}
