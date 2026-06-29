package models

import "time"

// Pengumuman represents the pengumuman table structure
type Pengumuman struct {
	ID        int64      `json:"id" db:"id"`
	Judul     string     `json:"judul" db:"judul"`
	Isi       string     `json:"isi" db:"isi"`
	Kategori  string     `json:"kategori" db:"kategori"`
	Tanggal   string     `json:"tanggal" db:"tanggal"`
	Penting   bool       `json:"penting" db:"penting"`
	IsShow    bool       `json:"is_show" db:"is_show"`
	File      string     `json:"file" db:"file"`
	CreatedAt time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt time.Time  `json:"updated_at" db:"updated_at"`
	DeletedAt *time.Time `json:"deleted_at,omitempty" db:"deleted_at"`
}

// CreatePengumumanRequest represents the request structure for creating pengumuman
type CreatePengumumanRequest struct {
	Judul    string `json:"judul" validate:"required"`
	Isi      string `json:"isi" validate:"required"`
	Kategori string `json:"kategori" validate:"required"`
	Tanggal  string `json:"tanggal" validate:"required"`
	Penting  bool   `json:"penting"`
	IsShow   bool   `json:"is_show"`
	File     string `json:"file,omitempty"`
}

// UpdatePengumumanRequest represents the request structure for updating pengumuman
type UpdatePengumumanRequest struct {
	Judul    string `json:"judul" validate:"required"`
	Isi      string `json:"isi" validate:"required"`
	Kategori string `json:"kategori" validate:"required"`
	Tanggal  string `json:"tanggal" validate:"required"`
	Penting  bool   `json:"penting"`
	IsShow   bool   `json:"is_show"`
	File     string `json:"file,omitempty"`
}

// PengumumanResponse represents the response structure for pengumuman
type PengumumanResponse struct {
	ID        int64     `json:"id"`
	Judul     string    `json:"judul"`
	Isi       string    `json:"isi"`
	Kategori  string    `json:"kategori"`
	Tanggal   string    `json:"tanggal"`
	Penting   bool      `json:"penting"`
	IsShow    bool      `json:"is_show"`
	File      string    `json:"file,omitempty"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// PengumumanListResponse represents the response structure for multiple pengumuman
type PengumumanListResponse struct {
	Success bool                 `json:"success"`
	Message string               `json:"message"`
	Data    []PengumumanResponse `json:"data"`
}

// PengumumanDetailResponse represents the response structure for single pengumuman
type PengumumanDetailResponse struct {
	Success bool               `json:"success"`
	Message string             `json:"message"`
	Data    PengumumanResponse `json:"data"`
}
