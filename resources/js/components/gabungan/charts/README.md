# Chart components — Mantine

Komponen chart modular untuk React + Mantine. Tidak menggunakan shadcn dan tidak memerlukan `index.js`.

## Struktur

```text
chart/
├── Chart.jsx
├── ChartCard.jsx
├── LineChart.jsx
├── AreaChart.jsx
├── BarChart.jsx
├── DonutChart.jsx
├── PieChart.jsx
├── CompositeChart.jsx
├── RadarChart.jsx
├── ScatterChart.jsx
└── README.md
```

## Dependensi

Proyek sudah memiliki `@mantine/core`, `@mantine/charts`, dan `recharts`, jadi tidak perlu memasangnya lagi jika versi tersebut masih terpasang.

Di entry file (`app.jsx`), pastikan stylesheet berikut diimpor satu kali:

```jsx
import '@mantine/core/styles.css';
import '@mantine/charts/styles.css';
import '@mantine/dates/styles.css';
```

## Contoh penggunaan facade `Chart`

```jsx
import Chart from '@/components/gabungan/charts/Chart';

const data = [
    { month: 'Jan', desktop: 120, mobile: 80 },
    { month: 'Feb', desktop: 150, mobile: 100 },
    { month: 'Mar', desktop: 135, mobile: 110 },
];

export default function Statistik() {
    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Chart
                type="line"
                title="Pengunjung"
                description="Perbandingan pengunjung per bulan"
                data={data}
                dataKey="month"
                series={[
                    { name: 'desktop', label: 'Desktop', color: 'red.6' },
                    { name: 'mobile', label: 'Mobile', color: 'blue.6' },
                ]}
                h={300}
            />

            <Chart
                type="bar"
                title="Penjualan"
                data={data}
                dataKey="month"
                series={[
                    { name: 'desktop', label: 'Desktop', color: 'red.6' },
                    { name: 'mobile', label: 'Mobile', color: 'blue.6' },
                ]}
                h={300}
            />
        </div>
    );
}
```

## Donut / Pie

Donut dan Pie memakai format data `{ name, value, color? }`.

```jsx
<Chart
    type="donut"
    title="Status pekerjaan"
    data={[
        { name: 'Selesai', value: 24, color: 'green.6' },
        { name: 'Proses', value: 12, color: 'blue.6' },
        { name: 'Kendala', value: 4, color: 'red.6' },
    ]}
    size={220}
/>
```

## Memakai chart khusus secara langsung

```jsx
import LineChart from '@/components/gabungan/charts/LineChart';

<LineChart
    data={data}
    dataKey="month"
    series={[{ name: 'desktop', label: 'Desktop', color: 'red.6' }]}
    h={280}
/>
```

## Props facade `Chart`

- `type`: `line`, `area`, `bar`, `donut`, `pie`, `composite`, `radar`, atau `scatter`.
- `title`, `description`, `action`: isi header kartu.
- `loading`: tampilkan indikator loading.
- `data`: data chart.
- `emptyMessage`: pesan ketika data kosong.
- `card`: `false` jika tidak ingin dibungkus `ChartCard`.
- `chartProps`: props tambahan yang diteruskan ke chart.
- Props lain seperti `dataKey`, `series`, `h`, `size`, `withLegend`, dan `withDots` diteruskan ke chart sesuai tipe chart.

Catatan: API props tiap chart Mantine bisa berbeda. Untuk `DonutChart` dan `PieChart`, gunakan format data `{ name, value, color? }`; untuk chart berbasis sumbu, umumnya gunakan `data`, `dataKey`, dan `series`.
