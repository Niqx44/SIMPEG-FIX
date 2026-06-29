package handlers

import (
	"log"
	"simpeg-backend/models"
	"simpeg-backend/services"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type PengumumanHandler struct {
	service *services.PengumumanService
}

func NewPengumumanHandler(service *services.PengumumanService) *PengumumanHandler {
	return &PengumumanHandler{service: service}
}

// GetAllPengumuman handles GET /api/pengumuman
func (h *PengumumanHandler) GetAllPengumuman(c *fiber.Ctx) error {
	response, err := h.service.GetAllPengumuman()
	if err != nil {
		log.Printf("Error getting all pengumuman: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}

	return c.JSON(response)
}

// GetPengumumanByID handles GET /api/pengumuman/:id
func (h *PengumumanHandler) GetPengumumanByID(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		log.Printf("Invalid ID parameter: %v", err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Invalid ID parameter",
		})
	}

	response, err := h.service.GetPengumumanByID(id)
	if err != nil {
		log.Printf("Error getting pengumuman by ID %d: %v", id, err)
		return c.Status(fiber.StatusNotFound).JSON(response)
	}

	return c.JSON(response)
}

// CreatePengumuman handles POST /api/pengumuman
func (h *PengumumanHandler) CreatePengumuman(c *fiber.Ctx) error {
	var req models.CreatePengumumanRequest

	if err := c.BodyParser(&req); err != nil {
		log.Printf("Error parsing request body: %v", err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Invalid request body format",
		})
	}

	response, err := h.service.CreatePengumuman(&req)
	if err != nil {
		log.Printf("Error creating pengumuman: %v", err)
		return c.Status(fiber.StatusBadRequest).JSON(response)
	}

	return c.Status(fiber.StatusCreated).JSON(response)
}

// UpdatePengumuman handles PUT /api/pengumuman/:id
func (h *PengumumanHandler) UpdatePengumuman(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		log.Printf("Invalid ID parameter: %v", err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Invalid ID parameter",
		})
	}

	var req models.UpdatePengumumanRequest
	if err := c.BodyParser(&req); err != nil {
		log.Printf("Error parsing request body: %v", err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Invalid request body format",
		})
	}

	response, err := h.service.UpdatePengumuman(id, &req)
	if err != nil {
		log.Printf("Error updating pengumuman ID %d: %v", id, err)
		return c.Status(fiber.StatusBadRequest).JSON(response)
	}

	return c.JSON(response)
}

// DeletePengumuman handles DELETE /api/pengumuman/:id
func (h *PengumumanHandler) DeletePengumuman(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		log.Printf("Invalid ID parameter: %v", err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Invalid ID parameter",
		})
	}

	err = h.service.DeletePengumuman(id)
	if err != nil {
		log.Printf("Error deleting pengumuman ID %d: %v", id, err)
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"success": false,
			"message": "Pengumuman not found or failed to delete",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Pengumuman deleted successfully",
	})
}

// SearchPengumuman handles GET /api/pengumuman/search
func (h *PengumumanHandler) SearchPengumuman(c *fiber.Ctx) error {
	keyword := c.Query("q", "")

	response, err := h.service.SearchPengumuman(keyword)
	if err != nil {
		log.Printf("Error searching pengumuman with keyword '%s': %v", keyword, err)
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}

	return c.JSON(response)
}
