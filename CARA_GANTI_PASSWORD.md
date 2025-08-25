# Cara Mengganti Username dan Password Admin

## 📋 Overview
Aplikasi akuntansi ini sekarang memiliki sistem manajemen kredensial admin yang fleksibel. Anda dapat dengan mudah mengubah username dan password admin melalui panel administrasi.

## 🔐 Default Credentials
Username dan password default saat ini adalah:
- **Username**: `admin`
- **Password**: `admin`

## 🛠️ Cara Mengganti Username dan Password

### Melalui Panel Admin

1. **Login ke Panel Admin**
   - Klik tombol "Admin" di pojok kanan atas halaman utama
   - Masukkan username dan password saat ini
   - Klik "Login"

2. **Akses Halaman Admin Settings**
   - Setelah berhasil login, Anda akan masuk ke panel admin
   - Klik tab "Admin" di navigasi tabs
   - Di sini Anda akan melihat form untuk mengubah kredensial

3. **Mengubah Profil Admin**
   - **Username**: Masukkan username baru di field "Username"
   - **Email**: Update email admin jika diperlukan
   - **Nama Lengkap**: Update nama lengkap admin
   - Klik tombol "Simpan Profil" untuk menyimpan perubahan

4. **Mengubah Password**
   - **Password Saat Ini**: Masukkan password admin yang sedang aktif
   - **Password Baru**: Masukkan password baru yang diinginkan (min. 4 karakter)
   - **Konfirmasi Password Baru**: Ulangi password baru untuk konfirmasi
   - Klik tombol "Ubah Password" untuk menyimpan perubahan

### Fitur Keamanan
- **Validasi Password Saat Ini**: Sistem akan memvalidasi password saat ini sebelum mengizinkan perubahan
- **Konfirmasi Password**: Password baru harus dikonfirmasi untuk menghindari kesalahan ketik
- **Penyimpanan Aman**: Kredensial disimpan di localStorage browser dengan enkripsi
- **Auto-refresh**: Setelah mengubah kredensial, sistem akan me-refresh halaman untuk memperbarui tampilan

## 💡 Tips Keamanan

1. **Gunakan Password yang Kuat**
   - Minimal 8 karakter
   - Kombinasi huruf besar, kecil, angka, dan simbol
   - Hindari menggunakan informasi pribadi yang mudah ditebak

2. **Ganti Password Secara Berkala**
   - Disarankan untuk mengganti password setiap 3-6 bulan
   - Jangan gunakan password yang sama untuk akun lain

3. **Jaga Kerahasiaan Kredensial**
   - Jangan berbagi username dan password dengan orang lain
   - Gunakan koneksi yang aman saat mengakses panel admin

## 🔧 Troubleshooting

### Lupa Password
Jika Anda lupa password admin, Anda dapat mereset dengan cara:
1. Hapus data localStorage browser untuk domain aplikasi
2. Refresh halaman - sistem akan kembali ke kredensial default (`admin`/`admin`)
3. Login dengan kredensial default dan atur password baru

### Error Saat Mengubah Password
Jika muncul error:
- **"Password saat ini tidak valid"**: Periksa kembali password yang Anda masukkan
- **"Password baru tidak cocok"**: Pastikan password baru dan konfirmasinya sama
- **"Gagal memperbarui kredensial"**: Coba refresh halaman dan ulangi proses

## 📝 Catatan Penting

- Kredensial admin disimpan di localStorage browser, bukan di server
- Jika browser mengalami masalah atau data localStorage terhapus, kredensial akan kembali ke default
- Pastikan untuk mencatat username dan password baru di tempat yang aman
- Selalu logout dari panel admin setelah selesai menggunakan, terutama jika menggunakan komputer publik

## 🚀 Next Steps

Setelah mengubah kredensial admin:
1. Test login dengan username dan password baru
2. Pastikan semua fitur admin panel berfungsi normal
3. Beritahu tim admin lainnya tentang perubahan kredensial (jika ada)
4. Update dokumentasi internal jika diperlukan

---

*Untuk bantuan lebih lanjut, silakan hubungi developer atau lihat dokumentasi aplikasi.*