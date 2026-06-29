package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type RiwayatPenghargaanHandler struct {
	service *services.RiwayatPenghargaanService
}

func NewRiwayatPenghargaanHandler(service *services.RiwayatPenghargaanService) *RiwayatPenghargaanHandler {
	return &RiwayatPenghargaanHandler{service: service}
}

// GetByID retrieves a single riwayat penghargaan by ID
func (h *RiwayatPenghargaanHandler) GetByID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	riwayat, err := h.service.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Riwayat penghargaan not found")
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat penghargaan retrieved successfully", response)
}

// GetByPegawaiID retrieves all riwayat penghargaan for a specific pegawai
func (h *RiwayatPenghargaanHandler) GetByPegawaiID(c *fiber.Ctx) error {
	fmt.Println("=== GET RIWAYAT PENGHARGAAN BY PEGAWAI ID ===")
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
		fmt.Printf("Error getting riwayat penghargaan: %v\n", err)
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat penghargaan")
	}

	response := h.service.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat penghargaan retrieved successfully", response)
}

// Create creates a new riwayat penghargaan
func (h *RiwayatPenghargaanHandler) Create(c *fiber.Ctx) error {
	var req models.CreateRiwayatPenghargaanRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE RIWAYAT PENGHARGAAN ===\n")
	fmt.Printf("Request: %+v\n", req)
	fmt.Printf("Penghargaan: %s, Tingkat: %s, Penyelenggara: %s\n", req.Penghargaan, req.Tingkat, req.Penyelenggara)

	// Validate required fields
	if req.Penghargaan == "" {
		return utils.ValidationErrorResponse(c, "Penghargaan is required")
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
	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat penghargaan created successfully", response)
}

// Update updates an existing riwayat penghargaan
func (h *RiwayatPenghargaanHandler) Update(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req models.UpdateRiwayatPenghargaanRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.Update(id, &req)
	if err != nil {
		if err.Error() == "riwayat penghargaan not found" {
			return utils.NotFoundResponse(c, "Riwayat penghargaan not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat penghargaan updated successfully", response)
}

// Delete deletes a riwayat penghargaan
func (h *RiwayatPenghargaanHandler) Delete(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	err = h.service.Delete(id)
	if err != nil {
		if err.Error() == "riwayat penghargaan not found" {
			return utils.NotFoundResponse(c, "Riwayat penghargaan not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat penghargaan deleted successfully", nil)
}
