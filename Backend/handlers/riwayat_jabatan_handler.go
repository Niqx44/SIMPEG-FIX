package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type RiwayatJabatanHandler struct {
	service *services.RiwayatJabatanService
}

func NewRiwayatJabatanHandler(service *services.RiwayatJabatanService) *RiwayatJabatanHandler {
	return &RiwayatJabatanHandler{service: service}
}

// GetByID retrieves a single riwayat jabatan by ID
func (h *RiwayatJabatanHandler) GetByID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat jabatan ID format")
	}

	riwayat, err := h.service.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Riwayat jabatan not found")
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat jabatan retrieved successfully", response)
}

// GetByPegawaiID retrieves all riwayat jabatan for a specific pegawai
func (h *RiwayatJabatanHandler) GetByPegawaiID(c *fiber.Ctx) error {
	fmt.Println("=== GET RIWAYAT JABATAN BY PEGAWAI ID ===")
	pegawaiIDParam := c.Params("id")
	fmt.Printf("Pegawai ID param: %s\n", pegawaiIDParam)
	pegawaiID, err := strconv.ParseInt(pegawaiIDParam, 10, 64)
	if err != nil {
		fmt.Printf("Error parsing pegawai ID: %v\n", err)
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID format")
	}
	fmt.Printf("Pegawai ID: %d\n", pegawaiID)

	riwayats, err := h.service.GetByPegawaiID(pegawaiID)
	if err != nil {
		fmt.Printf("Error getting riwayat jabatan: %v\n", err)
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat jabatan")
	}
	fmt.Printf("Found %d riwayat jabatan records\n", len(riwayats))

	response := h.service.ConvertToResponseList(riwayats)
	fmt.Printf("Response data: %+v\n", response)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat jabatan retrieved successfully", response)
}

// Create creates a new riwayat jabatan
func (h *RiwayatJabatanHandler) Create(c *fiber.Ctx) error {
	var req models.CreateRiwayatJabatanRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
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

	// Get user ID from JWT context for auto approval
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	riwayat, err := h.service.Create(&req, userID)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat jabatan created successfully", response)
}

// Update updates an existing riwayat jabatan
func (h *RiwayatJabatanHandler) Update(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat jabatan ID format")
	}

	var req models.UpdateRiwayatJabatanRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.Update(id, &req)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat jabatan updated successfully", response)
}

// Delete deletes a riwayat jabatan
func (h *RiwayatJabatanHandler) Delete(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat jabatan ID format")
	}

	err = h.service.Delete(id)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusNotFound, "Riwayat jabatan not found")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat jabatan deleted successfully", nil)
}
