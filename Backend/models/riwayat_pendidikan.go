package models

import (
	"database/sql"
	"time"
)

// RiwayatPendidikan represents education history data from t_riwayat_pendidikan
type RiwayatPendidikan struct {
	IDRipen        int64          `json:"id_ripen"`
	IDPegawai      int64          `json:"id_pegawai"`
	Jenjang        sql.NullString `json:"jenjang"`
	Lembaga        sql.NullString `json:"lembaga"`
	Prodi          sql.NullString `json:"prodi"`
	TglLulus       sql.NullTime   `json:"tgl_lulus"`
	NoIjazah       sql.NullString `json:"no_ijazah"`
	IjazahCpns     sql.NullString `json:"ijazah_cpns"`
	IjazahTerakhir sql.NullString `json:"ijazah_terakhir"`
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
	StatusKode  sql.NullString `json:"status_kode"`
	StatusNama  sql.NullString `json:"status_nama"`
	NIP         sql.NullString `json:"nip"`
	NamaPegawai sql.NullString `json:"nama_pegawai"`
}

// CreateRiwayatPendidikanRequest represents request for creating riwayat pendidikan
type CreateRiwayatPendidikanRequest struct {
	IDPegawai      int64  `json:"id_pegawai" validate:"required"`
	Jenjang        string `json:"jenjang"`
	Lembaga        string `json:"lembaga"`
	Prodi          string `json:"prodi"`
	TglLulus       string `json:"tgl_lulus"`
	NoIjazah       string `json:"no_ijazah"`
	IjazahCpns     string `json:"ijazah_cpns"`
	IjazahTerakhir string `json:"ijazah_terakhir"`
	File           string `json:"file"`
	Catatan        string `json:"catatan"`
}

// UpdateRiwayatPendidikanRequest represents request for updating riwayat pendidikan
type UpdateRiwayatPendidikanRequest struct {
	Jenjang        string `json:"jenjang"`
	Lembaga        string `json:"lembaga"`
	Prodi          string `json:"prodi"`
	TglLulus       string `json:"tgl_lulus"`
	NoIjazah       string `json:"no_ijazah"`
	IjazahCpns     string `json:"ijazah_cpns"`
	IjazahTerakhir string `json:"ijazah_terakhir"`
	File           string `json:"file"`
	Catatan        string `json:"catatan"`
}

// RiwayatPendidikanResponse represents response format for riwayat pendidikan
type RiwayatPendidikanResponse struct {
	IDRipen        int64      `json:"id_ripen"`
	IDPegawai      int64      `json:"id_pegawai"`
	Jenjang        string     `json:"jenjang"`
	Lembaga        string     `json:"lembaga"`
	Prodi          string     `json:"prodi"`
	TglLulus       string     `json:"tgl_lulus"`
	NoIjazah       string     `json:"no_ijazah"`
	IjazahCpns     string     `json:"ijazah_cpns"`
	IjazahTerakhir string     `json:"ijazah_terakhir"`
	File           string     `json:"file"`
	Catatan        string     `json:"catatan"`
	IDStatus       int64      `json:"id_status"`
	DeletedAt      *time.Time `json:"deleted_at"`
	ApprovedBy     int64      `json:"approved_by"`
	ApprovedAt     *time.Time `json:"approved_at"`
	ApprovalNote   string     `json:"approval_note"`
	CDate          string     `json:"c_date"`
	UDate          string     `json:"u_date"`
	StatusKode     string     `json:"status_kode"`
	StatusNama     string     `json:"status_nama"`
	NIP            string     `json:"nip"`
	NamaPegawai    string     `json:"nama_pegawai"`
}
