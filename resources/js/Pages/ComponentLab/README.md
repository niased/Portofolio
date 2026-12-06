# Component Lab — Modular Structure

Semua file halaman Component Lab berada di dalam folder `resources/js/Pages/ComponentLab/`.

```text
resources/js/Pages/ComponentLab/
├── ComponentLab.jsx            # Halaman utama: layout, sidebar, preview canvas, state
├── ComponentLabControl.jsx     # Kontrol Select/Input/Range/Toggle dan panel Customize
├── ComponentLabPreview.jsx     # Dispatcher preview berdasarkan kategori
├── data.jsx                    # Katalog kategori, daftar komponen, default settings
├── dasar.jsx                   # Button, CustomCard, Typography, Icon, ApplicationLogo
├── inputs.jsx                  # Input, Search, HybridDropdown
├── feedback.jsx               # Loading, Skeleton, EmptyState, Notifikasi
├── data-visualisasi.jsx       # Tabel, TabelPivot, BarChart, LineChart, DonutChart
├── layout-navigasi.jsx        # Container, Section, Navbar, Breadcrumb, Burger
└── reactbits.jsx              # SpotlightCard, MagicBento, GlassSurface, GradientWaves, Dither
```

## Route Inertia

Karena file halaman utama sekarang berada di `ComponentLab/ComponentLab.jsx`, ubah route di `routes/web.php` menjadi seperti ini:

```php
use Inertia\Inertia;

Route::get('/component-lab', fn () => Inertia::render('ComponentLab/ComponentLab'))
    ->name('component-lab');
```

Jika `use Inertia\Inertia;` sudah ada di file, jangan menambahkannya lagi.

## Cara kerja pemisahan

- `ComponentLab.jsx` mengatur state dan layout; tidak menyimpan markup preview tiap kategori.
- `ComponentLabControl.jsx` mengelola UI kontrol Customize yang berubah mengikuti komponen aktif.
- `ComponentLabPreview.jsx` memilih modul kategori yang sesuai untuk merender preview.
- Modul kategori menangani preview per kelompok, agar perubahan pada satu kategori tidak membuat halaman utama semakin panjang.
- `data.jsx` menjadi satu tempat untuk daftar kategori, komponen, dan nilai pengaturan awal.

Catatan: preview untuk sejumlah komponen masih berupa demonstrasi representatif. Komponen yang sudah terhubung ke implementasi aslinya tetap menggunakan import yang ada di modul tersebut.
