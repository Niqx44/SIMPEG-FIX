package services

import (
	"errors"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type NotifikasiService struct {
	repo *repositories.NotifikasiRepository
}

func NewNotifikasiService(repo *repositories.NotifikasiRepository) *NotifikasiService {
	return &NotifikasiService{repo: repo}
}

// Create creates a new notification
func (s *NotifikasiService) Create(req *models.CreateNotifikasiRequest) (*models.Notifikasi, error) {
	if req.IDPegawai == 0 {
		return nil, errors.New("id_pegawai is required")
	}
	if req.JenisNotif == "" {
		return nil, errors.New("jenis_notif is required")
	}
	if req.Judul == "" {
		return nil, errors.New("judul is required")
	}
	if req.Deskripsi == "" {
		return nil, errors.New("deskripsi is required")
	}

	notifikasi, err := s.repo.Create(req)
	if err != nil {
		return nil, err
	}
	return notifikasi, nil
}

// GetByID retrieves a single notification by ID
func (s *NotifikasiService) GetByID(id int64) (*models.Notifikasi, error) {
	notifikasi, err := s.repo.GetByID(id)
	if err != nil {
		return nil, err
	}
	return notifikasi, nil
}

// GetByPegawaiID retrieves all notifications for a specific pegawai
func (s *NotifikasiService) GetByPegawaiID(pegawaiID int64) ([]models.Notifikasi, error) {
	notifikasis, err := s.repo.GetByPegawaiID(pegawaiID)
	if err != nil {
		return nil, err
	}
	return notifikasis, nil
}

// MarkAsRead marks a notification as read
func (s *NotifikasiService) MarkAsRead(id int64) error {
	return s.repo.MarkAsRead(id)
}

// ConvertToResponse converts Notifikasi to NotifikasiResponse
func (s *NotifikasiService) ConvertToResponse(notifikasi *models.Notifikasi) *models.NotifikasiResponse {
	response := &models.NotifikasiResponse{
		IDNotif:    notifikasi.IDNotif,
		IDPegawai:  notifikasi.IDPegawai,
		JenisNotif: notifikasi.JenisNotif,
		Judul:      notifikasi.Judul,
		Deskripsi:  notifikasi.Deskripsi,
		IsRead:     notifikasi.IsRead,
		Status:     notifikasi.Status,
		CDate:      notifikasi.CDate.Format("2006-01-02 15:04:05"),
		UDate:      notifikasi.UDate.Format("2006-01-02 15:04:05"),
	}

	return response
}

// ConvertToResponseList converts array of Notifikasi to array of NotifikasiResponse
func (s *NotifikasiService) ConvertToResponseList(notifikasis []models.Notifikasi) []models.NotifikasiResponse {
	var responses []models.NotifikasiResponse
	for _, notifikasi := range notifikasis {
		response := s.ConvertToResponse(&notifikasi)
		responses = append(responses, *response)
	}
	return responses
}

// GetAll retrieves all notifications (for admin)
func (s *NotifikasiService) GetAll() ([]models.Notifikasi, error) {
	notifikasis, err := s.repo.GetAll()
	if err != nil {
		return nil, err
	}
	return notifikasis, nil
}

// GetAllWithPegawai retrieves all notifications with pegawai data (for admin)
func (s *NotifikasiService) GetAllWithPegawai() ([]models.NotifikasiResponse, error) {
	responses, err := s.repo.GetAllWithPegawai()
	if err != nil {
		return nil, err
	}
	return responses, nil
}

// MarkAllAsRead marks all notifications for a pegawai as read
func (s *NotifikasiService) MarkAllAsRead(pegawaiID int64) error {
	return s.repo.MarkAllAsRead(pegawaiID)
}

// GetUnreadCount gets count of unread notifications for a pegawai
func (s *NotifikasiService) GetUnreadCount(pegawaiID int64) (int, error) {
	count, err := s.repo.GetUnreadCount(pegawaiID)
	if err != nil {
		return 0, err
	}
	return count, nil
}
