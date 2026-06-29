package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type UserRiwayatPendidikanHandler struct {
	service *services.RiwayatPendidikanService
}

func NewUserRiwayatPendidikanHandler(service *services.RiwayatPendidikanService) *UserRiwayatPendidikanHandler {
	return &UserRiwayatPendidikanHandler{service: service}
}

// GetByPegawaiID retrieves all riwayat pendidikan for a specific pegawai (user view)
func (h *UserRiwayatPendidikanHandler) GetByPegawaiID(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	riwayats, err := h.service.GetByPegawaiID(pegawaiID)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat pendidikan")
	}

	response := h.service.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat pendidikan retrieved successfully", response)
}

// Create creates a new riwayat pendidikan with PENDING status for user
func (h *UserRiwayatPendidikanHandler) Create(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	var req models.CreateRiwayatPendidikanRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE USER RIWAYAT PENDIDIKAN ===\n")
	fmt.Printf("Request: %+v\n", req)
	fmt.Printf("Jenjang: %s, Lembaga: %s, Prodi: %s, TglLulus: %s\n", req.Jenjang, req.Lembaga, req.Prodi, req.TglLulus)

	// Set pegawai ID from URL parameter
	req.IDPegawai = pegawaiID

	riwayat, err := h.service.CreateUserRiwayat(&req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to create riwayat pendidikan")
	}

	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat pendidikan created successfully", riwayat)
}

// Update updates a riwayat pendidikan (user can only update if status is PENDING)
func (h *UserRiwayatPendidikanHandler) Update(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat pendidikan ID")
	}

	var req models.UpdateRiwayatPendidikanRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.UpdateUserRiwayat(id, &req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to update riwayat pendidikan")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat pendidikan updated successfully", riwayat)
}

// Delete deletes a riwayat pendidikan (user can only delete if status is PENDING)
func (h *UserRiwayatPendidikanHandler) Delete(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat pendidikan ID")
	}

	err = h.service.DeleteUserRiwayat(id)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to delete riwayat pendidikan")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat pendidikan deleted successfully", nil)
}
