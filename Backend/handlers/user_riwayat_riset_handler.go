package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type UserRiwayatRisetHandler struct {
	service *services.RiwayatRisetService
}

func NewUserRiwayatRisetHandler(service *services.RiwayatRisetService) *UserRiwayatRisetHandler {
	return &UserRiwayatRisetHandler{service: service}
}

// GetByPegawaiID retrieves all riwayat riset for a specific pegawai (user view)
func (h *UserRiwayatRisetHandler) GetByPegawaiID(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	riwayats, err := h.service.GetByPegawaiID(pegawaiID)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat riset")
	}

	response := h.service.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat riset retrieved successfully", response)
}

// Create creates a new riwayat riset with PENDING status for user
func (h *UserRiwayatRisetHandler) Create(c *fiber.Ctx) error {
	pegawaiID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid pegawai ID")
	}

	var req models.CreateRiwayatRisetRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE USER RIWAYAT RISET ===\n")
	fmt.Printf("Request: %+v\n", req)

	// Set pegawai ID from URL parameter
	req.IDPegawai = pegawaiID

	riwayat, err := h.service.CreateUserRiwayat(&req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to create riwayat riset")
	}

	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat riset created successfully", riwayat)
}

// Update updates a riwayat riset (user can only update if status is PENDING)
func (h *UserRiwayatRisetHandler) Update(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat riset ID")
	}

	var req models.UpdateRiwayatRisetRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.UpdateUserRiwayat(id, &req)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to update riwayat riset")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat riset updated successfully", riwayat)
}

// Delete deletes a riwayat riset (user can only delete if status is PENDING)
func (h *UserRiwayatRisetHandler) Delete(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid riwayat riset ID")
	}

	err = h.service.DeleteUserRiwayat(id)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to delete riwayat riset")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat riset deleted successfully", nil)
}
