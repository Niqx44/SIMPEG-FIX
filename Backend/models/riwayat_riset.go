package models

import (
	"database/sql"
	"time"
)

// RiwayatRiset represents research history data from t_riwayat_riset
type RiwayatRiset struct {
	IDRiset      int64          `json:"id_riset"`
	IDPegawai    int64          `json:"id_pegawai"`
	Publikasi    sql.NullString `json:"publikasi"`
	Tingkat      sql.NullString `json:"tingkat"`
	Jenis        sql.NullString `json:"jenis"`
	Instansi     sql.NullString `json:"instansi"`
	SumberDana   sql.NullString `json:"sumber_dana"`
	Ket          sql.NullString `json:"ket"`
	TglAwal      sql.NullTime   `json:"tgl_awal"`
	TglAkhir     sql.NullTime   `json:"tgl_akhir"`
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

// CreateRiwayatRisetRequest represents request for creating riwayat riset
type CreateRiwayatRisetRequest struct {
	IDPegawai  int64  `json:"id_pegawai" validate:"required"`
	Publikasi  string `json:"publikasi"`
	Tingkat    string `json:"tingkat"`
	Jenis      string `json:"jenis"`
	Instansi   string `json:"instansi"`
	SumberDana string `json:"sumber_dana"`
	Ket        string `json:"ket"`
	TglAwal    string `json:"tgl_awal"`
	TglAkhir   string `json:"tgl_akhir"`
	File       string `json:"file"`
	Catatan    string `json:"catatan"`
}

// UpdateRiwayatRisetRequest represents request for updating riwayat riset
type UpdateRiwayatRisetRequest struct {
	Publikasi  string `json:"publikasi"`
	Tingkat    string `json:"tingkat"`
	Jenis      string `json:"jenis"`
	Instansi   string `json:"instansi"`
	SumberDana string `json:"sumber_dana"`
	Ket        string `json:"ket"`
	TglAwal    string `json:"tgl_awal"`
	TglAkhir   string `json:"tgl_akhir"`
	File       string `json:"file"`
	Catatan    string `json:"catatan"`
}

// RiwayatRisetResponse represents response for riwayat riset data
type RiwayatRisetResponse struct {
	IDRiset      int64      `json:"id_riset"`
	IDPegawai    int64      `json:"id_pegawai"`
	Publikasi    string     `json:"publikasi"`
	Tingkat      string     `json:"tingkat"`
	Jenis        string     `json:"jenis"`
	Instansi     string     `json:"instansi"`
	SumberDana   string     `json:"sumber_dana"`
	Ket          string     `json:"ket"`
	TglAwal      string     `json:"tgl_awal"`
	TglAkhir     string     `json:"tgl_akhir"`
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
