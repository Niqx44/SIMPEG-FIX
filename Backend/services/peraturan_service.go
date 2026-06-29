package services

import (
	"fmt"
	"log"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
	"strings"
)

type PeraturanService struct {
	Repo *repositories.PeraturanRepository
}

func NewPeraturanService(repo *repositories.PeraturanRepository) *PeraturanService {
	return &PeraturanService{Repo: repo}
}

func (s *PeraturanService) GetAllPeraturan() (*models.PeraturanListResponse, error) {
	peraturanList, err := s.Repo.GetAllPeraturan()
	if err != nil {
		log.Printf("Error in service GetAllPeraturan: %v", err)
		return &models.PeraturanListResponse{
			Success: false,
			Message: "Gagal mengambil data peraturan",
			Data:    nil,
		}, err
	}

	var responseList []models.PeraturanResponse
	for _, peraturan := range peraturanList {
		response := s.convertToResponse(peraturan)
		responseList = append(responseList, response)
	}

	return &models.PeraturanListResponse{
		Success: true,
		Message: "Data peraturan berhasil diambil",
		Data:    responseList,
	}, nil
}

func (s *PeraturanService) GetPeraturanByID(id int) (*models.PeraturanDetailResponse, error) {
	peraturan, err := s.Repo.GetPeraturanByID(id)
	if err != nil {
		log.Printf("Error in service GetPeraturanByID: %v", err)
		return &models.PeraturanDetailResponse{
			Success: false,
			Message: "Gagal mengambil data peraturan",
			Data:    models.PeraturanResponse{},
		}, err
	}

	response := s.convertToResponse(*peraturan)

	return &models.PeraturanDetailResponse{
		Success: true,
		Message: "Data peraturan berhasil diambil",
		Data:    response,
	}, nil
}

func (s *PeraturanService) CreatePeraturan(req models.CreatePeraturanRequest) (*models.PeraturanCreateResponse, error) {
	if err := s.validateCreateRequest(req); err != nil {
		return &models.PeraturanCreateResponse{
			Success: false,
			Message: err.Error(),
			Data:    models.PeraturanResponse{},
		}, err
	}

	peraturan, err := s.Repo.CreatePeraturan(req)
	if err != nil {
		log.Printf("Error in service CreatePeraturan: %v", err)
		return &models.PeraturanCreateResponse{
			Success: false,
			Message: "Gagal menambahkan peraturan",
			Data:    models.PeraturanResponse{},
		}, err
	}

	response := s.convertToResponse(*peraturan)

	return &models.PeraturanCreateResponse{
		Success: true,
		Message: "Peraturan berhasil ditambahkan",
		Data:    response,
	}, nil
}

func (s *PeraturanService) UpdatePeraturan(id int, req models.UpdatePeraturanRequest) (*models.PeraturanUpdateResponse, error) {
	if err := s.validateUpdateRequest(req); err != nil {
		return &models.PeraturanUpdateResponse{
			Success: false,
			Message: err.Error(),
			Data:    models.PeraturanResponse{},
		}, err
	}

	peraturan, err := s.Repo.UpdatePeraturan(id, req)
	if err != nil {
		log.Printf("Error in service UpdatePeraturan: %v", err)

		if strings.Contains(err.Error(), "not found") {
			return &models.PeraturanUpdateResponse{
				Success: false,
				Message: "Peraturan tidak ditemukan",
				Data:    models.PeraturanResponse{},
			}, err
		}

		return &models.PeraturanUpdateResponse{
			Success: false,
			Message: "Gagal mengupdate peraturan",
			Data:    models.PeraturanResponse{},
		}, err
	}

	response := s.convertToResponse(*peraturan)

	return &models.PeraturanUpdateResponse{
		Success: true,
		Message: "Peraturan berhasil diupdate",
		Data:    response,
	}, nil
}

func (s *PeraturanService) DeletePeraturan(id int) (*models.PeraturanDeleteResponse, error) {
	err := s.Repo.DeletePeraturan(id)
	if err != nil {
		log.Printf("Error in service DeletePeraturan: %v", err)

		if strings.Contains(err.Error(), "not found") {
			return &models.PeraturanDeleteResponse{
				Success: false,
				Message: "Peraturan tidak ditemukan",
			}, err
		}

		return &models.PeraturanDeleteResponse{
			Success: false,
			Message: "Gagal menghapus peraturan",
		}, err
	}

	return &models.PeraturanDeleteResponse{
		Success: true,
		Message: "Peraturan berhasil dihapus",
	}, nil
}

func (s *PeraturanService) validateCreateRequest(req models.CreatePeraturanRequest) error {
	if strings.TrimSpace(req.Judul) == "" {
		return fmt.Errorf("judul peraturan wajib diisi")
	}
	if strings.TrimSpace(req.Peraturan) == "" {
		return fmt.Errorf("peraturan wajib diisi")
	}
	return nil
}

func (s *PeraturanService) validateUpdateRequest(req models.UpdatePeraturanRequest) error {
	if strings.TrimSpace(req.Judul) == "" {
		return fmt.Errorf("judul peraturan wajib diisi")
	}
	if strings.TrimSpace(req.Peraturan) == "" {
		return fmt.Errorf("peraturan wajib diisi")
	}
	return nil
}

func (s *PeraturanService) convertToResponse(peraturan models.Peraturan) models.PeraturanResponse {
	return models.PeraturanResponse{
		ID:        peraturan.ID,
		Judul:     peraturan.Judul,
		Peraturan: peraturan.Peraturan,
		File:      peraturan.File,
		CreatedAt: peraturan.CreatedAt.Format("2006-01-02 15:04:05"),
		UpdatedAt: peraturan.UpdatedAt.Format("2006-01-02 15:04:05"),
	}
}
