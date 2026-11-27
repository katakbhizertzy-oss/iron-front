# IRON FRONT — 2D run & gun (HTML5 Canvas)

Jalankan lokal (Termux): `python -m http.server 8080` lalu buka `http://localhost:8080`.
GitHub Pages: push semua isi folder ini ke branch `main` (root). `.nojekyll` sudah ada.

Kontrol desktop: A/D/panah gerak, W aim atas, S jongkok (+arah = roll), Space lompat (double jump), J tembak, K granat, Q ganti senjata, L airstrike / keluar kendaraan, Esc pause.
Mobile: tombol layar multi-touch (skala HUD di Settings).

Aset: sprite sheet asli kamu dipotong otomatis oleh `tools/build_assets.py` -> `assets/*/*.png` + `assets/manifest.json`.
Suara: semua dibuat dengan Web Audio API (tanpa file audio).

## Belum / sebagian (jujur)
- Musuh "mutated creature, armored beast, alien": tidak ada sprite di aset -> tidak diimplementasi. Drone memakai sprite helikopter kecil, robot memakai sprite mech.
- Combat aircraft (pesawat) tidak bisa dikendarai; yang bisa: tank, heavy tank, jeep, helikopter, mech.
- Animasi reload tidak ada: pakai sistem ammo terbatas (rifle tak terbatas), tanpa reload.
- Sprite senjata tidak ditampilkan di tangan player (sprite player selalu memegang rifle); efek peluru/muzzle/ledakan unik per senjata.
- Ladder (tangga) belum diimplementasi. Sandstorm/salju/ice/laser/moving platform/icicle ada.
- Roll memakai satu frame bola dari sprite sheet.
- Diuji headless (Chromium) untuk: loading, 5 misi, 3 boss, semua kendaraan, survival, boss rush, arcade, clear screen. Keseimbangan gameplay & kontrol sentuh perlu kamu tes di HP.
