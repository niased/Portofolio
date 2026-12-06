import { Link } from "@inertiajs/react";
import { Container, Section } from "@/components/gabungan/layouts/Layout";
import Button from "@/components/gabungan/dasar/Button";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";

function CtaDotPattern() {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-full w-1/3 opacity-30"
            style={{
                backgroundImage:
                    "radial-gradient(circle, rgba(190,242,100,.8) .8px, transparent 1px)",
                backgroundSize: "9px 9px",
                maskImage: "linear-gradient(to left, black, transparent)",
            }}
        />
    );
}

/**
 * BottomCTA.jsx
 * Contoh `Container` langsung memakai `CustomCard` (`card` / `asCard`) dan `fullBleed`:
 * - `<Section>` transparan (`variant="transparent"`, `background="transparent"`).
 * - Tiap `<Container>` bisa langsung bergaya `CustomCard` (`card` / `asCard`) dan/atau mentok kiri-kanan (`fullBleed`).
 */
export default function BottomCTA() {
    return (
        <Section
            id="bottom-cta"
            type="default"
            variant="transparent"
            background="transparent"
            layer="above"
            spacing={80}
            gap={24}
            container={false}
        >
            {/* 1. Container Atas */}
            <Container
                size={1408}
                px={1000}
                py={0}
                mobileMaxPx={300}
                shift={{ x: 0, y: 100 }}
                layer="above"
                edge="right"
                radius={0}
                card
                cardProps={{
                    variant: "soft",
                    color: "#BEF264",
                    padding: 20,
                    className: "border border-lime-400/25 !bg-[#111311] !text-white",
                }}
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Typography variant="caption" color="#BEF264" className="font-medium">
                        Open for freelance &amp; product UI collaboration
                    </Typography>
                    <Typography variant="caption" color="#A3A3A3">
                        Response within 24 hours
                    </Typography>
                </div>
            </Container>

            {/* 2. Container Utama (bisa diganti `fullBleed` jika ingin mentok kiri-kanan) */}
            <Container
                size={1408}
                px={16}
                py={0}
                shift={{ x: 0, y: 0 }}
                layer="behind"
                card
                radius={8}
                cardProps={{
                    variant: "soft",
                    color: "#fff000",
                    padding: 40,
                    gap: 28,
                    contentClassName:
                        "flex flex-col gap-7 md:flex-row md:items-end md:justify-between",
                    className:
                        "relative overflow-hidden !bg-[#090909] !text-white !shadow-2xl !shadow-black/15",
                }}
            >
                <CtaDotPattern />
                <div className="relative z-10 flex max-w-2xl flex-col gap-3">
                    <Typography variant="overline" color="#BEF264">Get in touch</Typography>
                    <Typography variant="h2" as="h2" weight="semibold" tracking="tight" className="text-3xl leading-tight text-white sm:text-4xl">
                        Have a project in mind?
                    </Typography>
                    <Typography variant="body" color="#D4D4D4" className="max-w-xl leading-7">
                        Mari bertukar ide tentang pengembangan web, antarmuka, atau cara membuat alur kerja terasa lebih sederhana.
                    </Typography>
                </div>
                <Button
                    as={Link}
                    href="/contact"
                    variant="flat"
                    color="white"
                    width="fit"
                    size="lg"
                    shape="pill"
                    className="group relative z-10 shrink-0 gap-3 rounded-full py-1.5 pl-6 pr-1.5 text-sm font-semibold"
                    style={{ backgroundColor: "#FFFFFF", borderColor: "#FFFFFF", color: "#080808" }}
                >
                    Contact me
                    <span className="grid size-10 place-items-center rounded-full bg-lime-400 text-neutral-950 transition-colors group-hover:bg-lime-300">
                        <Icon name="arrowUpRight" size={18} fill="currentColor" />
                    </span>
                </Button>
            </Container>

            {/* 3. Container Ketiga */}
            <Container
                size={1408}
                px={70}
                py={0}
                shift={{ x: 0, y: -30 }}
                layer="above"
                edge="full"
                card
                radius={20}
                cardProps={{
                    variant: "soft",
                    color: "#BEF264",
                    anim:"electric-border",
                    cornerFrame: true,
        framePositions: ["bottom-left", "bottom-right", "top-right", "top-left"],
                    padding: 20,
                    className: "border border-white/10 !bg-[#111111] !text-white",
                }}
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Typography variant="caption" color="#D4D4D4">
                        Available for React, Laravel &amp; UI system architecture
                    </Typography>
                    <Typography variant="caption" color="#BEF264" className="font-medium">
                        Jakarta, Indonesia
                    </Typography>
                </div>
            </Container>
        </Section>
    );
}
