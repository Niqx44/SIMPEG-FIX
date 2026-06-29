package utils

import (
	"log"
	"os"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/limiter"
)

func Logger() fiber.Handler {
	return func(c *fiber.Ctx) error {
		start := time.Now()

		// Process request
		err := c.Next()

		// Log request
		log.Printf(
			"%s %s %d %v",
			c.Method(),
			c.Path(),
			c.Response().StatusCode(),
			time.Since(start),
		)

		return err
	}
}

func CORS() fiber.Handler {
	return func(c *fiber.Ctx) error {
		// Get allowed origins from environment or use localhost for development
		allowedOrigins := []string{
			"http://localhost:3000", // Next.js development
			"http://localhost:3001", // Alternative development port
			"http://127.0.0.1:3000", // Local development
		}

		// Add production domains from environment variables
		if prodDomain := os.Getenv("FRONTEND_URL"); prodDomain != "" {
			allowedOrigins = append(allowedOrigins, prodDomain)
		}
		if adminDomain := os.Getenv("ADMIN_URL"); adminDomain != "" {
			allowedOrigins = append(allowedOrigins, adminDomain)
		}

		// Check if request origin is allowed
		origin := c.Get("Origin")
		isAllowed := false
		for _, allowedOrigin := range allowedOrigins {
			if origin == allowedOrigin {
				isAllowed = true
				break
			}
		}

		// Set CORS headers
		if isAllowed {
			c.Set("Access-Control-Allow-Origin", origin)
		} else if origin == "" {
			// Allow no origin (like mobile apps, Postman, etc.)
			c.Set("Access-Control-Allow-Origin", "*")
		}

		c.Set("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
		c.Set("Access-Control-Allow-Headers", "Origin,Content-Type,Accept,Authorization")
		c.Set("Access-Control-Allow-Credentials", "true")

		if c.Method() == "OPTIONS" {
			return c.Status(fiber.StatusNoContent).Send(nil)
		}

		return c.Next()
	}
}

func SecurityHeaders() fiber.Handler {
	return func(c *fiber.Ctx) error {
		// Set security headers
		c.Set("X-Content-Type-Options", "nosniff")
		c.Set("X-Frame-Options", "DENY")
		c.Set("X-XSS-Protection", "1; mode=block")
		c.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		c.Set("Permissions-Policy", "geolocation=(), microphone=(), camera=()")

		// HSTS for production (HTTPS only)
		if os.Getenv("ENVIRONMENT") == "production" {
			c.Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload")
		}

		return c.Next()
	}
}

func LoginRateLimit() fiber.Handler {
	// 5 requests per 15 minutes per IP
	return limiter.New(limiter.Config{
		Max:        5,
		Expiration: 15 * time.Minute,
		KeyGenerator: func(c *fiber.Ctx) string {
			return c.IP()
		},
		LimitReached: func(c *fiber.Ctx) error {
			return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
				"success": false,
				"message": "Too many login attempts. Please try again later.",
			})
		},
	})
}
