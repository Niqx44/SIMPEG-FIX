package handlers

import (
	"simpeg-backend/services"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type PeraturanUserHandler struct {
	Service *services.PeraturanService
}

func NewPeraturanUserHandler(service *services.PeraturanService) *PeraturanUserHandler {
	return &PeraturanUserHandler{Service: service}
}

func (h *PeraturanUserHandler) GetAllPeraturan(c *fiber.Ctx) error {
	response, err := h.Service.GetAllPeraturan()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}
	return c.JSON(response)
}

func (h *PeraturanUserHandler) GetPeraturanByID(c *fiber.Ctx) error {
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
