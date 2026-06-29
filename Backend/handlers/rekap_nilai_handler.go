package handlers

import (
	"log"
	"strconv"

	"simpeg-backend/models"
	"simpeg-backend/services"

	"github.com/gofiber/fiber/v2"
)

type RekapNilaiHandler struct {
	Service *services.RekapNilaiService
}

func NewRekapNilaiHandler(service *services.RekapNilaiService) *RekapNilaiHandler {
	return &RekapNilaiHandler{Service: service}
}

// GetRekapNilai handles GET /api/v1/rekap-nilai
func (h *RekapNilaiHandler) GetRekapNilai(c *fiber.Ctx) error {
	// Get tahun parameter from query
	tahunParam := c.Query("tahun")

	var response []models.RekapNilaiListResponse
	var err error

	if tahunParam != "" {
		// Filter by tahun
		tahun, err := strconv.Atoi(tahunParam)
		if err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
				"error": "Invalid tahun parameter",
			})
		}

		response, err = h.Service.GetRekapNilaiByTahun(tahun)
	} else {
		// Get all data
		response, err = h.Service.GetAllRekapNilai()
	}

	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to get rekap nilai data",
		})
	}

	// Debug logging
	log.Printf("Rekap Nilai Response - Count: %d", len(response))
	if len(response) > 0 {
		log.Printf("Sample data: %+v", response[0])
	}

	return c.JSON(fiber.Map{
		"data": response,
	})
}
