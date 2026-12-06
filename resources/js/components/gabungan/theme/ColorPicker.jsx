import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Slider from "../inputs/Slider";
import { isValidHex, normalizeHex, useColorPickerLogic } from "./ColorPickerLogic";

const HUE_GRADIENT =
    "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)";

/**
 * Minimal reusable color picker:
 * - saturation / brightness spectrum
 * - hue slider (using universal Slider component)
 * - compact HEX field
 * Emits normalized HEX values through onChange.
 */
export default function ColorPicker({
    value = "#D0021B",
    onChange,
    label = "Color",
    disabled = false,
    className = "",
}) {
    const { color, hsv, setHue, setSpectrum, handleHexChange } = useColorPickerLogic(value, onChange);
    const [hexDraft, setHexDraft] = useState(normalizeHex(value).slice(1));
    const [hexInvalid, setHexInvalid] = useState(false);

    useEffect(() => {
        setHexDraft(color.replace(/^#/, "").toUpperCase());
        setHexInvalid(false);
    }, [color]);

    const updateFromPointer = useCallback((event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const saturation = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const brightness = 1 - Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        setSpectrum(saturation, brightness);
    }, [setSpectrum]);

    const onSpectrumPointerDown = (event) => {
        if (disabled) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        updateFromPointer(event);
    };

    const onSpectrumPointerMove = (event) => {
        if (disabled || event.buttons !== 1) return;
        updateFromPointer(event);
    };

    const handleDraftChange = (nextValue) => {
        const cleaned = nextValue.replace(/[^0-9a-f]/gi, "").slice(0, 6).toUpperCase();
        setHexDraft(cleaned);
        setHexInvalid(false);
        if (cleaned.length === 6 && isValidHex(cleaned)) handleHexChange(`#${cleaned}`);
    };

    const commitDraft = () => {
        if (isValidHex(hexDraft)) {
            const nextColor = normalizeHex(hexDraft);
            setHexDraft(nextColor.slice(1));
            setHexInvalid(false);
            handleHexChange(nextColor);
            return;
        }
        setHexInvalid(true);
        setHexDraft(color.slice(1));
    };

    const roundedHue = Math.round(hsv.h);
    const activeHueColor = `hsl(${roundedHue}, 100%, 50%)`;

    return (
        <div className={`w-full min-w-0 space-y-3 ${className}`}>
            {label ? <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span> : null}

            <div
                role="application"
                aria-label="Color spectrum"
                onPointerDown={onSpectrumPointerDown}
                onPointerMove={onSpectrumPointerMove}
                className={`relative h-[180px] select-none touch-none overflow-hidden rounded-[12px] bg-black ${disabled ? "cursor-not-allowed opacity-60" : "cursor-crosshair"}`}
                style={{
                    backgroundImage: `linear-gradient(to top, #000000, rgba(0, 0, 0, 0)), linear-gradient(to right, #ffffff, rgba(255, 255, 255, 0)), linear-gradient(0deg, ${activeHueColor}, ${activeHueColor})`,
                    transform: "translateZ(0)",
                }}
            >
                <span
                    className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-white shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
                    style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }}
                />
            </div>

            <div className="-mt-1.5">
                <style>{`
                    .color-picker-hue-track,
                    .color-picker-hue-track::before {
                        background: ${HUE_GRADIENT} !important;
                    }
                `}</style>
                <Slider
                    thumbProps={{ "aria-label": "Hue" }}
                    min={0}
                    max={359}
                    step={1}
                    value={roundedHue}
                    onChange={setHue}
                    disabled={disabled}
                    showValue={false}
                    showMinMax={false}
                    size={12}
                    thumbSize={22}
                    radius={999}
                    variant="unstyled"
                    color={activeHueColor}
                    className="space-y-0"
                    classNames={{
                        track: "color-picker-hue-track",
                    }}
                    styles={{
                        root: {
                            "--slider-track-bg": "transparent",
                        },
                        track: {
                            background: HUE_GRADIENT,
                        },
                        bar: {
                            display: "none",
                            backgroundColor: "transparent",
                            backgroundImage: "none",
                        },
                        thumb: {
                            backgroundColor: activeHueColor,
                            borderColor: "#ffffff",
                            borderWidth: 3,
                            borderStyle: "solid",
                            boxShadow: "0 1px 4px rgba(0, 0, 0, 0.4)",
                        },
                    }}
                />
            </div>

            <div className={`flex h-[44px] items-center gap-3 rounded-xl border bg-white px-2.5 dark:bg-neutral-950 ${hexInvalid ? "border-red-500" : "border-neutral-200 dark:border-white/15"}`}>
                <span
                    className="size-[28px] shrink-0 rounded-full border border-black/5 dark:border-white/10"
                    style={{ backgroundColor: color }}
                    aria-label={`Selected color ${color}`}
                />
                <span className="select-none text-base leading-none text-neutral-500 dark:text-neutral-400">#</span>
                <input
                    type="text"
                    value={hexDraft}
                    disabled={disabled}
                    onChange={event => handleDraftChange(event.target.value)}
                    onBlur={commitDraft}
                    placeholder="D0021B"
                    spellCheck={false}
                    aria-label="Kode warna"
                    aria-invalid={hexInvalid}
                    maxLength={6}
                    className="h-full min-w-0 flex-1 bg-transparent p-0 font-mono text-sm uppercase text-neutral-800 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed dark:text-neutral-100"
                />
            </div>
            {hexInvalid ? <p className="-mt-1.5 text-xs text-red-500">Masukkan 3 atau 6 digit kode warna.</p> : null}
        </div>
    );
}

