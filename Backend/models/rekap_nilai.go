package models

// RekapNilai represents rekap data from t_ppkp and t_pegawai tables
type RekapNilai struct {
	IDPPKP             int64   `json:"id_ppkp"`
	IDPegawai          int64   `json:"id_pegawai"`
	NIP                string  `json:"nip"`
	Nama               string  `json:"nama"`
	Tahun              int     `json:"tahun"`
	Kinerja            float64 `json:"kinerja"`
	OrientasiPelayanan float64 `json:"orientasi_pelayanan"`
	Integritas         float64 `json:"integritas"`
	Komitmen           float64 `json:"komitmen"`
	Disiplin           float64 `json:"disiplin"`
	Kerjasama          float64 `json:"kerjasama"`
	Kepemimpinan       float64 `json:"kepemimpinan"`
}

// RekapNilaiListResponse represents response for rekap nilai list
type RekapNilaiListResponse struct {
	IDPPKP             int64   `json:"id_ppkp"`
	IDPegawai          int64   `json:"id_pegawai"`
	NIP                string  `json:"nip"`
	Nama               string  `json:"nama"`
	Tahun              int     `json:"tahun"`
	Kinerja            float64 `json:"kinerja"`
	OrientasiPelayanan float64 `json:"orientasi_pelayanan"`
	Integritas         float64 `json:"integritas"`
	Komitmen           float64 `json:"komitmen"`
	Disiplin           float64 `json:"disiplin"`
	Kerjasama          float64 `json:"kerjasama"`
	Kepemimpinan       float64 `json:"kepemimpinan"`
}

// RekapNilaiFilter represents filter for rekap nilai
type RekapNilaiFilter struct {
	Tahun int `json:"tahun"`
}
