package models

import "time"

type Indisipliner struct {
	IDIndisipliner int       `json:"id_indisipliner" db:"id_indisipliner"`
	IDPegawai      int       `json:"id_pegawai" db:"id_pegawai"`
	Judul          string    `json:"judul" db:"judul"`
	Deskripsi      string    `json:"deskripsi" db:"deskripsi"`
	Tanggal        string    `json:"tanggal" db:"tanggal"`
	File           string    `json:"file" db:"file"`
	CDate          time.Time `json:"c_date" db:"c_date"`
	UDate          time.Time `json:"u_date" db:"u_date"`
}

type IndisiplinerWithPegawai struct {
	IDIndisipliner int    `json:"id_indisipliner"`
	IDPegawai      int    `json:"id_pegawai"`
	NIP            string `json:"nip"`
	Nama           string `json:"nama"`
	Judul          string `json:"judul"`
	Deskripsi      string `json:"deskripsi"`
	Tanggal        string `json:"tanggal"`
	File           string `json:"file"`
	CDate          string `json:"c_date"`
	UDate          string `json:"u_date"`
}

type PegawaiForIndisipliner struct {
	IDPegawai int    `json:"id_pegawai"`
	NIP       string `json:"nip"`
	Nama      string `json:"nama"`
}

type CreateIndisiplinerRequest struct {
	IDPegawai int    `json:"id_pegawai" binding:"required"`
	Judul     string `json:"judul" binding:"required"`
	Deskripsi string `json:"deskripsi" binding:"required"`
	Tanggal   string `json:"tanggal" binding:"required"`
	File      string `json:"file"`
}

type UpdateIndisiplinerRequest struct {
	IDPegawai int    `json:"id_pegawai" binding:"required"`
	Judul     string `json:"judul" binding:"required"`
	Deskripsi string `json:"deskripsi" binding:"required"`
	Tanggal   string `json:"tanggal" binding:"required"`
	File      string `json:"file"`
}

type IndisiplinerResponse struct {
	IDIndisipliner int    `json:"id_indisipliner"`
	IDPegawai      int    `json:"id_pegawai"`
	NIP            string `json:"nip"`
	Nama           string `json:"nama"`
	Judul          string `json:"judul"`
	Deskripsi      string `json:"deskripsi"`
	Tanggal        string `json:"tanggal"`
	File           string `json:"file"`
	CDate          string `json:"c_date"`
	UDate          string `json:"u_date"`
}

type IndisiplinerListResponse struct {
	Data []IndisiplinerResponse `json:"data"`
}

type PegawaiSearchResponse struct {
	Data []PegawaiForIndisipliner `json:"data"`
}