export function ColorPickerControl({ label, value, onChange, fallback = "#D0021B" }) {
    const [open, setOpen] = useState(false);
    const [popupPosition, setPopupPosition] = useState(null);
    const wrapperRef = useRef(null);
    const popupRef = useRef(null);
    const selectedColor = value || fallback;

    useEffect(() => {
        if (!open) return undefined;

        const handlePointerDown = (event) => {
            const target = event.target;
            const clickedAnchor = wrapperRef.current?.contains(target);
            const clickedPopup = popupRef.current?.contains(target);
            if (!clickedAnchor && !clickedPopup) setOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") setOpen(false);
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    // Render the popup in document.body so scroll panels and overflow-hidden ancestors cannot clip it.
    useEffect(() => {
        if (!open || typeof document === "undefined") return undefined;

        const updatePopupPosition = () => {
            const anchor = wrapperRef.current;
            const popup = popupRef.current;
            if (!anchor || !popup) return;

            const anchorRect = anchor.getBoundingClientRect();
            const popupRect = popup.getBoundingClientRect();
            const viewportPadding = 8;
            const viewportTop = viewportPadding;
            const viewportBottom = window.innerHeight - viewportPadding;
            const footer = document.querySelector("footer");
            const footerRect = footer?.getBoundingClientRect();
            const footerIsBelowAnchor = footerRect
                && footerRect.top > anchorRect.top
                && footerRect.top < viewportBottom;
            const bottomBoundary = footerIsBelowAnchor
                ? Math.max(viewportTop + 80, Math.min(viewportBottom, footerRect.top - viewportPadding))
                : viewportBottom;
            const popupWidth = Math.min(
                popupRect.width || 320,
                window.innerWidth - viewportPadding * 2
            );
            const left = Math.max(
                viewportPadding,
                Math.min(anchorRect.right - popupWidth, window.innerWidth - popupWidth - viewportPadding)
            );
            const gap = 8;
            const popupHeight = popup.offsetHeight || popupRect.height || 300;
            const availableBelow = Math.max(0, bottomBoundary - anchorRect.bottom - gap);
            const availableAbove = Math.max(0, anchorRect.top - viewportTop - gap);
            const fitsBelow = popupHeight <= availableBelow;
            const fitsAbove = popupHeight <= availableAbove;
            const placeAbove = !fitsBelow && (fitsAbove || availableAbove > availableBelow);
            const top = placeAbove
                ? Math.max(viewportTop, anchorRect.top - gap - popupHeight)
                : Math.max(viewportTop, Math.min(anchorRect.bottom + gap, bottomBoundary - popupHeight));

            setPopupPosition({ top, left, width: popupWidth, visibility: "visible" });
        };

        const frame = window.requestAnimationFrame(updatePopupPosition);
        window.addEventListener("resize", updatePopupPosition);
        window.addEventListener("scroll", updatePopupPosition, true);
        const resizeObserver = typeof ResizeObserver !== "undefined"
            ? new ResizeObserver(updatePopupPosition)
            : null;
        if (wrapperRef.current) resizeObserver?.observe(wrapperRef.current);
        if (popupRef.current) resizeObserver?.observe(popupRef.current);

        return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener("resize", updatePopupPosition);
            window.removeEventListener("scroll", updatePopupPosition, true);
            resizeObserver?.disconnect();
        };
    }, [open]);

    const togglePicker = () => {
        setPopupPosition(null);
        setOpen((current) => !current);
    };

    return (
        <div ref={wrapperRef} className="relative min-w-0 space-y-2">
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</span>
            <div className="flex min-h-12 items-center">
                <div className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white p-1 dark:border-white/15 dark:bg-neutral-950">
                    <button
                        type="button"
                        onClick={togglePicker}
                        aria-label={`Pilih warna ${label}`}
                        aria-expanded={open}
                        className="size-8 rounded-full border border-black/10 shadow-sm outline-none transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-neutral-400 dark:border-white/15"
                        style={{ backgroundColor: selectedColor }}
                    />
                    <button
                        type="button"
                        onClick={togglePicker}
                        aria-label={`Buka color picker ${label}`}
                        aria-expanded={open}
                        className="flex size-8 items-center justify-center rounded-full text-neutral-700 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-200 dark:hover:bg-white/10"
                    >
                        <svg viewBox="0 0 24 24" fill="none" className="size-[18px]" aria-hidden="true">
                            <path d="m14.2 6.1 3.7 3.7M4 20l4.2-1 10.9-10.9a2.62 2.62 0 0 0-3.7-3.7L4.5 15.3 4 20Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="m4.5 15.3 4.2 3.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                    </button>
                </div>
            </div>
            {open && typeof document !== "undefined" && createPortal(
                <div
                    ref={popupRef}
                    className="fixed z-[9999] w-[min(320px,calc(100vw-1rem))] overflow-visible rounded-2xl bg-white p-3.5 shadow-2xl dark:bg-neutral-950"
                    style={popupPosition || { top: 8, left: 8, visibility: "hidden" }}
                >
                    <ColorPicker value={selectedColor} onChange={onChange} label="" />
                </div>,
                document.body
            )}
        </div>
    );
}
