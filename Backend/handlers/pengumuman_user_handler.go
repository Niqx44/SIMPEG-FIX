package handlers

import (
	"log"
	"simpeg-backend/services"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type PengumumanUserHandler struct {
	Service *services.PengumumanService
}

func NewPengumumanUserHandler(service *services.PengumumanService) *PengumumanUserHandler {
	return &PengumumanUserHandler{Service: service}
}

func (h *PengumumanUserHandler) GetAllPengumuman(c *fiber.Ctx) error {
	log.Printf("PengumumanUserHandler.GetAllPengumuman called")
	response, err := h.Service.GetAllPengumuman()
	if err != nil {
		log.Printf("Error in GetAllPengumuman: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}
	log.Printf("GetAllPengumuman success, returning data")
	return c.JSON(response)
}

func (h *PengumumanUserHandler) GetPengumumanByID(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "ID pengumuman tidak valid",
		})
	}

	response, err := h.Service.GetPengumumanByID(id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}
	return c.JSON(response)
}

func (h *PengumumanUserHandler) SearchPengumuman(c *fiber.Ctx) error {
	keyword := c.Query("q", "")

	response, err := h.Service.SearchPengumuman(keyword)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}

	return c.JSON(response)
}
