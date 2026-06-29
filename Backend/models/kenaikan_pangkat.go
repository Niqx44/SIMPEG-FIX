package models

type KenaikanPangkat struct {
	NIP         string `json:"nip"`
	Nama        string `json:"nama"`
	Pendidikan  string `json:"pendidikan"`
	Golongan    string `json:"golongan"`
	TMTGolongan string `json:"tmt_golongan"`
	File        string `json:"file"`
}

type KenaikanPangkatResponse struct {
	Success bool              `json:"success"`
	Message string            `json:"message"`
	Data    []KenaikanPangkat `json:"data"`
}
