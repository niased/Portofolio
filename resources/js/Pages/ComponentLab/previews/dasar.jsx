import { useState } from "react";
import Badge from "@/components/gabungan/dasar/Badge";
import Button from "@/components/gabungan/dasar/Button";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Icon from "@/components/gabungan/dasar/Icon";
import Tooltip, { TooltipGroup } from "@/components/gabungan/dasar/Tooltip";
import Typography from "@/components/gabungan/dasar/Typography";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    ModalSection,
    ModalPanel,
    ModalGridItem,
    ModalStyleContext,
} from "@/components/gabungan/modals/Modal";
import FormModal from "@/components/gabungan/modals/FormModal";
import ConfirmModal from "@/components/gabungan/modals/ConfirmModal";
import { getModalFooterButtonProps } from "@/components/gabungan/modals/ModalLogic";
import { normalizeVariantName, normalizeThreeDSides, getThreeDClasses, getVariantColorStyle } from "@/components/gabungan/theme/Style";
import { resolveIconRenderMode } from "@/Pages/ComponentLab/controls/ComponentLabDasarLogic";
import { getBackgroundSchema } from "@/components/reactbit/backgrounds/BackgroundRegistry";
import { getAnimationSchema } from "@/components/reactbit/animasi/AnimationRegistry";

function resolveThreeDPreviewOverride({ variant, color, threeDSides, threeDDepth, effect, borderEnabled }) {
    const normalized = normalizeVariantName(variant, "auto");
    if (normalized !== "3d") return { className: "", style: {} };

    const sides = normalizeThreeDSides(threeDSides);
    const depth = Number(threeDDepth ?? 4) || 4;
    const rawColor = (color || "auto").trim();
    const effectiveColor = rawColor === "default" ? "#1e293b" : rawColor;

    const { className } = getThreeDClasses(rawColor, sides, depth, false);
    const variantStyle = getVariantColorStyle({
        variant: "3d",
        color: effectiveColor,
        threeDSides: sides,
        threeDDepth: depth,
        threeDBevel: false,
    });

    // Let base filled surface handle adaptive light/dark text contrast unless explicit light/dark color needs override
    const resolvedStyle = { ...variantStyle };
    if (rawColor.toLowerCase() === "auto" || rawColor.toLowerCase() === "theme") {
        delete resolvedStyle.color;
    }

    // Keep user's custom border or shadow effect intact if explicitly enabled
    if (borderEnabled) {
        delete resolvedStyle.borderColor;
    }
    if (effect && effect !== "none") {
        delete resolvedStyle.boxShadow;
    }

    return { className, style: resolvedStyle };
}

function resolveBackgroundProps(background, values = {}) {
    const schema = getBackgroundSchema(background);
    if (!schema?.props || !values || typeof values !== "object") return {};

    return Object.fromEntries(Object.entries(values).flatMap(([name, value]) => {
        const config = schema.props[name];
        if (!config || value === undefined || value === null || value === "") return [];

        if ((config.type === "object" || config.type === "array") && typeof value === "string") {
            try {
                return [[name, JSON.parse(value)]];
            } catch {
                return [];
            }
        }
        return [[name, value]];
    }));
}

function resolveAnimationProps(animation, values = {}) {
    const schema = getAnimationSchema(animation);
    if (!schema?.props || !values || typeof values !== "object") return {};

    return Object.fromEntries(Object.entries(values).flatMap(([name, value]) => {
        const config = schema.props[name];
        if (!config || value === undefined || value === null || value === "") return [];

        if ((config.type === "object" || config.type === "array") && typeof value === "string") {
            try {
                return [[name, JSON.parse(value)]];
            } catch {
                return [];
            }
        }
        return [[name, value]];
    }));
}

const layerComparisonConfig = {
    behind: { zIndex: 0, label: "z-index: 0" },
    below: { zIndex: 10, label: "z-index: 10" },
    above: { zIndex: 20, label: "z-index: 20" },
    front: { zIndex: 40, label: "z-index: 40" },
};

function LayerComparisonObject({ layer }) {
    const comparison = layerComparisonConfig[layer];
    if (!comparison) return null;

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 flex h-12 w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-xl border border-amber-400/80 bg-amber-200/90 px-3 text-center text-[10px] font-semibold text-neutral-900 shadow-lg"
            style={{ left: "calc(50% + 24px)", zIndex: comparison.zIndex }}
        >
            <span>COMPARE OBJECT</span>
            <span className="font-mono text-[9px] font-medium opacity-70">{comparison.label}</span>
        </div>
    );
}

