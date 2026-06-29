package models

import (
	"database/sql"
	"time"
)

// RiwayatGolongan represents rank history data from t_riwayat_golongan
type RiwayatGolongan struct {
	IDRigol      int64          `json:"id_rigol"`
	IDPegawai    int64          `json:"id_pegawai"`
	IDJenisKP    sql.NullInt64  `json:"id_jenis_kp"`
	IDGolongan   sql.NullInt64  `json:"id_golongan"`
	MasaKerja    sql.NullString `json:"masa_kerja"`
	GajiPokok    sql.NullInt64  `json:"gaji_pokok"`
	NoSK         sql.NullString `json:"no_sk"`
	PejabatTTD   sql.NullString `json:"pejabat_ttd"`
	Instansi     sql.NullString `json:"instansi"`
	TglSK        sql.NullTime   `json:"tgl_sk"`
	TMT          sql.NullTime   `json:"tmt"`
	File         sql.NullString `json:"file"`
	Catatan      sql.NullString `json:"catatan"`
	IDStatus     sql.NullInt64  `json:"id_status"`
	DeletedAt    sql.NullTime   `json:"deleted_at"`
	ApprovedBy   sql.NullInt64  `json:"approved_by"`
	ApprovedAt   sql.NullTime   `json:"approved_at"`
	ApprovalNote sql.NullString `json:"approval_note"`
	CDate        sql.NullTime   `json:"c_date"`
	UDate        sql.NullTime   `json:"u_date"`

	// Joined fields
	NamaJenisKP  sql.NullString `json:"nama_jenis_kp"`
	NamaGolongan sql.NullString `json:"nama_golongan"`
	StatusKode   sql.NullString `json:"status_kode"`
	StatusNama   sql.NullString `json:"status_nama"`
	NIP          sql.NullString `json:"nip"`
	NamaPegawai  sql.NullString `json:"nama_pegawai"`
}

// CreateRiwayatGolonganRequest represents request for creating riwayat golongan
type CreateRiwayatGolonganRequest struct {
	IDPegawai  int64  `json:"id_pegawai" validate:"required"`
	IDJenisKP  int64  `json:"id_jenis_kp"`
	IDGolongan int64  `json:"id_golongan"`
	MasaKerja  string `json:"masa_kerja"`
	GajiPokok  int64  `json:"gaji_pokok"`
	NoSK       string `json:"no_sk"`
	PejabatTTD string `json:"pejabat_ttd"`
	Instansi   string `json:"instansi"`
	TglSK      string `json:"tgl_sk"`
	TMT        string `json:"tmt"`
	File       string `json:"file"`
	Catatan    string `json:"catatan"`
}

// UpdateRiwayatGolonganRequest represents request for updating riwayat golongan
type UpdateRiwayatGolonganRequest struct {
	IDJenisKP  int64  `json:"id_jenis_kp"`
	IDGolongan int64  `json:"id_golongan"`
	MasaKerja  string `json:"masa_kerja"`
	GajiPokok  int64  `json:"gaji_pokok"`
	NoSK       string `json:"no_sk"`
	PejabatTTD string `json:"pejabat_ttd"`
	Instansi   string `json:"instansi"`
	TglSK      string `json:"tgl_sk"`
	TMT        string `json:"tmt"`
	File       string `json:"file"`
	Catatan    string `json:"catatan"`
}

// RiwayatGolonganResponse represents response for riwayat golongan data
type RiwayatGolonganResponse struct {
	IDRigol      int64      `json:"id_rigol"`
	IDPegawai    int64      `json:"id_pegawai"`
	IDJenisKP    int64      `json:"id_jenis_kp"`
	IDGolongan   int64      `json:"id_golongan"`
	NamaJenisKP  string     `json:"nama_jenis_kp"`
	NamaGolongan string     `json:"nama_golongan"`
	MasaKerja    string     `json:"masa_kerja"`
	GajiPokok    int64      `json:"gaji_pokok"`
	NoSK         string     `json:"no_sk"`
	PejabatTTD   string     `json:"pejabat_ttd"`
	Instansi     string     `json:"instansi"`
	TglSK        string     `json:"tgl_sk"`
	TMT          string     `json:"tmt"`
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
