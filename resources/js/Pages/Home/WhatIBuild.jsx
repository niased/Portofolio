import { Section } from '@/components/gabungan/layouts/Layout';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';

const capabilities = [
    {
        number: '01',
        icon: 'code',
        title: 'Web development',
        description: 'Menyusun aplikasi dari sisi backend, struktur data, hingga antarmuka yang mendukung alur kerja pengguna.',
        tags: 'Laravel · React · Inertia',
    },
    {
        number: '02',
        icon: 'layers',
        title: 'Reusable interfaces',
        description: 'Membangun komponen yang fleksibel agar perilaku dan tampilan tetap konsisten di berbagai halaman.',
        tags: 'Component design · Tailwind CSS',
    },
    {
        number: '03',
        icon: 'chart',
        title: 'Dashboards & data',
        description: 'Merancang tampilan informasi yang membantu pengguna membaca status, memahami data, dan mengambil tindakan.',
        tags: 'Monitoring · Data visualization',
    },
];

export default function WhatIBuild() {
    return (
        <Section spacing="2xl" container containerSize="xl" background="muted" className="border-y border-neutral-200/80">
            <div className="grid gap-5 md:grid-cols-[0.85fr_1.15fr] md:items-end">
                <div>
                    <Typography variant="overline" color="#737373">Areas of focus</Typography>
                    <Typography variant="h2" as="h2" weight="semibold" tracking="tight" className="mt-3 max-w-xl text-3xl leading-tight sm:text-4xl">
                        From application logic to the interface people use.
                    </Typography>
                </div>
                <Typography variant="body" color="#626262" className="max-w-xl leading-7 md:justify-self-end">
                    Saya tertarik pada titik temu antara kebutuhan operasional, data yang tertata, dan antarmuka yang mudah dipahami.
                </Typography>
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
                {capabilities.map((item) => (
                    <article key={item.number} className="border-t border-neutral-300 pt-5">
                        <div className="flex items-center justify-between">
                            <Typography variant="caption" color="#A3A3A3">{item.number}</Typography>
                            <Icon name={item.icon} size={21} fill="#737373" className="text-neutral-500" aria-hidden="true" />
                        </div>
                        <Typography variant="h3" as="h3" size="xl" weight="semibold" className="mt-5 text-lg">{item.title}</Typography>
                        <Typography variant="body" size="sm" color="#626262" className="mt-3 leading-7">{item.description}</Typography>
                        <Typography variant="caption" color="#737373" className="mt-5 block">{item.tags}</Typography>
                    </article>
                ))}
            </div>
        </Section>
    );
}
