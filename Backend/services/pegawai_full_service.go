package services

import (
	"database/sql"

	"errors"

	"fmt"

	"simpeg-backend/models"

	"simpeg-backend/repositories"

	"strings"
)

type PegawaiFullService struct {
	repo *repositories.PegawaiFullRepository

	db *sql.DB
}

func NewPegawaiFullService(repo *repositories.PegawaiFullRepository, db *sql.DB) *PegawaiFullService {

	return &PegawaiFullService{repo: repo, db: db}

}

// GetAllPegawaiFull retrieves all complete pegawai data

func (s *PegawaiFullService) GetAllPegawaiFull() ([]models.PegawaiFull, error) {

	pegawais, err := s.repo.GetAllPegawaiFull()

	if err != nil {

		return nil, err

	}

	return pegawais, nil

}

// GetPegawaiFullByID retrieves complete pegawai data by ID

func (s *PegawaiFullService) GetPegawaiFullByID(id int64) (*models.PegawaiFull, error) {

	pegawai, err := s.repo.GetPegawaiFullByID(id)

	if err != nil {

		return nil, err

	}

	return pegawai, nil

}

// GetPegawaiFullByNIP retrieves complete pegawai data by NIP

func (s *PegawaiFullService) GetPegawaiFullByNIP(nip string) (*models.PegawaiFull, error) {

	pegawai, err := s.repo.GetPegawaiFullByNIP(nip)

	if err != nil {

		return nil, err

	}

	return pegawai, nil

}

// CreatePegawaiFull creates new pegawai with complete data

func (s *PegawaiFullService) CreatePegawaiFull(req *models.CreatePegawaiFullRequest, userID int64) (*models.PegawaiFull, error) {

	// Validate NIP uniqueness

	_, err := s.repo.GetPegawaiFullByNIP(req.NIP)

	if err == nil {

		return nil, errors.New("NIP already exists")

	}

	// Set default id_status_detail if not provided

	if req.IDStatusDetail == nil {

		// Default to "Aktif" status (id_status = 1)

		defaultStatusId := int64(1)

		req.IDStatusDetail = &defaultStatusId

	}

	// Set status_pegawai based on kategori from m_status_pegawai

	// Get the kategori value from the status detail

	statusDetail, err := s.repo.GetStatusDetailByID(*req.IDStatusDetail)

	if err != nil {

		// Default to "Aktif" if status detail not found

		req.StatusPegawai = "Aktif"

	} else {

		// Map kategori to status_pegawai using tagged switch

		switch statusDetail.Kategori {

		case "AKTIF":

			req.StatusPegawai = "Aktif"

		case "TIDAK_AKTIF":

			req.StatusPegawai = "Tidak Aktif"

		default:

			// Default fallback

			req.StatusPegawai = "Aktif"

		}

	}

	// Create pegawai

	pegawai, err := s.repo.CreatePegawaiFull(req, userID)

	if err != nil {

		return nil, err

	}

	// Create user role for the new pegawai

	err = s.createUserRole(pegawai.IDPegawai, "user")

	if err != nil {

		// Log error but don't fail the pegawai creation

		fmt.Printf("Warning: Failed to create user role for pegawai %d: %v\n", pegawai.IDPegawai, err)

	}

	return pegawai, nil

}

// UpdatePegawaiFull updates existing pegawai data

func (s *PegawaiFullService) UpdatePegawaiFull(id int64, req *models.UpdatePegawaiFullRequest) (*models.PegawaiFull, error) {

	fmt.Printf("=== UPDATE PEGAWAI FULL SERVICE ===")

	fmt.Printf("ID: %d", id)

	fmt.Printf("Request: %+v", req)

	// Check if pegawai exists

	pegawai, err := s.repo.GetPegawaiFullByID(id)

	if err != nil {

		fmt.Printf("Pegawai not found: %v", err)

		return nil, errors.New("pegawai not found")

	}

	fmt.Printf("Pegawai found: %+v", pegawai)

	// Update pegawai

	pegawai, err = s.repo.UpdatePegawaiFull(id, req)

	if err != nil {

		fmt.Printf("Repository update error: %v", err)

		return nil, err

	}

	fmt.Printf("Update successful: %+v", pegawai)

	return pegawai, nil

}

// UpdatePegawaiFullByNIP updates existing pegawai data by NIP

func (s *PegawaiFullService) UpdatePegawaiFullByNIP(nip string, req *models.UpdatePegawaiFullRequest) (*models.PegawaiFull, error) {

	fmt.Printf("=== UPDATE PEGAWAI FULL BY NIP SERVICE ===")

	fmt.Printf("NIP: %s", nip)

	fmt.Printf("Request: %+v", req)

	// Check if pegawai exists

	pegawai, err := s.repo.GetPegawaiFullByNIP(nip)

	if err != nil {

		fmt.Printf("Pegawai not found: %v", err)

		return nil, errors.New("pegawai not found")

	}

	fmt.Printf("Pegawai found: %+v", pegawai)

	// Check NIP uniqueness if NIP is being changed

	if req.NIP != nip {

		_, err := s.repo.GetPegawaiFullByNIP(req.NIP)

		if err == nil {

			fmt.Printf("NIP already exists: %s", req.NIP)

			return nil, errors.New("NIP already exists")

		}

	}

	// Update pegawai by NIP using repository method
	pegawai, err = s.repo.UpdatePegawaiFullByNIP(nip, req)

	if err != nil {

		fmt.Printf("Repository update error: %v", err)

		// Check for database constraint violation

		if err.Error() == "pq: duplicate key value violates unique constraint \"t_pegawai_nip_key\"" ||

			strings.Contains(err.Error(), "duplicate key value violates unique constraint") {

			fmt.Printf("Database constraint violation detected")

			return nil, errors.New("NIP already exists")

		}

		return nil, err

	}

	fmt.Printf("Update successful: %+v", pegawai)

	return pegawai, nil

}

