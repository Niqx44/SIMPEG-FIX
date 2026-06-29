package services

import (
	"errors"
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type RiwayatDiklatService struct {
	repo *repositories.RiwayatDiklatRepository
}

func NewRiwayatDiklatService(repo *repositories.RiwayatDiklatRepository) *RiwayatDiklatService {
	return &RiwayatDiklatService{repo: repo}
}

// GetByID retrieves a single riwayat diklat by ID
func (s *RiwayatDiklatService) GetByID(id int64) (*models.RiwayatDiklat, error) {
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// GetByPegawaiID retrieves all riwayat diklat for a specific pegawai
func (s *RiwayatDiklatService) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatDiklat, error) {
	riwayats, err := s.repo.GetByPegawaiID(pegawaiID)
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Create creates a new riwayat diklat with auto approval for admin
func (s *RiwayatDiklatService) Create(req *models.CreateRiwayatDiklatRequest, approvedBy int64) (*models.RiwayatDiklat, error) {
	if req.IDPegawai == 0 {
		return nil, errors.New("id_pegawai is required")
	}
	if req.JenisDiklat == "" {
		return nil, errors.New("jenis_diklat is required")
	}
	if req.Diklat == "" {
		return nil, errors.New("diklat is required")
	}

	riwayat, err := s.repo.Create(req, approvedBy)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Update updates an existing riwayat diklat
func (s *RiwayatDiklatService) Update(id int64, req *models.UpdateRiwayatDiklatRequest) (*models.RiwayatDiklat, error) {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("riwayat diklat not found")
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Delete deletes a riwayat diklat
func (s *RiwayatDiklatService) Delete(id int64) error {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return errors.New("riwayat diklat not found")
	}

	return s.repo.Delete(id)
}

// ConvertToResponse converts RiwayatDiklat to RiwayatDiklatResponse
func (s *RiwayatDiklatService) ConvertToResponse(riwayat *models.RiwayatDiklat) *models.RiwayatDiklatResponse {
	response := &models.RiwayatDiklatResponse{
		IDDiklat:      riwayat.IDDiklat,
		IDPegawai:     riwayat.IDPegawai,
		JenisDiklat:   riwayat.JenisDiklat.String,
		Diklat:        riwayat.Diklat.String,
		TglAwal:       "",
		TglAkhir:      "",
		Penyelenggara: riwayat.Penyelenggara.String,
		NoSK:          riwayat.NoSK.String,
		Lokasi:        riwayat.Lokasi.String,
		Ket:           riwayat.Ket.String,
		File:          riwayat.File.String,
		Catatan:       riwayat.Catatan.String,
		IDStatus:      riwayat.IDStatus.Int64,
		ApprovedBy:    riwayat.ApprovedBy.Int64,
		ApprovalNote:  riwayat.ApprovalNote.String,
		StatusKode:    "",
		StatusNama:    "",
		CDate:         "",
		UDate:         "",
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

	return response
}

// ConvertToResponseList converts array of RiwayatDiklat to array of RiwayatDiklatResponse
func (s *RiwayatDiklatService) ConvertToResponseList(riwayats []models.RiwayatDiklat) []models.RiwayatDiklatResponse {
	var responses []models.RiwayatDiklatResponse
	for _, riwayat := range riwayats {
		response := s.ConvertToResponse(&riwayat)
		responses = append(responses, *response)
	}
	return responses
}

// GetPending retrieves all riwayat diklat with PENDING status
func (s *RiwayatDiklatService) GetPending() ([]models.RiwayatDiklat, error) {
	riwayats, err := s.repo.GetPending()
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Approve updates riwayat diklat status to APPROVED
func (s *RiwayatDiklatService) Approve(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat diklat is not in PENDING status")
	}

	return s.repo.Approve(id, approvedBy, note)
}

// Reject updates riwayat diklat status to REJECTED
func (s *RiwayatDiklatService) Reject(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat diklat is not in PENDING status")
	}

	return s.repo.Reject(id, approvedBy, note)
}

// CreateUserRiwayat creates a new riwayat diklat with PENDING status for user
func (s *RiwayatDiklatService) CreateUserRiwayat(req *models.CreateRiwayatDiklatRequest) (*models.RiwayatDiklat, error) {
	riwayat, err := s.repo.CreateUserRiwayat(req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// UpdateUserRiwayat updates a riwayat diklat (user can only update if status is PENDING)
func (s *RiwayatDiklatService) UpdateUserRiwayat(id int64, req *models.UpdateRiwayatDiklatRequest) (*models.RiwayatDiklat, error) {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}

	// User can only update if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return nil, fmt.Errorf("cannot update riwayat diklat with status %s", existing.StatusKode.String)
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// DeleteUserRiwayat deletes a riwayat diklat (user can only delete if status is PENDING)
func (s *RiwayatDiklatService) DeleteUserRiwayat(id int64) error {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	// User can only delete if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return fmt.Errorf("cannot delete riwayat diklat with status %s", existing.StatusKode.String)
	}

	return s.repo.Delete(id)
}
