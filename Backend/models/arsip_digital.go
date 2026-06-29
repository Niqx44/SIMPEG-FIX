package models

import (
	"database/sql"
	"time"
)

// ArsipDigital represents digital archive data from t_arsip
type ArsipDigital struct {
	IDArsip      int64          `json:"id_arsip"`
	IDPegawai    int64          `json:"id_pegawai"`
	IDJenisArsip int64          `json:"id_jenis_arsip"`
	File         sql.NullString `json:"file"`
	CDate        sql.NullTime   `json:"c_date"`
	UDate        sql.NullTime   `json:"u_date"`
	IDStatus     sql.NullInt64  `json:"id_status"`
	DeletedAt    sql.NullTime   `json:"deleted_at"`
	ApprovedBy   sql.NullInt64  `json:"approved_by"`
	ApprovedAt   sql.NullTime   `json:"approved_at"`
	ApprovalNote sql.NullString `json:"approval_note"`

	// Joined fields
	JenisArsipNama sql.NullString `json:"jenis_arsip_nama"`
	StatusKode     sql.NullString `json:"status_kode"`
	StatusNama     sql.NullString `json:"status_nama"`
	NIP            sql.NullString `json:"nip"`
	NamaPegawai    sql.NullString `json:"nama_pegawai"`
}

// JenisArsip represents jenis arsip data from m_jenis_arsip
type JenisArsip struct {
	ID        int64          `json:"id"`
	Nama      sql.NullString `json:"nama"`
	CreatedAt sql.NullTime   `json:"created_at"`
	UpdatedAt sql.NullTime   `json:"updated_at"`
}

// CreateArsipDigitalRequest represents request for creating arsip digital
type CreateArsipDigitalRequest struct {
	IDPegawai    int64  `json:"id_pegawai" validate:"required"`
	IDJenisArsip int64  `json:"id_jenis_arsip" validate:"required"`
	File         string `json:"file"`
}

// UpdateArsipDigitalRequest represents request for updating arsip digital
type UpdateArsipDigitalRequest struct {
	IDJenisArsip int64  `json:"id_jenis_arsip" validate:"required"`
	File         string `json:"file"`
}

// ArsipDigitalResponse represents response for arsip digital data
type ArsipDigitalResponse struct {
	IDArsip        int64      `json:"id_arsip"`
	IDPegawai      int64      `json:"id_pegawai"`
	IDJenisArsip   int64      `json:"id_jenis_arsip"`
	File           string     `json:"file"`
	IDStatus       int64      `json:"id_status"`
	DeletedAt      *time.Time `json:"deleted_at"`
	ApprovedBy     int64      `json:"approved_by"`
	ApprovedAt     *time.Time `json:"approved_at"`
	ApprovalNote   string     `json:"approval_note"`
	CDate          string     `json:"c_date"`
	UDate          string     `json:"u_date"`
	JenisArsipNama string     `json:"jenis_arsip_nama"`
	StatusKode     string     `json:"status_kode"`
	StatusNama     string     `json:"status_nama"`
	NIP            string     `json:"nip"`
	NamaPegawai    string     `json:"nama_pegawai"`
}

// JenisArsipResponse represents response for jenis arsip data
type JenisArsipResponse struct {
	ID        int64  `json:"id"`
	Nama      string `json:"nama"`
	CreatedAt string `json:"created_at"`
	UpdatedAt string `json:"updated_at"`
}
