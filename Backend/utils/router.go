package utils

import (
	"database/sql"

	"github.com/gofiber/fiber/v2"
)

type Router struct {
	App *fiber.App
	DB  *sql.DB
}

func NewRouter(app *fiber.App, db *sql.DB) *Router {
	return &Router{
		App: app,
		DB:  db,
	}
}

func (r *Router) SetupRoutes() {
	// Health check
	r.App.Get("/health", func(c *fiber.Ctx) error {
		return SuccessResponse(c, fiber.StatusOK, "API is running", fiber.Map{
			"schema": "simpeg",
			"status": "healthy",
		})
	})

	// API version 1
	v1 := r.App.Group("/api/v1")

	// Routes will be setup in main.go to avoid import cycles
	_ = v1 // Placeholder to avoid unused variable warning
}
