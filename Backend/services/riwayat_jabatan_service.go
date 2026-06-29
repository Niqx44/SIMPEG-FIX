package services

import (
	"errors"
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type RiwayatJabatanService struct {
	repo *repositories.RiwayatJabatanRepository
}

func NewRiwayatJabatanService(repo *repositories.RiwayatJabatanRepository) *RiwayatJabatanService {
	return &RiwayatJabatanService{repo: repo}
}

// GetByID retrieves a single riwayat jabatan by ID
func (s *RiwayatJabatanService) GetByID(id int64) (*models.RiwayatJabatan, error) {
	return s.repo.GetByID(id)
}

// GetByPegawaiID retrieves all riwayat jabatan for a specific pegawai
func (s *RiwayatJabatanService) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatJabatan, error) {
	return s.repo.GetByPegawaiID(pegawaiID)
}

// Create creates a new riwayat jabatan with auto approval for admin
func (s *RiwayatJabatanService) Create(req *models.CreateRiwayatJabatanRequest, approvedBy int64) (*models.RiwayatJabatan, error) {
	return s.repo.Create(req, approvedBy)
}

// Update updates an existing riwayat jabatan
func (s *RiwayatJabatanService) Update(id int64, req *models.UpdateRiwayatJabatanRequest) (*models.RiwayatJabatan, error) {
	return s.repo.Update(id, req)
}

// Delete deletes a riwayat jabatan
func (s *RiwayatJabatanService) Delete(id int64) error {
	return s.repo.Delete(id)
}

// ConvertToResponse converts model to response format
func (s *RiwayatJabatanService) ConvertToResponse(riwayat *models.RiwayatJabatan) *models.RiwayatJabatanResponse {
	response := &models.RiwayatJabatanResponse{
		IDRijab:        riwayat.IDRijab,
		IDPegawai:      riwayat.IDPegawai,
		IDJabatan:      riwayat.IDJabatan.Int64,
		IDJenisJabatan: riwayat.IDJenisJabatan.Int64,
		KUM:            riwayat.KUM.Int64,
		IDStatus:       riwayat.IDStatus.Int64,
		ApprovedBy:     riwayat.ApprovedBy.Int64,
	}

	if riwayat.TMT.Valid {
		response.TMT = riwayat.TMT.Time.Format("2006-01-02")
	}

	if riwayat.File.Valid {
		response.File = riwayat.File.String
	}

	if riwayat.Catatan.Valid {
		response.Catatan = riwayat.Catatan.String
	}

	if riwayat.ApprovalNote.Valid {
		response.ApprovalNote = riwayat.ApprovalNote.String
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

	if riwayat.NamaJabatan.Valid {
		response.NamaJabatan = riwayat.NamaJabatan.String
	}

	if riwayat.NamaJenisJabatan.Valid {
		response.NamaJenisJabatan = riwayat.NamaJenisJabatan.String
	}

	if riwayat.StatusKode.Valid {
		response.StatusKode = riwayat.StatusKode.String
	}

	if riwayat.StatusNama.Valid {
		response.StatusNama = riwayat.StatusNama.String
	}

	if riwayat.NIP.Valid {
		response.NIP = riwayat.NIP.String
	}

	if riwayat.NamaPegawai.Valid {
		response.NamaPegawai = riwayat.NamaPegawai.String
	}

	return response
}

// ConvertToResponseList converts array of models to array of responses
func (s *RiwayatJabatanService) ConvertToResponseList(riwayats []models.RiwayatJabatan) []models.RiwayatJabatanResponse {
	responses := make([]models.RiwayatJabatanResponse, len(riwayats))

	for i, riwayat := range riwayats {
		response := s.ConvertToResponse(&riwayat)
		responses[i] = *response
	}

	return responses
}

// GetPending retrieves all riwayat jabatan with PENDING status
func (s *RiwayatJabatanService) GetPending() ([]models.RiwayatJabatan, error) {
	riwayats, err := s.repo.GetPending()
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Approve updates riwayat jabatan status to APPROVED
func (s *RiwayatJabatanService) Approve(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat jabatan is not in PENDING status")
	}

	return s.repo.Approve(id, approvedBy, note)
}

// Reject updates riwayat jabatan status to REJECTED
func (s *RiwayatJabatanService) Reject(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat jabatan is not in PENDING status")
	}

	return s.repo.Reject(id, approvedBy, note)
}

// CreateUserRiwayat creates a new riwayat jabatan with PENDING status for user
func (s *RiwayatJabatanService) CreateUserRiwayat(req *models.CreateRiwayatJabatanRequest) (*models.RiwayatJabatan, error) {
	riwayat, err := s.repo.CreateUserRiwayat(req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// UpdateUserRiwayat updates a riwayat jabatan (user can only update if status is PENDING)
func (s *RiwayatJabatanService) UpdateUserRiwayat(id int64, req *models.UpdateRiwayatJabatanRequest) (*models.RiwayatJabatan, error) {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}

	// User can only update if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return nil, fmt.Errorf("cannot update riwayat jabatan with status %s", existing.StatusKode.String)
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// DeleteUserRiwayat deletes a riwayat jabatan (user can only delete if status is PENDING)
func (s *RiwayatJabatanService) DeleteUserRiwayat(id int64) error {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	// User can only delete if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return fmt.Errorf("cannot delete riwayat jabatan with status %s", existing.StatusKode.String)
	}

	return s.repo.Delete(id)
}
