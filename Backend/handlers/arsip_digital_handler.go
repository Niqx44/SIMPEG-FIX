package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type ArsipDigitalHandler struct {
	service *services.ArsipDigitalService
}

func NewArsipDigitalHandler(service *services.ArsipDigitalService) *ArsipDigitalHandler {
	return &ArsipDigitalHandler{service: service}
}

// GetByID retrieves a single arsip digital by ID
func (h *ArsipDigitalHandler) GetByID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	arsip, err := h.service.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Arsip digital not found")
	}

	response := h.service.ConvertToResponse(arsip)
	return utils.SuccessResponse(c, fiber.StatusOK, "Arsip digital retrieved successfully", response)
}

// GetByPegawaiID retrieves all arsip digital for a specific pegawai (admin view - only approved)
func (h *ArsipDigitalHandler) GetByPegawaiID(c *fiber.Ctx) error {
	fmt.Println("=== GET ARSIP DIGITAL BY PEGAWAI ID ===")
	pegawaiIDParam := c.Params("id")
	fmt.Printf("Pegawai ID param: %s\n", pegawaiIDParam)
	pegawaiID, err := strconv.ParseInt(pegawaiIDParam, 10, 64)
	if err != nil {
		fmt.Printf("Error parsing pegawai ID: %v\n", err)
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID format")
	}
	fmt.Printf("Pegawai ID: %d\n", pegawaiID)

	// Get only approved arsip digital for admin view
	arsips, err := h.service.GetByPegawaiIDApproved(pegawaiID)
	if err != nil {
		fmt.Printf("Error getting arsip digital: %v\n", err)
		return utils.InternalServerErrorResponse(c, "Failed to get arsip digital")
	}

	fmt.Printf("Raw arsips from service: %+v\n", arsips)
	fmt.Printf("Number of arsips: %d\n", len(arsips))

	response := h.service.ConvertToResponseList(arsips)
	fmt.Printf("Converted response: %+v\n", response)
	fmt.Printf("Response length: %d\n", len(response))

	result := utils.SuccessResponse(c, fiber.StatusOK, "Arsip digital retrieved successfully", response)
	fmt.Printf("Final result sent to frontend\n")
	return result
}

// Create creates a new arsip digital
func (h *ArsipDigitalHandler) Create(c *fiber.Ctx) error {
	var req models.CreateArsipDigitalRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE ARSIP DIGITAL ===\n")
	fmt.Printf("Request: %+v\n", req)
	fmt.Printf("ID Pegawai: %d, ID Jenis Arsip: %d\n", req.IDPegawai, req.IDJenisArsip)

	// Validate required fields
	if req.IDJenisArsip == 0 {
		return utils.ValidationErrorResponse(c, "Jenis arsip is required")
	}

	// Get pegawai ID from URL param if not in body
	if req.IDPegawai == 0 {
		pegawaiIDParam := c.Params("id")
		pegawaiID, err := strconv.ParseInt(pegawaiIDParam, 10, 64)
		if err != nil {
			return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
		}
		req.IDPegawai = pegawaiID
	}

	fmt.Printf("Final request with pegawai ID: %+v\n", req)

	// Get user ID from JWT context for auto approval
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	arsip, err := h.service.Create(&req, userID)
	if err != nil {
		fmt.Printf("Service error: %v\n", err)
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(arsip)
	return utils.SuccessResponse(c, fiber.StatusCreated, "Arsip digital created successfully", response)
}

// Update updates an existing arsip digital
func (h *ArsipDigitalHandler) Update(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req models.UpdateArsipDigitalRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Validate required fields
	if req.IDJenisArsip == 0 {
		return utils.ValidationErrorResponse(c, "Jenis arsip is required")
	}

	arsip, err := h.service.Update(id, &req)
	if err != nil {
		if err.Error() == "arsip digital not found" {
			return utils.NotFoundResponse(c, "Arsip digital not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(arsip)
	return utils.SuccessResponse(c, fiber.StatusOK, "Arsip digital updated successfully", response)
}

// Delete deletes an arsip digital
func (h *ArsipDigitalHandler) Delete(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	err = h.service.Delete(id)
	if err != nil {
		if err.Error() == "arsip digital not found" {
			return utils.NotFoundResponse(c, "Arsip digital not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Arsip digital deleted successfully", nil)
}

// GetAllJenisArsip retrieves all jenis arsip
func (h *ArsipDigitalHandler) GetAllJenisArsip(c *fiber.Ctx) error {
	jenisArsips, err := h.service.GetAllJenisArsip()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get jenis arsip")
	}

	response := h.service.ConvertJenisArsipToResponseList(jenisArsips)
	return utils.SuccessResponse(c, fiber.StatusOK, "Jenis arsip retrieved successfully", response)
}

// GetJenisArsipByID retrieves a single jenis arsip by ID
func (h *ArsipDigitalHandler) GetJenisArsipByID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	jenisArsip, err := h.service.GetJenisArsipByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Jenis arsip not found")
	}

	response := h.service.ConvertJenisArsipToResponse(jenisArsip)
	return utils.SuccessResponse(c, fiber.StatusOK, "Jenis arsip retrieved successfully", response)
}
