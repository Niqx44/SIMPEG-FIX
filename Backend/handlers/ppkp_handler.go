package handlers

import (
	"log"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v2"
)

type PPKPHandler struct {
	service *services.PPKPService
}

func NewPPKPHandler(service *services.PPKPService) *PPKPHandler {
	return &PPKPHandler{service: service}
}

// GetAllPegawaiForPPKP retrieves all pegawai for PPKP page
func (h *PPKPHandler) GetAllPegawaiForPPKP(c *fiber.Ctx) error {
	pegawais, err := h.service.GetAllPegawaiForPPKP()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get pegawais")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Pegawais retrieved successfully", pegawais)
}

// GetPPKPByPegawaiID retrieves all PPKP records for a specific pegawai
func (h *PPKPHandler) GetPPKPByPegawaiID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	ppkpRecords, err := h.service.GetPPKPByPegawaiID(id)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get PPKP records")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "PPKP records retrieved successfully", ppkpRecords)
}

// GetPPKPByID retrieves a specific PPKP record by ID
func (h *PPKPHandler) GetPPKPByID(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	ppkp, err := h.service.GetPPKPByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "PPKP record not found")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "PPKP record retrieved successfully", ppkp)
}

// CreatePPKP creates a new PPKP record
func (h *PPKPHandler) CreatePPKP(c *fiber.Ctx) error {
	var req models.CreatePPKPRequest
	if err := c.BodyParser(&req); err != nil {
		log.Printf("BodyParser error: %v", err)
		return utils.ErrorResponse(c, fiber.StatusBadRequest, "Format request tidak valid. Mohon periksa kembali data yang dikirim.")
	}

	log.Printf("CreatePPKP request: %+v", req)

	// Validation dengan pesan yang lebih user-friendly
	var errors []string

	if req.IDPegawai <= 0 {
		errors = append(errors, "ID Pegawai harus diisi")
	}
	if req.Tahun <= 0 || req.Tahun > 9999 {
		errors = append(errors, "Tahun harus diisi dengan angka yang valid (1900-9999)")
	}
	if req.Kinerja < 0 || req.Kinerja > 100 {
		errors = append(errors, "Kinerja harus diisi dengan angka 0-100")
	}
	if req.OrientasiPelayanan < 0 || req.OrientasiPelayanan > 100 {
		errors = append(errors, "Orientasi Pelayanan harus diisi dengan angka 0-100")
	}
	if req.Integritas < 0 || req.Integritas > 100 {
		errors = append(errors, "Integritas harus diisi dengan angka 0-100")
	}
	if req.Komitmen < 0 || req.Komitmen > 100 {
		errors = append(errors, "Komitmen harus diisi dengan angka 0-100")
	}
	if req.Disiplin < 0 || req.Disiplin > 100 {
		errors = append(errors, "Disiplin harus diisi dengan angka 0-100")
	}
	if req.Kerjasama < 0 || req.Kerjasama > 100 {
		errors = append(errors, "Kerjasama harus diisi dengan angka 0-100")
	}
	if req.Kepemimpinan < 0 || req.Kepemimpinan > 100 {
		errors = append(errors, "Kepemimpinan harus diisi dengan angka 0-100")
	}

	// Jika ada validation errors, kembalikan dengan status 400 tapi pesan yang jelas
	if len(errors) > 0 {
		log.Printf("Validation errors: %v", errors)
		errorMessage := "Mohon periksa kembali data yang diisi:\n" + strings.Join(errors, "\n")
		return utils.ErrorResponse(c, fiber.StatusBadRequest, errorMessage)
	}

	ppkp, err := h.service.CreatePPKP(&req)
	if err != nil {
		log.Printf("CreatePPKP service error: %v", err)
		if err.Error() == "PPKP record already exists for this pegawai and year" {
			return utils.ErrorResponse(c, fiber.StatusConflict, "Data PPKP untuk tahun tersebut sudah ada. Mohon gunakan tahun yang berbeda.")
		}
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Terjadi kesalahan saat menyimpan data. Mohon coba lagi.")
	}

	return utils.SuccessResponse(c, fiber.StatusCreated, "PPKP record created successfully", ppkp)
}

// UpdatePPKP updates an existing PPKP record
func (h *PPKPHandler) UpdatePPKP(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req models.UpdatePPKPRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Validation for optional fields
	if req.Tahun != nil && (*req.Tahun <= 0 || *req.Tahun > 9999) {
		return utils.ValidationErrorResponse(c, "Invalid year")
	}
	if req.Kinerja != nil && (*req.Kinerja < 0 || *req.Kinerja > 100) {
		return utils.ValidationErrorResponse(c, "Kinerja must be between 0 and 100")
	}
	if req.OrientasiPelayanan != nil && (*req.OrientasiPelayanan < 0 || *req.OrientasiPelayanan > 100) {
		return utils.ValidationErrorResponse(c, "Orientasi Pelayanan must be between 0 and 100")
	}
	if req.Integritas != nil && (*req.Integritas < 0 || *req.Integritas > 100) {
		return utils.ValidationErrorResponse(c, "Integritas must be between 0 and 100")
	}
	if req.Komitmen != nil && (*req.Komitmen < 0 || *req.Komitmen > 100) {
		return utils.ValidationErrorResponse(c, "Komitmen must be between 0 and 100")
	}
	if req.Disiplin != nil && (*req.Disiplin < 0 || *req.Disiplin > 100) {
		return utils.ValidationErrorResponse(c, "Disiplin must be between 0 and 100")
	}
	if req.Kerjasama != nil && (*req.Kerjasama < 0 || *req.Kerjasama > 100) {
		return utils.ValidationErrorResponse(c, "Kerjasama must be between 0 and 100")
	}
	if req.Kepemimpinan != nil && (*req.Kepemimpinan < 0 || *req.Kepemimpinan > 100) {
		return utils.ValidationErrorResponse(c, "Kepemimpinan must be between 0 and 100")
	}

	ppkp, err := h.service.UpdatePPKP(id, &req)
	if err != nil {
		if err.Error() == "PPKP record not found" {
			return utils.NotFoundResponse(c, "PPKP record not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "PPKP record updated successfully", ppkp)
}

// DeletePPKP deletes a PPKP record
func (h *PPKPHandler) DeletePPKP(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	err = h.service.DeletePPKP(id)
	if err != nil {
		if err.Error() == "PPKP record not found" {
			return utils.NotFoundResponse(c, "PPKP record not found")
		}
		return utils.ErrorResponse(c, fiber.StatusBadRequest, err.Error())
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "PPKP record deleted successfully", nil)
}
