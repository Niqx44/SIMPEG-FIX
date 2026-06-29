package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type RiwayatGolonganHandler struct {
	service *services.RiwayatGolonganService
}

func NewRiwayatGolonganHandler(service *services.RiwayatGolonganService) *RiwayatGolonganHandler {
	return &RiwayatGolonganHandler{service: service}
}

// GetByID retrieves a single riwayat golongan by ID
func (h *RiwayatGolonganHandler) GetByID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	riwayat, err := h.service.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Riwayat golongan not found")
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat golongan retrieved successfully", response)
}

// GetByPegawaiID retrieves all riwayat golongan for a specific pegawai
func (h *RiwayatGolonganHandler) GetByPegawaiID(c *fiber.Ctx) error {
	pegawaiIDParam := c.Params("id")
	pegawaiID, err := strconv.ParseInt(pegawaiIDParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID format")
	}

	riwayats, err := h.service.GetByPegawaiID(pegawaiID)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat golongan")
	}

	response := h.service.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat golongan retrieved successfully", response)
}

// Create creates a new riwayat golongan
func (h *RiwayatGolonganHandler) Create(c *fiber.Ctx) error {
	var req models.CreateRiwayatGolonganRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE RIWAYAT GOLONGAN ===\n")
	fmt.Printf("Request: %+v\n", req)
	fmt.Printf("IDJenisKP: %d, IDGolongan: %d, TMT: %s\n", req.IDJenisKP, req.IDGolongan, req.TMT)

	// Validate required fields
	if req.IDJenisKP == 0 {
		return utils.ValidationErrorResponse(c, "Jenis KP is required")
	}
	if req.IDGolongan == 0 {
		return utils.ValidationErrorResponse(c, "Golongan is required")
	}
	if req.TMT == "" {
		return utils.ValidationErrorResponse(c, "TMT is required")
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

	riwayat, err := h.service.Create(&req, userID)
	if err != nil {
		fmt.Printf("Service error: %v\n", err)
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat golongan created successfully", response)
}

// Update updates an existing riwayat golongan
func (h *RiwayatGolonganHandler) Update(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req models.UpdateRiwayatGolonganRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.Update(id, &req)
	if err != nil {
		if err.Error() == "riwayat golongan not found" {
			return utils.NotFoundResponse(c, "Riwayat golongan not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat golongan updated successfully", response)
}

// Delete deletes a riwayat golongan
func (h *RiwayatGolonganHandler) Delete(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	err = h.service.Delete(id)
	if err != nil {
		if err.Error() == "riwayat golongan not found" {
			return utils.NotFoundResponse(c, "Riwayat golongan not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat golongan deleted successfully", nil)
}
