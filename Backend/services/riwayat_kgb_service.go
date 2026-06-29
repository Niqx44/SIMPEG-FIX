package services

import (
	"errors"
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type RiwayatKGBService struct {
	repo *repositories.RiwayatKGBRepository
}

func NewRiwayatKGBService(repo *repositories.RiwayatKGBRepository) *RiwayatKGBService {
	return &RiwayatKGBService{repo: repo}
}

// GetByID retrieves a single riwayat KGB by ID
func (s *RiwayatKGBService) GetByID(id int64) (*models.RiwayatKGB, error) {
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// GetByPegawaiID retrieves all riwayat KGB for a specific pegawai
func (s *RiwayatKGBService) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatKGB, error) {
	riwayats, err := s.repo.GetByPegawaiID(pegawaiID)
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Create creates a new riwayat KGB with auto approval for admin
func (s *RiwayatKGBService) Create(req *models.CreateRiwayatKGBRequest, approvedBy int64) (*models.RiwayatKGB, error) {
	if req.IDPegawai == 0 {
		return nil, errors.New("id_pegawai is required")
	}

	riwayat, err := s.repo.Create(req, approvedBy)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Update updates an existing riwayat KGB
func (s *RiwayatKGBService) Update(id int64, req *models.UpdateRiwayatKGBRequest) (*models.RiwayatKGB, error) {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("riwayat kgb not found")
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Delete deletes a riwayat KGB
func (s *RiwayatKGBService) Delete(id int64) error {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return errors.New("riwayat kgb not found")
	}

	return s.repo.Delete(id)
}

// ConvertToResponse converts RiwayatKGB to RiwayatKGBResponse
func (s *RiwayatKGBService) ConvertToResponse(riwayat *models.RiwayatKGB) *models.RiwayatKGBResponse {
	response := &models.RiwayatKGBResponse{
		IDRiwayatKGB: riwayat.IDRiwayatKGB,
		IDPegawai:    riwayat.IDPegawai,
		TglKGB:       "",
		MasaKerja:    riwayat.MasaKerja.String,
		File:         riwayat.File.String,
		Catatan:      riwayat.Catatan.String,
		IDStatus:     riwayat.IDStatus.Int64,
		ApprovedBy:   riwayat.ApprovedBy.Int64,
		ApprovalNote: riwayat.ApprovalNote.String,
		StatusKode:   riwayat.StatusKode.String,
		StatusNama:   riwayat.StatusNama.String,
		CDate:        "",
		UDate:        "",
	}

	// Handle nullable dates
	if riwayat.TglKGB.Valid {
		response.TglKGB = riwayat.TglKGB.Time.Format("2006-01-02")
	}
	if riwayat.DeletedAt.Valid {
		response.DeletedAt = &riwayat.DeletedAt.Time
	}
	if riwayat.ApprovedAt.Valid {
		response.ApprovedAt = &riwayat.ApprovedAt.Time
	}
	if riwayat.CDate.Valid {
		response.CDate = riwayat.CDate.Time.Format("2006-01-02 15:04:05")
	}
	if riwayat.UDate.Valid {
		response.UDate = riwayat.UDate.Time.Format("2006-01-02 15:04:05")
	}

	if riwayat.NIP.Valid {
		response.NIP = riwayat.NIP.String
	}

	if riwayat.NamaPegawai.Valid {
		response.NamaPegawai = riwayat.NamaPegawai.String
	}

	return response
}

// ConvertToResponseList converts array of RiwayatKGB to array of RiwayatKGBResponse
func (s *RiwayatKGBService) ConvertToResponseList(riwayats []models.RiwayatKGB) []models.RiwayatKGBResponse {
	var responses []models.RiwayatKGBResponse
	for _, riwayat := range riwayats {
		response := s.ConvertToResponse(&riwayat)
		responses = append(responses, *response)
	}
	return responses
}

// GetPending retrieves all riwayat KGB with PENDING status
func (s *RiwayatKGBService) GetPending() ([]models.RiwayatKGB, error) {
	riwayats, err := s.repo.GetPending()
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Approve updates riwayat KGB status to APPROVED
func (s *RiwayatKGBService) Approve(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat kgb is not in PENDING status")
	}

	return s.repo.Approve(id, approvedBy, note)
}

// Reject updates riwayat KGB status to REJECTED
func (s *RiwayatKGBService) Reject(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat kgb is not in PENDING status")
	}

	return s.repo.Reject(id, approvedBy, note)
}

// CreateUserRiwayat creates a new riwayat kgb with PENDING status for user
func (s *RiwayatKGBService) CreateUserRiwayat(req *models.CreateRiwayatKGBRequest) (*models.RiwayatKGB, error) {
	riwayat, err := s.repo.CreateUserRiwayat(req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// UpdateUserRiwayat updates a riwayat kgb (user can only update if status is PENDING)
func (s *RiwayatKGBService) UpdateUserRiwayat(id int64, req *models.UpdateRiwayatKGBRequest) (*models.RiwayatKGB, error) {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}

	// User can only update if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return nil, fmt.Errorf("cannot update riwayat kgb: status is not PENDING")
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// DeleteUserRiwayat deletes a riwayat kgb (user can only delete if status is PENDING)
func (s *RiwayatKGBService) DeleteUserRiwayat(id int64) error {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	// User can only delete if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return fmt.Errorf("cannot delete riwayat kgb: status is not PENDING")
	}

	err = s.repo.Delete(id)
	if err != nil {
		return err
	}
	return nil
}
