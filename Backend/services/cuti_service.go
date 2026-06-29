package services

import (
	"fmt"
	"time"

	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type CutiService struct {
	cutiRepo *repositories.CutiRepository
}

func NewCutiService(cutiRepo *repositories.CutiRepository) *CutiService {
	return &CutiService{cutiRepo: cutiRepo}
}

// GetAllPegawaiForCuti gets all pegawai for cuti page
func (s *CutiService) GetAllPegawaiForCuti() ([]models.PegawaiForCuti, error) {
	pegawais, err := s.cutiRepo.GetAllPegawaiForCuti()
	if err != nil {
		return nil, fmt.Errorf("failed to get all pegawai for cuti: %w", err)
	}

	return pegawais, nil
}

// GetAllCuti gets all cuti with pegawai information
func (s *CutiService) GetAllCuti() ([]models.CutiWithPegawai, error) {
	cutis, err := s.cutiRepo.GetAllCuti()
	if err != nil {
		return nil, fmt.Errorf("failed to get all cuti: %w", err)
	}

	return cutis, nil
}

// GetCutiByID gets a single cuti by ID
func (s *CutiService) GetCutiByID(id int) (*models.CutiWithPegawai, error) {
	cuti, err := s.cutiRepo.GetCutiByID(id)
	if err != nil {
		return nil, fmt.Errorf("failed to get cuti by ID: %w", err)
	}

	return cuti, nil
}

// CreateCuti creates a new cuti record
func (s *CutiService) CreateCuti(req *models.CreateCutiRequest) (*models.CutiResponse, error) {
	// Create cuti model
	cuti := &models.Cuti{
		IDPegawai:   req.IDPegawai,
		IDJenisCuti: req.IDJenisCuti,
		AlasanCuti:  req.AlasanCuti,
		MulaiTgl:    models.CustomDate{Time: req.MulaiTgl.Time},
		SampaiTgl:   models.CustomDate{Time: req.SampaiTgl.Time},
		FileDokumen: req.FileDokumen,
	}

	// Validate dates
	if err := s.validateCutiDates(cuti); err != nil {
		return nil, fmt.Errorf("validation failed: %w", err)
	}

	// Create cuti in database
	if err := s.cutiRepo.CreateCuti(cuti); err != nil {
		return nil, fmt.Errorf("failed to create cuti: %w", err)
	}

	// Get the created cuti with pegawai info
	cutiWithPegawai, err := s.cutiRepo.GetCutiByID(cuti.IDCuti)
	if err != nil {
		return nil, fmt.Errorf("failed to get created cuti: %w", err)
	}

	// Convert to response
	response := &models.CutiResponse{
		IDCuti:      cutiWithPegawai.IDCuti,
		IDPegawai:   cutiWithPegawai.IDPegawai,
		NIP:         cutiWithPegawai.NIP,
		Nama:        cutiWithPegawai.Nama,
		IDJenisCuti: cutiWithPegawai.IDJenisCuti,
		AlasanCuti:  cutiWithPegawai.AlasanCuti,
		MulaiTgl:    cutiWithPegawai.MulaiTgl,
		SampaiTgl:   cutiWithPegawai.SampaiTgl,
		FileDokumen: cutiWithPegawai.FileDokumen,
		LamaCuti:    cutiWithPegawai.LamaCuti,
		CDate:       cutiWithPegawai.CDate,
		UDate:       cutiWithPegawai.UDate,
	}

	return response, nil
}

// UpdateCuti updates an existing cuti record
func (s *CutiService) UpdateCuti(id int, req *models.UpdateCutiRequest) (*models.CutiResponse, error) {
	// Check if cuti exists
	exists, err := s.cutiRepo.CheckCutiExists(id)
	if err != nil {
		return nil, fmt.Errorf("failed to check cuti existence: %w", err)
	}
	if !exists {
		return nil, fmt.Errorf("cuti with ID %d not found", id)
	}

	// Get existing cuti
	existingCuti, err := s.cutiRepo.GetCutiByID(id)
	if err != nil {
		return nil, fmt.Errorf("failed to get existing cuti: %w", err)
	}

	// Parse dates from request, use existing dates if empty
	var mulaiTgl, sampaiTgl time.Time

	// Check if MulaiTgl is zero time (empty/invalid)
	if req.MulaiTgl.Time.IsZero() {
		mulaiTgl = existingCuti.MulaiTgl
	} else {
		mulaiTgl = req.MulaiTgl.Time
	}

	// Check if SampaiTgl is zero time (empty/invalid)
	if req.SampaiTgl.Time.IsZero() {
		sampaiTgl = existingCuti.SampaiTgl
	} else {
		sampaiTgl = req.SampaiTgl.Time
	}

	// Update only provided fields
	cuti := &models.Cuti{
		IDCuti:      id,
		IDPegawai:   existingCuti.IDPegawai, // Keep existing pegawai
		IDJenisCuti: req.IDJenisCuti,
		AlasanCuti:  req.AlasanCuti,
		MulaiTgl:    models.CustomDate{Time: mulaiTgl},
		SampaiTgl:   models.CustomDate{Time: sampaiTgl},
		FileDokumen: req.FileDokumen,
	}

	// Validate update request
	if err := s.validateCutiDates(cuti); err != nil {
		return nil, fmt.Errorf("validation failed: %w", err)
	}

	// Update cuti in database
	if err := s.cutiRepo.UpdateCuti(cuti); err != nil {
		return nil, fmt.Errorf("failed to update cuti: %w", err)
	}

	// Get updated cuti with pegawai info
	updatedCuti, err := s.cutiRepo.GetCutiByID(id)
	if err != nil {
		return nil, fmt.Errorf("failed to get updated cuti: %w", err)
	}

	// Convert to response
	response := &models.CutiResponse{
		IDCuti:      updatedCuti.IDCuti,
		IDPegawai:   updatedCuti.IDPegawai,
		NIP:         updatedCuti.NIP,
		Nama:        updatedCuti.Nama,
		IDJenisCuti: updatedCuti.IDJenisCuti,
		AlasanCuti:  updatedCuti.AlasanCuti,
		MulaiTgl:    updatedCuti.MulaiTgl,
		SampaiTgl:   updatedCuti.SampaiTgl,
		FileDokumen: updatedCuti.FileDokumen,
		LamaCuti:    updatedCuti.LamaCuti,
		CDate:       updatedCuti.CDate,
		UDate:       updatedCuti.UDate,
	}

	return response, nil
}

// DeleteCuti deletes a cuti record
func (s *CutiService) DeleteCuti(id int) error {
	// Check if cuti exists
	exists, err := s.cutiRepo.CheckCutiExists(id)
	if err != nil {
		return fmt.Errorf("failed to check cuti existence: %w", err)
	}
	if !exists {
		return fmt.Errorf("cuti with ID %d not found", id)
	}

	// Delete cuti
	if err := s.cutiRepo.DeleteCuti(id); err != nil {
		return fmt.Errorf("failed to delete cuti: %w", err)
	}

	return nil
}

// GetAllJenisCuti gets all jenis cuti for dropdown
func (s *CutiService) GetAllJenisCuti() ([]models.JenisCuti, error) {
	jenisCutiList, err := s.cutiRepo.GetAllJenisCuti()
	if err != nil {
		return nil, fmt.Errorf("failed to get all jenis cuti: %w", err)
	}

	return jenisCutiList, nil
}

// SearchPegawai searches pegawai by NIP or Nama
func (s *CutiService) SearchPegawai(searchTerm string) ([]models.PegawaiForCuti, error) {
	if searchTerm == "" {
		return s.GetAllPegawaiForCuti()
	}

	pegawais, err := s.cutiRepo.SearchPegawai(searchTerm)
	if err != nil {
		return nil, fmt.Errorf("failed to search pegawai: %w", err)
	}

	return pegawais, nil
}

// validateCutiDates validates the cuti dates
func (s *CutiService) validateCutiDates(cuti *models.Cuti) error {
	// Parse dates for validation
	mulaiTgl := cuti.MulaiTgl.Time
	sampaiTgl := cuti.SampaiTgl.Time

	// Validate dates
	if mulaiTgl.After(sampaiTgl) {
		return fmt.Errorf("mulai tanggal tidak boleh setelah sampai tanggal")
	}

	// Validate that mulai tanggal is not in the past
	if mulaiTgl.Before(time.Now().Truncate(24 * time.Hour)) {
		return fmt.Errorf("mulai tanggal tidak boleh di masa lalu")
	}

	// Validate that sampai tanggal is not too far in the future (e.g., 1 year)
	maxFuture := time.Now().AddDate(1, 0, 0)
	if sampaiTgl.After(maxFuture) {
		return fmt.Errorf("sampai tanggal tidak boleh lebih dari 1 tahun dari sekarang")
	}

	return nil
}
