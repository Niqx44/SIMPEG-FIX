package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

type ProfileHandler struct {
	profileService *services.ProfileService
}

func NewProfileHandler(profileService *services.ProfileService) *ProfileHandler {
	return &ProfileHandler{profileService: profileService}
}

func (h *ProfileHandler) GetProfile(c *fiber.Ctx) error {
	// Get user from context (set by auth middleware)
	user := c.Locals("user")
	if user == nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Unauthorized")
	}

	// Handle both jwt.MapClaims and map[string]interface{}
	var claims map[string]interface{}

	// Try jwt.MapClaims first
	if jwtClaims, ok := user.(jwt.MapClaims); ok {
		claims = make(map[string]interface{})
		for k, v := range jwtClaims {
			claims[k] = v
		}
	} else if interfaceClaims, ok := user.(map[string]interface{}); ok {
		claims = interfaceClaims
	} else {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
	}

	idPegawaiFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
	}
	idPegawai := int64(idPegawaiFloat)

	profile, err := h.profileService.GetProfile(idPegawai)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get profile")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Profile retrieved successfully", profile)
}

func (h *ProfileHandler) UpdateProfile(c *fiber.Ctx) error {
	// Get user from context (set by auth middleware)
	user := c.Locals("user")
	if user == nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Unauthorized")
	}

	// Handle both jwt.MapClaims and map[string]interface{}
	var claims map[string]interface{}

	// Try jwt.MapClaims first
	if jwtClaims, ok := user.(jwt.MapClaims); ok {
		claims = make(map[string]interface{})
		for k, v := range jwtClaims {
			claims[k] = v
		}
	} else if interfaceClaims, ok := user.(map[string]interface{}); ok {
		claims = interfaceClaims
	} else {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
	}

	idPegawaiFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
	}
	idPegawai := int64(idPegawaiFloat)

	// Parse request body
	var req models.UpdateProfileRequest
	if err := c.BodyParser(&req); err != nil {
		println("DEBUG: BodyParser error:", err.Error())
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	println("DEBUG: UpdateProfile request:", fmt.Sprintf("%+v", req))

	// Validate request
	if err := h.validateUpdateProfileRequest(&req); err != nil {
		println("DEBUG: Validation error:", err.Error())
		return utils.ValidationErrorResponse(c, err.Error())
	}

	// Update profile
	err := h.profileService.UpdateProfile(idPegawai, &req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to update profile")
	}

	// Get updated profile
	profile, err := h.profileService.GetProfile(idPegawai)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Profile updated but failed to retrieve updated data")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Profile updated successfully", profile)
}

func (h *ProfileHandler) UpdateKepegawaian(c *fiber.Ctx) error {
	// Get user from context (set by auth middleware)
	user := c.Locals("user")
	if user == nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Unauthorized")
	}

	// Handle both jwt.MapClaims and map[string]interface{}
	var claims map[string]interface{}

	// Try jwt.MapClaims first
	if jwtClaims, ok := user.(jwt.MapClaims); ok {
		claims = make(map[string]interface{})
		for k, v := range jwtClaims {
			claims[k] = v
		}
	} else if interfaceClaims, ok := user.(map[string]interface{}); ok {
		claims = interfaceClaims
	} else {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
	}

	idPegawaiFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
	}
	idPegawai := int64(idPegawaiFloat)

	// Parse request body
	var req models.UpdateKepegawaianRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Validate request
	if err := h.validateUpdateKepegawaianRequest(&req); err != nil {
		return utils.ValidationErrorResponse(c, err.Error())
	}

	// Update kepegawaian
	err := h.profileService.UpdateKepegawaian(idPegawai, &req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to update kepegawaian data")
	}

	// Get updated profile
	profile, err := h.profileService.GetProfile(idPegawai)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Kepegawaian updated but failed to retrieve updated data")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Kepegawaian data updated successfully", profile)
}

func (h *ProfileHandler) validateUpdateProfileRequest(req *models.UpdateProfileRequest) error {
	// Validate email format if provided
	if req.Email != nil && *req.Email != "" {
		// Basic email validation
		email := *req.Email
		at := false
		dot := false
		for i := 0; i < len(email); i++ {
			if email[i] == '@' {
				at = true
			}
			if email[i] == '.' && at {
				dot = true
			}
		}
		if !at || !dot {
			return fiber.NewError(fiber.StatusBadRequest, "Invalid email format")
		}
	}

	// Validate phone number format if provided
	if req.NoHP != nil && *req.NoHP != "" {
		phone := *req.NoHP
		// Basic phone validation - should start with 0 and contain only digits
		if len(phone) < 10 || len(phone) > 15 {
			return fiber.NewError(fiber.StatusBadRequest, "Phone number should be between 10-15 digits")
		}
		for _, r := range phone {
			if r < '0' || r > '9' {
				return fiber.NewError(fiber.StatusBadRequest, "Phone number should contain only digits")
			}
		}
	}

	// Validate gender if provided
	if req.JK != nil && *req.JK != "" {
		if *req.JK != "L" && *req.JK != "P" && *req.JK != "l" && *req.JK != "p" {
			return fiber.NewError(fiber.StatusBadRequest, "Gender should be 'L' or 'P'")
		}
	}

	// Validate religion if provided
	if req.Agama != nil && *req.Agama != "" {
		validAgama := []string{"Islam", "Kristen", "Katolik", "Hindu", "Budha", "Konghucu"}
		found := false
		for _, agama := range validAgama {
			if *req.Agama == agama {
				found = true
				break
			}
		}
		if !found {
			return fiber.NewError(fiber.StatusBadRequest, "Invalid religion value")
		}
	}

	return nil
}

func (h *ProfileHandler) validateUpdateKepegawaianRequest(req *models.UpdateKepegawaianRequest) error {
	// Validate masa kerja if provided
	if req.MasaKerja != nil && (*req.MasaKerja < 0 || *req.MasaKerja > 100) {
		return fiber.NewError(fiber.StatusBadRequest, "Masa kerja should be between 0-100 years")
	}

	// Validate golongan if provided
	if req.IDGolongan != nil && (*req.IDGolongan < 1 || *req.IDGolongan > 17) {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid golongan ID")
	}

	// Validate pangkat if provided
	if req.IDPangkat != nil && (*req.IDPangkat < 1 || *req.IDPangkat > 17) {
		return fiber.NewError(fiber.StatusBadRequest, "Invalid pangkat ID")
	}

	return nil
}
