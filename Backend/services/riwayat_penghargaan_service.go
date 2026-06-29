package services

import (
	"errors"
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type RiwayatPenghargaanService struct {
	repo *repositories.RiwayatPenghargaanRepository
}

func NewRiwayatPenghargaanService(repo *repositories.RiwayatPenghargaanRepository) *RiwayatPenghargaanService {
	return &RiwayatPenghargaanService{repo: repo}
}

// GetByID retrieves a single riwayat penghargaan by ID
func (s *RiwayatPenghargaanService) GetByID(id int64) (*models.RiwayatPenghargaan, error) {
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// GetByPegawaiID retrieves all riwayat penghargaan for a specific pegawai
func (s *RiwayatPenghargaanService) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatPenghargaan, error) {
	riwayats, err := s.repo.GetByPegawaiID(pegawaiID)
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Create creates a new riwayat penghargaan with auto approval for admin
func (s *RiwayatPenghargaanService) Create(req *models.CreateRiwayatPenghargaanRequest, approvedBy int64) (*models.RiwayatPenghargaan, error) {
	if req.IDPegawai == 0 {
		return nil, errors.New("id_pegawai is required")
	}
	if req.Penghargaan == "" {
		return nil, errors.New("penghargaan is required")
	}

	riwayat, err := s.repo.Create(req, approvedBy)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Update updates an existing riwayat penghargaan
func (s *RiwayatPenghargaanService) Update(id int64, req *models.UpdateRiwayatPenghargaanRequest) (*models.RiwayatPenghargaan, error) {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("riwayat penghargaan not found")
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Delete deletes a riwayat penghargaan
func (s *RiwayatPenghargaanService) Delete(id int64) error {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return errors.New("riwayat penghargaan not found")
	}

	return s.repo.Delete(id)
}

// ConvertToResponse converts RiwayatPenghargaan to RiwayatPenghargaanResponse
func (s *RiwayatPenghargaanService) ConvertToResponse(riwayat *models.RiwayatPenghargaan) *models.RiwayatPenghargaanResponse {
	response := &models.RiwayatPenghargaanResponse{
		IDPenghargaan: riwayat.IDPenghargaan,
		IDPegawai:     riwayat.IDPegawai,
		Penghargaan:   riwayat.Penghargaan.String,
		Tingkat:       riwayat.Tingkat.String,
		Penyelenggara: riwayat.Penyelenggara.String,
		Tgl:           "",
		NoPenghargaan: riwayat.NoPenghargaan.String,
		Ket:           riwayat.Ket.String,
		File:          riwayat.File.String,
		Catatan:       riwayat.Catatan.String,
		IDStatus:      riwayat.IDStatus.Int64,
		ApprovedBy:    riwayat.ApprovedBy.Int64,
		ApprovalNote:  riwayat.ApprovalNote.String,
		StatusKode:    riwayat.StatusKode.String,
		StatusNama:    riwayat.StatusNama.String,
		CDate:         "",
		UDate:         "",
	}

	// Handle nullable dates
	if riwayat.Tgl.Valid {
		response.Tgl = riwayat.Tgl.Time.Format("2006-01-02")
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

// ConvertToResponseList converts array of RiwayatPenghargaan to array of RiwayatPenghargaanResponse
func (s *RiwayatPenghargaanService) ConvertToResponseList(riwayats []models.RiwayatPenghargaan) []models.RiwayatPenghargaanResponse {
	var responses []models.RiwayatPenghargaanResponse
	for _, riwayat := range riwayats {
		response := s.ConvertToResponse(&riwayat)
		responses = append(responses, *response)
	}
	return responses
}

// GetPending retrieves all riwayat penghargaan with PENDING status
func (s *RiwayatPenghargaanService) GetPending() ([]models.RiwayatPenghargaan, error) {
	riwayats, err := s.repo.GetPending()
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Approve updates riwayat penghargaan status to APPROVED
func (s *RiwayatPenghargaanService) Approve(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat penghargaan is not in PENDING status")
	}

	return s.repo.Approve(id, approvedBy, note)
}

// Reject updates riwayat penghargaan status to REJECTED
func (s *RiwayatPenghargaanService) Reject(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat penghargaan is not in PENDING status")
	}

	return s.repo.Reject(id, approvedBy, note)
}

// CreateUserRiwayat creates a new riwayat penghargaan with PENDING status for user
func (s *RiwayatPenghargaanService) CreateUserRiwayat(req *models.CreateRiwayatPenghargaanRequest) (*models.RiwayatPenghargaan, error) {
	riwayat, err := s.repo.CreateUserRiwayat(req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// UpdateUserRiwayat updates a riwayat penghargaan (user can only update if status is PENDING)
func (s *RiwayatPenghargaanService) UpdateUserRiwayat(id int64, req *models.UpdateRiwayatPenghargaanRequest) (*models.RiwayatPenghargaan, error) {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}

	// User can only update if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return nil, fmt.Errorf("cannot update riwayat penghargaan: status is not PENDING")
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// DeleteUserRiwayat deletes a riwayat penghargaan (user can only delete if status is PENDING)
func (s *RiwayatPenghargaanService) DeleteUserRiwayat(id int64) error {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	// User can only delete if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return fmt.Errorf("cannot delete riwayat penghargaan: status is not PENDING")
	}

	err = s.repo.Delete(id)
	if err != nil {
		return err
	}
	return nil
}
