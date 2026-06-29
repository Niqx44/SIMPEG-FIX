package services

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type StatusPegawaiService struct {
	repo *repositories.StatusPegawaiRepository
}

func NewStatusPegawaiService(repo *repositories.StatusPegawaiRepository) *StatusPegawaiService {
	return &StatusPegawaiService{repo: repo}
}

// GetAllStatus gets all status options with optional category filter
func (s *StatusPegawaiService) GetAllStatus(kategori string) (*models.GetAllStatusResponse, error) {
	statusList, err := s.repo.GetAllStatus(kategori)
	if err != nil {
		return nil, fmt.Errorf("failed to get status list: %v", err)
	}

	response := &models.GetAllStatusResponse{
		StatusList: statusList,
		Total:      len(statusList),
	}

	return response, nil
}

// GetStatusByID gets status by ID
func (s *StatusPegawaiService) GetStatusByID(idStatus int64) (*models.StatusPegawai, error) {
	status, err := s.repo.GetStatusByID(idStatus)
	if err != nil {
		return nil, fmt.Errorf("failed to get status: %v", err)
	}

	return status, nil
}

// ChangePegawaiStatus changes pegawai status and creates history record
func (s *StatusPegawaiService) ChangePegawaiStatus(req *models.StatusChangeRequest, changedBy int64) (*models.StatusChangeResponse, error) {
	// Validate request
	if req.IDPegawai <= 0 {
		return nil, fmt.Errorf("invalid pegawai ID")
	}
	if req.IDStatus <= 0 {
		return nil, fmt.Errorf("invalid status ID")
	}
	if req.TanggalMulai == "" {
		return nil, fmt.Errorf("tanggal mulai is required")
	}

	// Check if status exists
	_, err := s.repo.GetStatusByID(req.IDStatus)
	if err != nil {
		return nil, fmt.Errorf("status not found: %v", err)
	}

	// Change status
	response, err := s.repo.ChangePegawaiStatus(req, changedBy)
	if err != nil {
		return nil, fmt.Errorf("failed to change pegawai status: %v", err)
	}

	return response, nil
}

// GetPegawaiStatusHistory gets status change history for a pegawai
func (s *StatusPegawaiService) GetPegawaiStatusHistory(idPegawai int64) ([]models.RiwayatStatus, error) {
	if idPegawai <= 0 {
		return nil, fmt.Errorf("invalid pegawai ID")
	}

	history, err := s.repo.GetPegawaiStatusHistory(idPegawai)
	if err != nil {
		return nil, fmt.Errorf("failed to get status history: %v", err)
	}

	return history, nil
}

// GetPegawaiWithStatus gets pegawai with complete status information
func (s *StatusPegawaiService) GetPegawaiWithStatus(idPegawai int64) (*models.PegawaiWithStatus, error) {
	if idPegawai <= 0 {
		return nil, fmt.Errorf("invalid pegawai ID")
	}

	pegawai, err := s.repo.GetPegawaiWithStatus(idPegawai)
	if err != nil {
		return nil, fmt.Errorf("failed to get pegawai with status: %v", err)
	}

	return pegawai, nil
}

// GetActiveStatusOptions gets only active status options
func (s *StatusPegawaiService) GetActiveStatusOptions() (*models.GetAllStatusResponse, error) {
	return s.GetAllStatus("AKTIF")
}

// GetInactiveStatusOptions gets only inactive status options
func (s *StatusPegawaiService) GetInactiveStatusOptions() (*models.GetAllStatusResponse, error) {
	return s.GetAllStatus("TIDAK_AKTIF")
}

// ValidateStatusChange validates if status change is allowed
func (s *StatusPegawaiService) ValidateStatusChange(idPegawai int64, idStatus int64) error {
	// Get current pegawai status
	pegawai, err := s.repo.GetPegawaiWithStatus(idPegawai)
	if err != nil {
		fmt.Printf("GetPegawaiWithStatus failed for pegawai %d: %v\n", idPegawai, err)
		return fmt.Errorf("failed to get pegawai: %v", err)
	}

	fmt.Printf("Current pegawai status: %s, ID: %d\n", pegawai.StatusDetail.NamaStatus, pegawai.StatusDetail.IDStatus)

	// Get new status
	newStatus, err := s.repo.GetStatusByID(idStatus)
	if err != nil {
		fmt.Printf("GetStatusByID failed for status %d: %v\n", idStatus, err)
		return fmt.Errorf("failed to get new status: %v", err)
	}

	fmt.Printf("New status: %s, ID: %d\n", newStatus.NamaStatus, newStatus.IDStatus)

	// Business rules validation
	if pegawai.StatusDetail.NamaStatus == newStatus.NamaStatus {
		fmt.Printf("Validation failed: pegawai already has status %s\n", newStatus.NamaStatus)
		return fmt.Errorf("pegawai already has status %s", newStatus.NamaStatus)
	}

	// Additional business rules can be added here
	// For example: prevent changing from 'Meninggal' to 'Aktif'
	if pegawai.StatusDetail.NamaStatus == "Meninggal" && newStatus.Kategori == "AKTIF" {
		fmt.Printf("Validation failed: cannot change from 'Meninggal' to active status\n")
		return fmt.Errorf("cannot change status from 'Meninggal' to active status")
	}

	fmt.Printf("Validation passed\n")
	return nil
}
