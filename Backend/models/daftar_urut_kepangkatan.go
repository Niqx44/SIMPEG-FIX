package models

import (
	"database/sql"
)

// DaftarUrutKepangkatan represents data for daftar urut kepangkatan
type DaftarUrutKepangkatan struct {
	NIP       string         `json:"nip"`
	Nama      string         `json:"nama"`
	Pangkat   sql.NullString `json:"pangkat"`
	Golongan  sql.NullString `json:"golongan"`
	TMTGol    sql.NullTime   `json:"tmt_golongan"`
	Jabatan   sql.NullString `json:"jabatan"`
	MasaKerja sql.NullInt64  `json:"masa_kerja"`
}

// DaftarUrutKepangkatanResponse represents response for daftar urut kepangkatan
type DaftarUrutKepangkatanResponse struct {
	NIP       string `json:"nip"`
	Nama      string `json:"nama"`
	Pangkat   string `json:"pangkat"`
	Golongan  string `json:"golongan"`
	TMTGol    string `json:"tmt_golongan"`
	Jabatan   string `json:"jabatan"`
	MasaKerja string `json:"masa_kerja"`
}
