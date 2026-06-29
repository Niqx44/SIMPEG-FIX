package handlers

import (
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

type UserNotifikasiHandler struct {
	service *services.NotifikasiService
}

func NewUserNotifikasiHandler(service *services.NotifikasiService) *UserNotifikasiHandler {
	return &UserNotifikasiHandler{service: service}
}

// GetNotifications retrieves notifications for the authenticated user
func (h *UserNotifikasiHandler) GetNotifications(c *fiber.Ctx) error {
	// Get user ID from JWT token
	userIDInterface := c.Locals("user_id")
	if userIDInterface == nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "User ID not found in token")
	}

	userID, ok := userIDInterface.(int64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Invalid user ID type")
	}

	// Get filter from query parameter (all, read, unread)
	filter := c.Query("filter", "all")

	notifications, err := h.service.GetByPegawaiID(userID)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to retrieve user notifications")
	}

	// Filter notifications based on query parameter
	var filteredNotifications []models.Notifikasi
	for _, notif := range notifications {
		switch filter {
		case "read":
			if notif.IsRead {
				filteredNotifications = append(filteredNotifications, notif)
			}
		case "unread":
			if !notif.IsRead {
				filteredNotifications = append(filteredNotifications, notif)
			}
		default: // "all"
			filteredNotifications = append(filteredNotifications, notif)
		}
	}

	// Convert to response format
	var response []models.NotifikasiResponse
	if len(filteredNotifications) > 0 {
		response = h.service.ConvertToResponseList(filteredNotifications)
	} else {
		// Ensure empty array is returned instead of null
		response = []models.NotifikasiResponse{}
	}

	// Add statistics
	readCount := 0
	unreadCount := 0
	for _, notif := range notifications {
		if notif.IsRead {
			readCount++
		} else {
			unreadCount++
		}
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "User notifications retrieved successfully", fiber.Map{
		"notifications": response,
		"statistics": fiber.Map{
			"total":  len(notifications),
			"read":   readCount,
			"unread": unreadCount,
		},
	})
}

// GetNotificationByID retrieves a single notification by ID for the authenticated user
func (h *UserNotifikasiHandler) GetNotificationByID(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusBadRequest, "Invalid notification ID")
	}

	// Get user ID from JWT token
	userIDInterface := c.Locals("user_id")
	if userIDInterface == nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "User ID not found in token")
	}

	userID, ok := userIDInterface.(int64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Invalid user ID type")
	}

	notification, err := h.service.GetByID(id)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusNotFound, "Notification not found")
	}

	// Check if notification belongs to the authenticated user
	if notification.IDPegawai != userID {
		return utils.ErrorResponse(c, fiber.StatusForbidden, "Access denied")
	}

	// Convert to response format
	response := h.service.ConvertToResponse(notification)

	return utils.SuccessResponse(c, fiber.StatusOK, "Notification retrieved successfully", response)
}

// MarkAsRead marks a notification as read for the authenticated user
func (h *UserNotifikasiHandler) MarkAsRead(c *fiber.Ctx) error {
	id, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusBadRequest, "Invalid notification ID")
	}

	// Get user ID from JWT token
	userIDInterface := c.Locals("user_id")
	if userIDInterface == nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "User ID not found in token")
	}

	userID, ok := userIDInterface.(int64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Invalid user ID type")
	}

	// First check if notification belongs to the user
	notification, err := h.service.GetByID(id)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusNotFound, "Notification not found")
	}

	if notification.IDPegawai != userID {
		return utils.ErrorResponse(c, fiber.StatusForbidden, "Access denied")
	}

	err = h.service.MarkAsRead(id)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to mark notification as read")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Notification marked as read", nil)
}

// MarkAllAsRead marks all notifications for the authenticated user as read
func (h *UserNotifikasiHandler) MarkAllAsRead(c *fiber.Ctx) error {
	// Get user ID from JWT token
	userIDInterface := c.Locals("user_id")
	if userIDInterface == nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "User ID not found in token")
	}

	userID, ok := userIDInterface.(int64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Invalid user ID type")
	}

	err := h.service.MarkAllAsRead(userID)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to mark all notifications as read")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "All notifications marked as read", nil)
}

// GetUnreadCount gets the count of unread notifications for the authenticated user
func (h *UserNotifikasiHandler) GetUnreadCount(c *fiber.Ctx) error {
	// Get user ID from JWT token
	userIDInterface := c.Locals("user_id")
	if userIDInterface == nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "User ID not found in token")
	}

	userID, ok := userIDInterface.(int64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Invalid user ID type")
	}

	count, err := h.service.GetUnreadCount(userID)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusInternalServerError, "Failed to get unread count")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Unread count retrieved successfully", fiber.Map{
		"unread_count": count,
	})
}
