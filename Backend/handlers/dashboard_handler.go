package handlers

import (
	"log"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type DashboardHandler struct {
	PengumumanService *services.PengumumanService
	DashboardService  *services.DashboardService
}

func NewDashboardHandler(pengumumanService *services.PengumumanService, dashboardService *services.DashboardService) *DashboardHandler {
	return &DashboardHandler{
		PengumumanService: pengumumanService,
		DashboardService:  dashboardService,
	}
}

// GetDashboardPengumuman retrieves pengumuman for dashboard (is_show = true only)
func (h *DashboardHandler) GetDashboardPengumuman(c *fiber.Ctx) error {
	log.Printf("DashboardHandler.GetDashboardPengumuman called")

	// Get pagination parameters
	pageStr := c.Query("page", "1")
	limitStr := c.Query("limit", "10")

	page, err := strconv.Atoi(pageStr)
	if err != nil || page < 1 {
		page = 1
	}

	limit, err := strconv.Atoi(limitStr)
	if err != nil || limit < 1 || limit > 50 {
		limit = 10
	}

	response, err := h.PengumumanService.GetDashboardPengumuman(page, limit)
	if err != nil {
		log.Printf("Error in GetDashboardPengumuman: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}

	log.Printf("GetDashboardPengumuman success, returning data")
	return c.JSON(response)
}

// GetDashboardStatistics retrieves all dashboard statistics data
func (h *DashboardHandler) GetDashboardStatistics(c *fiber.Ctx) error {
	log.Printf("DashboardHandler.GetDashboardStatistics called")

	stats, err := h.DashboardService.GetDashboardStatistics()
	if err != nil {
		log.Printf("Error in GetDashboardStatistics: %v", err)
		return utils.InternalServerErrorResponse(c, "Failed to get dashboard statistics")
	}

	log.Printf("GetDashboardStatistics success, returning data")
	log.Printf("Stats data: %+v", stats)

	// Create response
	response := utils.Response{
		Success: true,
		Message: "Dashboard statistics retrieved successfully",
		Data:    stats,
	}

	// Log the JSON response for debugging
	log.Printf("JSON response: %+v", response)
	return c.JSON(response)
}
