package handlers

import (
	"strconv"

	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"

	"github.com/gofiber/fiber/v2"
)

type RiwayatJabatanApprovalHandler struct {
	riwayatService    *services.RiwayatJabatanService
	notifikasiService *services.NotifikasiService
}

func NewRiwayatJabatanApprovalHandler(riwayatService *services.RiwayatJabatanService, notifikasiService *services.NotifikasiService) *RiwayatJabatanApprovalHandler {
	return &RiwayatJabatanApprovalHandler{
		riwayatService:    riwayatService,
		notifikasiService: notifikasiService,
	}
}

// GetPending retrieves all riwayat jabatan with PENDING status
func (h *RiwayatJabatanApprovalHandler) GetPending(c *fiber.Ctx) error {
	riwayats, err := h.riwayatService.GetPending()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to retrieve pending riwayat jabatan")
	}

	responses := h.riwayatService.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Pending riwayat jabatan retrieved successfully", responses)
}

// JabatanApproveRequest represents request for approving riwayat jabatan
type JabatanApproveRequest struct {
	Note string `json:"note"`
}

// Approve approves a riwayat jabatan
func (h *RiwayatJabatanApprovalHandler) Approve(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req JabatanApproveRequest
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
		return utils.NotFoundResponse(c, "Riwayat jabatan not found")
	}

	// Approve the riwayat
	err = h.riwayatService.Approve(id, userID, req.Note)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to approve riwayat jabatan")
	}

	// Send notification to pegawai
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  riwayat.IDPegawai,
		JenisNotif: "riwayat_jabatan",
		Judul:      "Pengajuan Riwayat Jabatan Disetujui",
		Deskripsi:  "Pengajuan riwayat jabatan Anda telah disetujui. " + req.Note,
	}
	h.notifikasiService.Create(notifikasiReq)

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat jabatan approved successfully", nil)
}

// Reject rejects a riwayat jabatan
func (h *RiwayatJabatanApprovalHandler) Reject(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req JabatanApproveRequest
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
		return utils.NotFoundResponse(c, "Riwayat jabatan not found")
	}

	// Reject the riwayat
	err = h.riwayatService.Reject(id, userID, req.Note)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to reject riwayat jabatan")
	}

	// Send notification to pegawai
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  riwayat.IDPegawai,
		JenisNotif: "riwayat_jabatan",
		Judul:      "Pengajuan Riwayat Jabatan Ditolak",
		Deskripsi:  "Pengajuan riwayat jabatan Anda ditolak. " + req.Note,
	}
	h.notifikasiService.Create(notifikasiReq)

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat jabatan rejected successfully", nil)
}

// JabatanSendNotificationRequest represents request for sending custom notification
type JabatanSendNotificationRequest struct {
	IDPegawai int64  `json:"id_pegawai" validate:"required"`
	Judul     string `json:"judul" validate:"required"`
	Deskripsi string `json:"deskripsi" validate:"required"`
}

// SendNotification sends a custom notification to a pegawai
func (h *RiwayatJabatanApprovalHandler) SendNotification(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req JabatanSendNotificationRequest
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
		return utils.NotFoundResponse(c, "Riwayat jabatan not found")
	}

	// Create notification
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  req.IDPegawai,
		JenisNotif: "riwayat_jabatan",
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
