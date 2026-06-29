package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type UserRiwayatPenghargaanHandler struct {
	service *services.RiwayatPenghargaanService
}

func NewUserRiwayatPenghargaanHandler(service *services.RiwayatPenghargaanService) *UserRiwayatPenghargaanHandler {
	return &UserRiwayatPenghargaanHandler{
		service: service,
	}
}

// GetByPegawaiID gets all riwayat penghargaan for a specific pegawai (user endpoint)
func (h *UserRiwayatPenghargaanHandler) GetByPegawaiID(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	fmt.Printf("=== GET USER RIWAYAT PENGHARGAAN BY PEGAWAI ID ===\n")
	fmt.Printf("Pegawai ID: %d\n", pegawaiID)

	riwayat, err := h.service.GetByPegawaiID(pegawaiID)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat penghargaan")
	}

	response := h.service.ConvertToResponseList(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat penghargaan retrieved successfully", response)
}

// Create creates a new riwayat penghargaan (user endpoint)
func (h *UserRiwayatPenghargaanHandler) Create(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	var req models.CreateRiwayatPenghargaanRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE USER RIWAYAT PENGHARGAAN ===\n")
	fmt.Printf("Request: %+v\n", req)

	// Set pegawai ID from URL parameter
	req.IDPegawai = pegawaiID

	riwayat, err := h.service.CreateUserRiwayat(&req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to create riwayat penghargaan")
	}

	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat penghargaan created successfully", riwayat)
}

// Update updates a riwayat penghargaan (user can only update if status is PENDING)
func (h *UserRiwayatPenghargaanHandler) Update(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat penghargaan ID")
	}

	var req models.UpdateRiwayatPenghargaanRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== UPDATE USER RIWAYAT PENGHARGAAN ===\n")
	fmt.Printf("ID: %d\n", id)
	fmt.Printf("Request: %+v\n", req)

	riwayat, err := h.service.UpdateUserRiwayat(id, &req)
	if err != nil {
		if err.Error() == "cannot update riwayat penghargaan: status is not PENDING" {
			return utils.ValidationErrorResponse(c, "Cannot update riwayat penghargaan: status is not PENDING")
		}
		return utils.InternalServerErrorResponse(c, "Failed to update riwayat penghargaan")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat penghargaan updated successfully", riwayat)
}

// Delete deletes a riwayat penghargaan (user can only delete if status is PENDING)
func (h *UserRiwayatPenghargaanHandler) Delete(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat penghargaan ID")
	}

	fmt.Printf("=== DELETE USER RIWAYAT PENGHARGAAN ===\n")
	fmt.Printf("ID: %d\n", id)

	err = h.service.DeleteUserRiwayat(id)
	if err != nil {
		if err.Error() == "cannot delete riwayat penghargaan: status is not PENDING" {
			return utils.ValidationErrorResponse(c, "Cannot delete riwayat penghargaan: status is not PENDING")
		}
		return utils.InternalServerErrorResponse(c, "Failed to delete riwayat penghargaan")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat penghargaan deleted successfully", nil)
}
