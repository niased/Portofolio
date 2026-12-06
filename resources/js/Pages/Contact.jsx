import { Head } from "@inertiajs/react";
import PortfolioLayout from "@/Layouts/PortfolioLayout";
import Button from "@/components/gabungan/dasar/Button";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Icon from "@/components/gabungan/dasar/Icon";
import Typography from "@/components/gabungan/dasar/Typography";
import { Section } from "@/components/gabungan/layouts/Layout";

const contacts = [
    { label: "Email", detail: "Let's talk", href: "mailto:hello@example.com", icon: "mail", external: false },
    { label: "GitHub", detail: "Explore my repositories", href: "https://github.com/", icon: "github", external: true },
    { label: "LinkedIn", detail: "Connect with me", href: "https://linkedin.com/", icon: "linkedin", external: true },
];

function Contact() {
    return (
        <>
            <Head title="Contact | Riza Pahlevi" />

            <Section
                id="contact"
                spacing={64}
                container
                containerSize={1280}
                containerPadding={28}
                variant="transparent"
                className="!bg-transparent text-neutral-950 transition-colors duration-300 dark:text-neutral-100"
            >
                <Typography variant="overline" color="muted">Get in touch</Typography>
                <Typography variant="h1" size="7xl" weight="semibold" leading="tight" className="mt-5 max-w-3xl tracking-tight">
                    Have an idea?<br /><span className="text-neutral-400 dark:text-neutral-500">Let's connect.</span>
                </Typography>
                <Typography variant="lead" color="muted" className="mt-7 max-w-xl text-base leading-8">
                    Terbuka untuk berbagi ide, berdiskusi tentang pengembangan web, dan membangun koneksi baru.
                </Typography>

                <div className="mt-12 grid gap-3">
                    {contacts.map(({ label, detail, href, icon, external }) => (
                        <CustomCard
                            key={label}
                            as="a"
                            href={href}
                            target={external ? "_blank" : undefined}
                            rel={external ? "noopener noreferrer" : undefined}
                            variant="outlined"
                            color="default"
                            shape="soft"
                            padding="p-5 sm:p-6"
                            className="group flex-row items-center justify-between gap-4 transition hover:-translate-y-0.5 hover:shadow-md"
                            contentClassName="w-full flex-row items-center justify-between gap-4"
                        >
                            <div className="flex min-w-0 items-center gap-4">
                                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 dark:bg-white/[0.08] dark:text-neutral-200">
                                    <Icon name={icon} size={20} />
                                </span>
                                <div className="min-w-0">
                                    <Typography variant="h3" size="base" weight="semibold">{label}</Typography>
                                    <Typography variant="small" color="muted" className="mt-1">{detail}</Typography>
                                </div>
                            </div>
                            <Icon name="arrowUpRight" size={19} fill="current" className="shrink-0 text-neutral-400 transition group-hover:text-neutral-950 dark:group-hover:text-white" />
                        </CustomCard>
                    ))}
                </div>

                <div className="mt-8">
                    <Button as="a" href="mailto:hello@example.com" width="auto" variant="filled" color="black" shape="pill" size="lg" className="gap-2 px-6">
                        <Icon name="mail" size={17} fill="current" /> Send me an email
                    </Button>
                </div>
            </Section>
        </>
    );
}

Contact.layout = (page) => <PortfolioLayout>{page}</PortfolioLayout>;

export default Contact;
