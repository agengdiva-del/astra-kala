# Panduan Build APK Astra Kala di GitHub

Proyek ini sudah dilengkapi **logo APK**, **konfigurasi Capacitor**, **PWA**, dan **workflow GitHub Actions** (`.github/workflows/build-apk.yml`) sehingga kamu bisa langsung menghasilkan file `.apk` tanpa perlu menginstal Android Studio.

## Langkah Cepat (3 Menit)
1. **Upload / Push proyek ini ke repository GitHub** (branch `main` atau `master`).
   - Pastikan folder `.github/workflows/build-apk.yml`, `capacitor.config.json`, `resources/`, dan `public/` ikut ter-upload.
2. **Buka tab `Actions` di repository GitHub kamu.**
   - Workflow **Build Android APK** akan berjalan otomatis setiap kali kamu push ke `main`/`master`.
   - Bisa juga dijalankan manual dengan klik **Build Android APK** → **Run workflow**.
3. **Download file APK:**
   - Setelah workflow selesai (ikon centang hijau, sekitar 4–6 menit), klik hasil run tersebut.
   - Di bagian **Artifacts**, klik **AstraKala-WasiatLangit-APK** untuk mengunduh file zip berisi `AstraKala-WasiatLangit-debug.apk`.
   - Ekstrak zip, kirim `.apk` ke HP Android, lalu install.

## Tips Tambahan
- **Release otomatis:** Jika kamu membuat tag versi (misal `v1.0.0`), APK juga otomatis dilampirkan di halaman **Releases** GitHub.
- **Logo APK:** Sumber logo ada di `resources/icon.png`, `resources/icon-only.png`, `resources/icon-background.png`, dan `resources/splash.png`.
- **Mode Layar:** APK otomatis berjalan dalam mode *landscape* (mendatar) dengan akselerasi perangkat keras untuk grafis 3D yang mulus.
