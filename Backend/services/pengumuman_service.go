package services

import (
	"fmt"
	"regexp"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
	"strings"
	"time"
)

type PengumumanService struct {
	repo *repositories.PengumumanRepository
}

func NewPengumumanService(repo *repositories.PengumumanRepository) *PengumumanService {
	return &PengumumanService{repo: repo}
}

// GetAllPengumuman retrieves all pengumuman records
func (s *PengumumanService) GetAllPengumuman() (*models.PengumumanListResponse, error) {
	pengumumanList, err := s.repo.GetAllPengumuman()
	if err != nil {
		return &models.PengumumanListResponse{
			Success: false,
			Message: fmt.Sprintf("Failed to retrieve pengumuman: %v", err),
			Data:    []models.PengumumanResponse{},
		}, err
	}

	// Convert to response format
	var responseList []models.PengumumanResponse
	for _, pengumuman := range pengumumanList {
		response := s.convertToResponse(pengumuman)
		responseList = append(responseList, response)
	}

	return &models.PengumumanListResponse{
		Success: true,
		Message: "Pengumuman retrieved successfully",
		Data:    responseList,
	}, nil
}

// GetPengumumanByID retrieves a single pengumuman by ID
func (s *PengumumanService) GetPengumumanByID(id int64) (*models.PengumumanDetailResponse, error) {
	pengumuman, err := s.repo.GetPengumumanByID(id)
	if err != nil {
		return &models.PengumumanDetailResponse{
			Success: false,
			Message: fmt.Sprintf("Pengumuman not found: %v", err),
		}, err
	}

	response := s.convertToResponse(*pengumuman)
	return &models.PengumumanDetailResponse{
		Success: true,
		Message: "Pengumuman retrieved successfully",
		Data:    response,
	}, nil
}

// CreatePengumuman creates a new pengumuman record
func (s *PengumumanService) CreatePengumuman(pengumuman *models.CreatePengumumanRequest) (*models.PengumumanDetailResponse, error) {
	// Create pengumuman
	pengumumanCreated, err := s.repo.CreatePengumuman(pengumuman)
	if err != nil {
		return &models.PengumumanDetailResponse{
			Success: false,
			Message: fmt.Sprintf("Failed to create pengumuman: %v", err),
		}, err
	}

	response := s.convertToResponse(*pengumumanCreated)
	return &models.PengumumanDetailResponse{
		Success: true,
		Message: "Pengumuman created successfully",
		Data:    response,
	}, nil
}

// UpdatePengumuman updates an existing pengumuman record
func (s *PengumumanService) UpdatePengumuman(id int64, req *models.UpdatePengumumanRequest) (*models.PengumumanDetailResponse, error) {
	// Debug log to see what's being received
	fmt.Printf("UpdatePengumuman received ID %d: %+v\n", id, req)

	// Update pengumuman
	pengumuman, err := s.repo.UpdatePengumuman(id, req)
	if err != nil {
		return &models.PengumumanDetailResponse{
			Success: false,
			Message: fmt.Sprintf("Failed to update pengumuman: %v", err),
		}, err
	}

	response := s.convertToResponse(*pengumuman)
	return &models.PengumumanDetailResponse{
		Success: true,
		Message: "Pengumuman updated successfully",
		Data:    response,
	}, nil
}

// DeletePengumuman deletes a pengumuman record
func (s *PengumumanService) DeletePengumuman(id int64) error {
	return s.repo.DeletePengumuman(id)
}

// GetDashboardPengumuman retrieves pengumuman for dashboard (is_show = true only) with pagination
func (s *PengumumanService) GetDashboardPengumuman(page, limit int) (*models.PengumumanListResponse, error) {
	pengumumanList, err := s.repo.GetDashboardPengumuman(page, limit)
	if err != nil {
		return &models.PengumumanListResponse{
			Success: false,
			Message: fmt.Sprintf("Failed to retrieve dashboard pengumuman: %v", err),
			Data:    []models.PengumumanResponse{},
		}, err
	}

	// Convert to response format
	var responseList []models.PengumumanResponse
	for _, pengumuman := range pengumumanList {
		response := s.convertToResponse(pengumuman)
		responseList = append(responseList, response)
	}

	return &models.PengumumanListResponse{
		Success: true,
		Message: "Dashboard pengumuman retrieved successfully",
		Data:    responseList,
	}, nil
}

