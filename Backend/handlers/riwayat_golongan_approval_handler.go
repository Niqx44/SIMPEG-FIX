package handlers

import (
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type RiwayatGolonganApprovalHandler struct {
	riwayatService    *services.RiwayatGolonganService
	notifikasiService *services.NotifikasiService
}

func NewRiwayatGolonganApprovalHandler(riwayatService *services.RiwayatGolonganService, notifikasiService *services.NotifikasiService) *RiwayatGolonganApprovalHandler {
	return &RiwayatGolonganApprovalHandler{
		riwayatService:    riwayatService,
		notifikasiService: notifikasiService,
	}
}

// GetPending retrieves all riwayat golongan with PENDING status for approval
func (h *RiwayatGolonganApprovalHandler) GetPending(c *fiber.Ctx) error {
	riwayats, err := h.riwayatService.GetPending()
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get pending riwayat golongan")
	}

	response := h.riwayatService.ConvertToResponseList(riwayats)
	return utils.SuccessResponse(c, fiber.StatusOK, "Pending riwayat golongan retrieved successfully", response)
}

// ApproveRequest represents request for approving riwayat golongan
type ApproveRequest struct {
	Note string `json:"note"`
}

// Approve approves a riwayat golongan
func (h *RiwayatGolonganApprovalHandler) Approve(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req ApproveRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Get user ID from JWT context
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	// Approve the riwayat
	err = h.riwayatService.Approve(id, userID, req.Note)
	if err != nil {
		if err.Error() == "riwayat golongan not found" {
			return utils.NotFoundResponse(c, "Riwayat golongan not found")
		}
		return utils.InternalServerErrorResponse(c, "Failed to approve riwayat golongan")
	}

	// Get the riwayat to send notification
	riwayat, err := h.riwayatService.GetByID(id)
	if err == nil {
		// Send notification to pegawai
		notifikasiReq := &models.CreateNotifikasiRequest{
			IDPegawai:  riwayat.IDPegawai,
			JenisNotif: "riwayat_golongan",
			Judul:      "Pengajuan Riwayat Golongan Disetujui",
			Deskripsi:  "Pengajuan riwayat golongan Anda telah disetujui. " + req.Note,
		}
		h.notifikasiService.Create(notifikasiReq)
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat golongan approved successfully", nil)
}

// Reject rejects a riwayat golongan
func (h *RiwayatGolonganApprovalHandler) Reject(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req ApproveRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	// Get user ID from JWT context
	userID, err := utils.GetUserIDFromContext(c)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user information")
	}

	// Reject the riwayat
	err = h.riwayatService.Reject(id, userID, req.Note)
	if err != nil {
		if err.Error() == "riwayat golongan not found" {
			return utils.NotFoundResponse(c, "Riwayat golongan not found")
		}
		if err.Error() == "cannot reject riwayat golongan that is not pending" {
			return utils.ErrorResponse(c, fiber.StatusBadRequest, "Cannot reject riwayat golongan that is not pending")
		}
		return utils.InternalServerErrorResponse(c, "Failed to reject riwayat golongan")
	}

	// Get the riwayat to send notification
	riwayat, err := h.riwayatService.GetByID(id)
	if err == nil {
		// Send notification to pegawai
		notifikasiReq := &models.CreateNotifikasiRequest{
			IDPegawai:  riwayat.IDPegawai,
			JenisNotif: "riwayat_golongan",
			Judul:      "Pengajuan Riwayat Golongan Ditolak",
			Deskripsi:  "Pengajuan riwayat golongan Anda ditolak. " + req.Note,
		}
		h.notifikasiService.Create(notifikasiReq)
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Riwayat golongan rejected successfully", nil)
}

// SendNotificationRequest represents request for sending custom notification
type SendNotificationRequest struct {
	IDPegawai int64  `json:"id_pegawai" validate:"required"`
	Judul     string `json:"judul" validate:"required"`
	Deskripsi string `json:"deskripsi" validate:"required"`
}

// SendNotification sends a custom notification to a pegawai
func (h *RiwayatGolonganApprovalHandler) SendNotification(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := strconv.ParseInt(idParam, 10, 64)
	if err != nil {
		return utils.ValidationErrorResponse(c, "Invalid ID format")
	}

	var req SendNotificationRequest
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
		return utils.NotFoundResponse(c, "Riwayat golongan not found")
	}

	// Create notification
	notifikasiReq := &models.CreateNotifikasiRequest{
		IDPegawai:  req.IDPegawai,
		JenisNotif: "riwayat_golongan",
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
