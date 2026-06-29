package handlers

import (
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type KenaikanPangkatHandler struct {
	kenaikanPangkatService *services.KenaikanPangkatService
}

func NewKenaikanPangkatHandler(kenaikanPangkatService *services.KenaikanPangkatService) *KenaikanPangkatHandler {
	return &KenaikanPangkatHandler{
		kenaikanPangkatService: kenaikanPangkatService,
	}
}

func (h *KenaikanPangkatHandler) GetAllKenaikanPangkat(c *fiber.Ctx) error {
	page, _ := strconv.Atoi(c.Query("page", "1"))
	limit, _ := strconv.Atoi(c.Query("limit", "10"))
	search := c.Query("search", "")

	var kenPangkats []models.KenaikanPangkat
	var err error

	if search != "" {
		kenPangkats, err = h.kenaikanPangkatService.SearchKenaikanPangkat(search)
	} else {
		kenPangkats, err = h.kenaikanPangkatService.GetAllKenaikanPangkat()
	}

	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to get kenaikan pangkat data")
	}

	total := len(kenPangkats)
	start := (page - 1) * limit
	end := start + limit

	if start > total {
		start = total
	}
	if end > total {
		end = total
	}

	paginatedData := kenPangkats[start:end]

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"success": true,
		"message": "Successfully retrieved kenaikan pangkat data",
		"data": fiber.Map{
			"data": paginatedData,
			"pagination": fiber.Map{
				"current_page": page,
				"per_page":     limit,
				"total":        total,
				"total_pages":  (total + limit - 1) / limit,
			},
		},
	})
}

func (h *KenaikanPangkatHandler) ExportKenaikanPangkat(c *fiber.Ctx) error {
	kenPangkats, err := h.kenaikanPangkatService.GetAllKenaikanPangkat()
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to get kenaikan pangkat data for export")
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"success": true,
		"message": "Successfully retrieved kenaikan pangkat data for export",
		"data": fiber.Map{
			"data": kenPangkats,
		},
	})
}
