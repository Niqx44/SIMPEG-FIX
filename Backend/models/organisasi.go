package models

import "time"

type Organisasi struct {
	IDOrg        int       `json:"id_org" db:"id_org"`
	KodeOrg      string    `json:"kode_org" db:"kode_org"`
	NamaOrg      string    `json:"nama_org" db:"nama_org"`
	Eselon       string    `json:"eselon" db:"eselon"`
	OrgInduk     string    `json:"org_induk" db:"org_induk"`
	Pimpinan     string    `json:"pimpinan" db:"pimpinan"`
	JabPimpinan  string    `json:"jab_pimpinan" db:"jab_pimpinan"`
	CDate        time.Time `json:"c_date" db:"c_date"`
}

type CreateOrganisasiRequest struct {
	KodeOrg     string `json:"kode_org" binding:"required"`
	NamaOrg     string `json:"nama_org" binding:"required"`
	Eselon      string `json:"eselon"`
	OrgInduk    string `json:"org_induk"`
	Pimpinan    string `json:"pimpinan"`
	JabPimpinan string `json:"jab_pimpinan"`
}

type UpdateOrganisasiRequest struct {
	KodeOrg     string `json:"kode_org" binding:"required"`
	NamaOrg     string `json:"nama_org" binding:"required"`
	Eselon      string `json:"eselon"`
	OrgInduk    string `json:"org_induk"`
	Pimpinan    string `json:"pimpinan"`
	JabPimpinan string `json:"jab_pimpinan"`
}

type OrganisasiResponse struct {
	IDOrg        int    `json:"id_org"`
	KodeOrg      string `json:"kode_org"`
	NamaOrg      string `json:"nama_org"`
	Eselon       string `json:"eselon"`
	OrgInduk     string `json:"org_induk"`
	Pimpinan     string `json:"pimpinan"`
	JabPimpinan  string `json:"jab_pimpinan"`
	CDate        string `json:"c_date"`
}

type OrganisasiListResponse struct {
	Success bool                 `json:"success"`
	Message string               `json:"message"`
	Data    []OrganisasiResponse `json:"data"`
}

type OrganisasiDetailResponse struct {
	Success bool               `json:"success"`
	Message string             `json:"message"`
	Data    OrganisasiResponse `json:"data"`
}

type OrganisasiCreateResponse struct {
	Success bool               `json:"success"`
	Message string             `json:"message"`
	Data    OrganisasiResponse `json:"data"`
}

type OrganisasiUpdateResponse struct {
	Success bool               `json:"success"`
	Message string             `json:"message"`
	Data    OrganisasiResponse `json:"data"`
}

type OrganisasiDeleteResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
}
