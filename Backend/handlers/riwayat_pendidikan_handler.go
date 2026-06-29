package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type RiwayatPendidikanHandler struct {
	service *services.RiwayatPendidikanService
}

func NewRiwayatPendidikanHandler(service *services.RiwayatPendidikanService) *RiwayatPendidikanHandler {
	return &RiwayatPendidikanHandler{service: service}
}

// GetByID retrieves a single riwayat pendidikan by ID
func (h *RiwayatPendidikanHandler) GetByID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat pendidikan ID format")
	}

	riwayat, err := h.service.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Riwayat pendidikan not found")
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat pendidikan retrieved successfully", response)
}

// GetByPegawaiID retrieves all riwayat pendidikan for a specific pegawai
func (h *RiwayatPendidikanHandler) GetByPegawaiID(c *fiber.Ctx) error {
	fmt.Println("=== GET RIWAYAT PENDIDIKAN BY PEGAWAI ID ===")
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
		fmt.Printf("Error getting riwayat pendidikan: %v\n", err)
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat pendidikan")
	}
	fmt.Printf("Found %d riwayat pendidikan records\n", len(riwayats))

	response := h.service.ConvertToResponseList(riwayats)
	fmt.Printf("Response data: %+v\n", response)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat pendidikan retrieved successfully", response)
}

// Create creates a new riwayat pendidikan
func (h *RiwayatPendidikanHandler) Create(c *fiber.Ctx) error {
	var req models.CreateRiwayatPendidikanRequest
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
	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat pendidikan created successfully", response)
}

// Update updates an existing riwayat pendidikan
func (h *RiwayatPendidikanHandler) Update(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat pendidikan ID format")
	}

	var req models.UpdateRiwayatPendidikanRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.Update(id, &req)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat pendidikan updated successfully", response)
}

// Delete deletes a riwayat pendidikan
func (h *RiwayatPendidikanHandler) Delete(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat pendidikan ID format")
	}

	err = h.service.Delete(id)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusNotFound, "Riwayat pendidikan not found")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat pendidikan deleted successfully", nil)
}
