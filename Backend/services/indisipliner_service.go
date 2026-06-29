package services

import (
	"fmt"
	"strings"
	"time"

	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type IndisiplinerService struct {
	Repo *repositories.IndisiplinerRepository
}

func NewIndisiplinerService(repo *repositories.IndisiplinerRepository) *IndisiplinerService {
	return &IndisiplinerService{Repo: repo}
}

func (s *IndisiplinerService) GetAllIndisipliner() ([]models.IndisiplinerResponse, error) {
	indisipliners, err := s.Repo.GetAllIndisipliner()
	if err != nil {
		return nil, fmt.Errorf("failed to get all indisipliner: %w", err)
	}

	var responses []models.IndisiplinerResponse
	for _, indisipliner := range indisipliners {
		response := models.IndisiplinerResponse{
			IDIndisipliner: indisipliner.IDIndisipliner,
			IDPegawai:      indisipliner.IDPegawai,
			NIP:            indisipliner.NIP,
			Nama:           indisipliner.Nama,
			Judul:          indisipliner.Judul,
			Deskripsi:      indisipliner.Deskripsi,
			Tanggal:        indisipliner.Tanggal,
			File:           indisipliner.File,
			CDate:          indisipliner.CDate,
			UDate:          indisipliner.UDate,
		}
		responses = append(responses, response)
	}

	return responses, nil
}

func (s *IndisiplinerService) GetIndisiplinerByID(id int) (*models.IndisiplinerResponse, error) {
	indisipliner, err := s.Repo.GetIndisiplinerByID(id)
	if err != nil {
		return nil, fmt.Errorf("failed to get indisipliner by ID: %w", err)
	}

	response := &models.IndisiplinerResponse{
		IDIndisipliner: indisipliner.IDIndisipliner,
		IDPegawai:      indisipliner.IDPegawai,
		NIP:            indisipliner.NIP,
		Nama:           indisipliner.Nama,
		Judul:          indisipliner.Judul,
		Deskripsi:      indisipliner.Deskripsi,
		Tanggal:        indisipliner.Tanggal,
		File:           indisipliner.File,
		CDate:          indisipliner.CDate,
		UDate:          indisipliner.UDate,
	}

	return response, nil
}

func (s *IndisiplinerService) SearchPegawai(search string) ([]models.PegawaiForIndisipliner, error) {
	if strings.TrimSpace(search) == "" {
		return []models.PegawaiForIndisipliner{}, nil
	}

	pegawais, err := s.Repo.SearchPegawaiByNIP(search)
	if err != nil {
		return nil, fmt.Errorf("failed to search pegawai: %w", err)
	}

	return pegawais, nil
}

func (s *IndisiplinerService) CreateIndisipliner(req *models.CreateIndisiplinerRequest) (*models.IndisiplinerResponse, error) {
	if err := s.validateCreateRequest(req); err != nil {
		return nil, err
	}

	indisipliner, err := s.Repo.CreateIndisipliner(req)
	if err != nil {
		return nil, fmt.Errorf("failed to create indisipliner: %w", err)
	}

	response := &models.IndisiplinerResponse{
		IDIndisipliner: indisipliner.IDIndisipliner,
		IDPegawai:      indisipliner.IDPegawai,
		Judul:          indisipliner.Judul,
		Deskripsi:      indisipliner.Deskripsi,
		Tanggal:        indisipliner.Tanggal,
		File:           indisipliner.File,
		CDate:          indisipliner.CDate.Format("2006-01-02 15:04:05"),
		UDate:          indisipliner.UDate.Format("2006-01-02 15:04:05"),
	}

	return response, nil
}

func (s *IndisiplinerService) UpdateIndisipliner(id int, req *models.UpdateIndisiplinerRequest) (*models.IndisiplinerResponse, error) {
	if err := s.validateUpdateRequest(req); err != nil {
		return nil, err
	}

	exists, err := s.Repo.CheckIndisiplinerExists(id)
	if err != nil {
		return nil, fmt.Errorf("failed to check indisipliner existence: %w", err)
	}
	if !exists {
		return nil, fmt.Errorf("indisipliner not found")
	}

	indisipliner, err := s.Repo.UpdateIndisipliner(id, req)
	if err != nil {
		return nil, fmt.Errorf("failed to update indisipliner: %w", err)
	}

	response := &models.IndisiplinerResponse{
		IDIndisipliner: indisipliner.IDIndisipliner,
		IDPegawai:      indisipliner.IDPegawai,
		Judul:          indisipliner.Judul,
		Deskripsi:      indisipliner.Deskripsi,
		Tanggal:        indisipliner.Tanggal,
		File:           indisipliner.File,
		CDate:          indisipliner.CDate.Format("2006-01-02 15:04:05"),
		UDate:          indisipliner.UDate.Format("2006-01-02 15:04:05"),
	}

	return response, nil
}

func (s *IndisiplinerService) DeleteIndisipliner(id int) error {
	exists, err := s.Repo.CheckIndisiplinerExists(id)
	if err != nil {
		return fmt.Errorf("failed to check indisipliner existence: %w", err)
	}
	if !exists {
		return fmt.Errorf("indisipliner not found")
	}

	err = s.Repo.DeleteIndisipliner(id)
	if err != nil {
		return fmt.Errorf("failed to delete indisipliner: %w", err)
	}

	return nil
}

func (s *IndisiplinerService) validateCreateRequest(req *models.CreateIndisiplinerRequest) error {
	if req.IDPegawai <= 0 {
		return fmt.Errorf("pegawai ID is required")
	}
	if strings.TrimSpace(req.Judul) == "" {
		return fmt.Errorf("judul is required")
	}
	if strings.TrimSpace(req.Deskripsi) == "" {
		return fmt.Errorf("deskripsi is required")
	}
	if strings.TrimSpace(req.Tanggal) == "" {
		return fmt.Errorf("tanggal is required")
	}

	if _, err := time.Parse("2006-01-02", req.Tanggal); err != nil {
		return fmt.Errorf("invalid tanggal format, expected YYYY-MM-DD")
	}

	return nil
}

func (s *IndisiplinerService) validateUpdateRequest(req *models.UpdateIndisiplinerRequest) error {
	if req.IDPegawai <= 0 {
		return fmt.Errorf("pegawai ID is required")
	}
	if strings.TrimSpace(req.Judul) == "" {
		return fmt.Errorf("judul is required")
	}
	if strings.TrimSpace(req.Deskripsi) == "" {
		return fmt.Errorf("deskripsi is required")
	}
	if strings.TrimSpace(req.Tanggal) == "" {
		return fmt.Errorf("tanggal is required")
	}

	if _, err := time.Parse("2006-01-02", req.Tanggal); err != nil {
		return fmt.Errorf("invalid tanggal format, expected YYYY-MM-DD")
	}

	return nil
}
