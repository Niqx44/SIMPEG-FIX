package models

import (
	"database/sql"
	"time"
)

// RiwayatJabatan represents position history data from t_riwayat_jabatan
type RiwayatJabatan struct {
	IDRijab        int64          `json:"id_rijab"`
	IDPegawai      int64          `json:"id_pegawai"`
	IDJabatan      sql.NullInt64  `json:"id_jabatan"`
	IDJenisJabatan sql.NullInt64  `json:"id_jenis_jabatan"`
	KUM            sql.NullInt64  `json:"kum"`
	TMT            sql.NullTime   `json:"tmt"`
	File           sql.NullString `json:"file"`
	Catatan        sql.NullString `json:"catatan"`
	IDStatus       sql.NullInt64  `json:"id_status"`
	DeletedAt      sql.NullTime   `json:"deleted_at"`
	ApprovedBy     sql.NullInt64  `json:"approved_by"`
	ApprovedAt     sql.NullTime   `json:"approved_at"`
	ApprovalNote   sql.NullString `json:"approval_note"`
	CDate          sql.NullTime   `json:"c_date"`
	UDate          sql.NullTime   `json:"u_date"`

	// Joined fields
	NamaJabatan      sql.NullString `json:"nama_jabatan"`
	NamaJenisJabatan sql.NullString `json:"nama_jenis_jabatan"`
	StatusKode       sql.NullString `json:"status_kode"`
	StatusNama       sql.NullString `json:"status_nama"`
	NIP              sql.NullString `json:"nip"`
	NamaPegawai      sql.NullString `json:"nama_pegawai"`
}

// CreateRiwayatJabatanRequest represents request for creating riwayat jabatan
type CreateRiwayatJabatanRequest struct {
	IDPegawai      int64  `json:"id_pegawai" validate:"required"`
	IDJabatan      int64  `json:"id_jabatan"`
	IDJenisJabatan int64  `json:"id_jenis_jabatan"`
	KUM            int64  `json:"kum"`
	TMT            string `json:"tmt"`
	File           string `json:"file"`
	Catatan        string `json:"catatan"`
}

// UpdateRiwayatJabatanRequest represents request for updating riwayat jabatan
type UpdateRiwayatJabatanRequest struct {
	IDJabatan      int64  `json:"id_jabatan"`
	IDJenisJabatan int64  `json:"id_jenis_jabatan"`
	KUM            int64  `json:"kum"`
	TMT            string `json:"tmt"`
	File           string `json:"file"`
	Catatan        string `json:"catatan"`
}

// RiwayatJabatanResponse represents response format for riwayat jabatan
type RiwayatJabatanResponse struct {
	IDRijab          int64      `json:"id_rijab"`
	IDPegawai        int64      `json:"id_pegawai"`
	IDJabatan        int64      `json:"id_jabatan"`
	IDJenisJabatan   int64      `json:"id_jenis_jabatan"`
	KUM              int64      `json:"kum"`
	TMT              string     `json:"tmt"`
	File             string     `json:"file"`
	Catatan          string     `json:"catatan"`
	IDStatus         int64      `json:"id_status"`
	DeletedAt        *time.Time `json:"deleted_at"`
	ApprovedBy       int64      `json:"approved_by"`
	ApprovedAt       *time.Time `json:"approved_at"`
	ApprovalNote     string     `json:"approval_note"`
	CDate            string     `json:"c_date"`
	UDate            string     `json:"u_date"`
	NamaJabatan      string     `json:"nama_jabatan"`
	NamaJenisJabatan string     `json:"nama_jenis_jabatan"`
	StatusKode       string     `json:"status_kode"`
	StatusNama       string     `json:"status_nama"`
	NIP              string     `json:"nip"`
	NamaPegawai      string     `json:"nama_pegawai"`
}
