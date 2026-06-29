package services

import (
	"database/sql"
	"errors"
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
	"simpeg-backend/utils"
	"time"
)

type ArsipDigitalService struct {
	repo *repositories.ArsipDigitalRepository
}

func NewArsipDigitalService(repo *repositories.ArsipDigitalRepository) *ArsipDigitalService {
	return &ArsipDigitalService{repo: repo}
}

// GetByID retrieves a single arsip digital by ID
func (s *ArsipDigitalService) GetByID(id int64) (*models.ArsipDigital, error) {
	return s.repo.GetByID(id)
}

// GetByPegawaiID retrieves all arsip digital for a specific pegawai
func (s *ArsipDigitalService) GetByPegawaiID(pegawaiID int64) ([]*models.ArsipDigital, error) {
	fmt.Printf("=== SERVICE: GetByPegawaiID called with pegawaiID: %d\n", pegawaiID)
	arsips, err := s.repo.GetByPegawaiID(pegawaiID)
	if err != nil {
		fmt.Printf("SERVICE: Repository error: %v\n", err)
		return nil, err
	}
	fmt.Printf("SERVICE: Repository returned %d arsips\n", len(arsips))
	for i, arsip := range arsips {
		fmt.Printf("SERVICE: Arsip %d: ID=%d, PegawaiID=%d, JenisArsip=%d, File=%s\n",
			i, arsip.IDArsip, arsip.IDPegawai, arsip.IDJenisArsip, utils.FromNullString(arsip.File))
	}
	return arsips, nil
}

// GetByPegawaiIDApproved retrieves only approved arsip digital for admin view
func (s *ArsipDigitalService) GetByPegawaiIDApproved(pegawaiID int64) ([]*models.ArsipDigital, error) {
	fmt.Printf("=== SERVICE: GetByPegawaiIDApproved called with pegawaiID: %d\n", pegawaiID)
	arsips, err := s.repo.GetByPegawaiID(pegawaiID)
	if err != nil {
		fmt.Printf("SERVICE: Repository error: %v\n", err)
		return nil, err
	}

	// Filter only approved (status = 2) and rejected (status = 3) arsips, exclude pending (status = 1)
	var approvedArsips []*models.ArsipDigital
	for _, arsip := range arsips {
		if arsip.IDStatus.Valid && (arsip.IDStatus.Int64 == 2 || arsip.IDStatus.Int64 == 3) {
			approvedArsips = append(approvedArsips, arsip)
		}
	}

	fmt.Printf("SERVICE: Filtered to %d approved/rejected arsips from %d total\n", len(approvedArsips), len(arsips))
	return approvedArsips, nil
}

// Create creates a new arsip digital
func (s *ArsipDigitalService) Create(req *models.CreateArsipDigitalRequest, userID int64) (*models.ArsipDigital, error) {
	fmt.Printf("=== CREATE ADMIN ARSIP DIGITAL ===\n")
	fmt.Printf("Request: %+v\n", req)
	fmt.Printf("UserID: %d\n", userID)

	// Validate if jenis arsip exists
	_, err := s.repo.GetJenisArsipByID(req.IDJenisArsip)
	if err != nil {
		return nil, fmt.Errorf("jenis arsip not found")
	}

	// Create arsip digital model
	arsip := &models.ArsipDigital{
		IDPegawai:    req.IDPegawai,
		IDJenisArsip: req.IDJenisArsip,
		IDStatus:     utils.NullInt64(2), // Auto-approved
		ApprovedBy:   utils.NullInt64(userID),
		ApprovedAt:   sql.NullTime{Time: time.Now(), Valid: true}, // Auto-approved timestamp
	}

	if req.File != "" {
		arsip.File = utils.NullString(req.File)
	}

	fmt.Printf("Arsip model before create: %+v\n", arsip)

	// Create arsip digital
	err = s.repo.Create(arsip)
	if err != nil {
		fmt.Printf("Create error: %v\n", err)
		return nil, fmt.Errorf("failed to create arsip digital: %w", err)
	}

	fmt.Printf("Arsip after create: %+v\n", arsip)

	// Get the created arsip with joined data
	return s.repo.GetByID(arsip.IDArsip)
}

