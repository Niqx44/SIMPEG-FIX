package services

import (
	"errors"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type RiwayatGolonganService struct {
	repo *repositories.RiwayatGolonganRepository
}

func NewRiwayatGolonganService(repo *repositories.RiwayatGolonganRepository) *RiwayatGolonganService {
	return &RiwayatGolonganService{repo: repo}
}

// GetByID retrieves a single riwayat golongan by ID
func (s *RiwayatGolonganService) GetByID(id int64) (*models.RiwayatGolongan, error) {
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// GetByPegawaiID retrieves all riwayat golongan for a specific pegawai
func (s *RiwayatGolonganService) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatGolongan, error) {
	riwayats, err := s.repo.GetByPegawaiID(pegawaiID)
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Create creates a new riwayat golongan with auto approval for admin
func (s *RiwayatGolonganService) Create(req *models.CreateRiwayatGolonganRequest, approvedBy int64) (*models.RiwayatGolongan, error) {
	if req.IDPegawai == 0 {
		return nil, errors.New("id_pegawai is required")
	}
	if req.IDJenisKP == 0 {
		return nil, errors.New("id_jenis_kp is required")
	}
	if req.IDGolongan == 0 {
		return nil, errors.New("id_golongan is required")
	}
	if req.TMT == "" {
		return nil, errors.New("tmt is required")
	}

	riwayat, err := s.repo.Create(req, approvedBy)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Update updates an existing riwayat golongan
func (s *RiwayatGolonganService) Update(id int64, req *models.UpdateRiwayatGolonganRequest) (*models.RiwayatGolongan, error) {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("riwayat golongan not found")
	}

	riwayat, err := s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// Delete deletes a riwayat golongan
func (s *RiwayatGolonganService) Delete(id int64) error {
	// Check if record exists
	_, err := s.repo.GetByID(id)
	if err != nil {
		return errors.New("riwayat golongan not found")
	}

	return s.repo.Delete(id)
}

// ConvertToResponse converts RiwayatGolongan to RiwayatGolonganResponse
func (s *RiwayatGolonganService) ConvertToResponse(riwayat *models.RiwayatGolongan) *models.RiwayatGolonganResponse {
	response := &models.RiwayatGolonganResponse{
		IDRigol:      riwayat.IDRigol,
		IDPegawai:    riwayat.IDPegawai,
		IDJenisKP:    riwayat.IDJenisKP.Int64,
		IDGolongan:   riwayat.IDGolongan.Int64,
		NamaJenisKP:  riwayat.NamaJenisKP.String,
		NamaGolongan: riwayat.NamaGolongan.String,
		MasaKerja:    riwayat.MasaKerja.String,
		GajiPokok:    riwayat.GajiPokok.Int64,
		NoSK:         riwayat.NoSK.String,
		PejabatTTD:   riwayat.PejabatTTD.String,
		Instansi:     riwayat.Instansi.String,
		IDStatus:     riwayat.IDStatus.Int64,
		ApprovedBy:   riwayat.ApprovedBy.Int64,
		TglSK:        "",
		TMT:          "",
		File:         riwayat.File.String,
		Catatan:      riwayat.Catatan.String,
		ApprovalNote: riwayat.ApprovalNote.String,
		StatusKode:   riwayat.StatusKode.String,
		StatusNama:   riwayat.StatusNama.String,
		NIP:          riwayat.NIP.String,
		NamaPegawai:  riwayat.NamaPegawai.String,
		CDate:        "",
		UDate:        "",
	}

	// Handle nullable dates
	if riwayat.TglSK.Valid {
		response.TglSK = riwayat.TglSK.Time.Format("2006-01-02")
	}
	if riwayat.TMT.Valid {
		response.TMT = riwayat.TMT.Time.Format("2006-01-02")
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

// ConvertToResponseList converts array of RiwayatGolongan to array of RiwayatGolonganResponse
func (s *RiwayatGolonganService) ConvertToResponseList(riwayats []models.RiwayatGolongan) []models.RiwayatGolonganResponse {
	var responses []models.RiwayatGolonganResponse
	for _, riwayat := range riwayats {
		response := s.ConvertToResponse(&riwayat)
		responses = append(responses, *response)
	}
	return responses
}

// CreateUserRiwayat creates a new riwayat golongan with PENDING status for user
func (s *RiwayatGolonganService) CreateUserRiwayat(req *models.CreateRiwayatGolonganRequest) (*models.RiwayatGolongan, error) {
	if req.IDPegawai == 0 {
		return nil, errors.New("id_pegawai is required")
	}
	if req.IDJenisKP == 0 {
		return nil, errors.New("id_jenis_kp is required")
	}
	if req.IDGolongan == 0 {
		return nil, errors.New("id_golongan is required")
	}
	if req.TMT == "" {
		return nil, errors.New("tmt is required")
	}

	riwayat, err := s.repo.CreateUserRiwayat(req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// UpdateUserRiwayat updates an existing riwayat golongan (only if still PENDING)
func (s *RiwayatGolonganService) UpdateUserRiwayat(id int64, req *models.UpdateRiwayatGolonganRequest) (*models.RiwayatGolongan, error) {
	// Check if record exists and is still PENDING
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("riwayat golongan not found")
	}

	// Check if status is PENDING (id_status = 1)
	if riwayat.IDStatus.Valid && riwayat.IDStatus.Int64 != 1 {
		return nil, errors.New("cannot update approved or rejected riwayat golongan")
	}

	riwayat, err = s.repo.Update(id, req)
	if err != nil {
		return nil, err
	}
	return riwayat, nil
}

// DeleteUserRiwayat deletes a riwayat golongan (only if still PENDING)
func (s *RiwayatGolonganService) DeleteUserRiwayat(id int64) error {
	// Check if record exists and is still PENDING
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return errors.New("riwayat golongan not found")
	}

	// Check if status is PENDING (id_status = 1)
	if riwayat.IDStatus.Valid && riwayat.IDStatus.Int64 != 1 {
		return errors.New("cannot delete approved or rejected riwayat golongan")
	}

	return s.repo.Delete(id)
}

// GetPending retrieves all riwayat golongan with PENDING status for approval
func (s *RiwayatGolonganService) GetPending() ([]models.RiwayatGolongan, error) {
	riwayats, err := s.repo.GetPending()
	if err != nil {
		return nil, err
	}
	return riwayats, nil
}

// Approve updates riwayat golongan status to APPROVED
func (s *RiwayatGolonganService) Approve(id int64, approvedBy int64, note string) error {
	// Check if record exists and is still PENDING
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return errors.New("riwayat golongan not found")
	}

	// Check if status is PENDING (id_status = 1)
	if riwayat.IDStatus.Valid && riwayat.IDStatus.Int64 != 1 {
		return errors.New("cannot approve riwayat golongan that is not pending")
	}

	return s.repo.Approve(id, approvedBy, note)
}

// Reject updates riwayat golongan status to REJECTED
func (s *RiwayatGolonganService) Reject(id int64, approvedBy int64, note string) error {
	// Check if record exists and is still PENDING
	riwayat, err := s.repo.GetByID(id)
	if err != nil {
		return errors.New("riwayat golongan not found")
	}

	// Check if status is PENDING (id_status = 1)
	if riwayat.IDStatus.Valid && riwayat.IDStatus.Int64 != 1 {
		return errors.New("cannot reject riwayat golongan that is not pending")
	}

	return s.repo.Reject(id, approvedBy, note)
}
