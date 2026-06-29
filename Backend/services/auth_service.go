package services

import (
	"errors"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
	"simpeg-backend/utils"
	"strings"
)

type AuthService struct {
	authRepo *repositories.AuthRepository
	jwtUtils *utils.JWTUtils
}

func NewAuthService(authRepo *repositories.AuthRepository, jwtUtils *utils.JWTUtils) *AuthService {
	return &AuthService{
		authRepo: authRepo,
		jwtUtils: jwtUtils,
	}
}

func (s *AuthService) Login(req *models.LoginRequest) (*models.LoginResponse, error) {
	// Get pegawai by NIP
	pegawai, err := s.authRepo.GetPegawaiByNIP(req.NIP)
	if err != nil {
		return nil, errors.New("invalid credentials")
	}

	if !pegawai.IsActive {
		return nil, errors.New("account is inactive")
	}

	err = utils.CheckPassword(pegawai.Password.String, req.Password)
	if err != nil {
		return nil, errors.New("invalid credentials")
	}

	// Get user roles
	roles, err := s.authRepo.GetUserRoles(pegawai.IDPegawai)
	if err != nil {
		return nil, errors.New("failed to get user roles")
	}

	// Convert roles to string array
	var roleNames []string
	for _, role := range roles {
		roleNames = append(roleNames, role.NamaRole)
	}

	// Generate JWT token
	token, expireAt, err := s.jwtUtils.GenerateToken(pegawai.IDPegawai, pegawai.NIP, roleNames)
	if err != nil {
		return nil, errors.New("failed to generate token")
	}

	// Create user profile
	userProfile := models.UserProfile{
		IDPegawai:     pegawai.IDPegawai,
		NIP:           pegawai.NIP,
		Nama:          pegawai.Nama,
		Email:         pegawai.Email.String,
		NoHP:          pegawai.NoHP.String,
		Foto:          pegawai.Foto.String,
		IsActive:      pegawai.IsActive,
		StatusPegawai: pegawai.StatusPegawai.String,
	}

	return &models.LoginResponse{
		Token:    token,
		User:     userProfile,
		Roles:    roleNames,
		ExpireAt: expireAt,
	}, nil
}

func (s *AuthService) ValidateToken(tokenString string) (int64, string, []string, error) {
	return s.jwtUtils.ExtractClaims(tokenString)
}

func (s *AuthService) HasRole(roles []string, requiredRole string) bool {
	for _, role := range roles {
		if strings.EqualFold(role, requiredRole) {
			return true
		}
	}
	return false
}

func (s *AuthService) HasAnyRole(roles []string, requiredRoles []string) bool {
	if len(requiredRoles) == 0 {
		return true
	}

	for _, requiredRole := range requiredRoles {
		if s.HasRole(roles, requiredRole) {
			return true
		}
	}
	return false
}

func (s *AuthService) GetUserProfile(idPegawai int64) (*models.UserProfile, error) {
	pegawai, err := s.authRepo.GetPegawaiByID(idPegawai)
	if err != nil {
		return nil, err
	}

	userProfile := &models.UserProfile{
		IDPegawai:     pegawai.IDPegawai,
		NIP:           pegawai.NIP,
		Nama:          pegawai.Nama,
		Email:         pegawai.Email.String,
		NoHP:          pegawai.NoHP.String,
		Foto:          pegawai.Foto.String,
		IsActive:      pegawai.IsActive,
		StatusPegawai: pegawai.StatusPegawai.String,
	}

	return userProfile, nil
}

func (s *AuthService) ChangePassword(idPegawai int64, req *models.ChangePasswordRequest) error {
	// Validate new password and confirmation
	if req.NewPassword != req.ConfirmPassword {
		return errors.New("new password and confirmation do not match")
	}

	// Get current user data
	pegawai, err := s.authRepo.GetPegawaiByID(idPegawai)
	if err != nil {
		return errors.New("user not found")
	}

	// Verify current password
	err = utils.CheckPassword(pegawai.Password.String, req.CurrentPassword)
	if err != nil {
		return errors.New("current password is incorrect")
	}

	// Hash new password
	hashedPassword, err := utils.HashPassword(req.NewPassword)
	if err != nil {
		return errors.New("failed to hash new password")
	}

	// Update password in database
	err = s.authRepo.UpdatePassword(idPegawai, hashedPassword)
	if err != nil {
		return errors.New("failed to update password")
	}

	return nil
}
