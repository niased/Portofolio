import React, { createContext, useCallback, useContext, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import { cn } from '@/lib/utils';

const DialogContext = createContext(null);

function Dialog({ open = false, onOpenChange, children, ...props }) {
    const close = useCallback(() => onOpenChange?.(false), [onOpenChange]);
    return (
        <DialogContext.Provider value={{ open, onOpenChange, close }}>
            <div data-slot="dialog-root" {...props}>{children}</div>
        </DialogContext.Provider>
    );
}

function DialogTrigger({ children, onClick, ...props }) {
    const context = useContext(DialogContext);
    return React.cloneElement(React.Children.only(children), {
        ...props,
        onClick: (event) => {
            onClick?.(event);
            if (!event.defaultPrevented) context?.onOpenChange?.(true);
        },
        'aria-haspopup': 'dialog',
        'aria-expanded': Boolean(context?.open),
    });
}

function DialogPortal({ children }) {
    return children;
}

function DialogClose({ asChild = false, children, onClick, ...props }) {
    const context = useContext(DialogContext);

    const handleClick = (event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context?.close?.();
    };

    if (asChild && React.isValidElement(children)) {
        return React.cloneElement(children, {
            ...props,
            onClick: (event) => {
                children.props?.onClick?.(event);
                handleClick(event);
            },
        });
    }

    return (
        <button type="button" {...props} onClick={handleClick}>
            {children ?? <Icon name="ph.x" size={20} color="red" />}
        </button>
    );
}

function DialogOverlay({ className, onClick, ...props }) {
    const context = useContext(DialogContext);
    if (!context?.open) return null;
    return (
        <div
            data-slot="dialog-overlay"
            className={cn('fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]', className)}
            onClick={(event) => {
                onClick?.(event);
                if (event.target === event.currentTarget) context.close?.();
            }}
            {...props}
        />
    );
}

function DialogContent({
    className,
    overlayClassName,
    children,
    onOpenAutoFocus,
    onEscapeKeyDown,
    onPointerDownOutside,
    ...props
}) {
    const context = useContext(DialogContext);
    const panelRef = useRef(null);
    const titleId = useId();

    useEffect(() => {
        if (!context?.open) return undefined;
        const previous = document.activeElement;
        const event = { preventDefault() { this.defaultPrevented = true; }, defaultPrevented: false };
        onOpenAutoFocus?.(event);
        if (!event.defaultPrevented) panelRef.current?.focus({ preventScroll: true });

        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                onEscapeKeyDown?.(e);
                if (!e.defaultPrevented) context.close?.();
            }
            if (e.key === 'Tab' && panelRef.current) {
                const focusable = panelRef.current.querySelectorAll(
                    'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
                );
                if (!focusable.length) {
                    e.preventDefault();
                    panelRef.current.focus();
                    return;
                }
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };

        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            if (previous && typeof previous.focus === 'function') previous.focus({ preventScroll: true });
        };
    }, [context?.open, context?.close, onOpenAutoFocus, onEscapeKeyDown]);

    if (!context?.open || typeof document === 'undefined') return null;

    return createPortal(
        <div data-slot="dialog-portal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                data-slot="dialog-overlay"
                className={cn('absolute inset-0 bg-black/40 backdrop-blur-[2px]', overlayClassName)}
                onMouseDown={(event) => {
                    if (event.target === event.currentTarget) {
                        onPointerDownOutside?.(event);
                        if (!event.defaultPrevented) context.close?.();
                    }
                }}
            />
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                data-slot="dialog-content"
                className={cn(
                    'relative z-10 max-h-[calc(100dvh-2rem)] overflow-auto rounded-xl bg-white text-slate-900 shadow-2xl outline-none dark:bg-slate-900 dark:text-slate-100',
                    className,
                )}
                {...props}
            >
                {React.Children.map(children, (child) =>
                    React.isValidElement(child) && child.type === DialogTitle
                        ? React.cloneElement(child, { id: titleId })
                        : child,
                )}
            </div>
        </div>,
        document.body,
    );
}

function DialogHeader({ className, ...props }) {
    return <div data-slot="dialog-header" className={cn('flex flex-col gap-2', className)} {...props} />;
}

function DialogFooter({ className, showCloseButton = false, children, ...props }) {
    const context = useContext(DialogContext);
    return (
        <div
            data-slot="dialog-footer"
            className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
            {...props}
        >
            {children}
            {showCloseButton && (
                <button
                    type="button"
                    onClick={() => context?.close?.()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition hover:bg-black/5 dark:hover:bg-white/10"
                >
                    <Icon name="close" size={16} color="auto" />
                    <Typography as="span" variant="small" color="auto">
                        Close
                    </Typography>
                </button>
            )}
        </div>
    );
}

function DialogTitle({ className, children, ...props }) {
    return (
        <Typography
            as="h2"
            variant="h4"
            weight="medium"
            color="auto"
            data-slot="dialog-title"
            className={cn('font-heading text-base leading-none', className)}
            {...props}
        >
            {children}
        </Typography>
    );
}

function DialogDescription({ className, children, ...props }) {
    return (
        <Typography
            as="p"
            variant="body"
            color="auto"
            data-slot="dialog-description"
            className={cn('text-sm opacity-75', className)}
            {...props}
        >
            {children}
        </Typography>
    );
}

export {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogOverlay,
    DialogPortal,
    DialogTitle,
    DialogTrigger,
};

export default Dialog;