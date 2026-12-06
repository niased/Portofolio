import { useCallback, useEffect, useMemo, useState } from "react";

const HEX_SHORT = /^#?([0-9a-f]{3})$/i;
const HEX_FULL = /^#?([0-9a-f]{6})$/i;

export function normalizeHex(input, fallback = "#D0021B") {
    if (typeof input !== "string") return fallback;
    const value = input.trim();
    const short = value.match(HEX_SHORT);
    if (short) return `#${short[1].split("").map(char => char + char).join("")}`.toUpperCase();
    const full = value.match(HEX_FULL);
    if (full) return `#${full[1]}`.toUpperCase();
    return fallback;
}

export function isValidHex(input) {
    if (typeof input !== "string") return false;
    const value = input.trim();
    return HEX_SHORT.test(value) || HEX_FULL.test(value);
}

export function hexToRgb(hex) {
    const normalized = normalizeHex(hex);
    const value = normalized.slice(1);
    return {
        r: parseInt(value.slice(0, 2), 16),
        g: parseInt(value.slice(2, 4), 16),
        b: parseInt(value.slice(4, 6), 16),
    };
}

export function rgbToHex(r, g, b) {
    const toHex = value => Math.round(Math.max(0, Math.min(255, Number(value) || 0))).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hsvToRgb(h, s, v) {
    const hue = ((Number(h) % 360) + 360) % 360;
    const saturation = Math.max(0, Math.min(1, Number(s) || 0));
    const value = Math.max(0, Math.min(1, Number(v) || 0));
    const chroma = value * saturation;
    const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = value - chroma;
    let rgb;
    if (hue < 60) rgb = [chroma, x, 0];
    else if (hue < 120) rgb = [x, chroma, 0];
    else if (hue < 180) rgb = [0, chroma, x];
    else if (hue < 240) rgb = [0, x, chroma];
    else if (hue < 300) rgb = [x, 0, chroma];
    else rgb = [chroma, 0, x];
    return { r: Math.round((rgb[0] + m) * 255), g: Math.round((rgb[1] + m) * 255), b: Math.round((rgb[2] + m) * 255) };
}

export function rgbToHsv(r, g, b) {
    const red = Math.max(0, Math.min(255, Number(r) || 0)) / 255;
    const green = Math.max(0, Math.min(255, Number(g) || 0)) / 255;
    const blue = Math.max(0, Math.min(255, Number(b) || 0)) / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const delta = max - min;
    let h = 0;
    if (delta !== 0) {
        if (max === red) h = 60 * (((green - blue) / delta) % 6);
        else if (max === green) h = 60 * ((blue - red) / delta + 2);
        else h = 60 * ((red - green) / delta + 4);
    }
    if (h < 0) h += 360;
    return { h, s: max === 0 ? 0 : delta / max, v: max };
}

export function useColorPickerLogic(value = "#D0021B", onChange) {
    const normalizedValue = normalizeHex(value);
    const [hsv, setHsv] = useState(() => rgbToHsv(...Object.values(hexToRgb(normalizedValue))));
    const [hexInput, setHexInput] = useState(normalizedValue);
    const [invalid, setInvalid] = useState(false);

    useEffect(() => {
        const next = normalizeHex(value);
        const rgb = hexToRgb(next);
        setHsv(rgbToHsv(rgb.r, rgb.g, rgb.b));
        setHexInput(next);
        setInvalid(false);
    }, [value]);

    const color = useMemo(() => {
        const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
        return rgbToHex(rgb.r, rgb.g, rgb.b);
    }, [hsv]);

    const commitHsv = useCallback((next) => {
        setHsv(current => ({ ...current, ...next }));
        const merged = { ...hsv, ...next };
        const rgb = hsvToRgb(merged.h, merged.s, merged.v);
        const nextHex = rgbToHex(rgb.r, rgb.g, rgb.b);
        setHexInput(nextHex);
        setInvalid(false);
        onChange?.(nextHex);
    }, [hsv, onChange]);

    const setHue = useCallback(h => commitHsv({ h: Number(h) }), [commitHsv]);
    const setSpectrum = useCallback((s, v) => commitHsv({ s, v }), [commitHsv]);

    const handleHexChange = useCallback((nextInput) => {
        setHexInput(nextInput);
        if (!isValidHex(nextInput)) {
            setInvalid(nextInput.trim().length > 0);
            return;
        }
        const nextHex = normalizeHex(nextInput);
        const rgb = hexToRgb(nextHex);
        setHsv(rgbToHsv(rgb.r, rgb.g, rgb.b));
        setHexInput(nextHex);
        setInvalid(false);
        onChange?.(nextHex);
    }, [onChange]);

    const rgb = useMemo(() => hexToRgb(color), [color]);
    return { color, hsv, rgb, hexInput, invalid, setHue, setSpectrum, handleHexChange };
}
