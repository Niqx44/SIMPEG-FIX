package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type UserRiwayatJabatanHandler struct {
	service *services.RiwayatJabatanService
}

func NewUserRiwayatJabatanHandler(service *services.RiwayatJabatanService) *UserRiwayatJabatanHandler {
	return &UserRiwayatJabatanHandler{service: service}
}

// GetByPegawaiID retrieves all riwayat jabatan for a specific pegawai (user view)
func (h *UserRiwayatJabatanHandler) GetByPegawaiID(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	riwayats, err := h.service.GetByPegawaiID(pegawaiID)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat jabatan")
	}

	response := h.service.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat jabatan retrieved successfully", response)
}

// Create creates a new riwayat jabatan with PENDING status for user
func (h *UserRiwayatJabatanHandler) Create(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	var req models.CreateRiwayatJabatanRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE USER RIWAYAT JABATAN ===\n")
	fmt.Printf("Request: %+v\n", req)
	fmt.Printf("IDJenisJabatan: %d, IDJabatan: %d, TMT: %s\n", req.IDJenisJabatan, req.IDJabatan, req.TMT)

	// Set pegawai ID from URL parameter
	req.IDPegawai = pegawaiID

	riwayat, err := h.service.CreateUserRiwayat(&req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to create riwayat jabatan")
	}

	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat jabatan created successfully", riwayat)
}

// Update updates a riwayat jabatan (user can only update if status is PENDING)
func (h *UserRiwayatJabatanHandler) Update(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat jabatan ID")
	}

	var req models.UpdateRiwayatJabatanRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.UpdateUserRiwayat(id, &req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to update riwayat jabatan")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat jabatan updated successfully", riwayat)
}

// Delete deletes a riwayat jabatan (user can only delete if status is PENDING)
func (h *UserRiwayatJabatanHandler) Delete(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat jabatan ID")
	}

	err = h.service.DeleteUserRiwayat(id)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to delete riwayat jabatan")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat jabatan deleted successfully", nil)
}
