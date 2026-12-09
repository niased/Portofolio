import { Link } from "@inertiajs/react";
import { Container, Section } from "@/components/gabungan/layouts/Layout";
import Button from "@/components/gabungan/dasar/Button";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";
import TeamCharacterDivider from "./TeamCharacterDivider";
import { TEAM_MEMBERS, WHAT_WE_DO } from "./teamData";

export default function Hero() {
    return (
        <Section
            id="home"
            type="default"
            variant="gradient"
            color="#fff000"
            layer="normal"
            spacing={80}
            gap={24}
            container={false}
        >
            {/* 1. BAGIAN ATAS HERO: CONTAINER FULL KIRI-KANAN + TITIK KARAKTER DI PINGGIRAN ATAS */}
            <div className="relative w-full">
                <div className="pointer-events-none relative z-20 -mb-2 flex justify-center">
                    <TeamCharacterDivider
                        members={TEAM_MEMBERS}
                        label=""
                    />
                </div>

                <Container
                    size="full"
                    px={24}
                    py={48}
                    layer="normal"
                    edge="full"
                    shift={{ x: 0, y: -50 }}
                    card
                    radius={10}
                    cardProps={{
                        variant: "3d",
                        color: "black",
                        padding: 36,
                        bg: "flux-lines",
                        bgProps: {
                            colors: ["#D0021B", "#FFF000", "#154BC9"],
                            speed: 0.5,
                            glow: 4,
                            mouseInteraction: true,
                        },
                        overflow: "visible",
                        className:
                            "w-full border border-neutral-200/80 bg-neutral-50/95 text-neutral-950 dark:border-white/10 dark:bg-neutral-950/95 dark:text-neutral-100",
                    }}
                >
                    <div className="mx-auto flex max-w-5xl flex-col items-center py-8 text-center sm:py-14">
                        <Typography
                            variant="h1"
                            as="h1"
                            weight="bold"
                            balance
                            className={[
                                "max-w-4xl",
                                "!text-4xl !leading-[1.05] !tracking-[-0.05em]",
                                "sm:!text-6xl lg:!text-7xl xl:!text-[5.25rem]",
                            ].join(" ")}
                        >
                            Build better products{" "}
                            <span className="font-serif font-normal italic text-lime-600 dark:text-lime-300">
                                together.
                            </span>
                        </Typography>
                    </div>
                </Container>
            </div>

            {/* 2. BAGIAN BAWAH HERO: CONTAINER UNSTYLED, TYPOGRAPHY SERIF & IKON PAKAI <CustomCard /> */}
            <Container
                size={1408}
                px={24}
                py={16}
                layer="normal"
                card={false}
                variant="unstyled"
                className="w-full"
            >
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-[320px_1fr] lg:items-start lg:gap-12">
                    {/* KOLOM KIRI: JUDUL WHAT WE DO, RINGKASAN & TOMBOL LIHAT PROJECT */}
                    <div className="text-left">
                        <Typography
                            variant="caption"
                            weight="bold"
                            fontFamily="serif"
                            color="#000000"
                            className="uppercase tracking-[0.18em]"
                        >
                            Our Capabilities
                        </Typography>

                        <Typography
                            variant="h2"
                            as="h2"
                            weight="bold"
                            fontFamily="serif"
                            color="#000000"
                            className="mt-2 !text-3xl !uppercase !tracking-tight sm:!text-4xl"
                        >
                            What We Do?
                        </Typography>

                        <Typography
                            variant="small"
                            fontFamily="serif"
                            color="#000000"
                            className="mt-5 max-w-xs !leading-relaxed"
                        >
                            Fokus tim kami dalam merancang arsitektur, antarmuka, dan produk
                            digital yang terstruktur dari konsep sampai rilis.
                        </Typography>

                        {/* TOMBOL LIHAT PROJECT MEMAKAI KOMPONEN BUTTON BAWAAN */}
                        <div className="mt-7">
                            <Button
                                as={Link}
                                href="/projects"
                                variant="3d"
                                anim="star-border"
                                animProps={{
                                    color: "#ffffff",
                                    trailColor: "#38bdf8",
                                    duration: 4,
                                    thickness: 1.5,
                                    stars: 2,
                                    glow: 0.7,
                                    sparkle: true,
                                    hover: "lap",
                                    clickPulse: true,
                                }}
                                color="#F68F3B"
                                customColor="#F68F3B"
                                gradient={false}
                                shape="default"
                                radius={12}
                                borderEnabled={false}
                                borderColor="#CF0909"
                                width="fit"
                                className="px-6 font-semibold"
                            >
                                <span>Lihat project</span>
                                <span>→</span>
                            </Button>
                        </div>
                    </div>

                    {/* KOLOM KANAN: GRID ITEM WHAT WE DO DENGAN <CustomCard /> UNTUK IKON */}
                    <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2">
                        {WHAT_WE_DO.map((item) => (
                            <div key={item.title} className="text-left">
                                <CustomCard
                                    variant="3d"
                                    threeDSides={["top", "left"]}
                                    threeDDepth={3}
                                    color="#111111"
                                    width="fit"
                                    padding={12}
                                    radius={1}
                                    borderEnabled
                                    borderColor="#0891B2"
                                    borderWidth={1}
                                    mobileAutoContainer={false}
                                    className="!min-w-0 !w-12 !h-12"
                                    contentClassName="items-center justify-center"
                                >
                                    <Icon name={item.icon} size={22} color={item.accent} />
                                </CustomCard>

                                <Typography
                                    variant="h3"
                                    as="h3"
                                    weight="bold"
                                    fontFamily="serif"
                                    color="#000000"
                                    className="mt-4 !text-lg"
                                >
                                    {item.title}
                                </Typography>

                                <Typography
                                    variant="small"
                                    fontFamily="serif"
                                    color="#000000"
                                    className="mt-2 max-w-sm !leading-relaxed"
                                >
                                    {item.description}
                                </Typography>
                            </div>
                        ))}
                    </div>
                </div>
            </Container>
        </Section>
    );
}
