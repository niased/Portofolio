import React, { useCallback } from 'react';
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
} from './Modal';
import Button from '@/components/gabungan/dasar/Button';
import Icon from '@/components/gabungan/dasar/Icon';
import { cn } from '@/lib/utils';
import { getModalFooterButtonProps } from './ModalLogic';

const CONFIRM_PRESETS = {
    default: { color: 'auto', confirmVariant: 'filled', confirmColor: 'auto' },
    danger: { color: 'red', confirmVariant: '3d', confirmColor: 'red' },
    warning: { color: 'amber', confirmVariant: 'filled', confirmColor: 'amber' },
    success: { color: 'green', confirmVariant: 'filled', confirmColor: 'green' },
};

/**
 * ConfirmModal
 * Dialog konfirmasi ringkas di atas fondasi Modal terbaru.
 * Mendukung size angka (px) serta variant & color auto tema gelap/terang.
 */
export default function ConfirmModal({
    isOpen = false,
    onClose,
    onConfirm,
    title = 'Konfirmasi tindakan',
    description = 'Apakah kamu yakin ingin melanjutkan tindakan ini?',
    children,
    preset = 'default',
    confirmLabel = 'Ya, lanjutkan',
    cancelLabel = 'Batal',
    isProcessing = false,
    confirmVariant,
    confirmColor,
    confirmDisabled = false,
    cancelDisabled = false,
    size = 420,
    variant = 'auto',
    color,
    shape = 'default',
    radius = 16,
    placement = 'center',
    overlay = 'default',
    density = 'comfortable',
    layoutDivider = 'visible',
    showCloseButton = false,
    confirmClassName,
    cancelClassName,
    contentClassName,
    showCancel = true,
    preventCloseWhileProcessing = true,
    closeOnConfirm = true,
    onOpenAutoFocus,
    ...modalProps
}) {
    const safePreset = CONFIRM_PRESETS[preset] ?? CONFIRM_PRESETS.default;
    const resolvedColor = color ?? safePreset.color;
    const resolvedConfirmColor = confirmColor ?? safePreset.confirmColor;

    const cancelButtonProps = getModalFooterButtonProps({
        variant,
        color: resolvedColor,
        role: 'cancel',
    });
    const confirmButtonProps = getModalFooterButtonProps({
        variant,
        color: resolvedColor,
        role: 'primary',
        buttonVariant: confirmVariant ?? safePreset.confirmVariant,
        buttonColor: resolvedConfirmColor,
    });

    const handleOpenChange = useCallback((open) => {
        if (open) return;
        if (preventCloseWhileProcessing && isProcessing) return;
        onClose?.();
    }, [isProcessing, onClose, preventCloseWhileProcessing]);

    const handleConfirm = useCallback(async () => {
        if (!onConfirm || isProcessing || confirmDisabled) return;

        const result = await onConfirm();
        if (closeOnConfirm && result !== false) onClose?.();
    }, [onConfirm, isProcessing, confirmDisabled, closeOnConfirm, onClose]);

    return (
        <Modal open={isOpen} onOpenChange={handleOpenChange}>
            <ModalContent
                size={size}
                variant={variant}
                color={resolvedColor}
                shape={shape}
                radius={radius}
                placement={placement}
                overlay={overlay}
                density={density}
                layoutDivider={layoutDivider}
                className={cn('max-h-[min(85dvh,720px)]', contentClassName)}
                onOpenAutoFocus={onOpenAutoFocus}
                {...modalProps}
            >
                <ModalHeader
                    title={title}
                    description={description}
                    showCloseButton={showCloseButton}
                    onClose={onClose}
                    divider
                    className="shrink-0"
                />

                {children && (
                    <ModalBody className="min-h-0">
                        {children}
                    </ModalBody>
                )}

                <ModalFooter align="end" className="shrink-0">
                    {showCancel && (
                        <Button
                            type="button"
                            variant={cancelButtonProps.variant}
                            color={cancelButtonProps.color}
                            width="fit"
                            onClick={onClose}
                            disabled={cancelDisabled || (preventCloseWhileProcessing && isProcessing)}
                            style={cancelButtonProps.style}
                            className={cn('min-w-20', cancelButtonProps.className, cancelClassName)}
                        >
                            {cancelLabel}
                        </Button>
                    )}

                    <Button
                        type="button"
                        variant={confirmButtonProps.variant}
                        color={confirmButtonProps.color}
                        width="fit"
                        onClick={handleConfirm}
                        disabled={!onConfirm || confirmDisabled || isProcessing}
                        style={confirmButtonProps.style}
                        className={cn('min-w-28 gap-2', confirmButtonProps.className, confirmClassName)}
                    >
                        {isProcessing && (
                            <Icon
                                name="LoadingFour"
                                size={16}
                                color="currentColor"
                                className="animate-spin"
                                aria-hidden="true"
                            />
                        )}
                        <span>{isProcessing ? 'Memproses...' : confirmLabel}</span>
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export { ConfirmModal, CONFIRM_PRESETS };