package services

import (
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type ProfileService struct {
	profileRepo *repositories.ProfileRepository
}

func NewProfileService(profileRepo *repositories.ProfileRepository) *ProfileService {
	return &ProfileService{profileRepo: profileRepo}
}

func (s *ProfileService) GetProfile(idPegawai int64) (*models.ProfileResponse, error) {
	return s.profileRepo.GetProfileByID(idPegawai)
}

func (s *ProfileService) UpdateProfile(idPegawai int64, req *models.UpdateProfileRequest) error {
	return s.profileRepo.UpdateProfile(idPegawai, req)
}

func (s *ProfileService) UpdateKepegawaian(idPegawai int64, req *models.UpdateKepegawaianRequest) error {
	return s.profileRepo.UpdateKepegawaian(idPegawai, req)
}
