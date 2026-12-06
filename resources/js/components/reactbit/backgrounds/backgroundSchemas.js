/**
 * Props reference for the React Bits backgrounds and custom image backgrounds included in this package.
 * Defaults match the source components currently in this folder.
 * Keep each background's props separate; not every background shares options.
 */
export const BACKGROUND_SCHEMAS = {
    image: {
        label: 'Image / Pattern',
        dependency: null,
        props: {
            src: { type: 'string', default: '' },
            fit: { type: 'select', default: 'cover', options: ['cover', 'contain', 'repeat', 'fill'] },
            position: { type: 'select', default: 'center', options: ['center', 'top', 'bottom', 'left', 'right'] },
            tileSize: { type: 'string', default: 'auto' },
            overlay: { type: 'string', default: '' },
            blur: { type: 'number', default: 0, min: 0, max: 32 },
        },
    },
    'flux-lines': {
        label: 'Flux Lines',
        dependency: null,
        props: {
            colors: { type: 'array', default: ['#ffffff', '#ffffff', '#ffffff'], control: 'colors' },
            speed: { type: 'number', default: 0.5, min: 0, max: 5 },
            scale: { type: 'number', default: 1.6, min: 0.05, max: 5 },
            turbulence: { type: 'number', default: 1, min: 0, max: 5 },
            fluidity: { type: 'number', default: 0.1, min: 0.001, max: 2 },
            rimWidth: { type: 'number', default: 0.2, min: 0.001, max: 1 },
            sharpness: { type: 'number', default: 2.5, min: 0.1, max: 10 },
            shimmer: { type: 'number', default: 1.5, min: 0, max: 5 },
            glow: { type: 'number', default: 2, min: 0, max: 5 },
            lineWidth: { type: 'number', default: 1, min: 0, max: 5 },
            flowDirection: { type: 'select', default: 'down', options: ['down', 'up', 'left', 'right'] },
            opacity: { type: 'number', default: 1, min: 0, max: 1 },
            mouseInteraction: { type: 'boolean', default: true },
            mouseStrength: { type: 'number', default: 1, min: 0, max: 5 },
            mouseRadius: { type: 'number', default: 0.35, min: 0.01, max: 2 },
            mouseDampening: { type: 'number', default: 0.15, min: 0, max: 1 },
            clickSwirl: { type: 'boolean', default: true }, intro: { type: 'boolean', default: true },
            lightMode: { type: 'boolean', default: false }, transparent: { type: 'boolean', default: true },
            backgroundColor: { type: 'color', default: undefined }, paused: { type: 'boolean', default: false },
            dpr: { type: 'number', default: undefined, min: 1, max: 3 }, mixBlendMode: { type: 'string', default: undefined },
        },
    },
    dither: {
        label: 'Dither',
        dependency: null,
        props: {
            waveSpeed: { type: 'number', default: 0.05, min: 0, max: 2 }, waveFrequency: { type: 'number', default: 3, min: 0, max: 20 },
            waveAmplitude: { type: 'number', default: 0.3, min: 0, max: 2 }, waveColor: { type: 'array', default: [0.5, 0.5, 0.5], control: 'rgb' },
            backgroundColor: { type: 'array', default: [0, 0, 0], control: 'rgb' }, colorNum: { type: 'number', default: 4, min: 2, max: 16 },
            pixelSize: { type: 'number', default: 2, min: 1, max: 32 }, disableAnimation: { type: 'boolean', default: false },
            enableMouseInteraction: { type: 'boolean', default: true }, mouseRadius: { type: 'number', default: 1, min: 0.001, max: 5 },
            ditherMode: { type: 'select', default: 'bayer', options: ['bayer', 'noise'] }, palette: { type: 'array', default: undefined, control: 'colors' },
            scale: { type: 'number', default: 1, min: 0.05, max: 5 }, contrast: { type: 'number', default: 1, min: 0, max: 3 },
            brightness: { type: 'number', default: 0, min: -1, max: 1 }, mouseEffect: { type: 'select', default: 'erase', options: ['erase', 'reveal', 'color'] },
            mouseStrength: { type: 'number', default: 1, min: 0, max: 5 }, trail: { type: 'number', default: 0.5, min: 0, max: 1 },
            clickRipple: { type: 'boolean', default: true }, intro: { type: 'boolean', default: true }, dpr: { type: 'number', default: undefined, min: 1, max: 3 },
        },
    },
    'dot-grid': {
        label: 'Dot Grid', dependency: null,
        props: {
            dotSize: { type: 'number', default: 5, min: 1, max: 30 }, gap: { type: 'number', default: 18, min: 1, max: 80 },
            baseColor: { type: 'color', default: '#3a3446' }, activeColor: { type: 'color', default: '#ffffff' },
            proximity: { type: 'number', default: 140, min: 0, max: 500 }, strength: { type: 'number', default: 1, min: 0, max: 5 },
            bounce: { type: 'number', default: 0.6, min: 0, max: 2 }, tension: { type: 'number', default: 0.4, min: 0, max: 2 },
            returnDuration: { type: 'number', default: 0.8, min: 0, max: 5 }, shockRadius: { type: 'number', default: 320, min: 0, max: 1000 },
            shockStrength: { type: 'number', default: 5, min: 0, max: 20 }, swell: { type: 'number', default: 0.8, min: 0, max: 3 },
            stretch: { type: 'number', default: 0.5, min: 0, max: 3 }, glow: { type: 'number', default: 0.5, min: 0, max: 5 },
            shape: { type: 'select', default: 'circle', options: ['circle', 'square'] }, fade: { type: 'number', default: 0, min: 0, max: 1 },
            opacity: { type: 'number', default: 1, min: 0, max: 1 }, intro: { type: 'boolean', default: true }, mouseInteraction: { type: 'boolean', default: true },
            clickShock: { type: 'boolean', default: true }, paused: { type: 'boolean', default: false }, dpr: { type: 'number', default: undefined, min: 1, max: 3 },
        },
    },
    'floating-lines': {
        label: 'Floating Lines', dependency: null,
        props: {
            linesGradient: { type: 'array', default: ['#e945f5', '#ffffff'], control: 'colors' },
            enabledWaves: { type: 'array', default: ['top', 'middle', 'bottom'], control: 'multi-select', options: ['top', 'middle', 'bottom'] },
            lineCount: { type: 'number', default: 10, min: 0, max: 40 }, lineDistance: { type: 'number', default: 6, min: 0, max: 30 },
            topWavePosition: { type: 'object', default: undefined }, middleWavePosition: { type: 'object', default: undefined }, bottomWavePosition: { type: 'object', default: undefined },
            animationSpeed: { type: 'number', default: 1, min: 0, max: 5 }, amplitude: { type: 'number', default: 1, min: 0, max: 5 },
            lineWidth: { type: 'number', default: 1, min: 0.1, max: 5 }, lineStyle: { type: 'select', default: 'solid', options: ['solid', 'dashed', 'dotted'] },
            glow: { type: 'number', default: 1, min: 0, max: 5 }, brightness: { type: 'number', default: 1, min: 0, max: 3 },
            depthOfField: { type: 'number', default: 0.5, min: 0, max: 1 }, edgeFade: { type: 'number', default: 0, min: 0, max: 1 },
            interactive: { type: 'boolean', default: true }, bendRadius: { type: 'number', default: 5, min: 0, max: 20 },
            bendStrength: { type: 'number', default: -0.5, min: -3, max: 3 }, mouseDamping: { type: 'number', default: 0.05, min: 0, max: 1 },
            parallax: { type: 'boolean', default: true }, parallaxStrength: { type: 'number', default: 0.2, min: 0, max: 2 },
            clickSwirl: { type: 'boolean', default: true }, intro: { type: 'boolean', default: true }, mixBlendMode: { type: 'string', default: 'screen' },
            backgroundColor: { type: 'color', default: undefined }, lightMode: { type: 'boolean', default: false }, opacity: { type: 'number', default: 1, min: 0, max: 1 },
            dpr: { type: 'number', default: undefined, min: 1, max: 3 },
        },
    },
};

export default BACKGROUND_SCHEMAS;
