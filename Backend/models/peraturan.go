package models

import "time"

type Peraturan struct {
	ID        int       `json:"id" db:"id"`
	Judul     string    `json:"judul" db:"judul"`
	Peraturan string    `json:"peraturan" db:"peraturan"`
	File      string    `json:"file" db:"file"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
	UpdatedAt time.Time `json:"updated_at" db:"updated_at"`
	DeletedAt *time.Time `json:"deleted_at" db:"deleted_at"`
}

type CreatePeraturanRequest struct {
	Judul     string `json:"judul" binding:"required"`
	Peraturan string `json:"peraturan" binding:"required"`
	File      string `json:"file"`
}

type UpdatePeraturanRequest struct {
	Judul     string `json:"judul" binding:"required"`
	Peraturan string `json:"peraturan" binding:"required"`
	File      string `json:"file"`
}

type PeraturanResponse struct {
	ID        int    `json:"id"`
	Judul     string `json:"judul"`
	Peraturan string `json:"peraturan"`
	File      string `json:"file"`
	CreatedAt string `json:"created_at"`
	UpdatedAt string `json:"updated_at"`
}

type PeraturanListResponse struct {
	Success bool               `json:"success"`
	Message string             `json:"message"`
	Data    []PeraturanResponse `json:"data"`
}

type PeraturanDetailResponse struct {
	Success bool             `json:"success"`
	Message string           `json:"message"`
	Data    PeraturanResponse `json:"data"`
}

type PeraturanCreateResponse struct {
	Success bool             `json:"success"`
	Message string           `json:"message"`
	Data    PeraturanResponse `json:"data"`
}

type PeraturanUpdateResponse struct {
	Success bool             `json:"success"`
	Message string           `json:"message"`
	Data    PeraturanResponse `json:"data"`
}

type PeraturanDeleteResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
}
