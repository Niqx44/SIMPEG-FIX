package services

import (
	"errors"
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type RiwayatRisetService struct {
	repo *repositories.RiwayatRisetRepository
}

func NewRiwayatRisetService(repo *repositories.RiwayatRisetRepository) *RiwayatRisetService {
	return &RiwayatRisetService{repo: repo}
}

// GetByID retrieves a single riwayat riset by ID
func (s *RiwayatRisetService) GetByID(id int64) (*models.RiwayatRiset, error) {
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// GetByPegawaiID retrieves all riwayat riset for a specific pegawai
func (s *RiwayatRisetService) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatRiset, error) {
	riwayats, err := s.repo.GetByPegawaiID(pegawaiID)
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Create creates a new riwayat riset with auto approval for admin
func (s *RiwayatRisetService) Create(req *models.CreateRiwayatRisetRequest, approvedBy int64) (*models.RiwayatRiset, error) {
	if req.IDPegawai == 0 {
		return nil, errors.New("id_pegawai is required")
	}
	if req.Publikasi == "" {
		return nil, errors.New("publikasi is required")
	}

	riwayat, err := s.repo.Create(req, approvedBy)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Update updates an existing riwayat riset
func (s *RiwayatRisetService) Update(id int64, req *models.UpdateRiwayatRisetRequest) (*models.RiwayatRiset, error) {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("riwayat riset not found")
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Delete deletes a riwayat riset
func (s *RiwayatRisetService) Delete(id int64) error {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return errors.New("riwayat riset not found")
	}

	return s.repo.Delete(id)
}

// ConvertToResponse converts RiwayatRiset to RiwayatRisetResponse
func (s *RiwayatRisetService) ConvertToResponse(riwayat *models.RiwayatRiset) *models.RiwayatRisetResponse {
	response := &models.RiwayatRisetResponse{
		IDRiset:      riwayat.IDRiset,
		IDPegawai:    riwayat.IDPegawai,
		Publikasi:    riwayat.Publikasi.String,
		Tingkat:      riwayat.Tingkat.String,
		Jenis:        riwayat.Jenis.String,
		Instansi:     riwayat.Instansi.String,
		SumberDana:   riwayat.SumberDana.String,
		Ket:          riwayat.Ket.String,
		TglAwal:      "",
		TglAkhir:     "",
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
	if riwayat.TglAwal.Valid {
		response.TglAwal = riwayat.TglAwal.Time.Format("2006-01-02")
	}
	if riwayat.TglAkhir.Valid {
		response.TglAkhir = riwayat.TglAkhir.Time.Format("2006-01-02")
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

// ConvertToResponseList converts array of RiwayatRiset to array of RiwayatRisetResponse
func (s *RiwayatRisetService) ConvertToResponseList(riwayats []models.RiwayatRiset) []models.RiwayatRisetResponse {
	var responses []models.RiwayatRisetResponse
	for _, riwayat := range riwayats {
		response := s.ConvertToResponse(&riwayat)
		responses = append(responses, *response)
	}
	return responses
}

// GetPending retrieves all riwayat riset with PENDING status
func (s *RiwayatRisetService) GetPending() ([]models.RiwayatRiset, error) {
	riwayats, err := s.repo.GetPending()
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Approve updates riwayat riset status to APPROVED
func (s *RiwayatRisetService) Approve(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat riset is not in PENDING status")
	}

	return s.repo.Approve(id, approvedBy, note)
}

// Reject updates riwayat riset status to REJECTED
func (s *RiwayatRisetService) Reject(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat riset is not in PENDING status")
	}

	return s.repo.Reject(id, approvedBy, note)
}

// CreateUserRiwayat creates a new riwayat riset with PENDING status for user
func (s *RiwayatRisetService) CreateUserRiwayat(req *models.CreateRiwayatRisetRequest) (*models.RiwayatRiset, error) {
	riwayat, err := s.repo.CreateUserRiwayat(req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// UpdateUserRiwayat updates a riwayat riset (user can only update if status is PENDING)
func (s *RiwayatRisetService) UpdateUserRiwayat(id int64, req *models.UpdateRiwayatRisetRequest) (*models.RiwayatRiset, error) {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}

	// User can only update if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return nil, fmt.Errorf("cannot update riwayat riset with status %s", existing.StatusKode.String)
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// DeleteUserRiwayat deletes a riwayat riset (user can only delete if status is PENDING)
func (s *RiwayatRisetService) DeleteUserRiwayat(id int64) error {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	// User can only delete if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return fmt.Errorf("cannot delete riwayat riset with status %s", existing.StatusKode.String)
	}

	return s.repo.Delete(id)
}
