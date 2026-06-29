package models

import (
	"database/sql"
	"time"
)

// RiwayatDiklat represents training history data from t_riwayat_diklat
type RiwayatDiklat struct {
	IDDiklat      int64          `json:"id_diklat"`
	IDPegawai     int64          `json:"id_pegawai"`
	JenisDiklat   sql.NullString `json:"jenis_diklat"`
	Diklat        sql.NullString `json:"diklat"`
	TglAwal       sql.NullTime   `json:"tgl_awal"`
	TglAkhir      sql.NullTime   `json:"tgl_akhir"`
	Penyelenggara sql.NullString `json:"penyelenggara"`
	NoSK          sql.NullString `json:"no_sk"`
	Lokasi        sql.NullString `json:"lokasi"`
	Ket           sql.NullString `json:"ket"`
	File          sql.NullString `json:"file"`
	CDate         sql.NullTime   `json:"c_date"`
	UDate         sql.NullTime   `json:"u_date"`
	Catatan       sql.NullString `json:"catatan"`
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

// CreateRiwayatDiklatRequest represents request for creating riwayat diklat
type CreateRiwayatDiklatRequest struct {
	IDPegawai     int64  `json:"id_pegawai" validate:"required"`
	JenisDiklat   string `json:"jenis_diklat"`
	Diklat        string `json:"diklat"`
	TglAwal       string `json:"tgl_awal"`
	TglAkhir      string `json:"tgl_akhir"`
	Penyelenggara string `json:"penyelenggara"`
	NoSK          string `json:"no_sk"`
	Lokasi        string `json:"lokasi"`
	Ket           string `json:"ket"`
	File          string `json:"file"`
	Catatan       string `json:"catatan"`
}

// UpdateRiwayatDiklatRequest represents request for updating riwayat diklat
type UpdateRiwayatDiklatRequest struct {
	JenisDiklat   string `json:"jenis_diklat"`
	Diklat        string `json:"diklat"`
	TglAwal       string `json:"tgl_awal"`
	TglAkhir      string `json:"tgl_akhir"`
	Penyelenggara string `json:"penyelenggara"`
	NoSK          string `json:"no_sk"`
	Lokasi        string `json:"lokasi"`
	Ket           string `json:"ket"`
	File          string `json:"file"`
	Catatan       string `json:"catatan"`
}

// RiwayatDiklatResponse represents response for riwayat diklat data
type RiwayatDiklatResponse struct {
	IDDiklat      int64      `json:"id_diklat"`
	IDPegawai     int64      `json:"id_pegawai"`
	JenisDiklat   string     `json:"jenis_diklat"`
	Diklat        string     `json:"diklat"`
	TglAwal       string     `json:"tgl_awal"`
	TglAkhir      string     `json:"tgl_akhir"`
	Penyelenggara string     `json:"penyelenggara"`
	NoSK          string     `json:"no_sk"`
	Lokasi        string     `json:"lokasi"`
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
