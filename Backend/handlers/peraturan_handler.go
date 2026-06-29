package handlers

import (
	"simpeg-backend/models"
	"simpeg-backend/services"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type PeraturanHandler struct {
	Service *services.PeraturanService
}

func NewPeraturanHandler(service *services.PeraturanService) *PeraturanHandler {
	return &PeraturanHandler{Service: service}
}

func (h *PeraturanHandler) GetAllPeraturan(c *fiber.Ctx) error {
	response, err := h.Service.GetAllPeraturan()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}
	return c.JSON(response)
}

func (h *PeraturanHandler) GetPeraturanByID(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "ID peraturan tidak valid",
		})
	}

	response, err := h.Service.GetPeraturanByID(id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}
	return c.JSON(response)
}

func (h *PeraturanHandler) CreatePeraturan(c *fiber.Ctx) error {
	var req models.CreatePeraturanRequest

	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Format request tidak valid",
		})
	}

	response, err := h.Service.CreatePeraturan(req)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(response)
	}
	return c.Status(fiber.StatusCreated).JSON(response)
}

func (h *PeraturanHandler) UpdatePeraturan(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "ID peraturan tidak valid",
		})
	}

	var req models.UpdatePeraturanRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Format request tidak valid",
		})
	}

	response, err := h.Service.UpdatePeraturan(id, req)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(response)
	}
	return c.JSON(response)
}

func (h *PeraturanHandler) DeletePeraturan(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "ID peraturan tidak valid",
		})
	}

	response, err := h.Service.DeletePeraturan(id)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(response)
	}
	return c.JSON(response)
}
