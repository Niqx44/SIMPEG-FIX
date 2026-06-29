package models

import "github.com/golang-jwt/jwt/v5"

type LoginRequest struct {
	NIP      string `json:"nip" validate:"required"`
	Password string `json:"password" validate:"required"`
}

type LoginResponse struct {
	Token                 string      `json:"token"`
	RefreshToken          string      `json:"refresh_token"`
	RefreshTokenExpiresAt int64       `json:"refresh_token_expires_at"`
	User                  UserProfile `json:"user"`
	Roles                 []string    `json:"roles"`
	ExpireAt              int64       `json:"expire_at"`
}

type UserProfile struct {
	IDPegawai     int64    `json:"id_pegawai"`
	NIP           string   `json:"nip"`
	Nama          string   `json:"nama"`
	Email         string   `json:"email"`
	NoHP          string   `json:"no_hp"`
	Foto          string   `json:"foto"`
	IsActive      bool     `json:"is_active"`
	StatusPegawai string   `json:"status_pegawai"`
	Roles         []string `json:"roles,omitempty"`
}

type UserRole struct {
	IDUserRole int64 `json:"id_user_role"`
}

type Role struct {
	IDRole   int64  `json:"id_role"`
	NamaRole string `json:"nama_role"`
}

type JWTClaims struct {
	IDPegawai int64    `json:"id_pegawai"`
	NIP       string   `json:"nip"`
	Roles     []string `json:"roles"`
	jwt.RegisteredClaims
}

type ChangePasswordRequest struct {
	CurrentPassword string `json:"current_password" validate:"required"`
	NewPassword     string `json:"new_password" validate:"required,min=6"`
	ConfirmPassword string `json:"confirm_password" validate:"required"`
}
