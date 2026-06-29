package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

type StatusPegawaiHandler struct {
	service *services.StatusPegawaiService
}

func NewStatusPegawaiHandler(service *services.StatusPegawaiService) *StatusPegawaiHandler {
	return &StatusPegawaiHandler{service: service}
}

// GetAllStatus handles GET /api/v1/status
func (h *StatusPegawaiHandler) GetAllStatus(c *fiber.Ctx) error {
	kategori := c.Query("kategori", "")

	response, err := h.service.GetAllStatus(kategori)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get status list")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Status list retrieved successfully", response)
}

// GetStatusByID handles GET /api/v1/status/:id
func (h *StatusPegawaiHandler) GetStatusByID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid status ID")
	}

	status, err := h.service.GetStatusByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Status not found")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Status retrieved successfully", status)
}

// ChangePegawaiStatus handles POST /api/v1/pegawai/:id/status
func (h *StatusPegawaiHandler) ChangePegawaiStatus(c *fiber.Ctx) error {
	pegawaiIDParam := c.Params("id")
	pegawaiID, err := strconv.ParseInt(pegawaiIDParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	var req models.StatusChangeRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Set pegawai ID from URL parameter
	req.IDPegawai = pegawaiID

	// Get user info from context
	user := c.Locals("user")
	if user == nil {
		return utils.InternalServerErrorResponse(c, "User not found in context")
	}

	claims, ok := user.(jwt.MapClaims)
	if !ok {
		return utils.InternalServerErrorResponse(c, "Invalid user claims")
	}

	// Extract user_id from claims
	userIDFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return utils.InternalServerErrorResponse(c, "Invalid user ID in claims")
	}
	userID := int64(userIDFloat)

	// Validate status change
	if err := h.service.ValidateStatusChange(req.IDPegawai, req.IDStatus); err != nil {
		return utils.ValidationErrorResponse(c, err.Error())
	}

	response, err := h.service.ChangePegawaiStatus(&req, userID)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to change pegawai status")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawai status changed successfully", response)
}

// GetPegawaiStatusHistory handles GET /api/v1/pegawai/:id/status-history
func (h *StatusPegawaiHandler) GetPegawaiStatusHistory(c *fiber.Ctx) error {
	pegawaiIDParam := c.Params("id")
	pegawaiID, err := strconv.ParseInt(pegawaiIDParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	history, err := h.service.GetPegawaiStatusHistory(pegawaiID)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get status history")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Status history retrieved successfully", history)
}

// GetPegawaiWithStatus handles GET /api/v1/pegawai/:id/with-status
func (h *StatusPegawaiHandler) GetPegawaiWithStatus(c *fiber.Ctx) error {
	pegawaiIDParam := c.Params("id")
	pegawaiID, err := strconv.ParseInt(pegawaiIDParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	pegawai, err := h.service.GetPegawaiWithStatus(pegawaiID)
	if err != nil {
		if strings.Contains(err.Error(), "not found") {
			return utils.NotFoundResponse(c, "Pegawai not found")
		}
		return utils.InternalServerErrorResponse(c, "Failed to get pegawai with status")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawai with status retrieved successfully", pegawai)
}

// GetActiveStatusOptions handles GET /api/v1/status/active
func (h *StatusPegawaiHandler) GetActiveStatusOptions(c *fiber.Ctx) error {
	response, err := h.service.GetActiveStatusOptions()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get active status options")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Active status options retrieved successfully", response)
}

// GetInactiveStatusOptions handles GET /api/v1/status/inactive
func (h *StatusPegawaiHandler) GetInactiveStatusOptions(c *fiber.Ctx) error {
	response, err := h.service.GetInactiveStatusOptions()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get inactive status options")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Inactive status options retrieved successfully", response)
}

// BulkChangePegawaiStatus handles POST /api/v1/pegawai/bulk-status
func (h *StatusPegawaiHandler) BulkChangePegawaiStatus(c *fiber.Ctx) error {
	var req struct {
		PegawaiIDs     []int64 `json:"pegawai_ids" validate:"required"`
		IDStatus       int64   `json:"id_status" validate:"required"`
		TanggalMulai   string  `json:"tanggal_mulai" validate:"required"`
		TanggalSelesai string  `json:"tanggal_selesai"`
		Keterangan     string  `json:"keterangan"`
	}

	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	if len(req.PegawaiIDs) == 0 {
		return utils.ValidationErrorResponse(c, "Pegawai IDs cannot be empty")
	}

	// Get user info from context
	user := c.Locals("user")
	if user == nil {
		return utils.InternalServerErrorResponse(c, "User not found in context")
	}

	claims, ok := user.(jwt.MapClaims)
	if !ok {
		return utils.InternalServerErrorResponse(c, "Invalid user claims")
	}

	// Extract user_id from claims
	userIDFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return utils.InternalServerErrorResponse(c, "Invalid user ID in claims")
	}
	userID := int64(userIDFloat)

	var results []models.StatusChangeResponse
	var errors []string

	for _, pegawaiID := range req.PegawaiIDs {
		changeReq := &models.StatusChangeRequest{
			IDPegawai:      pegawaiID,
			IDStatus:       req.IDStatus,
			TanggalMulai:   req.TanggalMulai,
			TanggalSelesai: req.TanggalSelesai,
			Keterangan:     req.Keterangan,
		}

		// Validate status change
		if err := h.service.ValidateStatusChange(changeReq.IDPegawai, changeReq.IDStatus); err != nil {
			errors = append(errors, fmt.Sprintf("Pegawai ID %d: %s", pegawaiID, err.Error()))
			continue
		}

		response, err := h.service.ChangePegawaiStatus(changeReq, userID)
		if err != nil {
			errors = append(errors, fmt.Sprintf("Pegawai ID %d: %s", pegawaiID, err.Error()))
			continue
		}

		results = append(results, *response)
	}

	response := map[string]interface{}{
		"success_count": len(results),
		"error_count":   len(errors),
		"results":       results,
		"errors":        errors,
	}

	if len(errors) > 0 && len(results) == 0 {
		return utils.InternalServerErrorResponse(c, "Failed to change status for all pegawai")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Bulk status change completed", response)
}
