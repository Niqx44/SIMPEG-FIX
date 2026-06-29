package repositories

import (
	"database/sql"
	"fmt"
	"time"

	"simpeg-backend/models"
)

type IndisiplinerRepository struct {
	DB *sql.DB
}

func NewIndisiplinerRepository(db *sql.DB) *IndisiplinerRepository {
	return &IndisiplinerRepository{DB: db}
}

func (r *IndisiplinerRepository) GetAllIndisipliner() ([]models.IndisiplinerWithPegawai, error) {
	query := `
		SELECT 
			i.id_indisipliner,
			i.id_pegawai,
			p.nip,
			p.nama,
			i.judul,
			i.deskripsi,
			TO_CHAR(i.tanggal, 'YYYY-MM-DD') as tanggal,
			i.file,
			TO_CHAR(i.c_date, 'YYYY-MM-DD HH24:MI:SS') as c_date,
			TO_CHAR(i.u_date, 'YYYY-MM-DD HH24:MI:SS') as u_date
		FROM simpeg.t_indisipliner i
		JOIN simpeg.t_pegawai p ON i.id_pegawai = p.id_pegawai
		ORDER BY i.u_date DESC
	`

	rows, err := r.DB.Query(query)
	if err != nil {
		return nil, fmt.Errorf("failed to query indisipliner: %w", err)
	}
	defer rows.Close()

	var indisipliners []models.IndisiplinerWithPegawai
	for rows.Next() {
		var indisipliner models.IndisiplinerWithPegawai
		err := rows.Scan(
			&indisipliner.IDIndisipliner,
			&indisipliner.IDPegawai,
			&indisipliner.NIP,
			&indisipliner.Nama,
			&indisipliner.Judul,
			&indisipliner.Deskripsi,
			&indisipliner.Tanggal,
			&indisipliner.File,
			&indisipliner.CDate,
			&indisipliner.UDate,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan indisipliner row: %w", err)
		}
		indisipliners = append(indisipliners, indisipliner)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating indisipliner rows: %w", err)
	}

	return indisipliners, nil
}

func (r *IndisiplinerRepository) GetIndisiplinerByID(id int) (*models.IndisiplinerWithPegawai, error) {
	query := `
		SELECT 
			i.id_indisipliner,
			i.id_pegawai,
			p.nip,
			p.nama,
			i.judul,
			i.deskripsi,
			TO_CHAR(i.tanggal, 'YYYY-MM-DD') as tanggal,
			i.file,
			TO_CHAR(i.c_date, 'YYYY-MM-DD HH24:MI:SS') as c_date,
			TO_CHAR(i.u_date, 'YYYY-MM-DD HH24:MI:SS') as u_date
		FROM simpeg.t_indisipliner i
		JOIN simpeg.t_pegawai p ON i.id_pegawai = p.id_pegawai
		WHERE i.id_indisipliner = $1
	`

	var indisipliner models.IndisiplinerWithPegawai
	err := r.DB.QueryRow(query, id).Scan(
		&indisipliner.IDIndisipliner,
		&indisipliner.IDPegawai,
		&indisipliner.NIP,
		&indisipliner.Nama,
		&indisipliner.Judul,
		&indisipliner.Deskripsi,
		&indisipliner.Tanggal,
		&indisipliner.File,
		&indisipliner.CDate,
		&indisipliner.UDate,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("indisipliner not found")
		}
		return nil, fmt.Errorf("failed to get indisipliner: %w", err)
	}

	return &indisipliner, nil
}

func (r *IndisiplinerRepository) SearchPegawaiByNIP(search string) ([]models.PegawaiForIndisipliner, error) {
	query := `
		SELECT 
			id_pegawai,
			nip,
			nama
		FROM simpeg.t_pegawai
		WHERE nip ILIKE $1 OR nama ILIKE $1
		ORDER BY nip, nama
		LIMIT 50
	`

	searchPattern := "%" + search + "%"
	rows, err := r.DB.Query(query, searchPattern)
	if err != nil {
		return nil, fmt.Errorf("failed to search pegawai: %w", err)
	}
	defer rows.Close()

	var pegawais []models.PegawaiForIndisipliner
	for rows.Next() {
		var pegawai models.PegawaiForIndisipliner
		err := rows.Scan(
			&pegawai.IDPegawai,
			&pegawai.NIP,
			&pegawai.Nama,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan pegawai row: %w", err)
		}
		pegawais = append(pegawais, pegawai)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating pegawai rows: %w", err)
	}

	return pegawais, nil
}

func (r *IndisiplinerRepository) CreateIndisipliner(req *models.CreateIndisiplinerRequest) (*models.Indisipliner, error) {
	query := `
		INSERT INTO simpeg.t_indisipliner (id_pegawai, judul, deskripsi, tanggal, file, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id_indisipliner, id_pegawai, judul, deskripsi, tanggal, file, c_date, u_date
	`

	now := time.Now()
	var indisipliner models.Indisipliner
	err := r.DB.QueryRow(query,
		req.IDPegawai,
		req.Judul,
		req.Deskripsi,
		req.Tanggal,
		req.File,
		now,
		now,
	).Scan(
		&indisipliner.IDIndisipliner,
		&indisipliner.IDPegawai,
		&indisipliner.Judul,
		&indisipliner.Deskripsi,
		&indisipliner.Tanggal,
		&indisipliner.File,
		&indisipliner.CDate,
		&indisipliner.UDate,
	)

	if err != nil {
		return nil, fmt.Errorf("failed to create indisipliner: %w", err)
	}

	return &indisipliner, nil
}

func (r *IndisiplinerRepository) UpdateIndisipliner(id int, req *models.UpdateIndisiplinerRequest) (*models.Indisipliner, error) {
	query := `
		UPDATE simpeg.t_indisipliner 
		SET id_pegawai = $1, judul = $2, deskripsi = $3, tanggal = $4, file = $5, u_date = $6
		WHERE id_indisipliner = $7
		RETURNING id_indisipliner, id_pegawai, judul, deskripsi, tanggal, file, c_date, u_date
	`

	now := time.Now()
	var indisipliner models.Indisipliner
	err := r.DB.QueryRow(query,
		req.IDPegawai,
		req.Judul,
		req.Deskripsi,
		req.Tanggal,
		req.File,
		now,
		id,
	).Scan(
		&indisipliner.IDIndisipliner,
		&indisipliner.IDPegawai,
		&indisipliner.Judul,
		&indisipliner.Deskripsi,
		&indisipliner.Tanggal,
		&indisipliner.File,
		&indisipliner.CDate,
		&indisipliner.UDate,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("indisipliner not found")
		}
		return nil, fmt.Errorf("failed to update indisipliner: %w", err)
	}

	return &indisipliner, nil
}

func (r *IndisiplinerRepository) DeleteIndisipliner(id int) error {
	query := `DELETE FROM simpeg.t_indisipliner WHERE id_indisipliner = $1`

	result, err := r.DB.Exec(query, id)
	if err != nil {
		return fmt.Errorf("failed to delete indisipliner: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("indisipliner not found")
	}

	return nil
}

func (r *IndisiplinerRepository) CheckIndisiplinerExists(id int) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM simpeg.t_indisipliner WHERE id_indisipliner = $1)`

	var exists bool
	err := r.DB.QueryRow(query, id).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("failed to check indisipliner existence: %w", err)
	}

	return exists, nil
}
