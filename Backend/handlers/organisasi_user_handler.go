package handlers

import (
	"log"
	"simpeg-backend/services"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type OrganisasiUserHandler struct {
	Service *services.OrganisasiService
}

func NewOrganisasiUserHandler(service *services.OrganisasiService) *OrganisasiUserHandler {
	return &OrganisasiUserHandler{Service: service}
}

func (h *OrganisasiUserHandler) GetAllOrganisasi(c *fiber.Ctx) error {
	log.Printf("OrganisasiUserHandler.GetAllOrganisasi called")
	response, err := h.Service.GetAllOrganisasi()
	if err != nil {
		log.Printf("Error in GetAllOrganisasi: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}
	log.Printf("GetAllOrganisasi success, returning data")
	return c.JSON(response)
}

func (h *OrganisasiUserHandler) GetOrganisasiByID(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "ID organisasi tidak valid",
		})
	}

	response, err := h.Service.GetOrganisasiByID(id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}
	return c.JSON(response)
}
