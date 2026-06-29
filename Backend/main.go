package main

import (
	"log"
	"time"

	"simpeg-backend/config"

	"simpeg-backend/handlers"

	"simpeg-backend/repositories"

	"simpeg-backend/services"

	"simpeg-backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/limiter"

	"github.com/joho/godotenv"
)

func main() {

	// Load .env file

	if err := godotenv.Load(); err != nil {

		log.Println("No .env file found")

	}

	// Load configuration

	cfg := config.LoadConfig()

	// Initialize database

	db, err := config.NewDatabase(

		cfg.Database.Host,

		cfg.Database.User,

		cfg.Database.Password,

		cfg.Database.DBName,

		cfg.Database.Port,
	)

	if err != nil {

		log.Fatal("Failed to connect to database:", err)

	}

	defer db.Close()

	// Initialize MinIO
	if err := services.InitMinIO(); err != nil {
		log.Fatal("Failed to initialize MinIO:", err)
	}

	// Initialize Fiber app

	app := fiber.New() // Disable global error handler for debugging

	// Setup middleware

	app.Use(utils.Logger())

	app.Use(utils.CORS())

	app.Use(utils.SecurityHeaders())

	// Serve static files (uploads directory)

	app.Static("/uploads", "./uploads")

	// Setup routes

	setupRoutes(app, db)

	// Start server

	log.Printf("Server starting on port 3001")

	log.Fatal(app.Listen(":3001"))

}

