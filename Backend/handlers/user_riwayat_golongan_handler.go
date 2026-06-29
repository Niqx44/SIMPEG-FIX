package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type UserRiwayatGolonganHandler struct {
	service *services.RiwayatGolonganService
}

func NewUserRiwayatGolonganHandler(service *services.RiwayatGolonganService) *UserRiwayatGolonganHandler {
	return &UserRiwayatGolonganHandler{service: service}
}

// GetByPegawaiID retrieves all riwayat golongan for a specific pegawai (user view)
func (h *UserRiwayatGolonganHandler) GetByPegawaiID(c *fiber.Ctx) error {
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

// Create creates a new riwayat golongan with PENDING status for user
func (h *UserRiwayatGolonganHandler) Create(c *fiber.Ctx) error {
	fmt.Printf("=== USER CREATE RIWAYAT GOLONGAN CALLED ===\n")
	fmt.Printf("Method: %s\n", c.Method())
	fmt.Printf("Path: %s\n", c.Path())
	fmt.Printf("Params: %+v\n", c.AllParams())

	var req models.CreateRiwayatGolonganRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE USER RIWAYAT GOLONGAN ===\n")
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

	// Create with PENDING status (approved_by = 0 indicates no approval yet)
	riwayat, err := h.service.CreateUserRiwayat(&req)
	if err != nil {
		fmt.Printf("Service error: %v\n", err)
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat golongan created successfully and pending approval", response)
}

// Update updates an existing riwayat golongan (only if still PENDING)
func (h *UserRiwayatGolonganHandler) Update(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req models.UpdateRiwayatGolonganRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.UpdateUserRiwayat(id, &req)
	if err != nil {
		if err.Error() == "riwayat golongan not found" {
			return utils.NotFoundResponse(c, "Riwayat golongan not found")
		}
		if err.Error() == "cannot update approved or rejected riwayat golongan" {
			return utils.ErrorResponse(c, fiber.StatusForbidden, err.Error())
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat golongan updated successfully", response)
}

// Delete deletes a riwayat golongan (only if still PENDING)
func (h *UserRiwayatGolonganHandler) Delete(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	err = h.service.DeleteUserRiwayat(id)
	if err != nil {
		if err.Error() == "riwayat golongan not found" {
			return utils.NotFoundResponse(c, "Riwayat golongan not found")
		}
		if err.Error() == "cannot delete approved or rejected riwayat golongan" {
			return utils.ErrorResponse(c, fiber.StatusForbidden, err.Error())
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat golongan deleted successfully", nil)
}
