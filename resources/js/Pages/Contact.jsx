import { useState } from "react";
import { Head } from "@inertiajs/react";
import PortfolioLayout from "@/Layouts/PortfolioLayout";
import Button from "@/components/gabungan/dasar/Button";
import Icon from "@/components/gabungan/dasar/Icon";
import Input, { Textarea } from "@/components/gabungan/inputs/Input";
import Typography from "@/components/gabungan/dasar/Typography";
import { Container, Section } from "@/components/gabungan/layouts/Layout";

// Silakan isi/ubah data kontak & sosial media sendiri di sini:
const CONTACT_INFO = {
    phoneDisplay: "", // Contoh: "+62 812-3456-7890" (kosongkan jika belum ingin ditampilkan)
    phoneHref: "", // Contoh: "https://wa.me/6281234567890" atau "tel:+6281234567890"
    email: "hello@example.com",
};

const SOCIAL_LINKS = [
    { label: "X", href: "", icon: "x" },
    { label: "Instagram", href: "", icon: "instagram" },
    { label: "GitHub", href: "https://github.com/", icon: "github" },
    { label: "LinkedIn", href: "https://linkedin.com/", icon: "linkedin" },
    { label: "YouTube", href: "", icon: "youtube" },
];

function Contact() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: "",
    });
    const [submitted, setSubmitted] = useState(false);

    const activeSocialLinks = SOCIAL_LINKS.filter(
        (item) => typeof item.href === "string" && item.href.trim() !== ""
    );

    const handleChange = (field) => (eOrVal) => {
        const nextValue =
            typeof eOrVal === "string"
                ? eOrVal
                : eOrVal?.target?.value ?? "";
        setFormData((prev) => ({ ...prev, [field]: nextValue }));
        if (submitted) setSubmitted(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name.trim() || !formData.email.trim()) return;

        const subject = encodeURIComponent(`Portfolio Inquiry from ${formData.name.trim()}`);
        const body = encodeURIComponent(
            `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\nMessage:\n${formData.message.trim()}`
        );

        window.location.href = `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
        setSubmitted(true);
    };

    return (
        <>
            <Head title="Contact | Riza Pahlevi" />

            <div className="w-full text-neutral-950 transition-colors duration-300 dark:text-neutral-100">
                {/* 1. Hero Contact Section (tanpa foto) */}
                <Section
                    id="contact"
                    spacing={72}
                    container
                    containerSize={1280}
                    containerPadding={28}
                    variant="transparent"
                    className="relative overflow-hidden !bg-transparent"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 -top-16 h-80 w-80 rounded-full opacity-45 blur-3xl dark:opacity-20"
                        style={{
                            background:
                                "radial-gradient(circle, rgba(255,240,0,0.85) 0%, rgba(146,255,28,0.45) 45%, rgba(34,211,238,0) 75%)",
                        }}
                    />

                    <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
                        <div className="lg:col-span-7">
                            <Typography
                                variant="h1"
                                size="7xl"
                                weight="semibold"
                                leading="tight"
                                className="tracking-tight"
                            >
                                Contact
                            </Typography>

                            <Typography
                                variant="lead"
                                weight="normal"
                                className="mt-5 max-w-2xl text-xl leading-relaxed text-neutral-800 sm:text-2xl dark:text-neutral-200"
                            >
                                Let&apos;s get the conversation started about your digital design &amp; web development needs.
                            </Typography>

                            <Typography
                                variant="body"
                                color="muted"
                                className="mt-5 max-w-xl text-sm leading-7 sm:text-base"
                            >
                                Terbuka untuk kolaborasi proyek web, diskusi arsitektur UI, maupun membangun produk digital yang modern dan responsif.
                            </Typography>
                        </div>

                        <div className="flex flex-col items-start gap-3 lg:col-span-5 lg:items-end">
                            {CONTACT_INFO.phoneDisplay && (
                                CONTACT_INFO.phoneHref ? (
                                    <a
                                        href={CONTACT_INFO.phoneHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-base font-bold tracking-tight text-neutral-900 transition hover:opacity-75 dark:text-white"
                                    >
                                        {CONTACT_INFO.phoneDisplay}
                                    </a>
                                ) : (
                                    <Typography
                                        variant="span"
                                        size={16}
                                        weight="bold"
                                        className="tracking-tight"
                                    >
                                        {CONTACT_INFO.phoneDisplay}
                                    </Typography>
                                )
                            )}

                            <Button
                                as="a"
                                href={`mailto:${CONTACT_INFO.email}`}
                                width="auto"
                                size="lg"
                                shape="pill"
                                variant="filled"
                                color="#FFF000"
                                className="!border !border-neutral-950/10 !px-7 !font-semibold !text-neutral-950 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                {CONTACT_INFO.email}
                            </Button>
                        </div>
                    </div>
                </Section>

                {/* 2. Follow Me Strip */}
                <div className="w-full border-y border-neutral-200/80 bg-neutral-100/80 transition-colors duration-300 dark:border-white/10 dark:bg-neutral-900/70">
                    <Container size={1280} padding={28}>
                        <div className="flex flex-col justify-between gap-5 py-8 sm:flex-row sm:items-center">
                            <Typography
                                variant="h2"
                                size="2xl"
                                weight="semibold"
                                className="tracking-tight"
                            >
                                Follow me.
                            </Typography>

                            {activeSocialLinks.length > 0 && (
                                <div className="flex flex-wrap items-center gap-5 sm:gap-6">
                                    {activeSocialLinks.map(({ label, href, icon }) => (
                                        <a
                                            key={label}
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={label}
                                            title={label}
                                            className="inline-flex size-9 items-center justify-center rounded-full text-neutral-800 transition hover:-translate-y-0.5 hover:bg-neutral-950/5 hover:text-neutral-950 dark:text-neutral-200 dark:hover:bg-white/10 dark:hover:text-white"
                                        >
                                            <Icon name={icon} size={18} />
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Container>
                </div>

                {/* 3. Work With Me + Contact Form */}
                <div className="w-full bg-neutral-950 text-white">
                    <Container size={1280} padding={28}>
                        <div className="grid grid-cols-1 gap-12 py-16 lg:grid-cols-12 lg:py-20">
                            <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                                <div>
                                    <Typography
                                        variant="h2"
                                        size="6xl"
                                        weight="semibold"
                                        leading="tight"
                                        className="tracking-tight text-white"
                                    >
                                        Work
                                        <br />
                                        with me.
                                    </Typography>

                                    <Typography
                                        variant="body"
                                        className="mt-8 max-w-md text-sm leading-7 text-neutral-300 sm:text-base"
                                    >
                                        Siap membuat pengalaman web yang fungsional, cepat, dan berkarakter untuk bisnis maupun proyek personal Anda?
                                    </Typography>

                                    <Typography
                                        variant="body"
                                        className="mt-5 max-w-md text-sm leading-7 text-neutral-300 sm:text-base"
                                    >
                                        Isi formulir di samping untuk mulai berdiskusi mengenai kebutuhan proyek Anda.
                                    </Typography>

                                    <div className="mt-6 text-sm leading-7 text-neutral-300 sm:text-base">
                                        <p>Atau kirim email langsung melalui:</p>
                                        <a
                                            href={`mailto:${CONTACT_INFO.email}`}
                                            className="font-medium text-[#FFF000] underline decoration-[#FFF000]/70 underline-offset-4 transition hover:text-lime-300"
                                        >
                                            {CONTACT_INFO.email}
                                        </a>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-6 lg:col-start-7">
                                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                                    <div className="flex flex-col gap-2">
                                        <label
                                            htmlFor="contact-name"
                                            className="text-sm font-semibold text-white"
                                        >
                                            Name{" "}
                                            <span className="font-normal text-neutral-400">
                                                (required)
                                            </span>
                                        </label>
                                        <Input
                                            id="contact-name"
                                            type="text"
                                            required
                                            placeholder="Nama lengkap Anda"
                                            value={formData.name}
                                            onChange={handleChange("name")}
                                            radius={10}
                                            surfaceColor="#F5F5F5"
                                            color="#FFF000"
                                        />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label
                                            htmlFor="contact-email"
                                            className="text-sm font-semibold text-white"
                                        >
                                            Email{" "}
                                            <span className="font-normal text-neutral-400">
                                                (required)
                                            </span>
                                        </label>
                                        <Input
                                            id="contact-email"
                                            type="email"
                                            required
                                            placeholder="nama@email.com"
                                            value={formData.email}
                                            onChange={handleChange("email")}
                                            radius={10}
                                            surfaceColor="#F5F5F5"
                                            color="#FFF000"
                                        />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label
                                            htmlFor="contact-message"
                                            className="text-sm font-semibold text-white"
                                        >
                                            Message
                                        </label>
                                        <Textarea
                                            id="contact-message"
                                            rows={5}
                                            placeholder="Ceritakan singkat tentang proyek atau ide Anda..."
                                            value={formData.message}
                                            onChange={handleChange("message")}
                                            radius={10}
                                            surfaceColor="#F5F5F5"
                                            color="#FFF000"
                                        />
                                    </div>

                                    <div className="mt-2 flex flex-wrap items-center gap-4">
                                        <Button
                                            type="submit"
                                            width="auto"
                                            size="lg"
                                            shape="pill"
                                            variant="filled"
                                            color="#FFF000"
                                            className="!px-8 !font-semibold !text-neutral-950 transition hover:-translate-y-0.5 hover:shadow-lg"
                                        >
                                            Contact Us
                                        </Button>

                                        {submitted && (
                                            <span className="text-xs text-lime-300">
                                                Membuka aplikasi email Anda...
                                            </span>
                                        )}
                                    </div>
                                </form>
                            </div>
                        </div>
                    </Container>
                </div>
            </div>
        </>
    );
}

Contact.layout = (page) => <PortfolioLayout>{page}</PortfolioLayout>;

export default Contact;