func setupRoutes(app *fiber.App, db *config.Database) {

	// Initialize utilities

	jwtUtils := utils.NewJWTUtils()

	// Health check

	app.Get("/health", func(c *fiber.Ctx) error {

		return utils.SuccessResponse(c, fiber.StatusOK, "API is running", fiber.Map{

			"schema": "simpeg",
			"status": "healthy",
		})

	})

	// API version 1

	v1 := app.Group("/api/v1")

	// Initialize auth components

	authRepo := repositories.NewAuthRepository(db.DB)

	authService := services.NewAuthService(authRepo, jwtUtils)

	authHandler := handlers.NewAuthHandler(authService)

	// Initialize profile components
	profileRepo := repositories.NewProfileRepository(db.DB)
	profileService := services.NewProfileService(profileRepo)
	profileHandler := handlers.NewProfileHandler(profileService)

	// Initialize status pegawai components

	var statusRepo *repositories.StatusPegawaiRepository

	var statusService *services.StatusPegawaiService

	var statusHandler *handlers.StatusPegawaiHandler

	statusRepo = repositories.NewStatusPegawaiRepository(db.DB)

	statusService = services.NewStatusPegawaiService(statusRepo)

	statusHandler = handlers.NewStatusPegawaiHandler(statusService)

	// Initialize pegawai full components

	pegawaiFullRepo := repositories.NewPegawaiFullRepository(db.DB)

	pegawaiFullService := services.NewPegawaiFullService(pegawaiFullRepo, db.DB)

	pegawaiFullHandler := handlers.NewPegawaiFullHandler(pegawaiFullService)

	// Initialize riwayat golongan components

	riwayatGolonganRepo := repositories.NewRiwayatGolonganRepository(db.DB)

	riwayatGolonganService := services.NewRiwayatGolonganService(riwayatGolonganRepo)

	riwayatGolonganHandler := handlers.NewRiwayatGolonganHandler(riwayatGolonganService)

	// Initialize notifikasi components

	notifikasiRepo := repositories.NewNotifikasiRepository(db.DB)

	notifikasiService := services.NewNotifikasiService(notifikasiRepo)

	// Initialize notifikasi handlers
	notifikasiHandler := handlers.NewNotifikasiHandler(notifikasiService)
	userNotifikasiHandler := handlers.NewUserNotifikasiHandler(notifikasiService)

	// Initialize riwayat golongan approval components

	riwayatGolonganApprovalHandler := handlers.NewRiwayatGolonganApprovalHandler(riwayatGolonganService, notifikasiService)

	// Initialize user riwayat golongan components

	userRiwayatGolonganHandler := handlers.NewUserRiwayatGolonganHandler(riwayatGolonganService)

	// Initialize riwayat jabatan components

	riwayatJabatanRepo := repositories.NewRiwayatJabatanRepository(db.DB)

	riwayatJabatanService := services.NewRiwayatJabatanService(riwayatJabatanRepo)

	riwayatJabatanHandler := handlers.NewRiwayatJabatanHandler(riwayatJabatanService)

	// Initialize riwayat jabatan approval components

	riwayatJabatanApprovalHandler := handlers.NewRiwayatJabatanApprovalHandler(riwayatJabatanService, notifikasiService)

	// Initialize user riwayat jabatan components

	userRiwayatJabatanHandler := handlers.NewUserRiwayatJabatanHandler(riwayatJabatanService)

	// Initialize riwayat pendidikan components

	riwayatPendidikanRepo := repositories.NewRiwayatPendidikanRepository(db.DB)

	riwayatPendidikanService := services.NewRiwayatPendidikanService(riwayatPendidikanRepo)

	riwayatPendidikanHandler := handlers.NewRiwayatPendidikanHandler(riwayatPendidikanService)

	// Initialize riwayat pendidikan approval components

	riwayatPendidikanApprovalHandler := handlers.NewRiwayatPendidikanApprovalHandler(riwayatPendidikanService, notifikasiService)

	// Initialize user riwayat pendidikan components

	userRiwayatPendidikanHandler := handlers.NewUserRiwayatPendidikanHandler(riwayatPendidikanService)

	// Initialize riwayat diklat components

	riwayatDiklatRepo := repositories.NewRiwayatDiklatRepository(db.DB)

	riwayatDiklatService := services.NewRiwayatDiklatService(riwayatDiklatRepo)

	riwayatDiklatHandler := handlers.NewRiwayatDiklatHandler(riwayatDiklatService)

	// Initialize riwayat diklat approval components

	riwayatDiklatApprovalHandler := handlers.NewRiwayatDiklatApprovalHandler(riwayatDiklatService, notifikasiService)

	// Initialize user riwayat diklat components

	userRiwayatDiklatHandler := handlers.NewUserRiwayatDiklatHandler(riwayatDiklatService)

	// Initialize riwayat riset components

	riwayatRisetRepo := repositories.NewRiwayatRisetRepository(db.DB)

	riwayatRisetService := services.NewRiwayatRisetService(riwayatRisetRepo)

	riwayatRisetHandler := handlers.NewRiwayatRisetHandler(riwayatRisetService)

	// Initialize riwayat riset approval components

	riwayatRisetApprovalHandler := handlers.NewRiwayatRisetApprovalHandler(riwayatRisetService, notifikasiService)

	// Initialize user riwayat riset components

	userRiwayatRisetHandler := handlers.NewUserRiwayatRisetHandler(riwayatRisetService)

	// Initialize riwayat penghargaan components

	riwayatPenghargaanRepo := repositories.NewRiwayatPenghargaanRepository(db.DB)

	riwayatPenghargaanService := services.NewRiwayatPenghargaanService(riwayatPenghargaanRepo)

	riwayatPenghargaanHandler := handlers.NewRiwayatPenghargaanHandler(riwayatPenghargaanService)

	// Initialize riwayat penghargaan approval components

	riwayatPenghargaanApprovalHandler := handlers.NewRiwayatPenghargaanApprovalHandler(riwayatPenghargaanService, notifikasiService)

	// Initialize user riwayat penghargaan components

	userRiwayatPenghargaanHandler := handlers.NewUserRiwayatPenghargaanHandler(riwayatPenghargaanService)

	// Initialize riwayat KGB components

	riwayatKGBRepo := repositories.NewRiwayatKGBRepository(db.DB)

	riwayatKGBService := services.NewRiwayatKGBService(riwayatKGBRepo)

	riwayatKGBHandler := handlers.NewRiwayatKGBHandler(riwayatKGBService)

	// Initialize riwayat KGB approval components

	riwayatKGBApprovalHandler := handlers.NewRiwayatKGBApprovalHandler(riwayatKGBService, notifikasiService)

	// Initialize user riwayat kgb components

	userRiwayatKGBHandler := handlers.NewUserRiwayatKGBHandler(riwayatKGBService)

	// Initialize arsip digital components

	arsipDigitalRepo := repositories.NewArsipDigitalRepository(db.DB)

	arsipDigitalService := services.NewArsipDigitalService(arsipDigitalRepo)

	arsipDigitalHandler := handlers.NewArsipDigitalHandler(arsipDigitalService)

	// Initialize arsip digital approval components

	arsipDigitalApprovalHandler := handlers.NewArsipDigitalApprovalHandler(arsipDigitalService, notifikasiService)

	// Initialize user arsip digital components

	userArsipDigitalHandler := handlers.NewUserArsipDigitalHandler(arsipDigitalService)

	// Initialize PPKP components

	ppkpRepo := repositories.NewPPKPRepository(db.DB)

	ppkpService := services.NewPPKPService(ppkpRepo)

	ppkpHandler := handlers.NewPPKPHandler(ppkpService)

	// Initialize Indisipliner components

	indisiplinerRepo := repositories.NewIndisiplinerRepository(db.DB)

	indisiplinerService := services.NewIndisiplinerService(indisiplinerRepo)

	indisiplinerHandler := handlers.NewIndisiplinerHandler(indisiplinerService)

	// Initialize Cuti components

	cutiRepo := repositories.NewCutiRepository(db.DB)

	cutiService := services.NewCutiService(cutiRepo)

	cutiHandler := handlers.NewCutiHandler(cutiService)

	// Initialize Organisasi components

	organisasiRepo := repositories.NewOrganisasiRepository(db.DB)

	organisasiService := services.NewOrganisasiService(organisasiRepo)

	organisasiHandler := handlers.NewOrganisasiHandler(organisasiService)

	// Initialize Organisasi User components
	organisasiUserHandler := handlers.NewOrganisasiUserHandler(organisasiService)

	// Initialize Peraturan components

	peraturanRepo := repositories.NewPeraturanRepository(db.DB)

	peraturanService := services.NewPeraturanService(peraturanRepo)

	peraturanHandler := handlers.NewPeraturanHandler(peraturanService)

	// Initialize Peraturan User components
	peraturanUserHandler := handlers.NewPeraturanUserHandler(peraturanService)

	// Initialize Pengumuman components

	pengumumanRepo := repositories.NewPengumumanRepository(db.DB)

	pengumumanService := services.NewPengumumanService(pengumumanRepo)

	pengumumanHandler := handlers.NewPengumumanHandler(pengumumanService)

	// Initialize Pengumuman User components
	pengumumanUserHandler := handlers.NewPengumumanUserHandler(pengumumanService)

	// Initialize Dashboard components
	dashboardRepo := repositories.NewDashboardRepository(db.DB)
	dashboardService := services.NewDashboardService(dashboardRepo)
	dashboardHandler := handlers.NewDashboardHandler(pengumumanService, dashboardService)

	// Initialize Rekap Nilai components

	rekapNilaiRepo := repositories.NewRekapNilaiRepository(db.DB)

	rekapNilaiService := services.NewRekapNilaiService(rekapNilaiRepo)

	rekapNilaiHandler := handlers.NewRekapNilaiHandler(rekapNilaiService)

	// Initialize Daftar Urut Kepangkatan components
	daftarUrutKepangkatanRepo := repositories.NewDaftarUrutKepangkatanRepository(db.DB)
	daftarUrutKepangkatanService := services.NewDaftarUrutKepangkatanService(daftarUrutKepangkatanRepo)
	daftarUrutKepangkatanHandler := handlers.NewDaftarUrutKepangkatanHandler(daftarUrutKepangkatanService)

	// Initialize Kenaikan Pangkat components
	kenaikanPangkatService := services.NewKenaikanPangkatService(db.DB)
	kenaikanPangkatHandler := handlers.NewKenaikanPangkatHandler(kenaikanPangkatService)

	// Initialize Upload handler

	uploadHandler := handlers.NewUploadHandler()

	// Auth routes (no authentication required)

	auth := v1.Group("/auth")

	auth.Post("/login", utils.LoginRateLimit(), authHandler.Login)
	auth.Post("/refresh", authHandler.RefreshToken)
	auth.Post("/logout", authHandler.Logout)

	// Logout route should be accessible without authentication
	v1.Get("/auth/logout", authHandler.Logout)

	// Protected routes (authentication required)

	protected := v1.Group("/")

	protected.Use(utils.AuthMiddleware(jwtUtils))

	// User profile
	protected.Get("/profile", authHandler.GetProfile)

	// Dashboard routes (authenticated users)
	protected.Get("/dashboard/pengumuman", dashboardHandler.GetDashboardPengumuman)
	protected.Get("/dashboard/statistics", dashboardHandler.GetDashboardStatistics)

	// Extended profile management
	protected.Get("/profile/full", profileHandler.GetProfile)
	protected.Put("/profile", profileHandler.UpdateProfile)
	protected.Put("/profile/kepegawaian", profileHandler.UpdateKepegawaian)

	// Change password (protected)
	protected.Post("/auth/change-password", authHandler.ChangePassword)

	// Status routes (protected)

	status := protected.Group("/status")

	status.Get("/", statusHandler.GetAllStatus)

	status.Get("/active", statusHandler.GetActiveStatusOptions)

	status.Get("/inactive", statusHandler.GetInactiveStatusOptions)

	status.Get("/:id", statusHandler.GetStatusByID)

	// Pengumuman routes for users (read-only, authenticated users) - MUST be before admin group
	protected.Get("/pengumuman", pengumumanUserHandler.GetAllPengumuman)
	protected.Get("/pengumuman/:id", pengumumanUserHandler.GetPengumumanByID)
	protected.Get("/pengumuman/search", pengumumanUserHandler.SearchPengumuman)

	// Organisasi routes for users (read-only, authenticated users) - MUST be before admin group
	protected.Get("/organisasi", organisasiUserHandler.GetAllOrganisasi)
	protected.Get("/organisasi/:id", organisasiUserHandler.GetOrganisasiByID)

	// User-specific pegawai routes (accessible by authenticated users) - MUST be before admin group
	protected.Get("/pegawai/nip/:nip", pegawaiFullHandler.GetPegawaiFullByNIP)
	protected.Put("/pegawai/nip/:nip", pegawaiFullHandler.UpdatePegawaiFullByNIP)
	protected.Get("/pegawai/:id/user-riwayat-golongan", userRiwayatGolonganHandler.GetByPegawaiID)
	protected.Post("/pegawai/:id/user-riwayat-golongan", userRiwayatGolonganHandler.Create)
	protected.Get("/pegawai/:id/user-riwayat-jabatan", userRiwayatJabatanHandler.GetByPegawaiID)
	protected.Post("/pegawai/:id/user-riwayat-jabatan", userRiwayatJabatanHandler.Create)
	protected.Get("/pegawai/:id/user-riwayat-pendidikan", userRiwayatPendidikanHandler.GetByPegawaiID)
	protected.Post("/pegawai/:id/user-riwayat-pendidikan", userRiwayatPendidikanHandler.Create)
	protected.Get("/pegawai/:id/user-riwayat-diklat", userRiwayatDiklatHandler.GetByPegawaiID)
	protected.Post("/pegawai/:id/user-riwayat-diklat", userRiwayatDiklatHandler.Create)
	protected.Get("/pegawai/:id/user-riwayat-riset", userRiwayatRisetHandler.GetByPegawaiID)
	protected.Post("/pegawai/:id/user-riwayat-riset", userRiwayatRisetHandler.Create)
	protected.Get("/pegawai/:id/user-riwayat-penghargaan", userRiwayatPenghargaanHandler.GetByPegawaiID)
	protected.Post("/pegawai/:id/user-riwayat-penghargaan", userRiwayatPenghargaanHandler.Create)
	protected.Get("/pegawai/:id/user-riwayat-kgb", userRiwayatKGBHandler.GetByPegawaiID)
	protected.Post("/pegawai/:id/user-riwayat-kgb", userRiwayatKGBHandler.Create)
	protected.Get("/pegawai/:id/user-arsip-digital", userArsipDigitalHandler.GetByPegawaiID)
	protected.Post("/pegawai/:id/user-arsip-digital", userArsipDigitalHandler.Create)
	protected.Put("/pegawai/user-arsip-digital/:id", userArsipDigitalHandler.Update)
	protected.Delete("/pegawai/user-arsip-digital/:id", userArsipDigitalHandler.Delete)
	protected.Put("/pegawai/user-riwayat-kgb/:id", userRiwayatKGBHandler.Update)
	protected.Delete("/pegawai/user-riwayat-kgb/:id", userRiwayatKGBHandler.Delete)

	// Pegawai routes (admin only) - using pegawai-full handler
	pegawai := protected.Group("/pegawai")
	pegawai.Use(utils.RoleMiddleware("admin"))

	pegawai.Get("/", pegawaiFullHandler.GetPegawaisFull)

	pegawai.Post("/", pegawaiFullHandler.CreatePegawaiFull)

	pegawai.Post("/bulk-status", statusHandler.BulkChangePegawaiStatus)

	// Daftar pensiun routes
	pegawai.Get("/pensiun", pegawaiFullHandler.GetPegawaiPensiun)
	pegawai.Put("/:id/status", pegawaiFullHandler.UpdateStatusPegawai)

	// Pegawai sub-routes with specific paths (must be before /:id)

	pegawai.Get("/:id/status", statusHandler.GetPegawaiWithStatus)

	pegawai.Get("/:id/status-history", statusHandler.GetPegawaiStatusHistory)

	pegawai.Post("/:id/status", statusHandler.ChangePegawaiStatus)

	pegawai.Get("/:id/riwayat-golongan", riwayatGolonganHandler.GetByPegawaiID)

	pegawai.Post("/:id/riwayat-golongan", riwayatGolonganHandler.Create)

	pegawai.Get("/:id/riwayat-jabatan", riwayatJabatanHandler.GetByPegawaiID)

	pegawai.Post("/:id/riwayat-jabatan", riwayatJabatanHandler.Create)

	pegawai.Get("/:id/riwayat-pendidikan", riwayatPendidikanHandler.GetByPegawaiID)

	pegawai.Post("/:id/riwayat-pendidikan", riwayatPendidikanHandler.Create)

	pegawai.Get("/:id/riwayat-diklat", riwayatDiklatHandler.GetByPegawaiID)

	pegawai.Post("/:id/riwayat-diklat", riwayatDiklatHandler.Create)

	pegawai.Get("/:id/riwayat-riset", riwayatRisetHandler.GetByPegawaiID)

	pegawai.Post("/:id/riwayat-riset", riwayatRisetHandler.Create)

	pegawai.Get("/:id/riwayat-penghargaan", riwayatPenghargaanHandler.GetByPegawaiID)

	pegawai.Post("/:id/riwayat-penghargaan", riwayatPenghargaanHandler.Create)

	pegawai.Get("/:id/riwayat-kgb", riwayatKGBHandler.GetByPegawaiID)

	pegawai.Post("/:id/riwayat-kgb", riwayatKGBHandler.Create)

	pegawai.Get("/:id/arsip-digital", arsipDigitalHandler.GetByPegawaiID)

	pegawai.Post("/:id/arsip-digital", arsipDigitalHandler.Create)

	pegawai.Get("/:id/nilai-ppkp", ppkpHandler.GetPPKPByPegawaiID)

	pegawai.Post("/:id/nilai-ppkp", ppkpHandler.CreatePPKP)

	// Generic pegawai routes (must be after specific sub-routes)

	pegawai.Get("/:id", pegawaiFullHandler.GetPegawaiFull)

	pegawai.Put("/:id", pegawaiFullHandler.UpdatePegawaiFull)

	pegawai.Delete("/:id", pegawaiFullHandler.DeletePegawaiFull)

	pegawai.Post("/:id/reset-password", pegawaiFullHandler.ResetPassword)

	// Riwayat Golongan routes (protected) - standalone routes

	riwayatGolongan := protected.Group("/riwayat-golongan")

	riwayatGolongan.Get("/:id", riwayatGolonganHandler.GetByID)

	riwayatGolongan.Put("/:id", riwayatGolonganHandler.Update)

	riwayatGolongan.Delete("/:id", riwayatGolonganHandler.Delete)

	// User Riwayat Golongan routes (protected) - standalone routes for user operations

	userRiwayatGolongan := protected.Group("/user-riwayat-golongan")

	userRiwayatGolongan.Put("/:id", userRiwayatGolonganHandler.Update)

	userRiwayatGolongan.Delete("/:id", userRiwayatGolonganHandler.Delete)

	// Riwayat Golongan Approval routes (admin only)
	riwayatGolonganApproval := protected.Group("/approval/riwayat-golongan")
	riwayatGolonganApproval.Use(utils.RoleMiddleware("admin"))

	riwayatGolonganApproval.Get("/", riwayatGolonganApprovalHandler.GetPending)

	riwayatGolonganApproval.Post("/:id/approve", riwayatGolonganApprovalHandler.Approve)

	riwayatGolonganApproval.Post("/:id/reject", riwayatGolonganApprovalHandler.Reject)

	riwayatGolonganApproval.Post("/:id/notification", riwayatGolonganApprovalHandler.SendNotification)

	// Riwayat Jabatan Approval routes (admin only)
	riwayatJabatanApproval := protected.Group("/approval/riwayat-jabatan")
	riwayatJabatanApproval.Use(utils.RoleMiddleware("admin"))

	riwayatJabatanApproval.Get("/", riwayatJabatanApprovalHandler.GetPending)

	riwayatJabatanApproval.Post("/:id/approve", riwayatJabatanApprovalHandler.Approve)

	riwayatJabatanApproval.Post("/:id/reject", riwayatJabatanApprovalHandler.Reject)

	riwayatJabatanApproval.Post("/:id/notification", riwayatJabatanApprovalHandler.SendNotification)

	// Riwayat Pendidikan Approval routes (admin only)
	riwayatPendidikanApproval := protected.Group("/approval/riwayat-pendidikan")
	riwayatPendidikanApproval.Use(utils.RoleMiddleware("admin"))

	riwayatPendidikanApproval.Get("/", riwayatPendidikanApprovalHandler.GetPending)

	riwayatPendidikanApproval.Post("/:id/approve", riwayatPendidikanApprovalHandler.Approve)

	riwayatPendidikanApproval.Post("/:id/reject", riwayatPendidikanApprovalHandler.Reject)

	riwayatPendidikanApproval.Post("/:id/notification", riwayatPendidikanApprovalHandler.SendNotification)

	// Riwayat Diklat Approval routes (admin only)
	riwayatDiklatApproval := protected.Group("/approval/riwayat-diklat")
	riwayatDiklatApproval.Use(utils.RoleMiddleware("admin"))

	riwayatDiklatApproval.Get("/", riwayatDiklatApprovalHandler.GetPending)

	riwayatDiklatApproval.Post("/:id/approve", riwayatDiklatApprovalHandler.Approve)

	riwayatDiklatApproval.Post("/:id/reject", riwayatDiklatApprovalHandler.Reject)

	riwayatDiklatApproval.Post("/:id/notification", riwayatDiklatApprovalHandler.SendNotification)

	// Riwayat Riset Approval routes (protected)

	riwayatRisetApproval := protected.Group("/approval/riwayat-riset")

	riwayatRisetApproval.Use(utils.RoleMiddleware("admin"))

	riwayatRisetApproval.Get("/", riwayatRisetApprovalHandler.GetPending)

	riwayatRisetApproval.Post("/:id/approve", riwayatRisetApprovalHandler.Approve)

	riwayatRisetApproval.Post("/:id/reject", riwayatRisetApprovalHandler.Reject)

	riwayatRisetApproval.Post("/:id/notification", riwayatRisetApprovalHandler.SendNotification)

	// Riwayat Penghargaan Approval routes (protected)

	riwayatPenghargaanApproval := protected.Group("/approval/riwayat-penghargaan")

	riwayatPenghargaanApproval.Use(utils.RoleMiddleware("admin"))

	riwayatPenghargaanApproval.Get("/", riwayatPenghargaanApprovalHandler.GetPending)

	riwayatPenghargaanApproval.Post("/:id/approve", riwayatPenghargaanApprovalHandler.Approve)

	riwayatPenghargaanApproval.Post("/:id/reject", riwayatPenghargaanApprovalHandler.Reject)

	riwayatPenghargaanApproval.Post("/:id/notification", riwayatPenghargaanApprovalHandler.SendNotification)

	// Riwayat KGB Approval routes (protected)

	riwayatKGBApproval := protected.Group("/approval/riwayat-kgb")

	riwayatKGBApproval.Use(utils.RoleMiddleware("admin"))

	riwayatKGBApproval.Get("/", riwayatKGBApprovalHandler.GetPending)

	riwayatKGBApproval.Post("/:id/approve", riwayatKGBApprovalHandler.Approve)

	riwayatKGBApproval.Post("/:id/reject", riwayatKGBApprovalHandler.Reject)

	riwayatKGBApproval.Post("/:id/notification", riwayatKGBApprovalHandler.SendNotification)

	// Arsip Digital Approval routes (protected)

	arsipDigitalApproval := protected.Group("/approval/arsip")

	arsipDigitalApproval.Use(utils.RoleMiddleware("admin"))

	arsipDigitalApproval.Get("/", arsipDigitalApprovalHandler.GetPending)

	arsipDigitalApproval.Post("/:id/approve", arsipDigitalApprovalHandler.Approve)

	arsipDigitalApproval.Post("/:id/reject", arsipDigitalApprovalHandler.Reject)

	arsipDigitalApproval.Post("/:id/notification", arsipDigitalApprovalHandler.SendNotification)

	// Riwayat Jabatan routes (protected) - standalone routes

	riwayatJabatan := protected.Group("/riwayat-jabatan")

	riwayatJabatan.Get("/:id", riwayatJabatanHandler.GetByID)

	riwayatJabatan.Put("/:id", riwayatJabatanHandler.Update)

	riwayatJabatan.Delete("/:id", riwayatJabatanHandler.Delete)

	// User Riwayat Jabatan routes (protected) - standalone routes for user operations

	userRiwayatJabatan := protected.Group("/user-riwayat-jabatan")

	userRiwayatJabatan.Put("/:id", userRiwayatJabatanHandler.Update)

	userRiwayatJabatan.Delete("/:id", userRiwayatJabatanHandler.Delete)

	// Riwayat Pendidikan routes (protected) - standalone routes

	riwayatPendidikan := protected.Group("/riwayat-pendidikan")

	riwayatPendidikan.Get("/:id", riwayatPendidikanHandler.GetByID)

	riwayatPendidikan.Put("/:id", riwayatPendidikanHandler.Update)

	riwayatPendidikan.Delete("/:id", riwayatPendidikanHandler.Delete)

	// User Riwayat Pendidikan routes (protected) - standalone routes for user operations

	userRiwayatPendidikan := protected.Group("/user-riwayat-pendidikan")

	userRiwayatPendidikan.Put("/:id", userRiwayatPendidikanHandler.Update)

	userRiwayatPendidikan.Delete("/:id", userRiwayatPendidikanHandler.Delete)

	// Riwayat Diklat routes (protected) - standalone routes

	riwayatDiklat := protected.Group("/riwayat-diklat")

	riwayatDiklat.Get("/:id", riwayatDiklatHandler.GetByID)

	riwayatDiklat.Put("/:id", riwayatDiklatHandler.Update)

	riwayatDiklat.Delete("/:id", riwayatDiklatHandler.Delete)

	// User Riwayat Diklat routes (protected) - standalone routes for user operations

	userRiwayatDiklat := protected.Group("/user-riwayat-diklat")

	userRiwayatDiklat.Put("/:id", userRiwayatDiklatHandler.Update)

	userRiwayatDiklat.Delete("/:id", userRiwayatDiklatHandler.Delete)

	// Riwayat Riset routes (protected) - standalone routes

	riwayatRiset := protected.Group("/riwayat-riset")

	riwayatRiset.Get("/:id", riwayatRisetHandler.GetByID)

	riwayatRiset.Put("/:id", riwayatRisetHandler.Update)

	riwayatRiset.Delete("/:id", riwayatRisetHandler.Delete)

	// User Riwayat Riset routes (protected) - standalone routes for user operations

	userRiwayatRiset := protected.Group("/user-riwayat-riset")

	userRiwayatRiset.Put("/:id", userRiwayatRisetHandler.Update)

	userRiwayatRiset.Delete("/:id", userRiwayatRisetHandler.Delete)

	// User Riwayat Penghargaan routes (protected) - standalone routes for user operations

	userRiwayatPenghargaan := protected.Group("/user-riwayat-penghargaan")

	userRiwayatPenghargaan.Put("/:id", userRiwayatPenghargaanHandler.Update)

	userRiwayatPenghargaan.Delete("/:id", userRiwayatPenghargaanHandler.Delete)

	// Riwayat Penghargaan routes (protected) - standalone routes

	riwayatPenghargaan := protected.Group("/riwayat-penghargaan")

	riwayatPenghargaan.Get("/:id", riwayatPenghargaanHandler.GetByID)

	riwayatPenghargaan.Put("/:id", riwayatPenghargaanHandler.Update)

	riwayatPenghargaan.Delete("/:id", riwayatPenghargaanHandler.Delete)

	// Riwayat KGB routes (protected) - standalone routes

	riwayatKGB := protected.Group("/riwayat-kgb")

	riwayatKGB.Get("/:id", riwayatKGBHandler.GetByID)

	riwayatKGB.Put("/:id", riwayatKGBHandler.Update)

	riwayatKGB.Delete("/:id", riwayatKGBHandler.Delete)

	// Arsip Digital routes (protected) - standalone routes

	arsipDigital := protected.Group("/arsip-digital")

	arsipDigital.Get("/:id", arsipDigitalHandler.GetByID)

	arsipDigital.Post("/", arsipDigitalHandler.Create)

	arsipDigital.Put("/:id", arsipDigitalHandler.Update)

	arsipDigital.Delete("/:id", arsipDigitalHandler.Delete)

	// PPKP routes (protected)

	ppkp := protected.Group("/nilai-ppkp")

	ppkp.Get("/", ppkpHandler.GetAllPegawaiForPPKP)

	ppkp.Get("/:id", ppkpHandler.GetPPKPByID)

	ppkp.Put("/:id", ppkpHandler.UpdatePPKP)

	ppkp.Delete("/:id", ppkpHandler.DeletePPKP)

	// Indisipliner routes (admin only)
	indisipliner := protected.Group("/input-indisipliner")
	indisipliner.Use(utils.RoleMiddleware("admin"))

	indisipliner.Get("/", indisiplinerHandler.GetAllIndisipliner)

	indisipliner.Get("/search-pegawai", indisiplinerHandler.SearchPegawai)

	indisipliner.Get("/:id", indisiplinerHandler.GetIndisiplinerByID)

	indisipliner.Post("/", indisiplinerHandler.CreateIndisipliner)

	indisipliner.Put("/:id", indisiplinerHandler.UpdateIndisipliner)

	indisipliner.Delete("/:id", indisiplinerHandler.DeleteIndisipliner)

	// Cuti routes (admin only)
	cuti := protected.Group("/input-cuti")
	cuti.Use(utils.RoleMiddleware("admin"))

	cuti.Get("/", cutiHandler.GetAllCuti)

	cuti.Get("/jenis-cuti", cutiHandler.GetAllJenisCuti)

	cuti.Get("/pegawai", cutiHandler.GetAllPegawaiForCuti)

	cuti.Get("/pegawai/search", cutiHandler.SearchPegawai)

	cuti.Get("/:id", cutiHandler.GetCutiByID)

	cuti.Post("/", cutiHandler.CreateCuti)

	cuti.Put("/:id", cutiHandler.UpdateCuti)

	cuti.Delete("/:id", cutiHandler.DeleteCuti)

	// Jenis Arsip routes (protected)

	jenisArsip := protected.Group("/jenis-arsip")

	jenisArsip.Get("/", arsipDigitalHandler.GetAllJenisArsip)

	jenisArsip.Get("/:id", arsipDigitalHandler.GetJenisArsipByID)

	// Upload routes (protected)

	protected.Post("/upload", uploadHandler.UploadFile)
	protected.Get("/files/:filename", uploadHandler.GetFile)

	// Organisasi routes (admin only)
	organisasi := protected.Group("/admin/organisasi")
	organisasi.Use(utils.RoleMiddleware("admin"))

	organisasi.Get("/", organisasiHandler.GetAllOrganisasi)

	organisasi.Get("/:id", organisasiHandler.GetOrganisasiByID)

	organisasi.Post("/", organisasiHandler.CreateOrganisasi)

	organisasi.Put("/:id", organisasiHandler.UpdateOrganisasi)

	organisasi.Delete("/:id", organisasiHandler.DeleteOrganisasi)

	organisasi.Post("/check-kode", organisasiHandler.CheckKodeOrg)

	// Pengumuman routes (admin only)
	pengumuman := protected.Group("/admin/pengumuman")
	pengumuman.Use(utils.RoleMiddleware("admin"))

	pengumuman.Get("/", pengumumanHandler.GetAllPengumuman)

	pengumuman.Get("/search", pengumumanHandler.SearchPengumuman)

	pengumuman.Get("/:id", pengumumanHandler.GetPengumumanByID)

	pengumuman.Post("/", pengumumanHandler.CreatePengumuman)

	pengumuman.Put("/:id", pengumumanHandler.UpdatePengumuman)

	pengumuman.Delete("/:id", pengumumanHandler.DeletePengumuman)

	// Peraturan routes for users (read-only, authenticated users) - MUST be before admin group
	protected.Get("/peraturan", peraturanUserHandler.GetAllPeraturan)
	protected.Get("/peraturan/:id", peraturanUserHandler.GetPeraturanByID)

	// Peraturan routes (admin only)
	peraturan := protected.Group("/admin/peraturan")
	peraturan.Use(utils.RoleMiddleware("admin"))

	peraturan.Get("/", peraturanHandler.GetAllPeraturan)

	peraturan.Get("/:id", peraturanHandler.GetPeraturanByID)

	peraturan.Post("/", peraturanHandler.CreatePeraturan)

	peraturan.Put("/:id", peraturanHandler.UpdatePeraturan)

	peraturan.Delete("/:id", peraturanHandler.DeletePeraturan)

	// Rekap Nilai routes (admin only)
	rekapNilai := protected.Group("/rekap-nilai")
	rekapNilai.Use(utils.RoleMiddleware("admin"))

	rekapNilai.Get("/", rekapNilaiHandler.GetRekapNilai)

	// Daftar Urut Kepangkatan routes (admin only)
	daftarUrutKepangkatan := protected.Group("/laporan")
	daftarUrutKepangkatan.Use(utils.RoleMiddleware("admin"))

	daftarUrutKepangkatan.Get("/daftar-urut-kepangkatan", daftarUrutKepangkatanHandler.GetAllDaftarUrutKepangkatan)
	daftarUrutKepangkatan.Get("/kenaikan-pangkat", kenaikanPangkatHandler.GetAllKenaikanPangkat)
	daftarUrutKepangkatan.Get("/kenaikan-pangkat/export", kenaikanPangkatHandler.ExportKenaikanPangkat)

	// Rate limiting for notifikasi endpoints (100 requests per minute)
	notifikasiRateLimit := limiter.New(limiter.Config{
		Max:        100,
		Expiration: 1 * time.Minute,
		KeyGenerator: func(c *fiber.Ctx) string {
			return c.IP() // Limit by IP address
		},
		LimitReached: func(c *fiber.Ctx) error {
			return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
				"success": false,
				"message": "Too many requests, please try again later",
				"error":   "Rate limit exceeded",
			})
		},
	})

	// Notifikasi routes (admin only)
	notifikasi := protected.Group("/notifikasi")
	notifikasi.Use(utils.RoleMiddleware("admin"))
	notifikasi.Use(notifikasiRateLimit)

	notifikasi.Get("/", notifikasiHandler.GetAllNotifications)
	notifikasi.Get("/:id", notifikasiHandler.GetNotificationByID)
	notifikasi.Post("/", notifikasiHandler.CreateNotification)
	notifikasi.Put("/:id/read", notifikasiHandler.MarkAsRead)

	// User Notifikasi routes (for authenticated users) with more restrictive rate limit
	userNotifikasiRateLimit := limiter.New(limiter.Config{
		Max:        200, // Higher limit for user notifications (more frequent access)
		Expiration: 1 * time.Minute,
		KeyGenerator: func(c *fiber.Ctx) string {
			return c.IP() // Limit by IP address
		},
		LimitReached: func(c *fiber.Ctx) error {
			return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
				"success": false,
				"message": "Too many requests, please try again later",
				"error":   "Rate limit exceeded",
			})
		},
	})

	userNotifikasi := protected.Group("/user-notifikasi")
	userNotifikasi.Use(userNotifikasiRateLimit)

	userNotifikasi.Get("/", userNotifikasiHandler.GetNotifications)
	userNotifikasi.Get("/unread-count", userNotifikasiHandler.GetUnreadCount)
	userNotifikasi.Get("/:id", userNotifikasiHandler.GetNotificationByID)
	userNotifikasi.Put("/:id/read", userNotifikasiHandler.MarkAsRead)
	userNotifikasi.Put("/mark-all-read", userNotifikasiHandler.MarkAllAsRead)

}
