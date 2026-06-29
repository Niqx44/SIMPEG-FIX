package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type UserRiwayatKGBHandler struct {
	service *services.RiwayatKGBService
}

func NewUserRiwayatKGBHandler(service *services.RiwayatKGBService) *UserRiwayatKGBHandler {
	return &UserRiwayatKGBHandler{
		service: service,
	}
}

// GetByPegawaiID gets all riwayat kgb for a specific pegawai (user endpoint)
func (h *UserRiwayatKGBHandler) GetByPegawaiID(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	fmt.Printf("=== GET USER RIWAYAT KGB BY PEGAWAI ID ===\n")
	fmt.Printf("Pegawai ID: %d\n", pegawaiID)

	riwayat, err := h.service.GetByPegawaiID(pegawaiID)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat kgb")
	}

	response := h.service.ConvertToResponseList(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat kgb retrieved successfully", response)
}

// Create creates a new riwayat kgb (user endpoint)
func (h *UserRiwayatKGBHandler) Create(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	var req models.CreateRiwayatKGBRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE USER RIWAYAT KGB ===\n")
	fmt.Printf("Request: %+v\n", req)

	// Set pegawai ID from URL parameter
	req.IDPegawai = pegawaiID

	riwayat, err := h.service.CreateUserRiwayat(&req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to create riwayat kgb")
	}

	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat kgb created successfully", riwayat)
}

// Update updates a riwayat kgb (user can only update if status is PENDING)
func (h *UserRiwayatKGBHandler) Update(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat kgb ID")
	}

	var req models.UpdateRiwayatKGBRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== UPDATE USER RIWAYAT KGB ===\n")
	fmt.Printf("ID: %d\n", id)
	fmt.Printf("Request: %+v\n", req)

	riwayat, err := h.service.UpdateUserRiwayat(id, &req)
	if err != nil {
		if err.Error() == "cannot update riwayat kgb: status is not PENDING" {
			return utils.ValidationErrorResponse(c, "Cannot update riwayat kgb: status is not PENDING")
		}
		return utils.InternalServerErrorResponse(c, "Failed to update riwayat kgb")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat kgb updated successfully", riwayat)
}

// Delete deletes a riwayat kgb (user can only delete if status is PENDING)
func (h *UserRiwayatKGBHandler) Delete(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat kgb ID")
	}

	fmt.Printf("=== DELETE USER RIWAYAT KGB ===\n")
	fmt.Printf("ID: %d\n", id)

	err = h.service.DeleteUserRiwayat(id)
	if err != nil {
		if err.Error() == "cannot delete riwayat kgb: status is not PENDING" {
			return utils.ValidationErrorResponse(c, "Cannot delete riwayat kgb: status is not PENDING")
		}
		return utils.InternalServerErrorResponse(c, "Failed to delete riwayat kgb")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat kgb deleted successfully", nil)
}
