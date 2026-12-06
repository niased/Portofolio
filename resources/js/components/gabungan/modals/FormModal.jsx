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
import { MODAL_SIZE_PRESETS, getModalFooterButtonProps } from './ModalLogic';

/**
 * FormModal
 * Wrapper modal khusus form di atas fondasi Modal terbaru.
 * Mendukung size angka (px) maupun maxWidth preset lama, serta variant/color auto.
 */
export default function FormModal({
    isOpen = false,
    onClose,
    title,
    description,
    children,
    onSubmit,
    submitLabel = 'Simpan',
    cancelLabel = 'Batal',
    isProcessing = false,
    maxWidth,
    size = 640,
    variant = 'auto',
    color = 'auto',
    shape = 'default',
    radius = 16,
    placement = 'center',
    density = 'comfortable',
    layoutDivider = 'visible',
    overlay = 'default',
    showFooter = true,
    showCancel = true,
    showCloseButton = false,
    headerExtra,
    onPaste,
    onSubmitCapture,
    submitDisabled = false,
    cancelDisabled = false,
    submitVariant = 'filled',
    submitColor = 'auto',
    submitClassName,
    cancelClassName,
    footer,
    headerActions,
    contentClassName,
    bodyClassName,
    footerClassName,
    formClassName,
    onOpenAutoFocus,
    closeOnSubmit = false,
    preventCloseWhileProcessing = true,
    submitType = 'submit',
    ...modalProps
}) {
    const legacyWidth = typeof maxWidth === 'string' ? maxWidth : '';
    const inferredLegacyPreset = Object.entries({
        xs: 'max-w-xs', sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl',
        '2xl': 'max-w-2xl', '3xl': 'max-w-3xl', '4xl': 'max-w-4xl', '5xl': 'max-w-5xl',
    }).find(([, token]) => legacyWidth.includes(token))?.[0];

    const resolvedSize = maxWidth !== undefined
        ? (typeof maxWidth === 'number'
            ? maxWidth
            : (MODAL_SIZE_PRESETS[maxWidth] ?? MODAL_SIZE_PRESETS[inferredLegacyPreset] ?? maxWidth))
        : size;

    const legacyWidthClass = typeof maxWidth === 'string' && !inferredLegacyPreset && !MODAL_SIZE_PRESETS[maxWidth] ? maxWidth : '';

    const cancelButtonProps = getModalFooterButtonProps({ variant, color, role: 'cancel' });
    const submitButtonProps = getModalFooterButtonProps({
        variant,
        color,
        role: 'primary',
        buttonVariant: submitVariant,
        buttonColor: submitColor,
    });

    const handleOpenChange = useCallback((open) => {
        if (open) return;
        if (preventCloseWhileProcessing && isProcessing) return;
        onClose?.();
    }, [isProcessing, onClose, preventCloseWhileProcessing]);

    const handleSubmit = useCallback(async (event) => {
        event?.preventDefault?.();
        if (!onSubmit || isProcessing || submitDisabled) return;

        const result = onSubmit(event);
        if (result && typeof result.then === 'function') {
            await result;
        }

        if (closeOnSubmit) onClose?.();
    }, [onSubmit, isProcessing, submitDisabled, closeOnSubmit, onClose]);

    return (
        <Modal open={isOpen} onOpenChange={handleOpenChange}>
            <ModalContent
                size={resolvedSize}
                variant={variant}
                color={color}
                shape={shape}
                radius={radius}
                placement={placement}
                density={density}
                layoutDivider={layoutDivider}
                overlay={overlay}
                className={cn('max-h-[min(85dvh,900px)]', legacyWidthClass, contentClassName)}
                onOpenAutoFocus={onOpenAutoFocus}
                {...modalProps}
            >
                <form
                    className={cn('flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden', formClassName)}
                    onSubmit={handleSubmit}
                    onSubmitCapture={onSubmitCapture}
                    onPaste={onPaste}
                >
                    {(title || description || headerExtra || headerActions || showCloseButton) && (
                        <ModalHeader
                            title={title}
                            description={description}
                            actions={headerActions ?? headerExtra}
                            showCloseButton={showCloseButton}
                            onClose={onClose}
                            className="shrink-0"
                        />
                    )}

                    <ModalBody scrollable className={cn('min-h-0 flex-1 overscroll-contain', bodyClassName)}>
                        {children}
                    </ModalBody>

                    {showFooter && (
                        <ModalFooter align="end" className={cn('shrink-0', footerClassName)}>
                            {footer}
                            {!footer && (
                                <>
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

                                    {onSubmit && (
                                        <Button
                                            type={submitType}
                                            variant={submitButtonProps.variant}
                                            color={submitButtonProps.color}
                                            width="fit"
                                            disabled={submitDisabled || isProcessing}
                                            style={submitButtonProps.style}
                                            className={cn('min-w-24 gap-2', submitButtonProps.className, submitClassName)}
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
                                            <span>{isProcessing ? 'Memproses...' : submitLabel}</span>
                                        </Button>
                                    )}
                                </>
                            )}
                        </ModalFooter>
                    )}
                </form>
            </ModalContent>
        </Modal>
    );
}

export { FormModal };