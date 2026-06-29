package handlers

import (
	"strconv"

	"github.com/gofiber/fiber/v2"

	"simpeg-backend/models"
	"simpeg-backend/services"
)

type IndisiplinerHandler struct {
	Service *services.IndisiplinerService
}

func NewIndisiplinerHandler(service *services.IndisiplinerService) *IndisiplinerHandler {
	return &IndisiplinerHandler{Service: service}
}

func (h *IndisiplinerHandler) GetAllIndisipliner(c *fiber.Ctx) error {
	indisipliners, err := h.Service.GetAllIndisipliner()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   true,
			"message": "Failed to get indisipliner data",
			"data":    nil,
		})
	}

	response := models.IndisiplinerListResponse{
		Data: indisipliners,
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data":    response,
	})
}

func (h *IndisiplinerHandler) GetIndisiplinerByID(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Invalid ID format",
			"data":    nil,
		})
	}

	indisipliner, err := h.Service.GetIndisiplinerByID(id)
	if err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"error":   true,
			"message": err.Error(),
			"data":    nil,
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data":    indisipliner,
	})
}

func (h *IndisiplinerHandler) SearchPegawai(c *fiber.Ctx) error {
	search := c.Query("search")
	if search == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Search parameter is required",
			"data":    nil,
		})
	}

	pegawais, err := h.Service.SearchPegawai(search)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error":   true,
			"message": "Failed to search pegawai",
			"data":    nil,
		})
	}

	response := models.PegawaiSearchResponse{
		Data: pegawais,
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Success",
		"data":    response,
	})
}

func (h *IndisiplinerHandler) CreateIndisipliner(c *fiber.Ctx) error {
	var req models.CreateIndisiplinerRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Invalid request format",
			"data":    nil,
		})
	}

	indisipliner, err := h.Service.CreateIndisipliner(&req)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": err.Error(),
			"data":    nil,
		})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"error":   false,
		"message": "Indisipliner created successfully",
		"data":    indisipliner,
	})
}

func (h *IndisiplinerHandler) UpdateIndisipliner(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Invalid ID format",
			"data":    nil,
		})
	}

	var req models.UpdateIndisiplinerRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Invalid request format",
			"data":    nil,
		})
	}

	indisipliner, err := h.Service.UpdateIndisipliner(id, &req)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": err.Error(),
			"data":    nil,
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Indisipliner updated successfully",
		"data":    indisipliner,
	})
}

func (h *IndisiplinerHandler) DeleteIndisipliner(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": "Invalid ID format",
			"data":    nil,
		})
	}

	err = h.Service.DeleteIndisipliner(id)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   true,
			"message": err.Error(),
			"data":    nil,
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"error":   false,
		"message": "Indisipliner deleted successfully",
		"data":    nil,
	})
}
