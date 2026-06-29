package handlers

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type RiwayatDiklatHandler struct {
	service *services.RiwayatDiklatService
}

func NewRiwayatDiklatHandler(service *services.RiwayatDiklatService) *RiwayatDiklatHandler {
	return &RiwayatDiklatHandler{service: service}
}

// GetByID retrieves a single riwayat diklat by ID
func (h *RiwayatDiklatHandler) GetByID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	riwayat, err := h.service.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Riwayat diklat not found")
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat diklat retrieved successfully", response)
}

// GetByPegawaiID retrieves all riwayat diklat for a specific pegawai
func (h *RiwayatDiklatHandler) GetByPegawaiID(c *fiber.Ctx) error {
	fmt.Println("=== GET RIWAYAT DIKLAT BY PEGAWAI ID ===")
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
		fmt.Printf("Error getting riwayat diklat: %v\n", err)
		return utils.InternalServerErrorResponse(c, "Failed to get riwayat diklat")
	}

	response := h.service.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat diklat retrieved successfully", response)
}

// Create creates a new riwayat diklat
func (h *RiwayatDiklatHandler) Create(c *fiber.Ctx) error {
	var req models.CreateRiwayatDiklatRequest
	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("Body parser error: %v\n", err)
		fmt.Printf("Request body: %s\n", string(c.Body()))
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	fmt.Printf("=== CREATE RIWAYAT DIKLAT ===\n")
	fmt.Printf("Request: %+v\n", req)
	fmt.Printf("JenisDiklat: %s, Diklat: %s, TglAwal: %s, TglAkhir: %s\n", req.JenisDiklat, req.Diklat, req.TglAwal, req.TglAkhir)

	// Validate required fields
	if req.JenisDiklat == "" {
		return utils.ValidationErrorResponse(c, "Jenis diklat is required")
	}
	if req.Diklat == "" {
		return utils.ValidationErrorResponse(c, "Diklat is required")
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
	return utils.SuccessResponse(c, fiber.StatusCreated, "Riwayat diklat created successfully", response)
}

// Update updates an existing riwayat diklat
func (h *RiwayatDiklatHandler) Update(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req models.UpdateRiwayatDiklatRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	riwayat, err := h.service.Update(id, &req)
	if err != nil {
		if err.Error() == "riwayat diklat not found" {
			return utils.NotFoundResponse(c, "Riwayat diklat not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	response := h.service.ConvertToResponse(riwayat)
	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat diklat updated successfully", response)
}

// Delete deletes a riwayat diklat
func (h *RiwayatDiklatHandler) Delete(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	err = h.service.Delete(id)
	if err != nil {
		if err.Error() == "riwayat diklat not found" {
			return utils.NotFoundResponse(c, "Riwayat diklat not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat diklat deleted successfully", nil)
}
