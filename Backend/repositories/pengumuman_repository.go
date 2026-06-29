package repositories

import (
	"database/sql"
	"fmt"
	"log"
	"simpeg-backend/models"
	"strings"
	"time"
)

type PengumumanRepository struct {
	db *sql.DB
}

func NewPengumumanRepository(db *sql.DB) *PengumumanRepository {
	return &PengumumanRepository{db: db}
}

// GetAllPengumuman retrieves all pengumuman records
func (r *PengumumanRepository) GetAllPengumuman() ([]models.Pengumuman, error) {
	query := `
		SELECT id, judul, isi, kategori, tanggal, penting, is_show, file, 
		       created_at, updated_at, deleted_at
		FROM simpeg.t_pengumuman 
		WHERE deleted_at IS NULL 
		ORDER BY created_at DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		log.Printf("Error querying pengumuman: %v", err)
		return nil, fmt.Errorf("failed to query pengumuman: %w", err)
	}
	defer rows.Close()

	var pengumumanList []models.Pengumuman
	for rows.Next() {
		var pengumuman models.Pengumuman
		err := rows.Scan(
			&pengumuman.ID,
			&pengumuman.Judul,
			&pengumuman.Isi,
			&pengumuman.Kategori,
			&pengumuman.Tanggal,
			&pengumuman.Penting,
			&pengumuman.IsShow,
			&pengumuman.File,
			&pengumuman.CreatedAt,
			&pengumuman.UpdatedAt,
			&pengumuman.DeletedAt,
		)
		if err != nil {
			log.Printf("Error scanning pengumuman row: %v", err)
			return nil, fmt.Errorf("failed to scan pengumuman row: %w", err)
		}
		pengumumanList = append(pengumumanList, pengumuman)
	}

	if err = rows.Err(); err != nil {
		log.Printf("Error iterating pengumuman rows: %v", err)
		return nil, fmt.Errorf("error iterating pengumuman rows: %w", err)
	}

	return pengumumanList, nil
}

// GetPengumumanByID retrieves a single pengumuman by ID
func (r *PengumumanRepository) GetPengumumanByID(id int64) (*models.Pengumuman, error) {
	query := `
		SELECT id, judul, isi, kategori, tanggal, penting, is_show, file, 
		       created_at, updated_at, deleted_at
		FROM simpeg.t_pengumuman 
		WHERE id = $1 AND deleted_at IS NULL
	`

	var pengumuman models.Pengumuman
	err := r.db.QueryRow(query, id).Scan(
		&pengumuman.ID,
		&pengumuman.Judul,
		&pengumuman.Isi,
		&pengumuman.Kategori,
		&pengumuman.Tanggal,
		&pengumuman.Penting,
		&pengumuman.IsShow,
		&pengumuman.File,
		&pengumuman.CreatedAt,
		&pengumuman.UpdatedAt,
		&pengumuman.DeletedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("pengumuman not found")
		}
		log.Printf("Error querying pengumuman by ID %d: %v", id, err)
		return nil, fmt.Errorf("failed to query pengumuman: %w", err)
	}

	return &pengumuman, nil
}

// CreatePengumuman creates a new pengumuman record
func (r *PengumumanRepository) CreatePengumuman(pengumuman *models.CreatePengumumanRequest) (*models.Pengumuman, error) {
	query := `
		INSERT INTO simpeg.t_pengumuman (judul, isi, kategori, tanggal, penting, is_show, file, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id, created_at, updated_at
	`

	now := time.Now()
	var newPengumuman models.Pengumuman

	err := r.db.QueryRow(query,
		pengumuman.Judul,
		pengumuman.Isi,
		pengumuman.Kategori,
		pengumuman.Tanggal,
		pengumuman.Penting,
		pengumuman.IsShow, // This should be boolean, not null
		pengumuman.File,
		now,
		now,
	).Scan(&newPengumuman.ID, &newPengumuman.CreatedAt, &newPengumuman.UpdatedAt)

	if err != nil {
		log.Printf("Error creating pengumuman: %v", err)
		return nil, fmt.Errorf("failed to create pengumuman: %w", err)
	}

	// Set the other fields
	newPengumuman.Judul = pengumuman.Judul
	newPengumuman.Isi = pengumuman.Isi
	newPengumuman.Kategori = pengumuman.Kategori
	newPengumuman.Tanggal = pengumuman.Tanggal
	newPengumuman.Penting = pengumuman.Penting
	newPengumuman.IsShow = pengumuman.IsShow
	newPengumuman.File = pengumuman.File

	return &newPengumuman, nil
}

// UpdatePengumuman updates an existing pengumuman record
func (r *PengumumanRepository) UpdatePengumuman(id int64, pengumuman *models.UpdatePengumumanRequest) (*models.Pengumuman, error) {
	// Check if pengumuman exists first
	existing, err := r.GetPengumumanByID(id)
	if err != nil {
		return nil, err
	}

	query := `
		UPDATE simpeg.t_pengumuman 
		SET judul = $1, isi = $2, kategori = $3, tanggal = $4, penting = $5, is_show = $6, file = $7, updated_at = $8
		WHERE id = $9 AND deleted_at IS NULL
		RETURNING updated_at
	`

	now := time.Now()
	var updatedAt time.Time

	err = r.db.QueryRow(query,
		pengumuman.Judul,
		pengumuman.Isi,
		pengumuman.Kategori,
		pengumuman.Tanggal,
		pengumuman.Penting,
		pengumuman.IsShow,
		pengumuman.File,
		now,
		id,
	).Scan(&updatedAt)

	if err != nil {
		log.Printf("Error updating pengumuman ID %d: %v", id, err)
		return nil, fmt.Errorf("failed to update pengumuman: %w", err)
	}

	// Return updated pengumuman
	updatedPengumuman := *existing
	updatedPengumuman.Judul = pengumuman.Judul
	updatedPengumuman.Isi = pengumuman.Isi
	updatedPengumuman.Kategori = pengumuman.Kategori
	updatedPengumuman.Tanggal = pengumuman.Tanggal
	updatedPengumuman.Penting = pengumuman.Penting
	updatedPengumuman.IsShow = pengumuman.IsShow
	updatedPengumuman.File = pengumuman.File
	updatedPengumuman.UpdatedAt = updatedAt

	return &updatedPengumuman, nil
}

// DeletePengumuman soft deletes a pengumuman record
func (r *PengumumanRepository) DeletePengumuman(id int64) error {
	// Check if pengumuman exists first
	_, err := r.GetPengumumanByID(id)
	if err != nil {
		return err
	}

	query := `
		UPDATE simpeg.t_pengumuman 
		SET deleted_at = $1, updated_at = $2
		WHERE id = $3 AND deleted_at IS NULL
	`

	now := time.Now()
	result, err := r.db.Exec(query, now, now, id)
	if err != nil {
		log.Printf("Error deleting pengumuman ID %d: %v", id, err)
		return fmt.Errorf("failed to delete pengumuman: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to check rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("pengumuman not found or already deleted")
	}

	return nil
}

// GetDashboardPengumuman retrieves pengumuman for dashboard (is_show = true only) with pagination
func (r *PengumumanRepository) GetDashboardPengumuman(page, limit int) ([]models.Pengumuman, error) {
	offset := (page - 1) * limit

	query := `
		SELECT id, judul, isi, kategori, tanggal, penting, is_show, file, 
		       created_at, updated_at, deleted_at
		FROM simpeg.t_pengumuman 
		WHERE deleted_at IS NULL 
		AND is_show = true
		ORDER BY created_at DESC
		LIMIT $1 OFFSET $2
	`

	rows, err := r.db.Query(query, limit, offset)
	if err != nil {
		log.Printf("Error querying dashboard pengumuman: %v", err)
		return nil, fmt.Errorf("failed to query dashboard pengumuman: %w", err)
	}
	defer rows.Close()

	var pengumumanList []models.Pengumuman
	for rows.Next() {
		var pengumuman models.Pengumuman
		err := rows.Scan(
			&pengumuman.ID,
			&pengumuman.Judul,
			&pengumuman.Isi,
			&pengumuman.Kategori,
			&pengumuman.Tanggal,
			&pengumuman.Penting,
			&pengumuman.IsShow,
			&pengumuman.File,
			&pengumuman.CreatedAt,
			&pengumuman.UpdatedAt,
			&pengumuman.DeletedAt,
		)
		if err != nil {
			log.Printf("Error scanning dashboard pengumuman row: %v", err)
			return nil, fmt.Errorf("failed to scan dashboard pengumuman row: %w", err)
		}
		pengumumanList = append(pengumumanList, pengumuman)
	}

	if err = rows.Err(); err != nil {
		log.Printf("Error iterating dashboard pengumuman rows: %v", err)
		return nil, fmt.Errorf("error iterating dashboard pengumuman rows: %w", err)
	}

	return pengumumanList, nil
}

// SearchPengumuman searches pengumuman by keyword
func (r *PengumumanRepository) SearchPengumuman(keyword string) ([]models.Pengumuman, error) {
	if strings.TrimSpace(keyword) == "" {
		return r.GetAllPengumuman()
	}

	query := `
		SELECT id, judul, isi, kategori, tanggal, penting, is_show, file, 
		       created_at, updated_at, deleted_at
		FROM simpeg.t_pengumuman 
		WHERE deleted_at IS NULL 
		AND (LOWER(judul) LIKE LOWER($1) OR 
		     LOWER(isi) LIKE LOWER($1) OR 
		     LOWER(kategori) LIKE LOWER($1))
		ORDER BY created_at DESC
	`

	searchPattern := "%" + strings.ToLower(keyword) + "%"
	rows, err := r.db.Query(query, searchPattern)
	if err != nil {
		log.Printf("Error searching pengumuman: %v", err)
		return nil, fmt.Errorf("failed to search pengumuman: %w", err)
	}
	defer rows.Close()

	var pengumumanList []models.Pengumuman
	for rows.Next() {
		var pengumuman models.Pengumuman
		err := rows.Scan(
			&pengumuman.ID,
			&pengumuman.Judul,
			&pengumuman.Isi,
			&pengumuman.Kategori,
			&pengumuman.Tanggal,
			&pengumuman.Penting,
			&pengumuman.IsShow,
			&pengumuman.File,
			&pengumuman.CreatedAt,
			&pengumuman.UpdatedAt,
			&pengumuman.DeletedAt,
		)
		if err != nil {
			log.Printf("Error scanning pengumuman search result: %v", err)
			return nil, fmt.Errorf("failed to scan pengumuman search result: %w", err)
		}
		pengumumanList = append(pengumumanList, pengumuman)
	}

	if err = rows.Err(); err != nil {
		log.Printf("Error iterating pengumuman search results: %v", err)
		return nil, fmt.Errorf("error iterating pengumuman search results: %w", err)
	}

	return pengumumanList, nil
}
