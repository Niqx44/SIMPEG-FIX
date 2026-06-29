package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type UserArsipDigitalHandler struct {
	service *services.ArsipDigitalService
}

func NewUserArsipDigitalHandler(service *services.ArsipDigitalService) *UserArsipDigitalHandler {
	return &UserArsipDigitalHandler{service: service}
}

// GetByPegawaiID retrieves all arsip digital for a specific pegawai (user endpoint)
func (h *UserArsipDigitalHandler) GetByPegawaiID(c *fiber.Ctx) error {
	fmt.Println("=== GET USER ARSIP DIGITAL BY PEGAWAI ID ===")
	pegawaiIDParam := c.Params("id")
	fmt.Printf("Pegawai ID param: %s\n", pegawaiIDParam)
	pegawaiID, err := strconv.ParseInt(pegawaiIDParam, 10, 64)
	if err != nil {
		fmt.Printf("Error parsing pegawai ID: %v\n", err)
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID format")
	}
	fmt.Printf("Pegawai ID: %d\n", pegawaiID)

	arsips, err := h.service.GetByPegawaiID(pegawaiID)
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

// Create creates a new arsip digital (user endpoint - pending status)
func (h *UserArsipDigitalHandler) Create(c *fiber.Ctx) error {
	var req models.CreateArsipDigitalRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE USER ARSIP DIGITAL ===\n")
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

	// Create arsip digital with pending status (1) and no approval info
	arsip, err := h.service.CreateUser(&req)
	if err != nil {
		fmt.Printf("Service error: %v\n", err)
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(arsip)
	return utils.SuccessResponse(c, fiber.StatusCreated, "Arsip digital created successfully and waiting for approval", response)
}

// Update updates an existing arsip digital (user endpoint - only if pending)
func (h *UserArsipDigitalHandler) Update(c *fiber.Ctx) error {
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

	arsip, err := h.service.UpdateUser(id, &req)
	if err != nil {
		if err.Error() == "arsip digital not found" {
			return utils.NotFoundResponse(c, "Arsip digital not found")
		}
		if err.Error() == "only pending arsip digital can be updated" {
			return utils.ErrorResponse(c, fiber.StatusForbidden, err.Error())
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(arsip)
	return utils.SuccessResponse(c, fiber.StatusOK, "Arsip digital updated successfully", response)
}

// Delete deletes an arsip digital (user endpoint - only if pending)
func (h *UserArsipDigitalHandler) Delete(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	err = h.service.DeleteUser(id)
	if err != nil {
		if err.Error() == "arsip digital not found" {
			return utils.NotFoundResponse(c, "Arsip digital not found")
		}
		if err.Error() == "only pending arsip digital can be deleted" {
			return utils.ErrorResponse(c, fiber.StatusForbidden, err.Error())
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Arsip digital deleted successfully", nil)
}

// GetAllJenisArsip retrieves all jenis arsip (user endpoint)
func (h *UserArsipDigitalHandler) GetAllJenisArsip(c *fiber.Ctx) error {
	jenisArsips, err := h.service.GetAllJenisArsip()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get jenis arsip")
	}

	response := h.service.ConvertJenisArsipToResponseList(jenisArsips)
	return utils.SuccessResponse(c, fiber.StatusOK, "Jenis arsip retrieved successfully", response)
}
