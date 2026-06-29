package handlers

import (
	"strconv"

	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"

	"github.com/gofiber/fiber/v2"
)

type ArsipDigitalApprovalHandler struct {
	arsipService      *services.ArsipDigitalService
	notifikasiService *services.NotifikasiService
}

func NewArsipDigitalApprovalHandler(arsipService *services.ArsipDigitalService, notifikasiService *services.NotifikasiService) *ArsipDigitalApprovalHandler {
	return &ArsipDigitalApprovalHandler{
		arsipService:     arsipService,
		notifikasiService: notifikasiService,
	}
}

// GetPending retrieves all arsip digital with PENDING status
func (h *ArsipDigitalApprovalHandler) GetPending(c *fiber.Ctx) error {
	arsips, err := h.arsipService.GetPending()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to retrieve pending arsip digital")
	}

	// Convert to response format
	responses := make([]*models.ArsipDigitalResponse, len(arsips))
	for i, arsip := range arsips {
		responses[i] = h.arsipService.ConvertToResponse(&arsip)
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Pending arsip digital retrieved successfully", responses)
}

// ArsipDigitalApproveRequest represents request for approving arsip digital
type ArsipDigitalApproveRequest struct {
	Note string `json:"note"`
}

// Approve approves an arsip digital
func (h *ArsipDigitalApprovalHandler) Approve(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req ArsipDigitalApproveRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Get user ID from JWT context
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	// Get arsip for notification
	arsip, err := h.arsipService.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Arsip digital not found")
	}

	// Approve the arsip
	err = h.arsipService.Approve(id, userID, req.Note)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to approve arsip digital")
	}

	// Send notification to pegawai
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  arsip.IDPegawai,
		JenisNotif: "arsip_digital",
		Judul:      "Pengajuan Arsip Digital Disetujui",
		Deskripsi:  "Pengajuan arsip digital Anda telah disetujui. " + req.Note,
	}
	h.notifikasiService.Create(notifikasiReq)

	return utils.SuccessResponse(c, fiber.StatusOK, "Arsip digital approved successfully", nil)
}

// Reject rejects an arsip digital
func (h *ArsipDigitalApprovalHandler) Reject(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req ArsipDigitalApproveRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Get user ID from JWT context
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	// Get arsip for notification
	arsip, err := h.arsipService.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Arsip digital not found")
	}

	// Reject the arsip
	err = h.arsipService.Reject(id, userID, req.Note)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to reject arsip digital")
	}

	// Send notification to pegawai
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  arsip.IDPegawai,
		JenisNotif: "arsip_digital",
		Judul:      "Pengajuan Arsip Digital Ditolak",
		Deskripsi:  "Pengajuan arsip digital Anda ditolak. " + req.Note,
	}
	h.notifikasiService.Create(notifikasiReq)

	return utils.SuccessResponse(c, fiber.StatusOK, "Arsip digital rejected successfully", nil)
}

// ArsipDigitalSendNotificationRequest represents request for sending custom notification
type ArsipDigitalSendNotificationRequest struct {
	IDPegawai int64  `json:"id_pegawai" validate:"required"`
	Judul     string `json:"judul" validate:"required"`
	Deskripsi string `json:"deskripsi" validate:"required"`
}

// SendNotification sends a custom notification to a pegawai
func (h *ArsipDigitalApprovalHandler) SendNotification(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req ArsipDigitalSendNotificationRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Validate required fields
	if req.IDPegawai == 0 {
		return utils.ValidationErrorResponse(c, "ID Pegawai is required")
	}
	if req.Judul == "" {
		return utils.ValidationErrorResponse(c, "Judul is required")
	}
	if req.Deskripsi == "" {
		return utils.ValidationErrorResponse(c, "Deskripsi is required")
	}

	// Verify the arsip exists
	_, err = h.arsipService.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Arsip digital not found")
	}

	// Create notification
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  req.IDPegawai,
		JenisNotif: "arsip_digital",
		Judul:      req.Judul,
		Deskripsi:  req.Deskripsi,
	}

	notifikasi, err := h.notifikasiService.Create(notifikasiReq)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to send notification")
	}

	response := h.notifikasiService.ConvertToResponse(notifikasi)
	return utils.SuccessResponse(c, fiber.StatusCreated, "Notification sent successfully", response)
}
