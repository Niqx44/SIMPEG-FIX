package models

import (
	"encoding/json"
	"time"
)

// ProfileDate supports both ISO format and DD-MM-YYYY format
type ProfileDate struct {
	time.Time
}

func (pd *ProfileDate) UnmarshalJSON(b []byte) error {
	var s string
	if err := json.Unmarshal(b, &s); err != nil {
		return err
	}

	// Try DD-MM-YYYY format first
	if t, err := time.Parse("02-01-2006", s); err == nil {
		pd.Time = t
		return nil
	}

	// Try ISO format
	if t, err := time.Parse(time.RFC3339, s); err == nil {
		pd.Time = t
		return nil
	}

	// Try other common formats
	layouts := []string{
		"2006-01-02",
		"2006/01/02",
		"02/01/2006",
	}

	for _, layout := range layouts {
		if t, err := time.Parse(layout, s); err == nil {
			pd.Time = t
			return nil
		}
	}

	return &time.ParseError{
		Layout: "02-01-2006 or ISO format",
		Value:  s,
	}
}

type ProfileResponse struct {
	IDPegawai       int64     `json:"id_pegawai"`
	NIP             string    `json:"nip"`
	Nama            string    `json:"nama"`
	Email           string    `json:"email"`
	NoHP            string    `json:"no_hp"`
	Foto            string    `json:"foto"`
	NIK             string    `json:"nik"`
	NoKTP           string    `json:"no_ktp"`
	NPWP            string    `json:"npwp"`
	NIDN            string    `json:"nidn"`
	JK              string    `json:"jk"`
	TglLahir        time.Time `json:"tgl_lahir"`
	TmpLahir        string    `json:"tmp_lahir"`
	Agama           string    `json:"agama"`
	Alamat          string    `json:"alamat"`
	StatusPegawai   string    `json:"status_pegawai"`
	IDStatusDetail  int       `json:"id_status_detail"`
	StatusChangedAt time.Time `json:"status_changed_at"`
	StatusChangedBy int64     `json:"status_changed_by"`
	IsActive        bool      `json:"is_active"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`

	// Kepegawaian data
	Kepegawaian *KepegawaianProfile `json:"kepegawaian,omitempty"`

	// Pendidikan data
	Pendidikan []PendidikanProfile `json:"pendidikan,omitempty"`

	// Status detail
	StatusDetail *StatusPegawaiDetail `json:"status_detail,omitempty"`
}

type KepegawaianProfile struct {
	IDKepegawaian    int       `json:"id_kepegawaian"`
	JenisKepegawaian string    `json:"jenis_kepegawaian"`
	JenisASN         string    `json:"jenis_asn"`
	TMTCpns          time.Time `json:"tmt_cpns"`
	TMTPns           time.Time `json:"tmt_pns"`
	MasaKerja        int       `json:"masa_kerja"`
	MasaPensiun      time.Time `json:"masa_pensiun"`
	IDGolongan       int       `json:"id_golongan"`
	TMTGol           time.Time `json:"tmt_gol"`
	IDPangkat        int       `json:"id_pangkat"`
	TMTPangkat       time.Time `json:"tmt_pangkat"`
	IDJnsJabatan     int       `json:"id_jns_jabatan"`
	NamaJabatan      string    `json:"nama_jabatan"`
}

type PendidikanProfile struct {
	IDPendidikan int    `json:"id_pendidikan"`
	Pendidikan   string `json:"pendidikan"`
}

type StatusPegawaiDetail struct {
	IDStatus   int       `json:"id_status"`
	NamaStatus string    `json:"nama_status"`
	Kategori   string    `json:"kategori"`
	Deskripsi  string    `json:"deskripsi"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
	IsActive   bool      `json:"is_active"`
}

type UpdateProfileRequest struct {
	Nama     *string      `json:"nama,omitempty"`
	Email    *string      `json:"email,omitempty"`
	NoHP     *string      `json:"no_hp,omitempty"`
	Foto     *string      `json:"foto,omitempty"`
	NIK      *string      `json:"nik,omitempty"`
	NoKTP    *string      `json:"no_ktp,omitempty"`
	NPWP     *string      `json:"npwp,omitempty"`
	NIDN     *string      `json:"nidn,omitempty"`
	JK       *string      `json:"jk,omitempty"`
	TglLahir *ProfileDate `json:"tgl_lahir,omitempty"`
	TmpLahir *string      `json:"tmp_lahir,omitempty"`
	Agama    *string      `json:"agama,omitempty"`
	Alamat   *string      `json:"alamat,omitempty"`
}

type UpdateKepegawaianRequest struct {
	JenisKepegawaian *string    `json:"jenis_kepegawaian,omitempty"`
	JenisASN         *string    `json:"jenis_asn,omitempty"`
	TMTCpns          *time.Time `json:"tmt_cpns,omitempty"`
	TMTPns           *time.Time `json:"tmt_pns,omitempty"`
	MasaKerja        *int       `json:"masa_kerja,omitempty"`
	MasaPensiun      *time.Time `json:"masa_pensiun,omitempty"`
	IDGolongan       *int       `json:"id_golongan,omitempty"`
	TMTGol           *time.Time `json:"tmt_gol,omitempty"`
	IDPangkat        *int       `json:"id_pangkat,omitempty"`
	TMTPangkat       *time.Time `json:"tmt_pangkat,omitempty"`
	IDJnsJabatan     *int       `json:"id_jns_jabatan,omitempty"`
	NamaJabatan      *string    `json:"nama_jabatan,omitempty"`
}