export default function DasarPreview({ name, settings }) {
    const colorClass = "text-neutral-500 dark:text-neutral-400";
    const [badgeDismissed, setBadgeDismissed] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalProcessing, setModalProcessing] = useState(false);
    const [modalProjectName, setModalProjectName] = useState("Dashboard Monitoring");
    const [modalProjectNote, setModalProjectNote] = useState("Sinkronisasi komponen dasar dengan tema otomatis.");

    switch (name) {
        case "Button": {
            const buttonLayer = settings.buttonLayer || "normal";
            const resolvedButtonColor = (settings.buttonColor ?? "").trim() || "auto";
            const resolvedVariant = normalizeVariantName(settings.buttonVariant, "auto");
            const threeDOverride = resolveThreeDPreviewOverride({
                variant: resolvedVariant,
                color: resolvedButtonColor,
                threeDSides: settings.buttonThreeDSides,
                threeDDepth: settings.buttonThreeDDepth,
                effect: settings.buttonEffect,
                borderEnabled: settings.buttonBorderEnabled,
            });

            return (
                <div className="relative isolate flex w-full items-center justify-center overflow-visible py-12">
                    <LayerComparisonObject layer={buttonLayer} />
                    <Button
                        type="button"
                        variant={resolvedVariant === "3d" ? "filled" : resolvedVariant}
                        threeDSides={normalizeThreeDSides(settings.buttonThreeDSides)}
                        threeDDepth={settings.buttonThreeDDepth ?? 4}
                        bg={settings.buttonBg || "none"}
                        bgProps={resolveBackgroundProps(settings.buttonBg || "none", settings.buttonBgProps || {})}
                        bgOpacity={settings.buttonBgOpacity ?? 0.8}
                        anim={settings.buttonAnim || "none"}
                        animProps={resolveAnimationProps(settings.buttonAnim || "none", settings.buttonAnimProps || {})}
                        animOpacity={settings.buttonAnimOpacity ?? 1}
                        effect={settings.buttonEffect}
                        effectColor={settings.buttonEffectColor || undefined}
                        effectOpacity={settings.buttonEffectOpacity}
                        effectOffsetX={settings.buttonEffectOffsetX}
                        effectOffsetY={settings.buttonEffectOffsetY}
                        effectBlur={settings.buttonEffectBlur}
                        effectSpread={settings.buttonEffectSpread}
                        color={resolvedButtonColor}
                        gradient={resolvedVariant === "gradient"}
                        gradientDirection={settings.buttonGradientDirection}
                        size={settings.buttonSize}
                        shape={settings.buttonShape}
                        radius={settings.buttonRadius}
                        borderEnabled={settings.buttonBorderEnabled}
                        borderColor={settings.buttonBorderColor}
                        borderWidth={settings.buttonBorderWidth}
                        borderStyle={settings.buttonBorderStyle}
                        flipHorizontal={settings.buttonFlipHorizontal}
                        flipVertical={settings.buttonFlipVertical}
                        width={settings.buttonWidth}
                        layer={buttonLayer}
                        attached={settings.buttonAttached}
                        hover={settings.buttonHover}
                        selected={settings.buttonSelected}
                        disabled={settings.buttonDisabled}
                        loading={settings.buttonLoading}
                        loadingLabel={settings.buttonLoadingLabel || "Loading"}
                        className={threeDOverride.className}
                        style={threeDOverride.style}
                        cornerFrame={settings.buttonCornerFrame ? {
                            enabled: true,
                            style: settings.buttonFrameStyle,
                            line: settings.buttonFrameLine,
                            positions: settings.buttonFramePositions,
                            marker: settings.buttonFrameMarker,
                            icon: settings.buttonFrameMarker === "icon" ? "star" : settings.buttonFrameIcon,
                            color: settings.buttonFrameColor,
                            size: settings.buttonFrameSize,
                            thickness: settings.buttonFrameThickness,
                            offset: settings.buttonFrameOffset,
                            lineLength: settings.buttonFrameLineLength,
                        } : false}
                    >
                        {settings.buttonLabel || "Button label"}
                    </Button>
                </div>
            );
        }

        case "CustomCard": {
            const cardLayer = settings.cardLayer || "normal";
            const resolvedCardColor = (settings.cardColor ?? "").trim() || "auto";
            const resolvedVariant = normalizeVariantName(settings.cardVariant, "auto");
            const threeDOverride = resolveThreeDPreviewOverride({
                variant: resolvedVariant,
                color: resolvedCardColor,
                threeDSides: settings.cardThreeDSides,
                threeDDepth: settings.cardThreeDDepth,
                effect: settings.cardEffect,
                borderEnabled: settings.cardBorderEnabled,
            });
            const cardWrapperZIndex = {
                behind: -1,
                below: 0,
                normal: 10,
                above: 30,
                front: 50,
            }[cardLayer] ?? 10;

            return (
                <div className="relative isolate flex w-full items-center justify-center overflow-visible py-8">
                    <LayerComparisonObject layer={cardLayer} />
                    <div className="relative flex w-full max-w-sm justify-center" style={{ zIndex: cardWrapperZIndex }}>
                        <CustomCard
                            variant={resolvedVariant === "3d" ? "filled" : resolvedVariant}
                            threeDSides={normalizeThreeDSides(settings.cardThreeDSides)}
                            threeDDepth={settings.cardThreeDDepth ?? 4}
                            bg={settings.cardBg || "none"}
                            bgProps={resolveBackgroundProps(settings.cardBg || "none", settings.cardBgProps || {})}
                            bgOpacity={settings.cardBgOpacity ?? 0.8}
                            anim={settings.cardAnim || "none"}
                            animProps={resolveAnimationProps(settings.cardAnim || "none", settings.cardAnimProps || {})}
                            animOpacity={settings.cardAnimOpacity ?? 1}
                            effect={settings.cardEffect}
                            effectColor={settings.cardEffectColor || undefined}
                            effectOpacity={settings.cardEffectOpacity}
                            effectOffsetX={settings.cardEffectOffsetX}
                            effectOffsetY={settings.cardEffectOffsetY}
                            effectBlur={settings.cardEffectBlur}
                            effectSpread={settings.cardEffectSpread}
                            color={resolvedCardColor}
                            gradientDirection={settings.cardGradientDirection}
                            shape={settings.cardShape}
                            radius={settings.cardRadius ?? 16}
                            borderEnabled={settings.cardBorderEnabled}
                            borderColor={settings.cardBorderColor || "#D4D4D8"}
                            borderWidth={settings.cardBorderWidth ?? 2}
                            borderStyle={settings.cardBorderStyle || "solid"}
                            imageEnabled={Boolean(settings.cardImageEnabled)}
                            image={(settings.cardImageUrl || "").trim() || undefined}
                            imageAlt={settings.cardImageAlt || ""}
                            imagePosition={settings.cardImagePosition || "top"}
                            imageFit={settings.cardImageFit || "cover"}
                            imageSize={settings.cardImageSize ?? 180}
                            flipHorizontal={settings.cardFlipHorizontal}
                            flipVertical={settings.cardFlipVertical}
                            width={settings.cardWidth}
                            layer={cardLayer}
                            stack={settings.cardStack}
                            stackShape={settings.cardStackShape}
                            stackFlipHorizontal={settings.cardStackFlipHorizontal}
                            stackFlipVertical={settings.cardStackFlipVertical}
                            stackColor={settings.cardStackColor.trim() || undefined}
                            stackBorderColor={settings.cardStackBorderColor.trim() || undefined}
                            stackBorderWidth={settings.cardStackBorderWidth}
                            stackDepth={settings.cardStackDepth}
                            stackOffset={settings.cardStackOffset}
                            stackRotate={settings.cardStackRotate}
                            stackTranslateX={settings.cardStackTranslateX}
                            stackTranslateY={settings.cardStackTranslateY}
                            stackOpacity={settings.cardStackOpacity}
                            padding={typeof settings.cardPadding === "number" ? settings.cardPadding : 20}
                            gap={typeof settings.cardGap === "number" ? settings.cardGap : 12}
                            style={threeDOverride.style}
                            cornerFrame={settings.cardCornerFrame ? {
                                enabled: true,
                                style: settings.cardFrameStyle,
                                line: settings.cardFrameLine,
                                positions: settings.cardFramePositions,
                                marker: settings.cardFrameMarker,
                                icon: settings.cardFrameMarker === "icon" ? "star" : settings.cardFrameIcon,
                                color: settings.cardFrameColor,
                                size: settings.cardFrameSize,
                                thickness: settings.cardFrameThickness,
                                offset: settings.cardFrameOffset,
                                lineLength: settings.cardFrameLineLength,
                            } : false}
                            className={["max-w-sm", threeDOverride.className].filter(Boolean).join(" ")}
                        >
                            <div className="flex min-w-0 max-w-full items-center justify-between gap-3">
                                <Typography variant="overline" color="muted" className="min-w-0 break-words">COMPONENT PREVIEW</Typography>
                                <Icon name="layers" size={18} className="shrink-0" />
                            </div>
                            <Typography variant="h3" size="xl" weight="semibold" className="min-w-0 max-w-full break-words">
                                {settings.cardTitle || "A reusable card"}
                            </Typography>
                            <Typography variant="body" color="muted" className="min-w-0 max-w-full break-words">
                                {settings.cardDescription || "A flexible surface for content, actions, and supporting information."}
                            </Typography>
                            <div className="min-w-0 max-w-full pt-1">
                                <Button size={32} width="auto" shape="pill" variant="filled" color="auto" className="max-w-full px-4">
                                    {settings.cardButtonLabel || "View details"}
                                </Button>
                            </div>
                        </CustomCard>
                    </div>
                </div>
            );
        }

        case "Typography": {
            const resolvedTypographyColor = (settings.typographyColor ?? "").trim() || "auto";

            return (
                <div className="w-full max-w-xl">
                    <Typography
                        variant={settings.typographyVariant}
                        fontFamily={settings.typographyFontFamily}
                        size={settings.typographySize ?? 24}
                        weight={settings.typographyWeight || "bold"}
                        color={resolvedTypographyColor}
                        align={settings.typographyAlign}
                        lineHeight={settings.typographyLineHeight ?? 1.5}
                        letterSpacing={settings.typographyLetterSpacing ?? 0}
                        highlight={Boolean(settings.typographyHighlight)}
                        highlightColor={settings.typographyHighlightColor || "#FFF176"}
                        highlightTextColor={settings.typographyHighlightTextColor || "#111827"}
                        listStyle={settings.typographyListStyle || "none"}
                        changeCase={settings.typographyChangeCase || "none"}
                        italic={settings.typographyItalic}
                        underline={settings.typographyUnderline}
                        strikethrough={settings.typographyStrikethrough}
                        nowrap={settings.typographyNoWrap}
                        balance={settings.typographyBalance}
                        pretty={settings.typographyPretty}
                        inline={settings.typographyInline}
                        display={settings.typographyDisplay === "default" ? undefined : settings.typographyDisplay}
                        href={settings.typographyVariant === "link" ? "#typography-sample" : undefined}
                        id="typography-sample"
                    >
                        {settings.typographyText || "Designed to be consistent"}
                    </Typography>
                </div>
            );
        }

        case "Icon": {
            const renderMode = resolveIconRenderMode(settings);
            const iconTheme = settings.iconTheme || "filled";
            const isMultiSlotTheme = renderMode === "iconpark" && (iconTheme === "two-tone" || iconTheme === "multi-color");

            const singleIconColor = renderMode === "phosphor"
                ? (settings.iconPhosphorColor || settings.iconColor || "auto")
                : renderMode === "iconpark"
                    ? (iconTheme === "outline" ? (settings.iconOutlineColor || "auto") : (settings.iconFilledColor || settings.iconFill || "auto"))
                    : (settings.iconColor || "auto");

            const iconFill = {
                outline: settings.iconOutlineColor || "auto",
                filled: settings.iconFilledColor || settings.iconFill || "auto",
                "two-tone": [
                    settings.iconTwoToneStrokeColor || "auto",
                    settings.iconTwoToneFillColor || "#FFD6D9",
                ],
                "multi-color": [
                    settings.iconMultiOuterStrokeColor || "auto",
                    settings.iconMultiOuterFillColor || "#D0021B",
                    settings.iconMultiInnerStrokeColor || "#FFFFFF",
                    settings.iconMultiInnerFillColor || "#F59E0B",
                ],
            }[iconTheme] || settings.iconFilledColor || "auto";

            const colorCount = iconTheme === "multi-color" ? 4 : iconTheme === "two-tone" ? 2 : 1;
            const iconSubtitle = renderMode === "phosphor"
                ? `Phosphor 路 ${settings.iconPhosphorWeight || "regular"}`
                : renderMode === "iconify-emoji"
                    ? "Iconify 路 Fluent Emoji"
                    : renderMode === "iconify-mono"
                        ? "Iconify 路 alias"
                        : `IconPark 路 ${iconTheme} 路 ${colorCount} color${colorCount > 1 ? "s" : ""}`;

            return (
                <div className="flex flex-col items-center gap-4">
                    <div className="grid min-h-28 min-w-28 place-items-center rounded-2xl border border-neutral-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.04]">
                        <Icon
                            name={settings.iconName || "layers"}
                            size={settings.iconSize}
                            iconLibrary={settings.iconLibrary || "auto"}
                            phosphorWeight={settings.iconPhosphorWeight || "regular"}
                            phosphorColor={settings.iconPhosphorColor || "auto"}
                            color={isMultiSlotTheme ? undefined : singleIconColor}
                            fill={iconFill}
                            theme={iconTheme}
                            strokeWidth={settings.iconStrokeWidth}
                        />
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                            {settings.iconName || "layers"}
                        </p>
                        <p className={`mt-1 text-xs ${colorClass}`}>
                            {settings.iconSize}px 路 {iconSubtitle}
                        </p>
                    </div>
                </div>
            );
        }

        case "Badge": {
            const badgeLayer = settings.badgeLayer || "normal";
            const resolvedBadgeColor = (settings.badgeColor ?? "").trim() || "auto";
            const resolvedVariant = normalizeVariantName(settings.badgeVariant, "auto");
            const threeDOverride = resolveThreeDPreviewOverride({
                variant: resolvedVariant,
                color: resolvedBadgeColor,
                threeDSides: settings.badgeThreeDSides,
                threeDDepth: settings.badgeThreeDDepth,
                effect: settings.badgeEffect,
                borderEnabled: settings.badgeBorderEnabled,
            });
            const isCountMode = Boolean(settings.badgeCountMode);
            const rawLabel = (settings.badgeLabel ?? "").trim();
            const resolvedLabel = isCountMode
                ? undefined
                : (rawLabel || (settings.badgeDot ? "" : "New release"));
            const resolvedDotColor = settings.badgeDotColor && settings.badgeDotColor !== "auto"
                ? settings.badgeDotColor
                : undefined;

            return (
                <div className="relative isolate flex w-full flex-col items-center justify-center gap-4 overflow-visible py-12">
                    <LayerComparisonObject layer={badgeLayer} />
                    {badgeDismissed && settings.badgeRemovable ? (
                        <div className="relative z-10 flex items-center gap-2.5 rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-xs text-neutral-600 dark:border-white/15 dark:text-neutral-300">
                            <span>Badge ditutup</span>
                            <button
                                type="button"
                                onClick={() => setBadgeDismissed(false)}
                                className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
                            >
                                Tampilkan lagi
                            </button>
                        </div>
                    ) : (
                        <Badge
                            label={resolvedLabel}
                            count={isCountMode ? (settings.badgeCount ?? 12) : undefined}
                            max={settings.badgeMax ?? 99}
                            showZero={Boolean(settings.badgeShowZero)}
                            dot={Boolean(settings.badgeDot)}
                            pulse={Boolean(settings.badgePulse)}
                            dotColor={resolvedDotColor}
                            leftIcon={(settings.badgeLeftIcon || "").trim() || undefined}
                            rightIcon={(settings.badgeRightIcon || "").trim() || undefined}
                            removable={Boolean(settings.badgeRemovable)}
                            removeLabel={settings.badgeRemoveLabel || "Hapus"}
                            onRemove={() => setBadgeDismissed(true)}
                            variant={resolvedVariant === "3d" ? "filled" : resolvedVariant}
                            threeDSides={normalizeThreeDSides(settings.badgeThreeDSides)}
                            threeDDepth={settings.badgeThreeDDepth ?? 4}
                            color={resolvedBadgeColor}
                            gradient={resolvedVariant === "gradient"}
                            gradientDirection={settings.badgeGradientDirection || "br"}
                            size={settings.badgeSize ?? 26}
                            shape={settings.badgeShape || "pill"}
                            radius={settings.badgeRadius ?? 8}
                            anim={settings.badgeAnim || "none"}
                            animProps={resolveAnimationProps(settings.badgeAnim || "none", settings.badgeAnimProps || {})}
                            animOpacity={settings.badgeAnimOpacity ?? 1}
                            effect={settings.badgeEffect || "none"}
                            effectColor={settings.badgeEffectColor || undefined}
                            effectOpacity={settings.badgeEffectOpacity}
                            effectOffsetX={settings.badgeEffectOffsetX}
                            effectOffsetY={settings.badgeEffectOffsetY}
                            effectBlur={settings.badgeEffectBlur}
                            effectSpread={settings.badgeEffectSpread}
                            borderEnabled={Boolean(settings.badgeBorderEnabled)}
                            borderColor={settings.badgeBorderColor}
                            borderWidth={settings.badgeBorderWidth}
                            borderStyle={settings.badgeBorderStyle}
                            flipHorizontal={Boolean(settings.badgeFlipHorizontal)}
                            flipVertical={Boolean(settings.badgeFlipVertical)}
                            layer={badgeLayer}
                            disabled={Boolean(settings.badgeDisabled)}
                            className={threeDOverride.className}
                            style={threeDOverride.style}
                        />
                    )}
                </div>
            );
        }

        case "Tooltip": {
            const resolvedTooltipVariant = normalizeVariantName(settings.tooltipVariant || "auto", "auto");
            const resolvedTooltipColor = (settings.tooltipColor ?? "").trim() || "auto";
            const isOpenLocked = Boolean(settings.tooltipAlwaysOpen);
            const showGroupDemo = Boolean(settings.tooltipGroupDemo);
            const sharedTooltipProps = {
                side: settings.tooltipSide || "top",
                variant: resolvedTooltipVariant,
                gradient: resolvedTooltipVariant === "gradient",
                gradientDirection: settings.tooltipGradientDirection || "br",
                threeDSides: normalizeThreeDSides(settings.tooltipThreeDSides),
                threeDDepth: settings.tooltipThreeDDepth ?? 4,
                color: resolvedTooltipColor,
                size: settings.tooltipSize ?? 13,
                radius: settings.tooltipRadius ?? 8,
                gap: settings.tooltipGap ?? 8,
                arrow: settings.tooltipArrow ?? true,
                delay: settings.tooltipDelay ?? 400,
                warmWindow: settings.tooltipWarmWindow ?? 300,
                popDuration: settings.tooltipPopDuration ?? 160,
                popScale: settings.tooltipPopScale ?? 0.94,
                popBlur: settings.tooltipPopBlur ?? 4,
                showFuse: Boolean(settings.tooltipShowFuse),
                longPress: settings.tooltipLongPress ?? 500,
                disabled: Boolean(settings.tooltipDisabled),
            };

            return (
                <div className="relative isolate flex w-full flex-col items-center justify-center gap-4 overflow-visible py-16">
                    <TooltipGroup
                        delay={settings.tooltipDelay ?? 400}
                        warmWindow={settings.tooltipWarmWindow ?? 300}
                        travel={settings.tooltipTravel ?? 320}
                        lean={settings.tooltipLean ?? 4}
                    >
                        {showGroupDemo ? (
                            <div className="flex flex-wrap items-center justify-center gap-2">
                                <Tooltip
                                    {...sharedTooltipProps}
                                    open={isOpenLocked ? true : undefined}
                                    content={settings.tooltipContent || "Copy link"}
                                >
                                    <Button size={38} width="auto" variant="default" color="default" className="gap-2 px-3.5">
                                        <Icon name="copy" size={16} />
                                        <span>Copy</span>
                                    </Button>
                                </Tooltip>
                                <Tooltip
                                    {...sharedTooltipProps}
                                    content="Share project"
                                >
                                    <Button size={38} width="auto" variant="default" color="default" className="gap-2 px-3.5">
                                        <Icon name="share" size={16} />
                                        <span>Share</span>
                                    </Button>
                                </Tooltip>
                                <Tooltip
                                    {...sharedTooltipProps}
                                    content="Delete item"
                                >
                                    <Button size={38} width="auto" variant="default" color="default" className="gap-2 px-3.5">
                                        <Icon name="delete" size={16} />
                                        <span>Delete</span>
                                    </Button>
                                </Tooltip>
                            </div>
                        ) : (
                            <Tooltip
                                {...sharedTooltipProps}
                                open={isOpenLocked ? true : undefined}
                                content={settings.tooltipContent || "Copy link"}
                            >
                                <Button size={40} width="auto" variant="auto" color="auto" className="px-4">
                                    Hover or focus me
                                </Button>
                            </Tooltip>
                        )}
                    </TooltipGroup>
                    <p className={`text-center text-xs ${colorClass}`}>
                        {isOpenLocked
                            ? "Mode preview terkunci terbuka 路 Matikan 'Keep tooltip open' untuk uji hover, focus, atau long-press."
                            : showGroupDemo
                                ? "Arahkan kursor antar tombol untuk melihat transisi slide & lean TooltipGroup."
                                : "Hover, tekan Tab untuk fokus keyboard, atau tahan sentuhan (long-press) pada tombol."}
                    </p>
                </div>
            );
        }

        case "Modal": {
            const mode = settings.modalMode || "standard";
            const resolvedModalColor = (settings.modalColor ?? "").trim() || "auto";
            const resolvedModalSize = Number(settings.modalSize ?? 560) || 560;
            const lockBackdropClose = settings.modalLockBackdropClose ?? true;
            const modalDensity = settings.modalDensity || "comfortable";
            const layoutDivider = settings.modalLayoutDivider || "visible";
            const bodyLayout = settings.modalBodyLayout || "default";

            const confirmPresetMap = {
                default: {
                    color: "auto",
                    confirmVariant: "filled",
                    confirmColor: "auto",
                },
                danger: {
                    color: "red",
                    confirmVariant: "3d",
                    confirmColor: "red",
                },
                warning: {
                    color: "amber",
                    confirmVariant: "filled",
                    confirmColor: "amber",
                },
                success: {
                    color: "green",
                    confirmVariant: "filled",
                    confirmColor: "green",
                },
            };

            const activeConfirmPreset = confirmPresetMap[settings.modalConfirmPreset || "danger"] || confirmPresetMap.danger;
            const effectiveSize = mode === "confirm" && resolvedModalSize === 560 ? 420 : resolvedModalSize;
            const effectiveSurfaceColor = mode === "confirm" && resolvedModalColor === "auto"
                ? activeConfirmPreset.color
                : resolvedModalColor;
            const effectiveVariant = normalizeVariantName(settings.modalVariant, "auto");
            const isSolidSurface = ["filled", "3d", "duotone", "gradient", "holographic"].includes(effectiveVariant);
            const threeDOverride = resolveThreeDPreviewOverride({
                variant: effectiveVariant,
                color: effectiveSurfaceColor,
                threeDSides: settings.modalThreeDSides,
                threeDDepth: settings.modalThreeDDepth,
                effect: settings.modalEffect,
                borderEnabled: settings.modalBorderEnabled,
            });

            const formCancelBtn = getModalFooterButtonProps({
                variant: effectiveVariant,
                color: effectiveSurfaceColor,
                role: "cancel",
            });
            const formSubmitBtn = getModalFooterButtonProps({
                variant: effectiveVariant,
                color: effectiveSurfaceColor,
                role: "primary",
                buttonVariant: "filled",
                buttonColor: resolvedModalColor,
            });

            const confirmCancelBtn = getModalFooterButtonProps({
                variant: effectiveVariant,
                color: effectiveSurfaceColor,
                role: "cancel",
            });
            const confirmActionBtn = getModalFooterButtonProps({
                variant: effectiveVariant,
                color: effectiveSurfaceColor,
                role: "primary",
                buttonVariant: activeConfirmPreset.confirmVariant,
                buttonColor: resolvedModalColor === "auto" ? activeConfirmPreset.confirmColor : resolvedModalColor,
            });

            const cornerFrameProp = settings.modalCornerFrame
                ? {
                    enabled: true,
                    style: settings.modalFrameStyle || "bracket",
                    line: settings.modalFrameLine ?? true,
                    positions: settings.modalFramePositions || ["top-left", "top-right", "bottom-left", "bottom-right"],
                    marker: settings.modalFrameMarker || "none",
                    icon: settings.modalFrameMarker === "icon" ? "star" : settings.modalFrameIcon,
                    color: settings.modalFrameColor || "#22D3EE",
                    size: settings.modalFrameSize ?? 16,
                    thickness: settings.modalFrameThickness ?? 2,
                    offset: settings.modalFrameOffset ?? 0,
                    lineLength: settings.modalFrameLineLength ?? 14,
                }
                : false;

            const surfaceVisualProps = {
                variant: effectiveVariant === "3d" ? "filled" : effectiveVariant,
                threeDSides: normalizeThreeDSides(settings.modalThreeDSides),
                threeDDepth: settings.modalThreeDDepth ?? 4,
                color: effectiveSurfaceColor,
                gradientDirection: settings.modalGradientDirection || "br",
                shape: settings.modalShape || "default",
                radius: settings.modalRadius ?? 16,
                borderEnabled: settings.modalBorderEnabled,
                borderColor: settings.modalBorderColor || "#D4D4D8",
                borderWidth: settings.modalBorderWidth ?? 2,
                borderStyle: settings.modalBorderStyle || "solid",
                flipHorizontal: Boolean(settings.modalFlipHorizontal),
                flipVertical: Boolean(settings.modalFlipVertical),
                effect: settings.modalEffect || "none",
                effectColor: settings.modalEffectColor || undefined,
                effectOpacity: settings.modalEffectOpacity,
                effectOffsetX: settings.modalEffectOffsetX,
                effectOffsetY: settings.modalEffectOffsetY,
                effectBlur: settings.modalEffectBlur,
                effectSpread: settings.modalEffectSpread,
                stack: Boolean(settings.modalStack),
                stackShape: settings.modalStackShape || "default",
                stackFlipHorizontal: Boolean(settings.modalStackFlipHorizontal),
                stackFlipVertical: Boolean(settings.modalStackFlipVertical),
                stackColor: (settings.modalStackColor || "").trim() || undefined,
                stackBorderColor: (settings.modalStackBorderColor || "").trim() || undefined,
                stackBorderWidth: settings.modalStackBorderWidth ?? 1,
                stackDepth: settings.modalStackDepth ?? 2,
                stackOffset: settings.modalStackOffset ?? 6,
                stackRotate: settings.modalStackRotate ?? 0,
                stackTranslateX: settings.modalStackTranslateX ?? 0,
                stackTranslateY: settings.modalStackTranslateY ?? 0,
                stackOpacity: settings.modalStackOpacity ?? 0.85,
                cornerFrame: cornerFrameProp,
            };

            const sharedModalProps = {
                ...surfaceVisualProps,
                size: effectiveSize,
                placement: settings.modalPlacement || "center",
                density: modalDensity,
                overlay: settings.modalOverlay || "default",
                layoutDivider,
                onPointerDownOutside: (event) => {
                    if (lockBackdropClose) event.preventDefault();
                },
            };

            const simulateSubmit = async () => {
                setModalProcessing(true);
                await new Promise((resolve) => setTimeout(resolve, 800));
                setModalProcessing(false);
                setModalOpen(false);
            };

            const renderStandardInterior = (onCloseAction) => (
                <>
                    <ModalHeader
                        eyebrow={(settings.modalEyebrow ?? "KOMPONEN DASAR").trim() || undefined}
                        title={settings.modalTitle || "Konfigurasi Sistem Modal"}
                        description={settings.modalDescription || "Modal responsif dengan ukuran numerik dan tema gelap/terang otomatis."}
                        showCloseButton={settings.modalShowCloseButton ?? true}
                        onClose={onCloseAction}
                    />

                    <ModalBody layout={bodyLayout}>
                        {bodyLayout === "split" ? (
                            <>
                                <ModalGridItem>
                                    <ModalPanel variant="soft" className="h-full space-y-2 rounded-none border-b border-current/10 md:border-b-0 md:border-r">
                                        <Typography variant="h4" size="sm" weight="semibold">
                                            Ringkasan Panel
                                        </Typography>
                                        <Typography variant="body" className="text-xs opacity-75">
                                            Area samping menggunakan ModalPanel yang otomatis menyesuaikan kontras permukaan modal.
                                        </Typography>
                                    </ModalPanel>
                                </ModalGridItem>
                                <ModalGridItem>
                                    <div className="h-full space-y-2 p-5">
                                        <Typography variant="h4" size="sm" weight="semibold">
                                            Konten Utama
                                        </Typography>
                                        <Typography variant="body" className="text-xs opacity-80">
                                            Coba ubah variant, color, shape, stack, atau cornerFrame di panel Customize.
                                        </Typography>
                                    </div>
                                </ModalGridItem>
                            </>
                        ) : (
                            <ModalSection
                                title="Detail Konfigurasi"
                                description="Struktur section di dalam ModalBody dengan tipografi dan spacing terpadu."
                                columns={bodyLayout === "grid-2" ? 2 : 1}
                            >
                                <ModalGridItem>
                                    <ModalPanel variant="soft" className="h-full space-y-1.5">
                                        <Typography variant="overline" className="block tracking-[0.08em] opacity-70">
                                            ADAPTASI TEMA
                                        </Typography>
                                        <Typography variant="body" className="text-xs leading-relaxed">
                                            Otomatis menyesuaikan mode terang &amp; gelap saat variant dan color bernilai auto.
                                        </Typography>
                                    </ModalPanel>
                                </ModalGridItem>

                                <ModalGridItem>
                                    <ModalPanel variant="outlined" className="h-full space-y-1.5">
                                        <Typography variant="overline" className="block tracking-[0.08em] opacity-70">
                                            UKURAN NUMERIK
                                        </Typography>
                                        <Typography variant="body" className="text-xs leading-relaxed">
                                            Lebar maksimum aktif: {effectiveSize}px.
                                        </Typography>
                                    </ModalPanel>
                                </ModalGridItem>
                            </ModalSection>
                        )}
                    </ModalBody>
                </>
            );

            const renderFormFields = () => (
                <div className={modalDensity === "compact" ? "space-y-2.5" : modalDensity === "spacious" ? "space-y-5" : "space-y-4"}>
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium">Nama Proyek</label>
                        <input
                            type="text"
                            value={modalProjectName}
                            onChange={(e) => setModalProjectName(e.target.value)}
                            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium">Catatan</label>
                        <textarea
                            rows={3}
                            value={modalProjectNote}
                            onChange={(e) => setModalProjectNote(e.target.value)}
                            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                        />
                    </div>
                </div>
            );

            return (
                <div className="flex w-full flex-col items-center gap-6 py-2">
                    <div className="flex w-full items-center justify-center">
                        <Button
                            type="button"
                            variant="filled"
                            color="auto"
                            size={36}
                            width="fit"
                            onClick={() => setModalOpen(true)}
                            className="gap-2 px-4"
                        >
                            <Icon name="view" size={16} color="currentColor" />
                            <span>Buka Modal</span>
                        </Button>
                    </div>

                    <div className="flex w-full items-center justify-center py-3">
                        <div className="w-full transition-all duration-200" style={{ maxWidth: `${effectiveSize}px` }}>
                            <ModalStyleContext.Provider
                                value={{
                                    variant: effectiveVariant,
                                    color: effectiveSurfaceColor,
                                    density: modalDensity,
                                    layoutDivider,
                                    isSolidSurface,
                                }}
                            >
                                <CustomCard
                                    {...surfaceVisualProps}
                                    width="full"
                                    padding={0}
                                    gap={0}
                                    className={["!max-w-none w-full text-left", effectiveVariant === "3d" ? "" : "shadow-xl", threeDOverride.className].filter(Boolean).join(" ")}
                                    style={{ width: "100%", maxWidth: `${effectiveSize}px`, ...threeDOverride.style }}
                                >
                                    {mode === "standard" && renderStandardInterior(() => setModalOpen(true))}

                                    {mode === "form" && (
                                        <>
                                            <ModalHeader
                                                title={settings.modalTitle || "Edit Data Proyek"}
                                                description={settings.modalDescription}
                                                showCloseButton={settings.modalShowCloseButton ?? true}
                                                onClose={() => setModalOpen(true)}
                                            />
                                            <ModalBody>{renderFormFields()}</ModalBody>
                                            {(settings.modalShowFooter ?? true) && (
                                                <ModalFooter align="end">
                                                    <Button
                                                        type="button"
                                                        variant={formCancelBtn.variant}
                                                        color={formCancelBtn.color}
                                                        size={36}
                                                        width="fit"
                                                        onClick={() => setModalOpen(true)}
                                                        style={formCancelBtn.style}
                                                        className={["px-4", formCancelBtn.className].filter(Boolean).join(" ")}
                                                    >
                                                        Batal
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant={formSubmitBtn.variant}
                                                        color={formSubmitBtn.color}
                                                        size={36}
                                                        width="fit"
                                                        onClick={() => setModalOpen(true)}
                                                        style={formSubmitBtn.style}
                                                        className={["px-4", formSubmitBtn.className].filter(Boolean).join(" ")}
                                                    >
                                                        Simpan
                                                    </Button>
                                                </ModalFooter>
                                            )}
                                        </>
                                    )}

                                    {mode === "confirm" && (
                                        <>
                                            <ModalHeader
                                                title={settings.modalTitle || "Konfirmasi Penghapusan"}
                                                description={settings.modalDescription || "Data yang dihapus tidak dapat dikembalikan lagi."}
                                                showCloseButton={settings.modalShowCloseButton ?? true}
                                                onClose={() => setModalOpen(true)}
                                            />
                                            <ModalFooter align="end">
                                                <Button
                                                    type="button"
                                                    variant={confirmCancelBtn.variant}
                                                    color={confirmCancelBtn.color}
                                                    size={36}
                                                    width="fit"
                                                    onClick={() => setModalOpen(true)}
                                                    style={confirmCancelBtn.style}
                                                    className={["min-w-20 px-4", confirmCancelBtn.className].filter(Boolean).join(" ")}
                                                >
                                                    Batal
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant={confirmActionBtn.variant}
                                                    color={confirmActionBtn.color}
                                                    size={36}
                                                    width="fit"
                                                    onClick={() => setModalOpen(true)}
                                                    style={confirmActionBtn.style}
                                                    className={["min-w-28 px-4", confirmActionBtn.className].filter(Boolean).join(" ")}
                                                >
                                                    Ya, lanjutkan
                                                </Button>
                                            </ModalFooter>
                                        </>
                                    )}
                                </CustomCard>
                            </ModalStyleContext.Provider>
                        </div>
                    </div>

                    {/* Portal Modal Asli saat tombol "Buka Modal" diklik */}
                    {mode === "standard" && (
                        <Modal open={modalOpen} onOpenChange={setModalOpen}>
                            <ModalContent {...sharedModalProps} className={threeDOverride.className} style={threeDOverride.style}>
                                {renderStandardInterior(() => setModalOpen(false))}
                            </ModalContent>
                        </Modal>
                    )}

                    {mode === "form" && (
                        <FormModal
                            isOpen={modalOpen}
                            onClose={() => setModalOpen(false)}
                            onSubmit={simulateSubmit}
                            isProcessing={modalProcessing}
                            title={settings.modalTitle || "Edit Data Proyek"}
                            description={settings.modalDescription}
                            showCloseButton={settings.modalShowCloseButton ?? true}
                            showFooter={settings.modalShowFooter ?? true}
                            submitColor={resolvedModalColor}
                            {...sharedModalProps}
                            className={threeDOverride.className}
                            style={threeDOverride.style}
                        >
                            {renderFormFields()}
                        </FormModal>
                    )}

                    {mode === "confirm" && (
                        <ConfirmModal
                            isOpen={modalOpen}
                            onClose={() => setModalOpen(false)}
                            onConfirm={simulateSubmit}
                            isProcessing={modalProcessing}
                            preset={settings.modalConfirmPreset || "danger"}
                            title={settings.modalTitle || "Konfirmasi Penghapusan"}
                            description={settings.modalDescription || "Data yang dihapus tidak dapat dikembalikan lagi."}
                            showCloseButton={settings.modalShowCloseButton ?? true}
                            {...sharedModalProps}
                            color={resolvedModalColor === "auto" ? undefined : resolvedModalColor}
                            className={threeDOverride.className}
                            style={threeDOverride.style}
                        />
                    )}
                </div>
            );
        }
        default:
            return null;
    }
}
