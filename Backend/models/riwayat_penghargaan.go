package models

import (
	"database/sql"
	"time"
)

// RiwayatPenghargaan represents award history data from t_riwayat_penghargaan
type RiwayatPenghargaan struct {
	IDPenghargaan int64          `json:"id_ripeng"`
	IDPegawai     int64          `json:"id_pegawai"`
	Penghargaan   sql.NullString `json:"penghargaan"`
	Tingkat       sql.NullString `json:"tingkat"`
	Penyelenggara sql.NullString `json:"penyelenggara"`
	Tgl           sql.NullTime   `json:"tgl"`
	NoPenghargaan sql.NullString `json:"no_penghargaan"`
	Ket           sql.NullString `json:"ket"`
	File          sql.NullString `json:"file"`
	Catatan       sql.NullString `json:"catatan"`
	CDate         sql.NullTime   `json:"c_date"`
	UDate         sql.NullTime   `json:"u_date"`
	IDStatus      sql.NullInt64  `json:"id_status"`
	DeletedAt     sql.NullTime   `json:"deleted_at"`
	ApprovedBy    sql.NullInt64  `json:"approved_by"`
	ApprovedAt    sql.NullTime   `json:"approved_at"`
	ApprovalNote  sql.NullString `json:"approval_note"`

	// Joined fields
	StatusKode  sql.NullString `json:"status_kode"`
	StatusNama  sql.NullString `json:"status_nama"`
	NIP         sql.NullString `json:"nip"`
	NamaPegawai sql.NullString `json:"nama_pegawai"`
}

// CreateRiwayatPenghargaanRequest represents request for creating riwayat penghargaan
type CreateRiwayatPenghargaanRequest struct {
	IDPegawai     int64  `json:"id_pegawai" validate:"required"`
	Penghargaan   string `json:"penghargaan"`
	Tingkat       string `json:"tingkat"`
	Penyelenggara string `json:"penyelenggara"`
	Tgl           string `json:"tgl"`
	NoPenghargaan string `json:"no_penghargaan"`
	Ket           string `json:"ket"`
	File          string `json:"file"`
	Catatan       string `json:"catatan"`
}

// UpdateRiwayatPenghargaanRequest represents request for updating riwayat penghargaan
type UpdateRiwayatPenghargaanRequest struct {
	Penghargaan   string `json:"penghargaan"`
	Tingkat       string `json:"tingkat"`
	Penyelenggara string `json:"penyelenggara"`
	Tgl           string `json:"tgl"`
	NoPenghargaan string `json:"no_penghargaan"`
	Ket           string `json:"ket"`
	File          string `json:"file"`
	Catatan       string `json:"catatan"`
}

// RiwayatPenghargaanResponse represents response for riwayat penghargaan data
type RiwayatPenghargaanResponse struct {
	IDPenghargaan int64      `json:"id_ripeng"`
	IDPegawai     int64      `json:"id_pegawai"`
	Penghargaan   string     `json:"penghargaan"`
	Tingkat       string     `json:"tingkat"`
	Penyelenggara string     `json:"penyelenggara"`
	Tgl           string     `json:"tgl"`
	NoPenghargaan string     `json:"no_penghargaan"`
	Ket           string     `json:"ket"`
	File          string     `json:"file"`
	Catatan       string     `json:"catatan"`
	IDStatus      int64      `json:"id_status"`
	DeletedAt     *time.Time `json:"deleted_at"`
	ApprovedBy    int64      `json:"approved_by"`
	ApprovedAt    *time.Time `json:"approved_at"`
	ApprovalNote  string     `json:"approval_note"`
	CDate         string     `json:"c_date"`
	UDate         string     `json:"u_date"`
	StatusKode    string     `json:"status_kode"`
	StatusNama    string     `json:"status_nama"`
	NIP           string     `json:"nip"`
	NamaPegawai   string     `json:"nama_pegawai"`
}
