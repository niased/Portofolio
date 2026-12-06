import { Head, router } from "@inertiajs/react";
import CustomCard from "@/components/gabungan/dasar/CustomCard";
import Typography from "@/components/gabungan/dasar/Typography";
import Button from "@/components/gabungan/dasar/Button";
import Badge from "@/components/gabungan/dasar/Badge";
import Icon from "@/components/gabungan/dasar/Icon";
import Divider from "@/components/gabungan/layouts/Divider";
import { Section } from "@/components/gabungan/layouts/Layout";

const STATUS_META = {
    403: {
        code: "403",
        label: "Forbidden",
        title: "Akses tidak diizinkan",
        description: "Halaman atau tindakan ini membutuhkan izin akses yang sesuai.",
        badgeColor: "amber",
        icon: "lock",
    },
    404: {
        code: "404",
        label: "Not Found",
        title: "Halaman tidak ditemukan",
        description: "Alamat yang dituju tidak tersedia atau sudah dipindahkan.",
        badgeColor: "blue",
        icon: "search",
    },
    419: {
        code: "419",
        label: "Session Expired",
        title: "Sesi telah berakhir",
        description: "Muat ulang halaman untuk melanjutkan aktivitas Anda.",
        badgeColor: "amber",
        icon: "refresh",
    },
    429: {
        code: "429",
        label: "Too Many Requests",
        title: "Terlalu banyak permintaan",
        description: "Tunggu beberapa saat sebelum mencoba kembali.",
        badgeColor: "amber",
        icon: "info",
    },
    500: {
        code: "500",
        label: "Server Error",
        title: "Terjadi gangguan pada server",
        description: "Permintaan tidak dapat diproses saat ini. Silakan coba lagi.",
        badgeColor: "red",
        icon: "warning",
    },
    503: {
        code: "503",
        label: "Maintenance",
        title: "Layanan sedang pemeliharaan",
        description: "Sistem sedang diperbarui dan akan segera kembali normal.",
        badgeColor: "blue",
        icon: "settings",
    },
};

export default function Error({ status = 500, message = "" }) {
    const codeNumber = Number(status) || 500;
    const meta = STATUS_META[codeNumber] ?? {
        code: String(codeNumber),
        label: "Error",
        title: "Terjadi kesalahan",
        description: "Permintaan tidak dapat diselesaikan saat ini.",
        badgeColor: "red",
        icon: "warning",
    };

    const currentPath =
        typeof window !== "undefined" ? window.location.pathname : "/";

    const handleBack = () => {
        if (typeof window !== "undefined" && window.history.length > 1) {
            window.history.back();
            return;
        }
        router.visit("/");
    };

    const handleReload = () => {
        if (typeof window !== "undefined") {
            window.location.reload();
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-[#0b0a0e] dark:text-neutral-100">
            <Head title={`${meta.code} · ${meta.title}`} />

            <Section
                spacing="2xl"
                container
                containerSize="md"
                containerPadding="lg"
                className="flex min-h-screen items-center justify-center !bg-transparent"
            >
                <CustomCard
                    variant="default"
                    radius={16}
                    padding={28}
                    gap={20}
                    className="w-full max-w-xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-[#131217]"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <span className="grid size-9 place-items-center rounded-lg border border-neutral-200 bg-neutral-100 dark:border-white/10 dark:bg-white/[0.04]">
                                <Icon name={meta.icon} size={16} color="currentColor" />
                            </span>
                            <Typography variant="mono" size={13} weight="semibold" color="muted">
                                HTTP {meta.code}
                            </Typography>
                        </div>

                        <Badge label={meta.label} size="xs" variant="soft" color={meta.badgeColor} />
                    </div>

                    <div className="space-y-2">
                        <Typography variant="h2" size={26} weight="semibold" className="tracking-tight">
                            {meta.title}
                        </Typography>
                        <Typography variant="body" size={14} color="muted" className="leading-relaxed">
                            {message || meta.description}
                        </Typography>
                    </div>

                    <div className="rounded-lg border border-neutral-200/80 bg-neutral-100/70 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                        <Typography variant="mono" size={11} color="muted" className="block truncate">
                            {currentPath}
                        </Typography>
                    </div>

                    <Divider lineStyle="solid" />

                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                width="auto"
                                size={36}
                                radius={8}
                                variant="outlined"
                                color="default"
                                onClick={handleBack}
                            >
                                <Icon name="arrowLeft" size={14} color="currentColor" />
                                <span>Kembali</span>
                            </Button>

                            <Button
                                width="auto"
                                size={36}
                                radius={8}
                                variant="outlined"
                                color="default"
                                onClick={handleReload}
                            >
                                <Icon name="refresh" size={14} color="currentColor" />
                                <span>Muat Ulang</span>
                            </Button>
                        </div>

                        <Button
                            width="auto"
                            size={36}
                            radius={8}
                            variant="filled"
                            color="auto"
                            onClick={() => router.visit("/")}
                        >
                            <Icon name="home" size={14} color="currentColor" />
                            <span>Beranda</span>
                        </Button>
                    </div>
                </CustomCard>
            </Section>
        </div>
    );
}
