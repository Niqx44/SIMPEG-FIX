package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type PegawaiFullHandler struct {
	service *services.PegawaiFullService
}

func NewPegawaiFullHandler(service *services.PegawaiFullService) *PegawaiFullHandler {
	return &PegawaiFullHandler{service: service}
}

// GetPegawaisFull retrieves all complete pegawai data
func (h *PegawaiFullHandler) GetPegawaisFull(c *fiber.Ctx) error {
	pegawais, err := h.service.GetAllPegawaiFull()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get pegawais")
	}

	// Convert to response format
	response := h.service.ConvertToResponseList(pegawais)

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawais retrieved successfully", response)
}

// GetPegawaiFull retrieves complete pegawai data by ID
func (h *PegawaiFullHandler) GetPegawaiFull(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	pegawai, err := h.service.GetPegawaiFullByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Pegawai not found")
	}

	// Convert to response format
	response := h.service.ConvertToResponse(pegawai)

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawai retrieved successfully", response)
}

// CreatePegawaiFull creates new pegawai with complete data
func (h *PegawaiFullHandler) CreatePegawaiFull(c *fiber.Ctx) error {
	var req models.CreatePegawaiFullRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Get user ID from JWT context
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	// Auto-generate default password for all new pegawai

	// Validation (no password validation since it's auto-generated)
	if req.NIP == "" || req.Nama == "" {
		return utils.ValidationErrorResponse(c, "NIP and Nama are required")
	}

	if req.TglLahir == "" {
		return utils.ValidationErrorResponse(c, "Tgl Lahir is required")
	}
	if req.Email == "" {
		return utils.ValidationErrorResponse(c, "Email is required")
	}
	if req.TmpLahir == "" {
		return utils.ValidationErrorResponse(c, "Tempat lahir is required")
	}
	if req.TglLahir == "" {
		return utils.ValidationErrorResponse(c, "Tanggal lahir is required")
	}
	if req.StatusPegawai == "" {
		return utils.ValidationErrorResponse(c, "Status pegawai is required")
	}

	pegawai, err := h.service.CreatePegawaiFull(&req, userID)
	if err != nil {
		if err.Error() == "NIP already exists" {
			return utils.ErrorResponse(c, fiber.StatusConflict, "NIP already exists")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	// Convert to response format
	response := h.service.ConvertToResponse(pegawai)

	return utils.SuccessResponse(c, fiber.StatusCreated, "Pegawai created successfully", response)
}

// GetPegawaiPensiun retrieves all pegawai with pensiun status
func (h *PegawaiFullHandler) GetPegawaiPensiun(c *fiber.Ctx) error {
	pensiunList, err := h.service.GetPegawaiPensiun()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get pegawai pensiun")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawai pensiun retrieved successfully", pensiunList)
}

// UpdateStatusPegawai updates pegawai status
func (h *PegawaiFullHandler) UpdateStatusPegawai(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req models.UpdateStatusRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Get user ID from JWT context
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	err = h.service.UpdateStatusPegawai(id, &req, userID)
	if err != nil {
		if err.Error() == "pegawai not found" {
			return utils.NotFoundResponse(c, "Pegawai not found")
		}
		return utils.InternalServerErrorResponse(c, "Failed to update pegawai status")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawai status updated successfully", nil)
}

// UpdatePegawaiFull updates existing pegawai data
func (h *PegawaiFullHandler) UpdatePegawaiFull(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req models.UpdatePegawaiFullRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("=== UPDATE PEGAWAI DEBUG ===")
		fmt.Printf("Body parser error: %v", err)
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== UPDATE PEGAWAI DEBUG ===")
	fmt.Printf("ID: %d", id)
	fmt.Printf("Request: %+v", req)

	// Basic validation
	if req.Nama == "" {
		fmt.Printf("Validation failed: Nama is required")
		return utils.ValidationErrorResponse(c, "Nama is required")
	}
	if req.Email == "" {
		fmt.Printf("Validation failed: Email is required")
		return utils.ValidationErrorResponse(c, "Email is required")
	}
	if req.TmpLahir == "" {
		fmt.Printf("Validation failed: Tempat lahir is required")
		return utils.ValidationErrorResponse(c, "Tempat lahir is required")
	}
	if req.TglLahir == "" {
		fmt.Printf("Validation failed: Tanggal lahir is required")
		return utils.ValidationErrorResponse(c, "Tanggal lahir is required")
	}
	if req.StatusPegawai == "" {
		fmt.Printf("Validation failed: Status pegawai is required")
		return utils.ValidationErrorResponse(c, "Status pegawai is required")
	}

	fmt.Printf("Validation passed, calling service...")

	pegawai, err := h.service.UpdatePegawaiFull(id, &req)
	if err != nil {
		fmt.Printf("Service error: %v", err)
		if err.Error() == "pegawai not found" {
			return utils.NotFoundResponse(c, "Pegawai not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	// Convert to response format
	response := h.service.ConvertToResponse(pegawai)

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawai updated successfully", response)
}

// UpdatePegawaiFullByNIP updates existing pegawai data by NIP
func (h *PegawaiFullHandler) UpdatePegawaiFullByNIP(c *fiber.Ctx) error {
	nip := c.Params("nip")
	if nip == "" {
		return utils.ValidationErrorResponse(c, "NIP is required")
	}

	var req models.UpdatePegawaiFullRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("=== UPDATE PEGAWAI BY NIP DEBUG ===")
		fmt.Printf("Body parser error: %v", err)
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== UPDATE PEGAWAI BY NIP DEBUG ===")
	fmt.Printf("NIP: %s", nip)
	fmt.Printf("Request: %+v", req)
	fmt.Printf("JenisKetenagaan: '%s'", req.JenisKetenagaan)
	fmt.Printf("PendidikanTerakhir: '%s'", req.PendidikanTerakhir)

	// Basic validation
	if req.Nama == "" {
		fmt.Printf("Validation failed: Nama is required")
		return utils.ValidationErrorResponse(c, "Nama is required")
	}
	if req.Email == "" {
		fmt.Printf("Validation failed: Email is required")
		return utils.ValidationErrorResponse(c, "Email is required")
	}
	if req.TmpLahir == "" {
		fmt.Printf("Validation failed: Tempat lahir is required")
		return utils.ValidationErrorResponse(c, "Tempat lahir is required")
	}
	if req.TglLahir == "" {
		fmt.Printf("Validation failed: Tanggal lahir is required")
		return utils.ValidationErrorResponse(c, "Tanggal lahir is required")
	}
	if req.StatusPegawai == "" {
		fmt.Printf("Validation failed: Status pegawai is required")
		return utils.ValidationErrorResponse(c, "Status pegawai is required")
	}

	fmt.Printf("Validation passed, calling service...")

	pegawai, err := h.service.UpdatePegawaiFullByNIP(nip, &req)
	if err != nil {
		fmt.Printf("Service error: %v", err)
		if err.Error() == "pegawai not found" {
			return utils.NotFoundResponse(c, "Pegawai not found")
		}
		if err.Error() == "NIP already exists" {
			return utils.ErrorResponse(c, fiber.StatusConflict, "NIP already exists")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	// Convert to response format
	response := h.service.ConvertToResponse(pegawai)

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawai updated successfully", response)
}

// DeletePegawaiFull soft deletes pegawai
func (h *PegawaiFullHandler) DeletePegawaiFull(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	err = h.service.DeletePegawaiFull(id)
	if err != nil {
		if err.Error() == "pegawai not found" {
			return utils.NotFoundResponse(c, "Pegawai not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawai deleted successfully", nil)
}

// GetPegawaiFullByNIP retrieves complete pegawai data by NIP
func (h *PegawaiFullHandler) GetPegawaiFullByNIP(c *fiber.Ctx) error {
	nip := c.Params("nip")
	if nip == "" {
		return utils.ValidationErrorResponse(c, "NIP is required")
	}

	fmt.Printf("=== GET PEGAWAI BY NIP ===")
	fmt.Printf("NIP requested: %s", nip)

	pegawai, err := h.service.GetPegawaiFullByNIP(nip)
	if err != nil {
		fmt.Printf("Error getting pegawai: %v", err)
		return utils.NotFoundResponse(c, "Pegawai not found")
	}

	fmt.Printf("Raw pegawai data: %+v", pegawai)

	// Convert to response format
	response := h.service.ConvertToResponse(pegawai)
	fmt.Printf("Converted response: %+v", response)
	fmt.Printf("Response JenisKetenagaan: %s", response.JenisKetenagaan)
	fmt.Printf("Response PendidikanTerakhir: %s", response.PendidikanTerakhir)

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawai retrieved successfully", response)
}

// ResetPassword resets pegawai password to default
func (h *PegawaiFullHandler) ResetPassword(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	err = h.service.ResetPassword(id)
	if err != nil {
		if err.Error() == "pegawai not found" {
			return utils.NotFoundResponse(c, "Pegawai not found")
		}
		return utils.InternalServerErrorResponse(c, "Failed to reset password")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Password reset successfully to 'default'", nil)
}