// Update updates an existing arsip digital
func (s *ArsipDigitalService) Update(id int64, req *models.UpdateArsipDigitalRequest) (*models.ArsipDigital, error) {
	// Check if arsip exists
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return nil, fmt.Errorf("arsip digital not found")
	}

	// Validate if jenis arsip exists
	_, err = s.repo.GetJenisArsipByID(req.IDJenisArsip)
	if err != nil {
		return nil, fmt.Errorf("jenis arsip not found")
	}

	// Update arsip digital
	updatedArsip := &models.ArsipDigital{
		IDJenisArsip: req.IDJenisArsip,
	}

	if req.File != "" {
		updatedArsip.File = utils.NullString(req.File)
	} else {
		updatedArsip.File = existing.File
	}

	err = s.repo.Update(id, updatedArsip)
	if err != nil {
		return nil, fmt.Errorf("failed to update arsip digital: %w", err)
	}

	// Get the updated arsip with joined data
	return s.repo.GetByID(id)
}

// Delete soft deletes an arsip digital
func (s *ArsipDigitalService) Delete(id int64) error {
	return s.repo.Delete(id)
}

// GetAllJenisArsip retrieves all jenis arsip
func (s *ArsipDigitalService) GetAllJenisArsip() ([]*models.JenisArsip, error) {
	return s.repo.GetAllJenisArsip()
}

// GetJenisArsipByID retrieves a single jenis arsip by ID
func (s *ArsipDigitalService) GetJenisArsipByID(id int64) (*models.JenisArsip, error) {
	return s.repo.GetJenisArsipByID(id)
}

// GetPending retrieves all arsip digital with PENDING status
func (s *ArsipDigitalService) GetPending() ([]models.ArsipDigital, error) {
	arsips, err := s.repo.GetPending()
	if err != nil {
		return nil, err
	}
	return arsips, nil
}

// Approve updates arsip digital status to APPROVED
func (s *ArsipDigitalService) Approve(id int64, approvedBy int64, note string) error {
	// Validate that arsip exists and is in PENDING status
	arsip, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !arsip.IDStatus.Valid || arsip.IDStatus.Int64 != 1 {
		return errors.New("arsip digital is not in PENDING status")
	}

	return s.repo.Approve(id, approvedBy, note)
}

// Reject updates arsip digital status to REJECTED
func (s *ArsipDigitalService) Reject(id int64, approvedBy int64, note string) error {
	// Validate that arsip exists and is in PENDING status
	arsip, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	if !arsip.IDStatus.Valid || arsip.IDStatus.Int64 != 1 {
		return errors.New("arsip digital is not in PENDING status")
	}

	return s.repo.Reject(id, approvedBy, note)
}

// ConvertToResponse converts ArsipDigital model to response format
func (s *ArsipDigitalService) ConvertToResponse(arsip *models.ArsipDigital) *models.ArsipDigitalResponse {
	response := &models.ArsipDigitalResponse{
		IDArsip:        arsip.IDArsip,
		IDPegawai:      arsip.IDPegawai,
		IDJenisArsip:   arsip.IDJenisArsip,
		File:           utils.FromNullString(arsip.File),
		IDStatus:       utils.FromNullInt64(arsip.IDStatus),
		ApprovedBy:     utils.FromNullInt64(arsip.ApprovedBy),
		ApprovalNote:   utils.FromNullString(arsip.ApprovalNote),
		JenisArsipNama: utils.FromNullString(arsip.JenisArsipNama),
		StatusKode:     utils.FromNullString(arsip.StatusKode),
		StatusNama:     utils.FromNullString(arsip.StatusNama),
	}

	if arsip.CDate.Valid {
		response.CDate = arsip.CDate.Time.Format("2006-01-02 15:04:05")
	}

	if arsip.UDate.Valid {
		response.UDate = arsip.UDate.Time.Format("2006-01-02 15:04:05")
	}

	if arsip.DeletedAt.Valid {
		response.DeletedAt = &arsip.DeletedAt.Time
	}

	if arsip.ApprovedAt.Valid {
		response.ApprovedAt = &arsip.ApprovedAt.Time
	}

	if arsip.NIP.Valid {
		response.NIP = arsip.NIP.String
	}

	if arsip.NamaPegawai.Valid {
		response.NamaPegawai = arsip.NamaPegawai.String
	}

	return response
}

// ConvertToResponseList converts list of ArsipDigital models to response format
func (s *ArsipDigitalService) ConvertToResponseList(arsips []*models.ArsipDigital) []*models.ArsipDigitalResponse {
	responses := make([]*models.ArsipDigitalResponse, len(arsips))
	for i, arsip := range arsips {
		responses[i] = s.ConvertToResponse(arsip)
	}
	return responses
}

