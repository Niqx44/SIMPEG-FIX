package handlers

import (
	"strconv"

	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"

	"github.com/gofiber/fiber/v2"
)

type RiwayatKGBApprovalHandler struct {
	riwayatService      *services.RiwayatKGBService
	notifikasiService   *services.NotifikasiService
}

func NewRiwayatKGBApprovalHandler(riwayatService *services.RiwayatKGBService, notifikasiService *services.NotifikasiService) *RiwayatKGBApprovalHandler {
	return &RiwayatKGBApprovalHandler{
		riwayatService:    riwayatService,
		notifikasiService: notifikasiService,
	}
}

// GetPending retrieves all riwayat KGB with PENDING status
func (h *RiwayatKGBApprovalHandler) GetPending(c *fiber.Ctx) error {
	riwayats, err := h.riwayatService.GetPending()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to retrieve pending riwayat KGB")
	}

	responses := h.riwayatService.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Pending riwayat KGB retrieved successfully", responses)
}

// KGBApproveRequest represents request for approving riwayat KGB
type KGBApproveRequest struct {
	Note string `json:"note"`
}

// Approve approves a riwayat KGB
func (h *RiwayatKGBApprovalHandler) Approve(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req KGBApproveRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Get user ID from JWT context
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	// Get riwayat for notification
	riwayat, err := h.riwayatService.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Riwayat KGB not found")
	}

	// Approve the riwayat
	err = h.riwayatService.Approve(id, userID, req.Note)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to approve riwayat KGB")
	}

	// Send notification to pegawai
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  riwayat.IDPegawai,
		JenisNotif: "riwayat_kgb",
		Judul:      "Pengajuan Riwayat KGB Disetujui",
		Deskripsi:  "Pengajuan riwayat KGB Anda telah disetujui. " + req.Note,
	}
	h.notifikasiService.Create(notifikasiReq)

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat KGB approved successfully", nil)
}

// Reject rejects a riwayat KGB
func (h *RiwayatKGBApprovalHandler) Reject(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req KGBApproveRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Get user ID from JWT context
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	// Get riwayat for notification
	riwayat, err := h.riwayatService.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Riwayat KGB not found")
	}

	// Reject the riwayat
	err = h.riwayatService.Reject(id, userID, req.Note)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to reject riwayat KGB")
	}

	// Send notification to pegawai
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  riwayat.IDPegawai,
		JenisNotif: "riwayat_kgb",
		Judul:      "Pengajuan Riwayat KGB Ditolak",
		Deskripsi:  "Pengajuan riwayat KGB Anda ditolak. " + req.Note,
	}
	h.notifikasiService.Create(notifikasiReq)

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat KGB rejected successfully", nil)
}

// KGBSendNotificationRequest represents request for sending custom notification
type KGBSendNotificationRequest struct {
	IDPegawai int64  `json:"id_pegawai" validate:"required"`
	Judul     string `json:"judul" validate:"required"`
	Deskripsi string `json:"deskripsi" validate:"required"`
}

// SendNotification sends a custom notification to a pegawai
func (h *RiwayatKGBApprovalHandler) SendNotification(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req KGBSendNotificationRequest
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

	// Verify the riwayat exists
	_, err = h.riwayatService.GetByID(id)
	if err != nil {
		return utils.NotFoundResponse(c, "Riwayat KGB not found")
	}

	// Create notification
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  req.IDPegawai,
		JenisNotif: "riwayat_kgb",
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
