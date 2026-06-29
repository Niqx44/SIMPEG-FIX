package models

import (
	"time"
)

// Notifikasi represents notification data from t_notifikasi
type Notifikasi struct {
	IDNotif    int64     `json:"id_notif"`
	IDPegawai  int64     `json:"id_pegawai"`
	JenisNotif string    `json:"jenis_notif"`
	Judul      string    `json:"judul"`
	Deskripsi  string    `json:"deskripsi"`
	IsRead     bool      `json:"is_read"`
	Status     string    `json:"status"`
	CDate      time.Time `json:"c_date"`
	UDate      time.Time `json:"u_date"`
}

// CreateNotifikasiRequest represents request for creating notification
type CreateNotifikasiRequest struct {
	IDPegawai  int64  `json:"id_pegawai" validate:"required"`
	JenisNotif string `json:"jenis_notif" validate:"required"`
	Judul      string `json:"judul" validate:"required"`
	Deskripsi  string `json:"deskripsi" validate:"required"`
}

// NotifikasiResponse represents response for notification data
type NotifikasiResponse struct {
	IDNotif    int64  `json:"id_notif"`
	IDPegawai  int64  `json:"id_pegawai"`
	JenisNotif string `json:"jenis_notif"`
	Judul      string `json:"judul"`
	Deskripsi  string `json:"deskripsi"`
	IsRead     bool   `json:"is_read"`
	Status     string `json:"status"`
	CDate      string `json:"c_date"`
	UDate      string `json:"u_date"`
	NIP        string `json:"nip,omitempty"`
	Nama       string `json:"nama,omitempty"`
	Foto       string `json:"foto,omitempty"`
}
