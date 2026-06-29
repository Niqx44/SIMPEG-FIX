# Troubleshooting Ganti Password

## Masalah yang Ditemukan
1. **404 Not Found**: Route `/auth/change-password` tidak ditemukan
2. **Backend Route Configuration**: Route sebelumnya menggunakan group `protectedAuth` yang terpisah

## Solusi yang Diterapkan
1. **Pindahkan Route**: Memindahkan route ke dalam protected routes yang sudah ada
2. **Endpoint yang Benar**: `POST /api/v1/auth/change-password` (dengan authentication)

## Route Configuration yang Benar
```go
// Di protected routes (dengan AuthMiddleware)
protected.Post("/auth/change-password", authHandler.ChangePassword)
```

## Testing Endpoint
```bash
# Test dengan token invalid (harus dapat "Invalid token")
curl -X POST http://localhost:3001/api/v1/auth/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer invalid_token" \
  -d '{"current_password": "test", "new_password": "newpass123", "confirm_password": "newpass123"}'

# Response yang diharapkan:
{"success":false,"message":"Invalid token","error":"Invalid token"}
```

## Frontend Integration
1. **Service**: `authService.changePassword()` di `src/services/authService.ts`
2. **Component**: Halaman ganti password di `src/app/user/ganti-password/page.tsx`
3. **Error Handling**: Menangani error spesifik dari backend

## Error Messages dari Backend
- `"Current password is incorrect"` → Password lama salah
- `"New password and confirmation do not match"` → Konfirmasi password tidak cocok
- `"User not found"` → User tidak ditemukan
- `"Failed to change password"` → Error umum

## Next Steps
1. **Restart Frontend**: Refresh atau restart development server frontend
2. **Clear Cache**: Clear browser cache jika perlu
3. **Test dengan User Login**: Pastikan user sudah login dan memiliki token yang valid

## Backend Flow
1. **Authentication**: Middleware memvalidasi JWT token
2. **Handler**: `AuthHandler.ChangePassword()` mengambil user ID dari token
3. **Service**: `AuthService.ChangePassword()` melakukan validasi dan update
4. **Repository**: `AuthRepository.UpdatePassword()` mengupdate database
5. **Response**: Success atau error message yang jelas
