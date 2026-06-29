package models

import (
	"database/sql"
	"time"
)

// RiwayatKGB represents KGB history data from t_riwayat_kgb
type RiwayatKGB struct {
	IDRiwayatKGB int64          `json:"id_rikgb"`
	IDPegawai    int64          `json:"id_pegawai"`
	TglKGB       sql.NullTime   `json:"tgl_kgb"`
	MasaKerja    sql.NullString `json:"masa_kerja"`
	File         sql.NullString `json:"file"`
	Catatan      sql.NullString `json:"catatan"`
	CDate        sql.NullTime   `json:"c_date"`
	UDate        sql.NullTime   `json:"u_date"`
	IDStatus     sql.NullInt64  `json:"id_status"`
	DeletedAt    sql.NullTime   `json:"deleted_at"`
	ApprovedBy   sql.NullInt64  `json:"approved_by"`
	ApprovedAt   sql.NullTime   `json:"approved_at"`
	ApprovalNote sql.NullString `json:"approval_note"`

	// Joined fields
	StatusKode  sql.NullString `json:"status_kode"`
	StatusNama  sql.NullString `json:"status_nama"`
	NIP         sql.NullString `json:"nip"`
	NamaPegawai sql.NullString `json:"nama_pegawai"`
}

// CreateRiwayatKGBRequest represents request for creating riwayat KGB
type CreateRiwayatKGBRequest struct {
	IDPegawai int64  `json:"id_pegawai" validate:"required"`
	TglKGB    string `json:"tgl_kgb"`
	MasaKerja string `json:"masa_kerja"`
	File      string `json:"file"`
	Catatan   string `json:"catatan"`
}

// UpdateRiwayatKGBRequest represents request for updating riwayat KGB
type UpdateRiwayatKGBRequest struct {
	TglKGB    string `json:"tgl_kgb"`
	MasaKerja string `json:"masa_kerja"`
	File      string `json:"file"`
	Catatan   string `json:"catatan"`
}

// RiwayatKGBResponse represents response for riwayat KGB data
type RiwayatKGBResponse struct {
	IDRiwayatKGB int64      `json:"id_rikgb"`
	IDPegawai    int64      `json:"id_pegawai"`
	TglKGB       string     `json:"tgl_kgb"`
	MasaKerja    string     `json:"masa_kerja"`
	File         string     `json:"file"`
	Catatan      string     `json:"catatan"`
	IDStatus     int64      `json:"id_status"`
	DeletedAt    *time.Time `json:"deleted_at"`
	ApprovedBy   int64      `json:"approved_by"`
	ApprovedAt   *time.Time `json:"approved_at"`
	ApprovalNote string     `json:"approval_note"`
	CDate        string     `json:"c_date"`
	UDate        string     `json:"u_date"`
	StatusKode   string     `json:"status_kode"`
	StatusNama   string     `json:"status_nama"`
	NIP          string     `json:"nip"`
	NamaPegawai  string     `json:"nama_pegawai"`
}
