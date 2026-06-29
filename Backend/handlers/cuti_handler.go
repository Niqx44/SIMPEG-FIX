package handlers

import (
	"fmt"
	"strconv"

	"simpeg-backend/models"
	"simpeg-backend/services"

	"github.com/gofiber/fiber/v2"
)

type CutiHandler struct {
	cutiService *services.CutiService
}

func NewCutiHandler(cutiService *services.CutiService) *CutiHandler {
	return &CutiHandler{cutiService: cutiService}
}

// GetAllPegawaiForCuti godoc
// @Summary Get all pegawai for cuti page
// @Description Get all pegawai for cuti selection dropdown
// @Tags cuti
// @Accept json
// @Produce json
// @Success 200 {object} models.GetAllPegawaiForCutiResponse
// @Failure 500 {object} models.ErrorResponse
// @Router /api/v1/cuti/pegawai [get]
func (h *CutiHandler) GetAllPegawaiForCuti(c *fiber.Ctx) error {
	pegawais, err := h.cutiService.GetAllPegawaiForCuti()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   true,
			"message": "Failed to get pegawai",
			"data":    nil,
		})
	}

	response := models.GetAllPegawaiForCutiResponse{
		Data: pegawais,
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data": fiber.Map{
			"data": response,
		},
	})
}

// SearchPegawai godoc
// @Summary Search pegawai by NIP or Nama
// @Description Search pegawai for cuti selection dropdown
// @Tags cuti
// @Accept json
// @Produce json
// @Param q query string true "Search term"
// @Success 200 {object} models.GetAllPegawaiForCutiResponse
// @Failure 500 {object} models.ErrorResponse
// @Router /api/v1/cuti/pegawai/search [get]
func (h *CutiHandler) SearchPegawai(c *fiber.Ctx) error {
	searchTerm := c.Query("q")
	if searchTerm == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Search term is required",
			"data":    nil,
		})
	}

	pegawais, err := h.cutiService.SearchPegawai(searchTerm)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   true,
			"message": "Failed to search pegawai",
			"data":    nil,
		})
	}

	response := models.GetAllPegawaiForCutiResponse{
		Data: pegawais,
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data":    response.Data,
	})
}

// GetAllCuti godoc
// @Summary Get all cuti with pegawai information
// @Description Get all cuti records with pegawai details
// @Tags cuti
// @Accept json
// @Produce json
// @Success 200 {object} models.GetAllCutiResponse
// @Failure 500 {object} models.ErrorResponse
// @Router /api/v1/cuti [get]
func (h *CutiHandler) GetAllCuti(c *fiber.Ctx) error {
	cutis, err := h.cutiService.GetAllCuti()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   true,
			"message": "Failed to get cuti",
			"data":    nil,
		})
	}

	response := models.GetAllCutiResponse{
		Data: cutis,
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data": fiber.Map{
			"data": response,
		},
	})
}

// GetCutiByID godoc
// @Summary Get cuti by ID
// @Description Get a single cuti record by ID with pegawai information
// @Tags cuti
// @Accept json
// @Produce json
// @Param id path int true "Cuti ID"
// @Success 200 {object} models.CutiResponse
// @Failure 404 {object} models.ErrorResponse
// @Failure 500 {object} models.ErrorResponse
// @Router /api/v1/cuti/{id} [get]
func (h *CutiHandler) GetCutiByID(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Invalid cuti ID",
			"data":    nil,
		})
	}

	cuti, err := h.cutiService.GetCutiByID(id)
	if err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error":   true,
			"message": "Cuti not found",
			"data":    nil,
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data":    cuti,
	})
}

// CreateCuti godoc
// @Summary Create a new cuti
// @Description Create a new cuti record
// @Tags cuti
// @Accept json
// @Produce json
// @Param cuti body models.CreateCutiRequest true "Cuti data"
// @Success 201 {object} models.CutiResponse
// @Failure 400 {object} models.ErrorResponse
// @Failure 500 {object} models.ErrorResponse
// @Router /api/v1/cuti [post]
func (h *CutiHandler) CreateCuti(c *fiber.Ctx) error {
	var req models.CreateCutiRequest

	if err := c.BodyParser(&req); err != nil {
		fmt.Printf("DEBUG: BodyParser error: %v\n", err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Bad request",
			"data":    nil,
		})
	}

	fmt.Printf("DEBUG: CreateCuti request: %+v\n", req)

	cuti, err := h.cutiService.CreateCuti(&req)
	if err != nil {
		fmt.Printf("DEBUG: CreateCuti service error: %v\n", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   true,
			"message": "Failed to create cuti",
			"data":    nil,
		})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data":    cuti,
	})
}

// UpdateCuti godoc
// @Summary Update an existing cuti
// @Description Update an existing cuti record
// @Tags cuti
// @Accept json
// @Produce json
// @Param id path int true "Cuti ID"
// @Param cuti body models.UpdateCutiRequest true "Cuti data"
// @Success 200 {object} models.CutiResponse
// @Failure 400 {object} models.ErrorResponse
// @Failure 404 {object} models.ErrorResponse
// @Failure 500 {object} models.ErrorResponse
// @Router /api/v1/cuti/{id} [put]
func (h *CutiHandler) UpdateCuti(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Invalid cuti ID",
			"data":    nil,
		})
	}

	var req models.UpdateCutiRequest

	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": fmt.Sprintf("Bad request: %v", err),
			"data":    nil,
		})
	}

	cuti, err := h.cutiService.UpdateCuti(id, &req)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   true,
			"message": "Failed to update cuti",
			"data":    nil,
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data":    cuti,
	})
}

// DeleteCuti godoc
// @Summary Delete a cuti
// @Description Delete a cuti record
// @Tags cuti
// @Accept json
// @Produce json
// @Param id path int true "Cuti ID"
// @Success 200 {object} models.SuccessResponse
// @Failure 404 {object} models.ErrorResponse
// @Failure 500 {object} models.ErrorResponse
// @Router /api/v1/cuti/{id} [delete]
func (h *CutiHandler) DeleteCuti(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Invalid cuti ID",
			"data":    nil,
		})
	}

	if err := h.cutiService.DeleteCuti(id); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   true,
			"message": "Failed to delete cuti",
			"data":    nil,
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Cuti deleted successfully",
		"data":    nil,
	})
}

// GetAllJenisCuti godoc
// @Summary Get all jenis cuti
// @Description Get all jenis cuti for dropdown
// @Tags cuti
// @Accept json
// @Produce json
// @Success 200 {object} models.GetAllJenisCutiResponse
// @Failure 500 {object} models.ErrorResponse
// @Router /api/v1/input-cuti/jenis-cuti [get]
func (h *CutiHandler) GetAllJenisCuti(c *fiber.Ctx) error {
	jenisCutiList, err := h.cutiService.GetAllJenisCuti()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   true,
			"message": "Failed to get jenis cuti",
			"data":    nil,
		})
	}

	response := models.GetAllJenisCutiResponse{
		Data: jenisCutiList,
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data":    response,
	})
}