// SearchPengumuman searches pengumuman by keyword
func (s *PengumumanService) SearchPengumuman(keyword string) (*models.PengumumanListResponse, error) {
	pengumumanList, err := s.repo.SearchPengumuman(keyword)
	if err != nil {
		return &models.PengumumanListResponse{
			Success: false,
			Message: fmt.Sprintf("Failed to search pengumuman: %v", err),
			Data:    []models.PengumumanResponse{},
		}, err
	}

	// Convert to response format
	var responseList []models.PengumumanResponse
	for _, pengumuman := range pengumumanList {
		response := s.convertToResponse(pengumuman)
		responseList = append(responseList, response)
	}

	return &models.PengumumanListResponse{
		Success: true,
		Message: "Pengumuman search completed successfully",
		Data:    responseList,
	}, nil
}

// validateCreateRequest validates the create request
func (s *PengumumanService) validateCreateRequest(req *models.CreatePengumumanRequest) error {
	if strings.TrimSpace(req.Judul) == "" {
		return fmt.Errorf("judul is required")
	}

	if len(req.Judul) > 255 {
		return fmt.Errorf("judul must not exceed 255 characters")
	}

	if strings.TrimSpace(req.Isi) == "" {
		return fmt.Errorf("isi is required")
	}

	if strings.TrimSpace(req.Kategori) == "" {
		return fmt.Errorf("kategori is required")
	}

	if len(req.Kategori) > 100 {
		return fmt.Errorf("kategori must not exceed 100 characters")
	}

	if strings.TrimSpace(req.Tanggal) == "" {
		return fmt.Errorf("tanggal is required")
	}

	// Validate date format (YYYY-MM-DD or DD/MM/YYYY)
	if !s.isValidDate(req.Tanggal) {
		return fmt.Errorf("invalid tanggal format. Use YYYY-MM-DD or DD/MM/YYYY")
	}

	return nil
}

// validateUpdateRequest validates the update request
func (s *PengumumanService) validateUpdateRequest(req *models.UpdatePengumumanRequest) error {
	return s.validateCreateRequest(&models.CreatePengumumanRequest{
		Judul:    req.Judul,
		Isi:      req.Isi,
		Kategori: req.Kategori,
		Tanggal:  req.Tanggal,
		Penting:  req.Penting,
		File:     req.File,
	})
}

// isValidDate validates date format
func (s *PengumumanService) isValidDate(dateStr string) bool {
	// Try YYYY-MM-DD format
	if matched, _ := regexp.MatchString(`^\d{4}-\d{2}-\d{2}$`, dateStr); matched {
		_, err := time.Parse("2006-01-02", dateStr)
		return err == nil
	}

	// Try DD/MM/YYYY format
	if matched, _ := regexp.MatchString(`^\d{2}/\d{2}/\d{4}$`, dateStr); matched {
		_, err := time.Parse("02/01/2006", dateStr)
		return err == nil
	}

	return false
}

// convertToResponse converts model to response format
func (s *PengumumanService) convertToResponse(pengumuman models.Pengumuman) models.PengumumanResponse {
	return models.PengumumanResponse{
		ID:        pengumuman.ID,
		Judul:     pengumuman.Judul,
		Isi:       pengumuman.Isi,
		Kategori:  pengumuman.Kategori,
		Tanggal:   pengumuman.Tanggal,
		Penting:   pengumuman.Penting,
		IsShow:    pengumuman.IsShow,
		File:      pengumuman.File,
		CreatedAt: pengumuman.CreatedAt,
		UpdatedAt: pengumuman.UpdatedAt,
	}
}
