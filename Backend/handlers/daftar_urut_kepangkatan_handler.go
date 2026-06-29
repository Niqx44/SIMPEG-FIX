package handlers

import (
	"simpeg-backend/services"
	"simpeg-backend/utils"

	"github.com/gofiber/fiber/v2"
)

type DaftarUrutKepangkatanHandler struct {
	service *services.DaftarUrutKepangkatanService
}

func NewDaftarUrutKepangkatanHandler(service *services.DaftarUrutKepangkatanService) *DaftarUrutKepangkatanHandler {
	return &DaftarUrutKepangkatanHandler{service: service}
}

// GetAllDaftarUrutKepangkatan retrieves all data for daftar urut kepangkatan
func (h *DaftarUrutKepangkatanHandler) GetAllDaftarUrutKepangkatan(c *fiber.Ctx) error {
	data, err := h.service.GetAllDaftarUrutKepangkatan()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get daftar urut kepangkatan")
	}

	// Convert to response format
	response := h.service.ConvertToResponseList(data)

	return utils.SuccessResponse(c, fiber.StatusOK, "Daftar urut kepangkatan retrieved successfully", response)
}
