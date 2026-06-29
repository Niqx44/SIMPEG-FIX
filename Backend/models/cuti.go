package models

import (
	"encoding/json"
	"time"
)

// CustomDate represents a date that can be parsed from both date-only and datetime formats
type CustomDate struct {
	time.Time
}

// UnmarshalJSON implements custom JSON unmarshaling for date
func (cd *CustomDate) UnmarshalJSON(b []byte) error {
	var s string
	if err := json.Unmarshal(b, &s); err != nil {
		return err
	}

	// Try parsing as date-only format first
	if t, err := time.Parse("2006-01-02", s); err == nil {
		cd.Time = t
		return nil
	}

	// Try parsing as RFC3339 format
	if t, err := time.Parse(time.RFC3339, s); err == nil {
		cd.Time = t
		return nil
	}

	return &time.ParseError{
		Layout: "2006-01-02 or " + time.RFC3339,
		Value:  s,
	}
}

// MarshalJSON implements custom JSON marshaling for date
func (cd CustomDate) MarshalJSON() ([]byte, error) {
	return json.Marshal(cd.Time.Format("2006-01-02"))
}

// JenisCuti represents the jenis cuti table structure
type JenisCuti struct {
	ID   int    `json:"id" db:"id"`
	Nama string `json:"nama" db:"nama"`
}

// GetAllJenisCutiResponse represents the response structure for getting all jenis cuti
type GetAllJenisCutiResponse struct {
	Data []JenisCuti `json:"data"`
}

// Cuti represents the cuti table structure
type Cuti struct {
	IDCuti      int        `json:"id_cuti" db:"id_cuti"`
	IDPegawai   int        `json:"id_pegawai" db:"id_pegawai"`
	IDJenisCuti int        `json:"id_jenis_cuti" db:"id_jenis_cuti"`
	AlasanCuti  string     `json:"alasan_cuti" db:"alasan_cuti"`
	MulaiTgl    CustomDate `json:"mulai_tgl" db:"mulai_tgl"`
	SampaiTgl   CustomDate `json:"sampai_tgl" db:"sampai_tgl"`
	FileDokumen string     `json:"file_dokumen" db:"file_dokumen"`
	CDate       time.Time  `json:"c_date" db:"c_date"`
	UDate       time.Time  `json:"u_date" db:"u_date"`
}

// CutiWithPegawai represents cuti data joined with pegawai information
type CutiWithPegawai struct {
	IDCuti      int       `json:"id_cuti" db:"id_cuti"`
	IDPegawai   int       `json:"id_pegawai" db:"id_pegawai"`
	NIP         string    `json:"nip" db:"nip"`
	Nama        string    `json:"nama" db:"nama"`
	IDJenisCuti int       `json:"id_jenis_cuti" db:"id_jenis_cuti"`
	AlasanCuti  string    `json:"alasan_cuti" db:"alasan_cuti"`
	MulaiTgl    time.Time `json:"mulai_tgl" db:"mulai_tgl"`
	SampaiTgl   time.Time `json:"sampai_tgl" db:"sampai_tgl"`
	FileDokumen string    `json:"file_dokumen" db:"file_dokumen"`
	LamaCuti    string    `json:"lama_cuti"` // calculated field
	CDate       time.Time `json:"c_date" db:"c_date"`
	UDate       time.Time `json:"u_date" db:"u_date"`
}

// CreateCutiRequest represents the request structure for creating cuti
type CreateCutiRequest struct {
	IDPegawai   int        `json:"id_pegawai" binding:"required"`
	IDJenisCuti int        `json:"id_jenis_cuti" binding:"required"`
	AlasanCuti  string     `json:"alasan_cuti" binding:"required"`
	MulaiTgl    CustomDate `json:"mulai_tgl" binding:"required"`
	SampaiTgl   CustomDate `json:"sampai_tgl" binding:"required"`
	FileDokumen string     `json:"file_dokumen"`
}

// UpdateCutiRequest represents the request structure for updating cuti
type UpdateCutiRequest struct {
	IDJenisCuti int        `json:"id_jenis_cuti"`
	AlasanCuti  string     `json:"alasan_cuti"`
	MulaiTgl    CustomDate `json:"mulai_tgl"`
	SampaiTgl   CustomDate `json:"sampai_tgl"`
	FileDokumen string     `json:"file_dokumen"`
}

// CutiResponse represents the response structure for cuti API
type CutiResponse struct {
	IDCuti      int       `json:"id_cuti"`
	IDPegawai   int       `json:"id_pegawai"`
	NIP         string    `json:"nip"`
	Nama        string    `json:"nama"`
	IDJenisCuti int       `json:"id_jenis_cuti"`
	AlasanCuti  string    `json:"alasan_cuti"`
	MulaiTgl    time.Time `json:"mulai_tgl"`
	SampaiTgl   time.Time `json:"sampai_tgl"`
	FileDokumen string    `json:"file_dokumen"`
	LamaCuti    string    `json:"lama_cuti"`
	CDate       time.Time `json:"c_date"`
	UDate       time.Time `json:"u_date"`
}

// PegawaiForCuti represents pegawai data for cuti selection
type PegawaiForCuti struct {
	IDPegawai int    `json:"id_pegawai" db:"id_pegawai"`
	NIP       string `json:"nip" db:"nip"`
	Nama      string `json:"nama" db:"nama"`
}

// GetAllCutiResponse represents the response structure for getting all cuti with pegawai
type GetAllCutiResponse struct {
	Data []CutiWithPegawai `json:"data"`
}

// GetAllPegawaiForCutiResponse represents the response structure for getting all pegawai for cuti
type GetAllPegawaiForCutiResponse struct {
	Data []PegawaiForCuti `json:"data"`
}
