package handlers

import (
	"strconv"

	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"

	"github.com/gofiber/fiber/v2"
)

type RiwayatPenghargaanApprovalHandler struct {
	riwayatService      *services.RiwayatPenghargaanService
	notifikasiService   *services.NotifikasiService
}

func NewRiwayatPenghargaanApprovalHandler(riwayatService *services.RiwayatPenghargaanService, notifikasiService *services.NotifikasiService) *RiwayatPenghargaanApprovalHandler {
	return &RiwayatPenghargaanApprovalHandler{
		riwayatService:    riwayatService,
		notifikasiService: notifikasiService,
	}
}

// GetPending retrieves all riwayat penghargaan with PENDING status
func (h *RiwayatPenghargaanApprovalHandler) GetPending(c *fiber.Ctx) error {
	riwayats, err := h.riwayatService.GetPending()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to retrieve pending riwayat penghargaan")
	}

	responses := h.riwayatService.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Pending riwayat penghargaan retrieved successfully", responses)
}

// PenghargaanApproveRequest represents request for approving riwayat penghargaan
type PenghargaanApproveRequest struct {
	Note string `json:"note"`
}

// Approve approves a riwayat penghargaan
func (h *RiwayatPenghargaanApprovalHandler) Approve(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req PenghargaanApproveRequest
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
		return utils.NotFoundResponse(c, "Riwayat penghargaan not found")
	}

	// Approve the riwayat
	err = h.riwayatService.Approve(id, userID, req.Note)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to approve riwayat penghargaan")
	}

	// Send notification to pegawai
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  riwayat.IDPegawai,
		JenisNotif: "riwayat_penghargaan",
		Judul:      "Pengajuan Riwayat Penghargaan Disetujui",
		Deskripsi:  "Pengajuan riwayat penghargaan Anda telah disetujui. " + req.Note,
	}
	h.notifikasiService.Create(notifikasiReq)

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat penghargaan approved successfully", nil)
}

// Reject rejects a riwayat penghargaan
func (h *RiwayatPenghargaanApprovalHandler) Reject(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req PenghargaanApproveRequest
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
		return utils.NotFoundResponse(c, "Riwayat penghargaan not found")
	}

	// Reject the riwayat
	err = h.riwayatService.Reject(id, userID, req.Note)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to reject riwayat penghargaan")
	}

	// Send notification to pegawai
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  riwayat.IDPegawai,
		JenisNotif: "riwayat_penghargaan",
		Judul:      "Pengajuan Riwayat Penghargaan Ditolak",
		Deskripsi:  "Pengajuan riwayat penghargaan Anda ditolak. " + req.Note,
	}
	h.notifikasiService.Create(notifikasiReq)

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat penghargaan rejected successfully", nil)
}

// PenghargaanSendNotificationRequest represents request for sending custom notification
type PenghargaanSendNotificationRequest struct {
	IDPegawai int64  `json:"id_pegawai" validate:"required"`
	Judul     string `json:"judul" validate:"required"`
	Deskripsi string `json:"deskripsi" validate:"required"`
}

// SendNotification sends a custom notification to a pegawai
func (h *RiwayatPenghargaanApprovalHandler) SendNotification(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req PenghargaanSendNotificationRequest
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
		return utils.NotFoundResponse(c, "Riwayat penghargaan not found")
	}

	// Create notification
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  req.IDPegawai,
		JenisNotif: "riwayat_penghargaan",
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
