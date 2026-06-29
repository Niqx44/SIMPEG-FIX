package models

import (
	"database/sql"
	"time"
)

// PPKP represents data from t_ppkp table
type PPKP struct {
	IDPPKP             int64           `json:"id_ppkp"`
	IDPegawai          int64           `json:"id_pegawai"`
	Tahun              int             `json:"tahun"`
	Kinerja            float64         `json:"kinerja"`
	OrientasiPelayanan float64         `json:"orientasi_pelayanan"`
	Integritas         float64         `json:"integritas"`
	Komitmen           float64         `json:"komitmen"`
	Disiplin           float64         `json:"disiplin"`
	Kerjasama          float64         `json:"kerjasama"`
	Kepemimpinan       float64         `json:"kepemimpinan"`
	File               sql.NullString  `json:"file"`
	CDate              sql.NullTime    `json:"c_date"`
	UDate              sql.NullTime    `json:"u_date"`
}

// PPKPWithPegawai represents PPKP data with pegawai information
type PPKPWithPegawai struct {
	PPKP
	NIP  string `json:"nip"`
	Nama string `json:"nama"`
}

// CreatePPKPRequest represents request for creating PPKP
type CreatePPKPRequest struct {
	IDPegawai          int64   `json:"id_pegawai" validate:"required"`
	Tahun              int     `json:"tahun" validate:"required"`
	Kinerja            float64 `json:"kinerja" validate:"required,min=0,max=100"`
	OrientasiPelayanan float64 `json:"orientasi_pelayanan" validate:"required,min=0,max=100"`
	Integritas         float64 `json:"integritas" validate:"required,min=0,max=100"`
	Komitmen           float64 `json:"komitmen" validate:"required,min=0,max=100"`
	Disiplin           float64 `json:"disiplin" validate:"required,min=0,max=100"`
	Kerjasama          float64 `json:"kerjasama" validate:"required,min=0,max=100"`
	Kepemimpinan       float64 `json:"kepemimpinan" validate:"required,min=0,max=100"`
	File               string  `json:"file"`
}

// UpdatePPKPRequest represents request for updating PPKP
type UpdatePPKPRequest struct {
	Tahun              *float64 `json:"tahun"`
	Kinerja            *float64 `json:"kinerja" validate:"omitempty,min=0,max=100"`
	OrientasiPelayanan *float64 `json:"orientasi_pelayanan" validate:"omitempty,min=0,max=100"`
	Integritas         *float64 `json:"integritas" validate:"omitempty,min=0,max=100"`
	Komitmen           *float64 `json:"komitmen" validate:"omitempty,min=0,max=100"`
	Disiplin           *float64 `json:"disiplin" validate:"omitempty,min=0,max=100"`
	Kerjasama          *float64 `json:"kerjasama" validate:"omitempty,min=0,max=100"`
	Kepemimpinan       *float64 `json:"kepemimpinan" validate:"omitempty,min=0,max=100"`
	File               *string  `json:"file"`
}

// PPKPListResponse represents response for PPKP list
type PPKPListResponse struct {
	IDPPKP    int64   `json:"id_ppkp"`
	IDPegawai int64   `json:"id_pegawai"`
	NIP       string  `json:"nip"`
	Nama      string  `json:"nama"`
	Tahun     int     `json:"tahun"`
	Kinerja   float64 `json:"kinerja"`
	OrientasiPelayanan float64 `json:"orientasi_pelayanan"`
	Integritas float64 `json:"integritas"`
	Komitmen   float64 `json:"komitmen"`
	Disiplin   float64 `json:"disiplin"`
	Kerjasama  float64 `json:"kerjasama"`
	Kepemimpinan float64 `json:"kepemimpinan"`
	File       string  `json:"file"`
	CDate      time.Time `json:"c_date"`
	UDate      time.Time `json:"u_date"`
}

// PegawaiPPKPResponse represents response for pegawai list in PPKP page
type PegawaiPPKPResponse struct {
	IDPegawai int64  `json:"id_pegawai"`
	NIP       string `json:"nip"`
	Nama      string `json:"nama"`
}
