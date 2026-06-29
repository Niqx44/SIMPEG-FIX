package repositories

import (
	"database/sql"
	"fmt"
	"log"
	"simpeg-backend/models"
	"time"
)

type PeraturanRepository struct {
	DB *sql.DB
}

func NewPeraturanRepository(db *sql.DB) *PeraturanRepository {
	return &PeraturanRepository{DB: db}
}

func (r *PeraturanRepository) GetAllPeraturan() ([]models.Peraturan, error) {
	query := `
		SELECT id, judul, peraturan, file, created_at, updated_at
		FROM simpeg.t_peraturan
		WHERE deleted_at IS NULL
		ORDER BY created_at DESC
	`

	rows, err := r.DB.Query(query)
	if err != nil {
		log.Printf("Error getting all peraturan: %v", err)
		return nil, err
	}
	defer rows.Close()

	var peraturanList []models.Peraturan
	for rows.Next() {
		var peraturan models.Peraturan
		err := rows.Scan(
			&peraturan.ID,
			&peraturan.Judul,
			&peraturan.Peraturan,
			&peraturan.File,
			&peraturan.CreatedAt,
			&peraturan.UpdatedAt,
		)
		if err != nil {
			log.Printf("Error scanning peraturan row: %v", err)
			return nil, err
		}
		peraturanList = append(peraturanList, peraturan)
	}

	if err = rows.Err(); err != nil {
		log.Printf("Error iterating peraturan rows: %v", err)
		return nil, err
	}

	return peraturanList, nil
}

func (r *PeraturanRepository) GetPeraturanByID(id int) (*models.Peraturan, error) {
	query := `
		SELECT id, judul, peraturan, file, created_at, updated_at
		FROM simpeg.t_peraturan
		WHERE id = $1 AND deleted_at IS NULL
	`

	var peraturan models.Peraturan
	err := r.DB.QueryRow(query, id).Scan(
		&peraturan.ID,
		&peraturan.Judul,
		&peraturan.Peraturan,
		&peraturan.File,
		&peraturan.CreatedAt,
		&peraturan.UpdatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("peraturan with id %d not found", id)
		}
		log.Printf("Error getting peraturan by id %d: %v", id, err)
		return nil, err
	}

	return &peraturan, nil
}

func (r *PeraturanRepository) CreatePeraturan(req models.CreatePeraturanRequest) (*models.Peraturan, error) {
	query := `
		INSERT INTO simpeg.t_peraturan (judul, peraturan, file, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, judul, peraturan, file, created_at, updated_at
	`

	now := time.Now()
	var peraturan models.Peraturan
	err := r.DB.QueryRow(query,
		req.Judul,
		req.Peraturan,
		req.File,
		now,
		now,
	).Scan(
		&peraturan.ID,
		&peraturan.Judul,
		&peraturan.Peraturan,
		&peraturan.File,
		&peraturan.CreatedAt,
		&peraturan.UpdatedAt,
	)

	if err != nil {
		log.Printf("Error creating peraturan: %v", err)
		return nil, err
	}

	return &peraturan, nil
}

func (r *PeraturanRepository) UpdatePeraturan(id int, req models.UpdatePeraturanRequest) (*models.Peraturan, error) {
	query := `
		UPDATE simpeg.t_peraturan 
		SET judul = $1, peraturan = $2, file = $3, updated_at = $4
		WHERE id = $5 AND deleted_at IS NULL
		RETURNING id, judul, peraturan, file, created_at, updated_at
	`

	now := time.Now()
	var peraturan models.Peraturan
	err := r.DB.QueryRow(query,
		req.Judul,
		req.Peraturan,
		req.File,
		now,
		id,
	).Scan(
		&peraturan.ID,
		&peraturan.Judul,
		&peraturan.Peraturan,
		&peraturan.File,
		&peraturan.CreatedAt,
		&peraturan.UpdatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("peraturan with id %d not found", id)
		}
		log.Printf("Error updating peraturan: %v", err)
		return nil, err
	}

	return &peraturan, nil
}

func (r *PeraturanRepository) DeletePeraturan(id int) error {
	query := `
		UPDATE simpeg.t_peraturan 
		SET deleted_at = $1
		WHERE id = $2 AND deleted_at IS NULL
	`

	result, err := r.DB.Exec(query, time.Now(), id)
	if err != nil {
		log.Printf("Error deleting peraturan: %v", err)
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		log.Printf("Error getting rows affected: %v", err)
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf("peraturan with id %d not found", id)
	}

	return nil
}