// ConvertJenisArsipToResponse converts JenisArsip model to response format
func (s *ArsipDigitalService) ConvertJenisArsipToResponse(jenisArsip *models.JenisArsip) *models.JenisArsipResponse {
	response := &models.JenisArsipResponse{
		ID:   jenisArsip.ID,
		Nama: utils.FromNullString(jenisArsip.Nama),
	}

	if jenisArsip.CreatedAt.Valid {
		response.CreatedAt = jenisArsip.CreatedAt.Time.Format("2006-01-02 15:04:05")
	}

	if jenisArsip.UpdatedAt.Valid {
		response.UpdatedAt = jenisArsip.UpdatedAt.Time.Format("2006-01-02 15:04:05")
	}

	return response
}

// ConvertJenisArsipToResponseList converts list of JenisArsip models to response format
func (s *ArsipDigitalService) ConvertJenisArsipToResponseList(jenisArsips []*models.JenisArsip) []*models.JenisArsipResponse {
	responses := make([]*models.JenisArsipResponse, len(jenisArsips))
	for i, jenisArsip := range jenisArsips {
		responses[i] = s.ConvertJenisArsipToResponse(jenisArsip)
	}
	return responses
}

// CreateUser creates a new arsip digital with pending status for user
func (s *ArsipDigitalService) CreateUser(req *models.CreateArsipDigitalRequest) (*models.ArsipDigital, error) {
	fmt.Printf("=== CREATE USER ARSIP DIGITAL ===\n")
	fmt.Printf("Request: %+v\n", req)

	// Validate if jenis arsip exists
	_, err := s.repo.GetJenisArsipByID(req.IDJenisArsip)
	if err != nil {
		return nil, fmt.Errorf("jenis arsip not found")
	}

	// Create arsip digital model with pending status (1) and no approval info
	arsip := &models.ArsipDigital{
		IDPegawai:    req.IDPegawai,
		IDJenisArsip: req.IDJenisArsip,
		IDStatus:     utils.NullInt64(1),         // Pending
		ApprovedBy:   utils.NullInt64(0),         // No approval yet
		ApprovedAt:   sql.NullTime{Valid: false}, // No approval time yet
	}

	if req.File != "" {
		arsip.File = utils.NullString(req.File)
	}

	fmt.Printf("Arsip model before create: %+v\n", arsip)

	// Create arsip digital using user repository method
	err = s.repo.CreateUserArsipDigital(arsip)
	if err != nil {
		fmt.Printf("CreateUserArsipDigital error: %v\n", err)
		return nil, fmt.Errorf("failed to create arsip digital: %w", err)
	}

	fmt.Printf("Arsip after create: %+v\n", arsip)

	// Get the created arsip with joined data
	return s.repo.GetByID(arsip.IDArsip)
}

// UpdateUser updates an existing arsip digital (user endpoint - only if pending)
func (s *ArsipDigitalService) UpdateUser(id int64, req *models.UpdateArsipDigitalRequest) (*models.ArsipDigital, error) {
	// Check if arsip exists and is pending
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return nil, fmt.Errorf("arsip digital not found")
	}

	// Check if status is pending (1)
	if existing.IDStatus.Valid && existing.IDStatus.Int64 != 1 {
		return nil, fmt.Errorf("only pending arsip digital can be updated")
	}

	// Validate if jenis arsip exists
	_, err = s.repo.GetJenisArsipByID(req.IDJenisArsip)
	if err != nil {
		return nil, fmt.Errorf("jenis arsip not found")
	}

	// Update arsip digital
	updatedArsip := &models.ArsipDigital{
		IDJenisArsip: req.IDJenisArsip,
	}

	if req.File != "" {
		updatedArsip.File = utils.NullString(req.File)
	} else {
		updatedArsip.File = existing.File
	}

	err = s.repo.Update(id, updatedArsip)
	if err != nil {
		return nil, fmt.Errorf("failed to update arsip digital: %w", err)
	}

	// Get the updated arsip with joined data
	return s.repo.GetByID(id)
}

// DeleteUser soft deletes an arsip digital (user endpoint - only if pending)
func (s *ArsipDigitalService) DeleteUser(id int64) error {
	// Check if arsip exists and is pending
	existing, err := s.repo.GetByID(id)
	if err != nil {
		return fmt.Errorf("arsip digital not found")
	}

	// Check if status is pending (1)
	if existing.IDStatus.Valid && existing.IDStatus.Int64 != 1 {
		return fmt.Errorf("only pending arsip digital can be deleted")
	}

	return s.repo.Delete(id)
}
