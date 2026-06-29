package handlers

import (
	"context"
	"fmt"
	"io"
	"log"
	"os"
	"path/filepath"
	"simpeg-backend/services"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/minio/minio-go/v7"
)

type UploadHandler struct {
	UploadDir string
}

func NewUploadHandler() *UploadHandler {
	uploadDir := "./uploads"

	// Create upload directory if it doesn't exist
	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		fmt.Printf("Failed to create upload directory: %v\n", err)
	}

	return &UploadHandler{
		UploadDir: uploadDir,
	}
}

func (h *UploadHandler) UploadFile(c *fiber.Ctx) error {
	// Get file from form
	file, err := c.FormFile("file")
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "No file uploaded",
			"data":    nil,
		})
	}

	// Validate file size (max 10MB)
	if file.Size > 10*1024*1024 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "File size too large (max 10MB)",
			"data":    nil,
		})
	}

	// Validate file type
	allowedExtensions := map[string]bool{
		".pdf":  true,
		".doc":  true,
		".docx": true,
		".xls":  true,
		".xlsx": true,
		".jpg":  true,
		".jpeg": true,
		".png":  true,
		".gif":  true,
	}

	fileExt := strings.ToLower(filepath.Ext(file.Filename))
	if !allowedExtensions[fileExt] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "File type not allowed",
			"data":    nil,
		})
	}

	// Create temp directory if it doesn't exist
	tempDir := "./temp"
	if err := os.MkdirAll(tempDir, 0755); err != nil {
		log.Printf("Error creating temp directory: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Failed to create temp directory",
			"data":    nil,
		})
	}

	// Save file temporarily
	tempFilePath := filepath.Join(tempDir, file.Filename)
	if err := c.SaveFile(file, tempFilePath); err != nil {
		log.Printf("Error saving temp file: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Failed to save temp file",
			"data":    nil,
		})
	}

	// Generate unique object name for MinIO
	uniqueID := uuid.New().String()
	timestamp := time.Now().Format("20060102_150405")
	fileName := fmt.Sprintf("%s_%s_%s%s", timestamp, uniqueID[:8], strings.TrimSuffix(file.Filename, filepath.Ext(file.Filename)), fileExt)

	bucketName := os.Getenv("MINIO_BUCKET_NAME")

	// Upload to MinIO
	ctx := context.Background()
	uploadedObjectName, err := services.UploadFile(ctx, bucketName, fileName, tempFilePath)
	if err != nil {
		log.Printf("Error uploading to MinIO: %v", err)
		// Clean up temp file
		os.Remove(tempFilePath)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Failed to upload file to storage",
			"data":    nil,
		})
	}

	// Clean up temp file
	os.Remove(tempFilePath)

	// Generate download URL
	downloadURL, err := services.GetFileURL(ctx, bucketName, uploadedObjectName)
	if err != nil {
		log.Printf("Error generating download URL: %v", err)
		// Continue without download URL, not a critical error
		downloadURL = ""
	}

	// Return success response
	response := fiber.Map{
		"success": true,
		"message": "File uploaded successfully",
		"data": fiber.Map{
			"file_url": uploadedObjectName,
		},
	}

	// Add download URL if available
	if downloadURL != "" {
		response["data"].(fiber.Map)["download_url"] = downloadURL
	}

	return c.Status(fiber.StatusOK).JSON(response)
}

// GetFile serves file from MinIO with authentication
func (h *UploadHandler) GetFile(c *fiber.Ctx) error {
	// Get filename from URL parameter
	filename := c.Params("filename")
	if filename == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Filename is required",
			"data":    nil,
		})
	}

	bucketName := os.Getenv("MINIO_BUCKET_NAME")
	if bucketName == "" {
		bucketName = "simpeg-files"
	}

	// Check if object exists in MinIO
	ctx := context.Background()
	_, err := services.MinioClient.StatObject(ctx, bucketName, filename, minio.StatObjectOptions{})
	if err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"success": false,
			"message": "File not found",
			"data":    nil,
		})
	}

	// Get file from MinIO
	object, err := services.MinioClient.GetObject(ctx, bucketName, filename, minio.GetObjectOptions{})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Failed to retrieve file",
			"data":    nil,
		})
	}
	defer object.Close()

	// Get file info to determine content type
	stat, err := object.Stat()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Failed to get file info",
			"data":    nil,
		})
	}

	// Set appropriate content type based on file extension
	contentType := stat.ContentType
	if contentType == "" {
		// Fallback content type detection
		switch {
		case strings.HasSuffix(strings.ToLower(filename), ".pdf"):
			contentType = "application/pdf"
		case strings.HasSuffix(strings.ToLower(filename), ".jpg"), strings.HasSuffix(strings.ToLower(filename), ".jpeg"):
			contentType = "image/jpeg"
		case strings.HasSuffix(strings.ToLower(filename), ".png"):
			contentType = "image/png"
		case strings.HasSuffix(strings.ToLower(filename), ".gif"):
			contentType = "image/gif"
		case strings.HasSuffix(strings.ToLower(filename), ".doc"):
			contentType = "application/msword"
		case strings.HasSuffix(strings.ToLower(filename), ".docx"):
			contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
		case strings.HasSuffix(strings.ToLower(filename), ".xls"):
			contentType = "application/vnd.ms-excel"
		case strings.HasSuffix(strings.ToLower(filename), ".xlsx"):
			contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
		default:
			contentType = "application/octet-stream"
		}
	}

	// Set headers for file download
	c.Set("Content-Type", contentType)
	c.Set("Content-Disposition", fmt.Sprintf("inline; filename=\"%s\"", filename))
	c.Set("Cache-Control", "public, max-age=3600") // Cache for 1 hour

	// Stream the file content
	_, err = io.Copy(c.Response().BodyWriter(), object)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Failed to stream file",
			"data":    nil,
		})
	}

	return nil
}
