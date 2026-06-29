package handlers

import (
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type NotifikasiHandler struct {
	service *services.NotifikasiService
}

func NewNotifikasiHandler(service *services.NotifikasiService) *NotifikasiHandler {
	return &NotifikasiHandler{service: service}
}

// GetAllNotifications retrieves all notifications (admin only)
func (h *NotifikasiHandler) GetAllNotifications(c *fiber.Ctx) error {
	notifications, err := h.service.GetAllWithPegawai()
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to retrieve notifications")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Notifications retrieved successfully", notifications)
}

// GetUserNotifications retrieves notifications for the authenticated user
func (h *NotifikasiHandler) GetUserNotifications(c *fiber.Ctx) error {
	// Get user ID from JWT token
	userID := c.Locals("user_id").(int64)

	notifications, err := h.service.GetByPegawaiID(userID)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to retrieve user notifications")
	}

	// Convert to response format
	response := h.service.ConvertToResponseList(notifications)

	return utils.SuccessResponse(c, fiber.StatusOK, "User notifications retrieved successfully", response)
}

// GetNotificationByID retrieves a single notification by ID
func (h *NotifikasiHandler) GetNotificationByID(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusBadRequest, "Invalid notification ID")
	}

	notification, err := h.service.GetByID(id)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusNotFound, "Notification not found")
	}

	// Convert to response format
	response := h.service.ConvertToResponse(notification)

	return utils.SuccessResponse(c, fiber.StatusOK, "Notification retrieved successfully", response)
}

// MarkAsRead marks a notification as read
func (h *NotifikasiHandler) MarkAsRead(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusBadRequest, "Invalid notification ID")
	}

	err = h.service.MarkAsRead(id)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to mark notification as read")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Notification marked as read", nil)
}

// MarkAllAsRead marks all notifications for the authenticated user as read
func (h *NotifikasiHandler) MarkAllAsRead(c *fiber.Ctx) error {
	// Get user ID from JWT token
	userID := c.Locals("user_id").(int64)

	err := h.service.MarkAllAsRead(userID)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to mark all notifications as read")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "All notifications marked as read", nil)
}

// GetUnreadCount gets the count of unread notifications for the authenticated user
func (h *NotifikasiHandler) GetUnreadCount(c *fiber.Ctx) error {
	// Get user ID from JWT token
	userID := c.Locals("user_id").(int64)

	count, err := h.service.GetUnreadCount(userID)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to get unread count")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Unread count retrieved successfully", fiber.Map{
		"unread_count": count,
	})
}

// CreateNotification creates a new notification (admin only)
func (h *NotifikasiHandler) CreateNotification(c *fiber.Ctx) error {
	var req models.CreateNotifikasiRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ErrorResponse(c, fiber.StatusBadRequest, "Invalid request body")
	}

	notification, err := h.service.Create(&req)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to create notification")
	}

	// Convert to response format
	response := h.service.ConvertToResponse(notification)

	return utils.SuccessResponse(c, fiber.StatusCreated, "Notification created successfully", response)
}
