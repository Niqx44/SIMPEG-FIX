package models

import (
	"database/sql"
)

// PegawaiFull represents complete pegawai data from multiple tables
type PegawaiFull struct {
	// From t_pegawai
	IDPegawai       int64          `json:"id_pegawai"`
	NIP             string         `json:"nip"`
	Nama            string         `json:"nama"`
	Email           sql.NullString `json:"email"`
	Password        sql.NullString `json:"password"`
	NoHP            sql.NullString `json:"no_hp"`
	Foto            sql.NullString `json:"foto"`
	IsActive        bool           `json:"is_active"`
	StatusPegawai   sql.NullString `json:"status_pegawai"`
	IDStatusDetail  sql.NullInt64  `json:"id_status_detail"`
	StatusChangedAt sql.NullTime   `json:"status_changed_at"`
	StatusChangedBy sql.NullInt64  `json:"status_changed_by"`
	NIK             sql.NullString `json:"nik"`
	NoKTP           sql.NullString `json:"no_ktp"`
	NPWP            sql.NullString `json:"npwp"`
	NIDN            sql.NullString `json:"nidn"`
	JK              sql.NullString `json:"jk"`
	TglLahir        sql.NullTime   `json:"tgl_lahir"`
	TmpLahir        sql.NullString `json:"tmp_lahir"`
	Agama           sql.NullString `json:"agama"`
	Alamat          sql.NullString `json:"alamat"`
	CreatedAt       sql.NullTime   `json:"created_at"`
	UpdatedAt       sql.NullTime   `json:"updated_at"`
	DeletedAt       sql.NullTime   `json:"deleted_at"`

	// From t_administrasi_pegawai
	NoKarpeg sql.NullString `json:"no_karpeg"`

	// From t_kepegawaian_pegawai
	TMTCpns          sql.NullTime   `json:"tmt_cpns"`
	TMTPns           sql.NullTime   `json:"tmt_pns"`
	JenisKepegawaian sql.NullString `json:"jenis_kepegawaian"`
	JenisKetenagaan  sql.NullString `json:"jenis_ketenagaan"`

	// From t_pendidikan_pegawai
	PendidikanTerakhir sql.NullString `json:"pendidikan_terakhir"`

	// From m_status_pegawai (status detail)
	StatusDetail StatusPegawai `json:"status_detail"`
}

// CreatePegawaiFullRequest represents request for creating complete pegawai
type CreatePegawaiFullRequest struct {
	NIP            string `json:"nip" validate:"required"`
	Nama           string `json:"nama" validate:"required"`
	Email          string `json:"email" validate:"required,email"`
	NoHP           string `json:"no_hp"`
	Foto           string `json:"foto"`
	NIK            string `json:"nik"`
	NoKTP          string `json:"no_ktp"`
	NPWP           string `json:"npwp"`
	NIDN           string `json:"nidn"`
	JK             string `json:"jk"`
	TglLahir       string `json:"tgl_lahir" validate:"required"`
	TmpLahir       string `json:"tmp_lahir" validate:"required"`
	Agama          string `json:"agama"`
	Alamat         string `json:"alamat"`
	StatusPegawai  string `json:"status_pegawai" validate:"required"`
	IDStatusDetail *int64 `json:"id_status_detail"`

	// From t_administrasi_pegawai
	NoKarpeg string `json:"no_karpeg"`

	// From t_kepegawaian_pegawai
	TMTCpns          string `json:"tmt_cpns"`
	TMTPns           string `json:"tmt_pns"`
	JenisKepegawaian string `json:"jenis_kepegawaian"`
	JenisKetenagaan  string `json:"jenis_ketenagaan"`

	// From t_pendidikan_pegawai
	PendidikanTerakhir string `json:"pendidikan_terakhir"`
}

// UpdatePegawaiFullRequest represents request for updating complete pegawai
type UpdatePegawaiFullRequest struct {
	NIP                string `json:"nip" validate:"required"`
	Nama               string `json:"nama" validate:"required"`
	Email              string `json:"email" validate:"required,email"`
	NoHP               string `json:"no_hp"`
	JK                 string `json:"jk"`
	NoKarpeg           string `json:"no_karpeg"`
	TMTCpns            string `json:"tmt_cpns"`
	TMTPns             string `json:"tmt_pns"`
	TmpLahir           string `json:"tmp_lahir" validate:"required"`
	TglLahir           string `json:"tgl_lahir" validate:"required"`
	NoKTP              string `json:"no_ktp"`
	Agama              string `json:"agama"`
	NIDN               string `json:"nidn"`
	Alamat             string `json:"alamat"`
	StatusPegawai      string `json:"status_pegawai"`
	IDStatusDetail     *int64 `json:"id_status_detail"`
	JenisKepegawaian   string `json:"jenis_kepegawaian"`
	JenisKetenagaan    string `json:"jenis_ketenagaan"`
	PendidikanTerakhir string `json:"pendidikan_terakhir"`
	Foto               string `json:"foto"`
}

// PegawaiFullResponse represents response for complete pegawai data
type PegawaiFullResponse struct {
	IDPegawai          int64         `json:"id_pegawai"`
	NIP                string        `json:"nip"`
	Nama               string        `json:"nama"`
	Email              string        `json:"email"`
	NoHP               string        `json:"no_hp"`
	JK                 string        `json:"jk"`
	NoKarpeg           string        `json:"no_karpeg"`
	TMTCpns            string        `json:"tmt_cpns"`
	TMTPns             string        `json:"tmt_pns"`
	TmpLahir           string        `json:"tmp_lahir"`
	TglLahir           string        `json:"tgl_lahir"`
	NoKTP              string        `json:"no_ktp"`
	Agama              string        `json:"agama"`
	NIDN               string        `json:"nidn"`
	Alamat             string        `json:"alamat"`
	StatusPegawai      string        `json:"status_pegawai"`
	IDStatusDetail     *int64        `json:"id_status_detail"`
	StatusDetail       StatusPegawai `json:"status_detail"`
	JenisKepegawaian   string        `json:"jenis_kepegawaian"`
	JenisKetenagaan    string        `json:"jenis_ketenagaan"`
	PendidikanTerakhir string        `json:"pendidikan_terakhir"`
	Foto               string        `json:"foto"`
	IsActive           bool          `json:"is_active"`
	CreatedAt          string        `json:"created_at"`
	UpdatedAt          string        `json:"updated_at"`
}

// PensiunResponse represents response for daftar pensiun page
type PensiunResponse struct {
	IDPegawai      int64  `json:"id_pegawai"`
	NIP            string `json:"nip"`
	Nama           string `json:"nama"`
	Jabatan        string `json:"jabatan"`
	Status         string `json:"status"`
	IDStatusDetail int64  `json:"id_status_detail"`
}

// UpdateStatusRequest represents request for updating pegawai status
type UpdateStatusRequest struct {
	IDStatusDetail int64 `json:"id_status_detail" validate:"required"`
}