// DeletePegawaiFull soft deletes pegawai

func (s *PegawaiFullService) DeletePegawaiFull(id int64) error {

	// Check if pegawai exists

	_, err := s.repo.GetPegawaiFullByID(id)

	if err != nil {

		return errors.New("pegawai not found")

	}

	// Delete pegawai

	err = s.repo.DeletePegawaiFull(id)

	if err != nil {

		return err

	}

	return nil

}

// ConvertToResponse converts PegawaiFull to PegawaiFullResponse

func (s *PegawaiFullService) ConvertToResponse(pegawai *models.PegawaiFull) *models.PegawaiFullResponse {

	fmt.Printf("=== CONVERT TO RESPONSE DEBUG ===")
	fmt.Printf("JenisKetenagaan: %s", pegawai.JenisKetenagaan.String)
	fmt.Printf("PendidikanTerakhir: %s", pegawai.PendidikanTerakhir.String)

	response := &models.PegawaiFullResponse{

		IDPegawai: pegawai.IDPegawai,

		NIP: pegawai.NIP,

		Nama: pegawai.Nama,

		Email: pegawai.Email.String,

		NoHP: pegawai.NoHP.String,

		JK: pegawai.JK.String,

		NoKarpeg: pegawai.NoKarpeg.String,

		TMTCpns: "",

		TMTPns: "",

		TmpLahir: pegawai.TmpLahir.String,

		TglLahir: "",

		NoKTP: pegawai.NoKTP.String,

		Agama: pegawai.Agama.String,

		NIDN: pegawai.NIDN.String,

		Alamat: pegawai.Alamat.String,

		StatusPegawai: pegawai.StatusPegawai.String,

		StatusDetail: pegawai.StatusDetail,

		JenisKepegawaian: pegawai.JenisKepegawaian.String,

		JenisKetenagaan: pegawai.JenisKetenagaan.String,

		PendidikanTerakhir: pegawai.PendidikanTerakhir.String,

		Foto: pegawai.Foto.String,

		IsActive: pegawai.IsActive,

		CreatedAt: "", // Will be set below

		UpdatedAt: "", // Will be set below

	}

	// Handle nullable IDStatusDetail

	if pegawai.IDStatusDetail.Valid {

		response.IDStatusDetail = &pegawai.IDStatusDetail.Int64

	}

	// Handle nullable dates

	if pegawai.TMTCpns.Valid {

		response.TMTCpns = pegawai.TMTCpns.Time.Format("2006-01-02")

	}

	if pegawai.TMTPns.Valid {

		response.TMTPns = pegawai.TMTPns.Time.Format("2006-01-02")

	}

	if pegawai.TglLahir.Valid {

		response.TglLahir = pegawai.TglLahir.Time.Format("2006-01-02")

	}

	// Handle nullable timestamps

	if pegawai.CreatedAt.Valid {

		response.CreatedAt = pegawai.CreatedAt.Time.Format("2006-01-02 15:04:05")

	}

	if pegawai.UpdatedAt.Valid {

		response.UpdatedAt = pegawai.UpdatedAt.Time.Format("2006-01-02 15:04:05")

	}

	return response

}

// ConvertToResponseList converts array of PegawaiFull to array of PegawaiFullResponse

func (s *PegawaiFullService) ConvertToResponseList(pegawais []models.PegawaiFull) []models.PegawaiFullResponse {

	var responses []models.PegawaiFullResponse

	for _, pegawai := range pegawais {

		response := s.ConvertToResponse(&pegawai)

		responses = append(responses, *response)

	}

	return responses

}

// createUserRole creates a user role for the pegawai

func (s *PegawaiFullService) createUserRole(pegawaiID int64, role string) error {

	query := `

		INSERT INTO simpeg.t_user_role (id_pegawai, role, created_at, updated_at)

		VALUES ($1, $2, NOW(), NOW())

		ON CONFLICT (id_pegawai) DO UPDATE SET

			role = EXCLUDED.role,

			updated_at = NOW()

	`

	_, err := s.db.Exec(query, pegawaiID, role)

	if err != nil {

		return fmt.Errorf("failed to create user role: %v", err)

	}

	return nil

}

// ResetPassword resets pegawai password to default
func (s *PegawaiFullService) ResetPassword(id int64) error {
	// Check if pegawai exists
	_, err := s.repo.GetPegawaiFullByID(id)
	if err != nil {
		return errors.New("pegawai not found")
	}

	// Reset password to default
	err = s.repo.ResetPassword(id)
	if err != nil {
		return fmt.Errorf("failed to reset password: %v", err)
	}

	return nil
}

// GetPegawaiPensiun retrieves all pegawai with pensiun status
func (s *PegawaiFullService) GetPegawaiPensiun() ([]models.PensiunResponse, error) {
	pensiunList, err := s.repo.GetPegawaiPensiun()
	if err != nil {
		return nil, err
	}
	return pensiunList, nil
}

// UpdateStatusPegawai updates pegawai status to active
func (s *PegawaiFullService) UpdateStatusPegawai(id int64, req *models.UpdateStatusRequest, userID int64) error {
	// Check if pegawai exists
	_, err := s.repo.GetPegawaiFullByID(id)
	if err != nil {
		return errors.New("pegawai not found")
	}

	// Update status
	err = s.repo.UpdateStatusPegawai(id, req.IDStatusDetail, userID)
	if err != nil {
		return err
	}

	return nil
}
