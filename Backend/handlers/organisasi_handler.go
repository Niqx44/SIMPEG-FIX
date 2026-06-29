package handlers

import (
	"simpeg-backend/models"
	"simpeg-backend/services"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type OrganisasiHandler struct {
	Service *services.OrganisasiService
}

func NewOrganisasiHandler(service *services.OrganisasiService) *OrganisasiHandler {
	return &OrganisasiHandler{Service: service}
}

func (h *OrganisasiHandler) GetAllOrganisasi(c *fiber.Ctx) error {
	response, err := h.Service.GetAllOrganisasi()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(response)
	}
	return c.JSON(response)
}

func (h *OrganisasiHandler) GetOrganisasiByID(c *fiber.Ctx) error {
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

func (h *OrganisasiHandler) CreateOrganisasi(c *fiber.Ctx) error {
	var req models.CreateOrganisasiRequest

	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Format request tidak valid",
		})
	}

	response, err := h.Service.CreateOrganisasi(req)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(response)
	}
	return c.Status(fiber.StatusCreated).JSON(response)
}

func (h *OrganisasiHandler) UpdateOrganisasi(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "ID organisasi tidak valid",
		})
	}

	var req models.UpdateOrganisasiRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Format request tidak valid",
		})
	}

	response, err := h.Service.UpdateOrganisasi(id, req)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(response)
	}
	return c.JSON(response)
}

func (h *OrganisasiHandler) DeleteOrganisasi(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "ID organisasi tidak valid",
		})
	}

	response, err := h.Service.DeleteOrganisasi(id)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(response)
	}
	return c.JSON(response)
}

func (h *OrganisasiHandler) CheckKodeOrg(c *fiber.Ctx) error {
	var request struct {
		KodeOrg   string `json:"kode_org"`
		ExcludeID int    `json:"exclude_id,omitempty"`
	}

	if err := c.BodyParser(&request); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Format request tidak valid",
		})
	}

	exists, err := h.Service.Repo.CheckKodeOrgExists(request.KodeOrg, request.ExcludeID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Gagal memeriksa kode organisasi",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"exists":  exists,
		"message": "",
	})
}
