# Simpeg Backend API

Backend API untuk Sistem Informasi Kepegawaian (Simpeg) menggunakan Golang Fiber dan PostgreSQL.

## 📋 Persyaratan

- Go 1.19+
- PostgreSQL 12+
- Database: `simpeg_db` dengan schema `simpeg`

## 🚀 Setup

1. Clone repository
2. Copy file environment:
   ```bash
   cp .env.example .env
   ```

3. Edit file `.env` sesuai konfigurasi database:
   ```env
   DB_HOST=localhost
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_NAME=simpeg_db
   DB_PORT=5432
   SERVER_PORT=3000
   ```

4. Install dependencies:
   ```bash
   go mod download
   ```

5. Jalankan server:
   ```bash
   go run main.go
   ```

## 📚 API Endpoints

### Health Check
- `GET /health` - Cek status API

### Pegawai (Contoh Implementasi)
- `GET /api/v1/pegawai` - Ambil semua data pegawai
- `GET /api/v1/pegawai/:id` - Ambil data pegawai berdasarkan ID
- `GET /api/v1/pegawai/nip/:nip` - Ambil data pegawai berdasarkan NIP
- `POST /api/v1/pegawai` - Tambah pegawai baru
- `PUT /api/v1/pegawai/:id` - Update data pegawai
- `DELETE /api/v1/pegawai/:id` - Hapus data pegawai

## 🏗️ Struktur Proyek

```
Backend/
├── config/          # Konfigurasi database dan app
├── handlers/        # HTTP handlers
├── services/        # Business logic
├── repositories/    # Database operations
├── models/          # Data models dan request structs
├── utils/           # Helper functions dan middleware
└── main.go          # Entry point
```

## 📝 Aturan Penting

1. **Schema Database**: Semua query HARUS menggunakan schema `simpeg`
   - Contoh: `SELECT * FROM simpeg.pegawai`
   
2. **Struktur Database**: 
   - DILARANG membuat tabel baru
   - DILARANG mengubah struktur tabel yang ada
   - Hanya gunakan tabel yang sudah tersedia di schema `simpeg`

3. **Field Validation**:
   - Jika frontend membutuhkan field yang tidak ada di database, LAPORKAN
   - JANGAN menambahkan kolom baru ke database

## 🔧 Konfigurasi Database

Pastikan database PostgreSQL sudah dibuat dengan:
- Nama database: `simpeg_db`
- Schema: `simpeg`
- Tabel-tabel sudah ada dan final

## 📝 Contoh Request

### Create Pegawai
```json
POST /api/v1/pegawai
{
  "nip": "123456789",
  "nama": "John Doe",
  "email": "john@example.com",
  "alamat": "Jakarta",
  "telepon": "08123456789",
  "jabatan": "Software Engineer",
  "departemen": "IT",
  "status": "Aktif"
}
```

### Response Format
```json
{
  "success": true,
  "message": "Pegawai created successfully",
  "data": {
    "id": 1,
    "nip": "123456789",
    "nama": "John Doe",
    ...
  }
}
```

## 🚨 Error Handling

API menggunakan format response yang konsisten:
```json
{
  "success": false,
  "message": "Error message",
  "error": "Error message"
}
```

Status codes yang digunakan:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error
