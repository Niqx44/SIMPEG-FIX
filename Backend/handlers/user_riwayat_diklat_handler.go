package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type UserRiwayatDiklatHandler struct {
	service *services.RiwayatDiklatService
}

func NewUserRiwayatDiklatHandler(service *services.RiwayatDiklatService) *UserRiwayatDiklatHandler {
	return &UserRiwayatDiklatHandler{service: service}
}

// GetByPegawaiID retrieves all riwayat diklat for a specific pegawai (user view)
func (h *UserRiwayatDiklatHandler) GetByPegawaiID(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	riwayats, err := h.service.GetByPegawaiID(pegawaiID)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat diklat")
	}

	response := h.service.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat diklat retrieved successfully", response)
}

// Create creates a new riwayat diklat with PENDING status for user
func (h *UserRiwayatDiklatHandler) Create(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	var req models.CreateRiwayatDiklatRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE USER RIWAYAT DIKLAT ===\n")
	fmt.Printf("Request: %+v\n", req)

	// Set pegawai ID from URL parameter
	req.IDPegawai = pegawaiID

	riwayat, err := h.service.CreateUserRiwayat(&req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to create riwayat diklat")
	}

	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat diklat created successfully", riwayat)
}

// Update updates a riwayat diklat (user can only update if status is PENDING)
func (h *UserRiwayatDiklatHandler) Update(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat diklat ID")
	}

	var req models.UpdateRiwayatDiklatRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.UpdateUserRiwayat(id, &req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to update riwayat diklat")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat diklat updated successfully", riwayat)
}

// Delete deletes a riwayat diklat (user can only delete if status is PENDING)
func (h *UserRiwayatDiklatHandler) Delete(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat diklat ID")
	}

	err = h.service.DeleteUserRiwayat(id)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to delete riwayat diklat")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat diklat deleted successfully", nil)
}
