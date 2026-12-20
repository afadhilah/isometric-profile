# Isometric Profile

Generator otomatis grafik kontribusi GitHub **3D Isometrik (SVG)** yang mendukung **Light & Dark Mode**, siap dipasang langsung ke **GitHub Profile README** dan diperbarui rutin menggunakan **GitHub Actions**.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./dist/isometric-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./dist/isometric-light.svg" />
  <img alt="Isometric GitHub Contributions" src="./dist/isometric-light.svg" />
</picture>

## Fitur
- **Zero dependencies** — berjalan langsung dengan Node.js 20+ (native `fetch`, ESM).
- **Pure SVG vector** — tajam di semua resolusi & ringan di-load di GitHub README.
- **Auto Light & Dark Mode** — otomatis menyesuaikan tema GitHub pengunjung.
- **Statistik lengkap** — Total kontribusi, *This week*, *Best day*, *Average/day*, *Longest streak*, dan *Current streak*.
- **Otomatis via GitHub Actions** — update otomatis setiap minggu (atau manual via *Run workflow*).

## Cara Pakai di GitHub Profile README

### 1. Push repo ini ke GitHub
Push ke repo milikmu (bisa langsung di repo profil `username/username` atau di repo terpisah seperti `username/isometric-profile`).

### 2. Aktifkan izin Write di GitHub Actions
Di repo GitHub kamu, buka:
**Settings → Actions → General → Workflow permissions → Read and write permissions → Save**.

### 3. Jalankan Workflow Pertama Kali
Buka tab **Actions → Update Isometric Contributions → Run workflow**.
Workflow akan otomatis mengambil data kontribusimu menggunakan `GITHUB_TOKEN` bawaan dan membuat file:
- `dist/isometric-light.svg`
- `dist/isometric-dark.svg`

> **Catatan (Private Contributions):** `GITHUB_TOKEN` bawaan Actions sudah cukup untuk kontribusi publik. Jika ingin menyertakan kontribusi private, buat Personal Access Token (classic, scope `read:user`), simpan sebagai Secret (misal `GH_STATS_TOKEN`), lalu ubah `GITHUB_TOKEN` di `.github/workflows/update-isometric.yml` ke `${{ secrets.GH_STATS_TOKEN }}`.

### 4. Pasang di `README.md` Profil Kamu
Jika berada di **repo profil yang sama** (`username/username`):
```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./dist/isometric-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./dist/isometric-light.svg" />
  <img alt="Isometric GitHub Contributions" src="./dist/isometric-light.svg" />
</picture>
```

Jika ditaruh di **repo terpisah** (`username/isometric-profile`), gunakan URL raw GitHub:
```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/USERNAME/isometric-profile/main/dist/isometric-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/USERNAME/isometric-profile/main/dist/isometric-light.svg" />
  <img alt="Isometric GitHub Contributions" src="https://raw.githubusercontent.com/USERNAME/isometric-profile/main/dist/isometric-light.svg" />
</picture>
```

## Menjalankan Secara Lokal

Mode demo (tanpa token GitHub):
```bash
npm run generate:demo
```

Dengan data GitHub asli:
```bash
# PowerShell
$env:GITHUB_USERNAME="username-kamu"
$env:GITHUB_TOKEN="ghp_token_kamu"
npm run generate
```

## Kredit
Terinspirasi dari [jasonlong/isometric-contributions](https://github.com/jasonlong/isometric-contributions) (MIT License).
