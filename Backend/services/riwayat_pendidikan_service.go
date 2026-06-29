package services

import (
	"errors"
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type RiwayatPendidikanService struct {
	repo *repositories.RiwayatPendidikanRepository
}

func NewRiwayatPendidikanService(repo *repositories.RiwayatPendidikanRepository) *RiwayatPendidikanService {
	return &RiwayatPendidikanService{repo: repo}
}

// GetByID retrieves a single riwayat pendidikan by ID
func (s *RiwayatPendidikanService) GetByID(id int64) (*models.RiwayatPendidikan, error) {
	return s.repo.GetByID(id)
}

// GetByPegawaiID retrieves all riwayat pendidikan for a specific pegawai
func (s *RiwayatPendidikanService) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatPendidikan, error) {
	return s.repo.GetByPegawaiID(pegawaiID)
}

// Create creates a new riwayat pendidikan with auto approval for admin
func (s *RiwayatPendidikanService) Create(req *models.CreateRiwayatPendidikanRequest, approvedBy int64) (*models.RiwayatPendidikan, error) {
	return s.repo.Create(req, approvedBy)
}

// Update updates an existing riwayat pendidikan
func (s *RiwayatPendidikanService) Update(id int64, req *models.UpdateRiwayatPendidikanRequest) (*models.RiwayatPendidikan, error) {
	return s.repo.Update(id, req)
}

// Delete deletes a riwayat pendidikan
func (s *RiwayatPendidikanService) Delete(id int64) error {
	return s.repo.Delete(id)
}

// ConvertToResponse converts model to response format
func (s *RiwayatPendidikanService) ConvertToResponse(riwayat *models.RiwayatPendidikan) *models.RiwayatPendidikanResponse {
	response := &models.RiwayatPendidikanResponse{
		IDRipen:    riwayat.IDRipen,
		IDPegawai:  riwayat.IDPegawai,
		IDStatus:   riwayat.IDStatus.Int64,
		ApprovedBy: riwayat.ApprovedBy.Int64,
		StatusKode: riwayat.StatusKode.String,
		StatusNama: riwayat.StatusNama.String,
	}

	if riwayat.Jenjang.Valid {
		response.Jenjang = riwayat.Jenjang.String
	}

	if riwayat.Lembaga.Valid {
		response.Lembaga = riwayat.Lembaga.String
	}

	if riwayat.Prodi.Valid {
		response.Prodi = riwayat.Prodi.String
	}

	if riwayat.TglLulus.Valid {
		response.TglLulus = riwayat.TglLulus.Time.Format("2006-01-02")
	}

	if riwayat.NoIjazah.Valid {
		response.NoIjazah = riwayat.NoIjazah.String
	}

	if riwayat.IjazahCpns.Valid {
		response.IjazahCpns = riwayat.IjazahCpns.String
	}

	if riwayat.IjazahTerakhir.Valid {
		response.IjazahTerakhir = riwayat.IjazahTerakhir.String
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
func (s *RiwayatPendidikanService) ConvertToResponseList(riwayats []models.RiwayatPendidikan) []models.RiwayatPendidikanResponse {
	responses := make([]models.RiwayatPendidikanResponse, len(riwayats))

	for i, riwayat := range riwayats {
		response := s.ConvertToResponse(&riwayat)
		responses[i] = *response
	}

	return responses
}

// GetPending retrieves all riwayat pendidikan with PENDING status
func (s *RiwayatPendidikanService) GetPending() ([]models.RiwayatPendidikan, error) {
	riwayats, err := s.repo.GetPending()
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Approve updates riwayat pendidikan status to APPROVED
func (s *RiwayatPendidikanService) Approve(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat pendidikan is not in PENDING status")
	}

	return s.repo.Approve(id, approvedBy, note)
}

// Reject updates riwayat pendidikan status to REJECTED
func (s *RiwayatPendidikanService) Reject(id int64, approvedBy int64, note string) error {
	// Validate that riwayat exists and is in PENDING status
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !riwayat.IDStatus.Valid || riwayat.IDStatus.Int64 != 1 {
		return errors.New("riwayat pendidikan is not in PENDING status")
	}

	return s.repo.Reject(id, approvedBy, note)
}

// CreateUserRiwayat creates a new riwayat pendidikan with PENDING status for user
func (s *RiwayatPendidikanService) CreateUserRiwayat(req *models.CreateRiwayatPendidikanRequest) (*models.RiwayatPendidikan, error) {
	riwayat, err := s.repo.CreateUserRiwayat(req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// UpdateUserRiwayat updates a riwayat pendidikan (user can only update if status is PENDING)
func (s *RiwayatPendidikanService) UpdateUserRiwayat(id int64, req *models.UpdateRiwayatPendidikanRequest) (*models.RiwayatPendidikan, error) {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}

	// User can only update if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return nil, fmt.Errorf("cannot update riwayat pendidikan with status %s", existing.StatusKode.String)
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// DeleteUserRiwayat deletes a riwayat pendidikan (user can only delete if status is PENDING)
func (s *RiwayatPendidikanService) DeleteUserRiwayat(id int64) error {
	// Get existing riwayat to check status
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	// User can only delete if status is PENDING
	if existing.StatusKode.String != "PENDING" {
		return fmt.Errorf("cannot delete riwayat pendidikan with status %s", existing.StatusKode.String)
	}

	return s.repo.Delete(id)
}
