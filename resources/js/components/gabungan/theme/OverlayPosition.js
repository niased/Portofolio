// OverlayPosition.js
// Shared helper untuk menempatkan komponen (Button, CustomCard, dll.)
// secara responsif terhadap kotak pembungkus terdekatnya (Container, Section, atau parent relative).

export const OVERLAY_POSITIONS = [
    'none',
    'top-left',
    'top-center',
    'top-right',
    'center-left',
    'center',
    'center-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
];

const POSITION_ALIASES = {
    'atas-kiri': 'top-left',
    'kiri-atas': 'top-left',
    'atas': 'top-center',
    'atas-tengah': 'top-center',
    'tengah-atas': 'top-center',
    'atas-kanan': 'top-right',
    'kanan-atas': 'top-right',
    'kiri': 'center-left',
    'tengah-kiri': 'center-left',
    'kiri-tengah': 'center-left',
    'tengah': 'center',
    'kanan': 'center-right',
    'tengah-kanan': 'center-right',
    'kanan-tengah': 'center-right',
    'bawah-kiri': 'bottom-left',
    'kiri-bawah': 'bottom-left',
    'bawah': 'bottom-center',
    'bawah-tengah': 'bottom-center',
    'tengah-bawah': 'bottom-center',
    'bawah-kanan': 'bottom-right',
    'kanan-bawah': 'bottom-right',
};

export function normalizeOverlayPosition(position) {
    if (!position || typeof position !== 'string') return 'none';
    const key = position.trim().toLowerCase().replace(/[_\s]+/g, '-');
    if (OVERLAY_POSITIONS.includes(key)) return key;
    return POSITION_ALIASES[key] || 'none';
}

export function resolveOverlayPlacement({
    overlay,
    overlayPosition = 'none',
    overlayOffset = 16,
    shiftX = 0,
    shiftY = 0,
}) {
    const config = typeof overlay === 'object' && overlay !== null
        ? overlay
        : (typeof overlay === 'string' ? { position: overlay } : {});

    const rawPos = config.position ?? config.align ?? overlayPosition;
    const normalized = normalizeOverlayPosition(rawPos);
    const enabled = overlay !== false && normalized !== 'none';

    if (!enabled) {
        return { enabled: false };
    }

    const rawOffset = config.offset ?? overlayOffset;
    const offsetX = typeof rawOffset === 'object' && rawOffset !== null
        ? (Number(rawOffset.x) || 0)
        : (Number(rawOffset) || 0);
    const offsetY = typeof rawOffset === 'object' && rawOffset !== null
        ? (Number(rawOffset.y) || 0)
        : (Number(rawOffset) || 0);

    const style = {
        position: 'absolute',
    };

    let anchorX = '0px';
    let anchorY = '0px';

    // Sumbu Vertikal
    if (normalized.startsWith('top-')) {
        style.top = `${offsetY}px`;
    } else if (normalized.startsWith('bottom-')) {
        style.bottom = `${offsetY}px`;
    } else {
        style.top = '50%';
        anchorY = '-50%';
    }

    // Sumbu Horizontal
    if (normalized.endsWith('-left')) {
        style.left = `${offsetX}px`;
    } else if (normalized.endsWith('-right')) {
        style.right = `${offsetX}px`;
    } else {
        style.left = '50%';
        anchorX = '-50%';
    }

    const tx = shiftX ? `calc(${anchorX} + ${shiftX}px)` : anchorX;
    const ty = shiftY ? `calc(${anchorY} + ${shiftY}px)` : anchorY;

    return {
        enabled: true,
        position: normalized,
        style,
        translateTransform: `translate3d(${tx}, ${ty}, 0)`,
    };
}
