package services

import (
	"database/sql"
	"errors"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
	"time"
)

type PPKPService struct {
	repo *repositories.PPKPRepository
}

func NewPPKPService(repo *repositories.PPKPRepository) *PPKPService {
	return &PPKPService{repo: repo}
}

// GetAllPegawaiForPPKP retrieves all pegawai for PPKP page
func (s *PPKPService) GetAllPegawaiForPPKP() ([]models.PegawaiPPKPResponse, error) {
	pegawais, err := s.repo.GetAllPegawaiForPPKP()
	if err != nil {
		return nil, err
	}
	return pegawais, nil
}

// GetPPKPByPegawaiID retrieves all PPKP records for a specific pegawai
func (s *PPKPService) GetPPKPByPegawaiID(idPegawai int64) ([]models.PPKPListResponse, error) {
	ppkpRecords, err := s.repo.GetPPKPByPegawaiID(idPegawai)
	if err != nil {
		return nil, err
	}

	var response []models.PPKPListResponse
	for _, record := range ppkpRecords {
		var fileStr string
		if record.File.Valid {
			fileStr = record.File.String
		}

		var cDate, uDate time.Time
		if record.CDate.Valid {
			cDate = record.CDate.Time
		}
		if record.UDate.Valid {
			uDate = record.UDate.Time
		}

		response = append(response, models.PPKPListResponse{
			IDPPKP:             record.IDPPKP,
			IDPegawai:          record.IDPegawai,
			NIP:                record.NIP,
			Nama:               record.Nama,
			Tahun:              record.Tahun,
			Kinerja:            record.Kinerja,
			OrientasiPelayanan: record.OrientasiPelayanan,
			Integritas:         record.Integritas,
			Komitmen:           record.Komitmen,
			Disiplin:           record.Disiplin,
			Kerjasama:          record.Kerjasama,
			Kepemimpinan:       record.Kepemimpinan,
			File:               fileStr,
			CDate:              cDate,
			UDate:              uDate,
		})
	}

	return response, nil
}

// GetPPKPByID retrieves a specific PPKP record by ID
func (s *PPKPService) GetPPKPByID(id int64) (*models.PPKPListResponse, error) {
	ppkp, err := s.repo.GetPPKPByID(id)
	if err != nil {
		return nil, err
	}

	var fileStr string
	if ppkp.File.Valid {
		fileStr = ppkp.File.String
	}

	var cDate, uDate time.Time
	if ppkp.CDate.Valid {
		cDate = ppkp.CDate.Time
	}
	if ppkp.UDate.Valid {
		uDate = ppkp.UDate.Time
	}

	response := &models.PPKPListResponse{
		IDPPKP:             ppkp.IDPPKP,
		IDPegawai:          ppkp.IDPegawai,
		NIP:                ppkp.NIP,
		Nama:               ppkp.Nama,
		Tahun:              ppkp.Tahun,
		Kinerja:            ppkp.Kinerja,
		OrientasiPelayanan: ppkp.OrientasiPelayanan,
		Integritas:         ppkp.Integritas,
		Komitmen:           ppkp.Komitmen,
		Disiplin:           ppkp.Disiplin,
		Kerjasama:          ppkp.Kerjasama,
		Kepemimpinan:       ppkp.Kepemimpinan,
		File:               fileStr,
		CDate:              cDate,
		UDate:              uDate,
	}

	return response, nil
}

// CreatePPKP creates a new PPKP record
func (s *PPKPService) CreatePPKP(req *models.CreatePPKPRequest) (*models.PPKPListResponse, error) {
	// Check if PPKP already exists for this pegawai and year
	exists, err := s.repo.CheckPPKPExists(req.IDPegawai, req.Tahun)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, errors.New("PPKP record already exists for this pegawai and year")
	}

	// Create PPKP model
	ppkp := &models.PPKP{
		IDPegawai:          req.IDPegawai,
		Tahun:              req.Tahun,
		Kinerja:            req.Kinerja,
		OrientasiPelayanan: req.OrientasiPelayanan,
		Integritas:         req.Integritas,
		Komitmen:           req.Komitmen,
		Disiplin:           req.Disiplin,
		Kerjasama:          req.Kerjasama,
		Kepemimpinan:       req.Kepemimpinan,
	}

	if req.File != "" {
		ppkp.File = sql.NullString{String: req.File, Valid: true}
	}

	// Create record
	err = s.repo.CreatePPKP(ppkp)
	if err != nil {
		return nil, err
	}

	// Return created record
	return s.GetPPKPByID(ppkp.IDPPKP)
}

// UpdatePPKP updates an existing PPKP record
func (s *PPKPService) UpdatePPKP(id int64, req *models.UpdatePPKPRequest) (*models.PPKPListResponse, error) {
	// Get existing record
	existing, err := s.repo.GetPPKPByID(id)
	if err != nil {
		return nil, errors.New("PPKP record not found")
	}

	// Update fields if provided
	if req.Tahun != nil {
		existing.Tahun = int(*req.Tahun)
	}
	if req.Kinerja != nil {
		existing.Kinerja = *req.Kinerja
	}
	if req.OrientasiPelayanan != nil {
		existing.OrientasiPelayanan = *req.OrientasiPelayanan
	}
	if req.Integritas != nil {
		existing.Integritas = *req.Integritas
	}
	if req.Komitmen != nil {
		existing.Komitmen = *req.Komitmen
	}
	if req.Disiplin != nil {
		existing.Disiplin = *req.Disiplin
	}
	if req.Kerjasama != nil {
		existing.Kerjasama = *req.Kerjasama
	}
	if req.Kepemimpinan != nil {
		existing.Kepemimpinan = *req.Kepemimpinan
	}
	if req.File != nil {
		if *req.File != "" {
			existing.File = sql.NullString{String: *req.File, Valid: true}
		} else {
			existing.File = sql.NullString{Valid: false}
		}
	}

	// Update record
	err = s.repo.UpdatePPKP(&existing.PPKP)
	if err != nil {
		return nil, err
	}

	// Return updated record
	return s.GetPPKPByID(id)
}

// DeletePPKP deletes a PPKP record
func (s *PPKPService) DeletePPKP(id int64) error {
	// Check if record exists
	_, err := s.repo.GetPPKPByID(id)
	if err != nil {
		return errors.New("PPKP record not found")
	}

	return s.repo.DeletePPKP(id)
}
