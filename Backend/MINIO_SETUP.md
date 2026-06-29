# MinIO Setup Guide

## Overview
Sistem sekarang menggunakan MinIO untuk penyimpanan file sebagai pengganti penyimpanan lokal di folder uploads.

## Prerequisites
- Docker atau MinIO terinstall
- Akses ke MinIO server

## Setup MinIO dengan Docker

### 1. Jalankan MinIO dengan Docker
```bash
docker run -p 9000:9000 -p 9001:9001 \
  --name minio \
  -e "MINIO_ROOT_USER=minioadmin" \
  -e "MINIO_ROOT_PASSWORD=minioadmin" \
  -v minio-data:/data \
  minio/minio server /data --console-address ":9001"
```

### 2. Akses MinIO Console
- Buka browser: http://localhost:9001
- Login dengan:
  - Username: `minioadmin`
  - Password: `minioadmin`

## Konfigurasi Environment

### Backend (.env)
```bash
# Database Configuration
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_secure_password
DB_NAME=simpeg_db
DB_PORT=5432

# Server Configuration
SERVER_PORT=3000

# JWT Configuration
JWT_SECRET=your_very_strong_jwt_secret_key_here

# MinIO Configuration
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET_NAME=simpeg-files
MINIO_USE_SSL=false
```

### Frontend (.env.local)
```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001

# MinIO Configuration
NEXT_PUBLIC_MINIO_ENDPOINT=http://localhost:9000
NEXT_PUBLIC_MINIO_BUCKET_NAME=simpeg-files
```

## Cara Kerja Sistem

### Upload File
1. File diupload ke backend
2. Backend menyimpan file sementara di folder `./temp`
3. File diupload ke MinIO dengan nama unik
4. File sementara dihapus
5. Database menyimpan nama file/object name dari MinIO

### Download/View File
1. Frontend meminta URL file ke backend
2. Backend mengenerate URL dari MinIO (presigned URL atau direct URL)
3. Frontend mengakses file langsung dari MinIO

## Struktur File yang Diubah

### Backend
- `services/minio_service.go` - Service untuk interaksi dengan MinIO
- `handlers/upload_handler.go` - Handler yang dimodifikasi untuk menggunakan MinIO
- `main.go` - Initialize MinIO pada startup
- `.env.example` - Konfigurasi MinIO

### Frontend
- `src/services/daftarIndisiplinerService.ts` - Update getFileUrl untuk MinIO
- `.env.local.example` - Konfigurasi MinIO endpoint

## Keuntungan Menggunakan MinIO

1. **Scalability** - Dapat menangani file storage yang besar
2. **S3 Compatible** - Compatible dengan AWS S3 API
3. **High Availability** - Dapat di-setup dalam mode clustered
4. **Security** - Support access control dan encryption
5. **Web Interface** - Ada console untuk management

## Troubleshooting

### Connection Error
Pastikan:
- MinIO server berjalan di port 9000
- Access key dan secret key benar
- Bucket sudah dibuat (otomatis dibuat oleh sistem)

### File Not Found
Pastikan:
- File berhasil diupload ke MinIO
- Object name di database sesuai dengan yang ada di MinIO
- Bucket policy mengizinkan akses

### Permission Error
Pastikan:
- MinIO credentials memiliki akses ke bucket
- Bucket policy sudah dikonfigurasi dengan benar

## Production Setup

Untuk production:
1. Gunakan access key dan secret key yang kuat
2. Enable SSL (MINIO_USE_SSL=true)
3. Setup proper bucket policy
4. Consider menggunakan MinIO Gateway untuk cloud storage
5. Setup backup strategy

## Migration dari Local Storage

File yang sudah ada di folder `uploads` perlu:
1. Diupload manual ke MinIO
2. Update database records dengan object name baru
3. Atau buat script migration untuk otomatisasi
