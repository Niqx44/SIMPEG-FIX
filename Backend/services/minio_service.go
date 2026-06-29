package services

import (
	"context"
	"fmt"
	"log"
	"os"
	"strings"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
)

var MinioClient *minio.Client

func InitMinIO() error {
	endpoint := os.Getenv("MINIO_ENDPOINT")
	accessKey := os.Getenv("MINIO_ACCESS_KEY")
	secretKey := os.Getenv("MINIO_SECRET_KEY")
	useSSL := os.Getenv("MINIO_USE_SSL") == "true"

	// Initialize MinIO client
	client, err := minio.New(endpoint, &minio.Options{
		Creds:  credentials.NewStaticV4(accessKey, secretKey, ""),
		Secure: useSSL,
	})
	if err != nil {
		return fmt.Errorf("failed to create MinIO client: %w", err)
	}

	MinioClient = client

	// Create bucket if not exists
	bucketName := os.Getenv("MINIO_BUCKET_NAME")
	ctx := context.Background()

	exists, err := client.BucketExists(ctx, bucketName)
	if err != nil {
		return fmt.Errorf("failed to check bucket existence: %w", err)
	}

	if !exists {
		err = client.MakeBucket(ctx, bucketName, minio.MakeBucketOptions{})
		if err != nil {
			return fmt.Errorf("failed to create bucket: %w", err)
		}
		log.Printf("Bucket '%s' created successfully", bucketName)
	} else {
		log.Printf("Bucket '%s' already exists", bucketName)
	}

	// Set bucket policy to allow public read (for testing)
	policy := fmt.Sprintf(`{
		"Version": "2012-10-17",
		"Statement": [
			{
				"Effect": "Allow",
				"Principal": {"AWS": ["*"]},
				"Action": ["s3:GetObject"],
				"Resource": ["arn:aws:s3:::%s/*"]
			}
		]
	}`, bucketName)

	err = client.SetBucketPolicy(ctx, bucketName, policy)
	if err != nil {
		log.Printf("Warning: Failed to set bucket policy: %v", err)
		// Continue without public policy
	}

	log.Println("MinIO initialized successfully")
	return nil
}

// UploadFile uploads file to MinIO and returns the object name
func UploadFile(ctx context.Context, bucketName, objectName string, filePath string) (string, error) {
	// Upload file
	_, err := MinioClient.FPutObject(ctx, bucketName, objectName, filePath, minio.PutObjectOptions{
		ContentType: "application/octet-stream",
	})
	if err != nil {
		return "", fmt.Errorf("failed to upload file: %w", err)
	}

	return objectName, nil
}

// GetFileURL generates presigned URL for file download
func GetFileURL(ctx context.Context, bucketName, objectName string) (string, error) {
	// Check if object exists first
	_, err := MinioClient.StatObject(ctx, bucketName, objectName, minio.StatObjectOptions{})
	if err != nil {
		return "", fmt.Errorf("object not found: %w", err)
	}

	// Try presigned URL first
	presignedURL, err := MinioClient.PresignedGetObject(ctx, bucketName, objectName, 24*60*60, nil)
	if err == nil {
		return presignedURL.String(), nil
	}

	// Fallback to direct URL (if bucket has public policy)
	endpoint := os.Getenv("MINIO_ENDPOINT")
	useSSL := os.Getenv("MINIO_USE_SSL") == "true"

	protocol := "http"
	if useSSL {
		protocol = "https"
	}

	// Properly encode the object name for HTTP URL
	// Replace spaces with %20 but keep other characters as-is
	encodedObjectName := strings.ReplaceAll(objectName, " ", "%20")
	directURL := fmt.Sprintf("%s://%s/%s/%s", protocol, endpoint, bucketName, encodedObjectName)

	return directURL, nil
}

// DownloadFile downloads file from MinIO to local path
func DownloadFile(ctx context.Context, bucketName, objectName, localPath string) error {
	err := MinioClient.FGetObject(ctx, bucketName, objectName, localPath, minio.GetObjectOptions{})
	if err != nil {
		return fmt.Errorf("failed to download file: %w", err)
	}

	return nil
}

// DeleteFile removes file from MinIO
func DeleteFile(ctx context.Context, bucketName, objectName string) error {
	err := MinioClient.RemoveObject(ctx, bucketName, objectName, minio.RemoveObjectOptions{})
	if err != nil {
		return fmt.Errorf("failed to delete file: %w", err)
	}

	return nil
}

// GenerateUniqueObjectName generates unique object name for MinIO
func GenerateUniqueObjectName(idPegawai, nama, originalFilename string) string {
	// Clean nama and replace spaces
	cleanNama := strings.ReplaceAll(strings.TrimSpace(nama), " ", "_")
	cleanNama = strings.ReplaceAll(cleanNama, ".", "_")

	// Get file extension
	parts := strings.Split(originalFilename, ".")
	if len(parts) < 2 {
		return fmt.Sprintf("%s_%s_%s", idPegawai, cleanNama, originalFilename)
	}

	extension := parts[len(parts)-1]
	nameWithoutExt := strings.Join(parts[:len(parts)-1], ".")

	return fmt.Sprintf("%s_%s_%s.%s", idPegawai, cleanNama, nameWithoutExt, extension)
}
