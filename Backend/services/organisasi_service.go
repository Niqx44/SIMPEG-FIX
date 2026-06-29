package services

import (
	"fmt"
	"log"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
	"strings"
)

type OrganisasiService struct {
	Repo *repositories.OrganisasiRepository
}

func NewOrganisasiService(repo *repositories.OrganisasiRepository) *OrganisasiService {
	return &OrganisasiService{Repo: repo}
}

func (s *OrganisasiService) GetAllOrganisasi() (*models.OrganisasiListResponse, error) {
	organisasiList, err := s.Repo.GetAllOrganisasi()
	if err != nil {
		log.Printf("Error in service GetAllOrganisasi: %v", err)
		return &models.OrganisasiListResponse{
			Success: false,
			Message: "Gagal mengambil data organisasi",
			Data:    nil,
		}, err
	}

	var responseList []models.OrganisasiResponse
	for _, org := range organisasiList {
		response := s.convertToResponse(org)
		responseList = append(responseList, response)
	}

	return &models.OrganisasiListResponse{
		Success: true,
		Message: "Data organisasi berhasil diambil",
		Data:    responseList,
	}, nil
}

func (s *OrganisasiService) GetOrganisasiByID(id int) (*models.OrganisasiDetailResponse, error) {
	org, err := s.Repo.GetOrganisasiByID(id)
	if err != nil {
		log.Printf("Error in service GetOrganisasiByID: %v", err)
		return &models.OrganisasiDetailResponse{
			Success: false,
			Message: "Gagal mengambil data organisasi",
			Data:    models.OrganisasiResponse{},
		}, err
	}

	response := s.convertToResponse(*org)

	return &models.OrganisasiDetailResponse{
		Success: true,
		Message: "Data organisasi berhasil diambil",
		Data:    response,
	}, nil
}

func (s *OrganisasiService) CreateOrganisasi(req models.CreateOrganisasiRequest) (*models.OrganisasiCreateResponse, error) {
	if err := s.validateCreateRequest(req); err != nil {
		return &models.OrganisasiCreateResponse{
			Success: false,
			Message: err.Error(),
			Data:    models.OrganisasiResponse{},
		}, err
	}

	org, err := s.Repo.CreateOrganisasi(req)
	if err != nil {
		log.Printf("Error in service CreateOrganisasi: %v", err)

		if strings.Contains(err.Error(), "sudah ada") {
			return &models.OrganisasiCreateResponse{
				Success: false,
				Message: err.Error(),
				Data:    models.OrganisasiResponse{},
			}, err
		}

		return &models.OrganisasiCreateResponse{
			Success: false,
			Message: "Gagal menambahkan organisasi",
			Data:    models.OrganisasiResponse{},
		}, err
	}

	response := s.convertToResponse(*org)

	return &models.OrganisasiCreateResponse{
		Success: true,
		Message: "Organisasi berhasil ditambahkan",
		Data:    response,
	}, nil
}

func (s *OrganisasiService) UpdateOrganisasi(id int, req models.UpdateOrganisasiRequest) (*models.OrganisasiUpdateResponse, error) {
	if err := s.validateUpdateRequest(req); err != nil {
		return &models.OrganisasiUpdateResponse{
			Success: false,
			Message: err.Error(),
			Data:    models.OrganisasiResponse{},
		}, err
	}

	org, err := s.Repo.UpdateOrganisasi(id, req)
	if err != nil {
		log.Printf("Error in service UpdateOrganisasi: %v", err)

		if strings.Contains(err.Error(), "sudah ada") {
			return &models.OrganisasiUpdateResponse{
				Success: false,
				Message: err.Error(),
				Data:    models.OrganisasiResponse{},
			}, err
		}

		if strings.Contains(err.Error(), "not found") {
			return &models.OrganisasiUpdateResponse{
				Success: false,
				Message: "Organisasi tidak ditemukan",
				Data:    models.OrganisasiResponse{},
			}, err
		}

		return &models.OrganisasiUpdateResponse{
			Success: false,
			Message: "Gagal mengupdate organisasi",
			Data:    models.OrganisasiResponse{},
		}, err
	}

	response := s.convertToResponse(*org)

	return &models.OrganisasiUpdateResponse{
		Success: true,
		Message: "Organisasi berhasil diupdate",
		Data:    response,
	}, nil
}

func (s *OrganisasiService) DeleteOrganisasi(id int) (*models.OrganisasiDeleteResponse, error) {
	err := s.Repo.DeleteOrganisasi(id)
	if err != nil {
		log.Printf("Error in service DeleteOrganisasi: %v", err)

		if strings.Contains(err.Error(), "not found") {
			return &models.OrganisasiDeleteResponse{
				Success: false,
				Message: "Organisasi tidak ditemukan",
			}, err
		}

		return &models.OrganisasiDeleteResponse{
			Success: false,
			Message: "Gagal menghapus organisasi",
		}, err
	}

	return &models.OrganisasiDeleteResponse{
		Success: true,
		Message: "Organisasi berhasil dihapus",
	}, nil
}

func (s *OrganisasiService) validateCreateRequest(req models.CreateOrganisasiRequest) error {
	if strings.TrimSpace(req.KodeOrg) == "" {
		return fmt.Errorf("kode organisasi wajib diisi")
	}
	if strings.TrimSpace(req.NamaOrg) == "" {
		return fmt.Errorf("nama organisasi wajib diisi")
	}
	return nil
}

func (s *OrganisasiService) validateUpdateRequest(req models.UpdateOrganisasiRequest) error {
	if strings.TrimSpace(req.KodeOrg) == "" {
		return fmt.Errorf("kode organisasi wajib diisi")
	}
	if strings.TrimSpace(req.NamaOrg) == "" {
		return fmt.Errorf("nama organisasi wajib diisi")
	}
	return nil
}

func (s *OrganisasiService) convertToResponse(org models.Organisasi) models.OrganisasiResponse {
	return models.OrganisasiResponse{
		IDOrg:       org.IDOrg,
		KodeOrg:     org.KodeOrg,
		NamaOrg:     org.NamaOrg,
		Eselon:      org.Eselon,
		OrgInduk:    org.OrgInduk,
		Pimpinan:    org.Pimpinan,
		JabPimpinan: org.JabPimpinan,
		CDate:       org.CDate.Format("2006-01-02 15:04:05"),
	}
}
