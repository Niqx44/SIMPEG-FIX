package repositories

import (
	"database/sql"
	"fmt"
	"simpeg-backend/models"
	"strings"
)

type ArsipDigitalRepository struct {
	db *sql.DB
}

func NewArsipDigitalRepository(db *sql.DB) *ArsipDigitalRepository {
	return &ArsipDigitalRepository{db: db}
}

// GetByID retrieves a single arsip digital by ID
func (r *ArsipDigitalRepository) GetByID(id int64) (*models.ArsipDigital, error) {
	query := `
		SELECT 
			ar.id_arsip,
			ar.id_pegawai,
			ar.id_jenis_arsip,
			ar.file,
			ar.c_date,
			ar.u_date,
			ar.id_status,
			ar.deleted_at,
			ar.approved_by,
			ar.approved_at,
			ar.approval_note,
			ja.nama as jenis_arsip_nama,
			s.kode as status_kode,
			s.nama as status_nama
		FROM simpeg.t_arsip ar
		LEFT JOIN simpeg.m_jenis_arsip ja ON ar.id_jenis_arsip = ja.id
		LEFT JOIN simpeg.m_status s ON ar.id_status = s.id
		WHERE ar.id_arsip = $1 AND ar.deleted_at IS NULL
	`

	var arsip models.ArsipDigital
	err := r.db.QueryRow(query, id).Scan(
		&arsip.IDArsip,
		&arsip.IDPegawai,
		&arsip.IDJenisArsip,
		&arsip.File,
		&arsip.CDate,
		&arsip.UDate,
		&arsip.IDStatus,
		&arsip.DeletedAt,
		&arsip.ApprovedBy,
		&arsip.ApprovedAt,
		&arsip.ApprovalNote,
		&arsip.JenisArsipNama,
		&arsip.StatusKode,
		&arsip.StatusNama,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("arsip digital not found")
		}
		return nil, fmt.Errorf("error retrieving arsip digital: %w", err)
	}

	return &arsip, nil
}

// GetByPegawaiID retrieves all arsip digital for a specific pegawai
func (r *ArsipDigitalRepository) GetByPegawaiID(pegawaiID int64) ([]*models.ArsipDigital, error) {
	query := `
		SELECT 
			ar.id_arsip,
			ar.id_pegawai,
			ar.id_jenis_arsip,
			ar.file,
			ar.c_date,
			ar.u_date,
			ar.id_status,
			ar.deleted_at,
			ar.approved_by,
			ar.approved_at,
			ar.approval_note,
			ja.nama as jenis_arsip_nama,
			s.kode as status_kode,
			s.nama as status_nama
		FROM simpeg.t_arsip ar
		LEFT JOIN simpeg.m_jenis_arsip ja ON ar.id_jenis_arsip = ja.id
		LEFT JOIN simpeg.m_status s ON ar.id_status = s.id
		WHERE ar.id_pegawai = $1 AND ar.deleted_at IS NULL
		ORDER BY ar.c_date DESC
	`

	rows, err := r.db.Query(query, pegawaiID)
	if err != nil {
		return nil, fmt.Errorf("error retrieving arsip digital list: %w", err)
	}
	defer rows.Close()

	var arsips []*models.ArsipDigital
	for rows.Next() {
		var arsip models.ArsipDigital
		err := rows.Scan(
			&arsip.IDArsip,
			&arsip.IDPegawai,
			&arsip.IDJenisArsip,
			&arsip.File,
			&arsip.CDate,
			&arsip.UDate,
			&arsip.IDStatus,
			&arsip.DeletedAt,
			&arsip.ApprovedBy,
			&arsip.ApprovedAt,
			&arsip.ApprovalNote,
			&arsip.JenisArsipNama,
			&arsip.StatusKode,
			&arsip.StatusNama,
		)
		if err != nil {
			return nil, fmt.Errorf("error scanning arsip digital row: %w", err)
		}
		arsips = append(arsips, &arsip)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating arsip digital rows: %w", err)
	}

	return arsips, nil
}

// Create creates a new arsip digital
func (r *ArsipDigitalRepository) Create(arsip *models.ArsipDigital) error {
	query := `
		INSERT INTO simpeg.t_arsip (
			id_pegawai, id_jenis_arsip, file, c_date, u_date, id_status, approved_by, approved_at
		) VALUES ($1, $2, COALESCE($3, ''), NOW(), NOW(), $4, $5, NOW())
		RETURNING id_arsip
	`

	err := r.db.QueryRow(
		query,
		arsip.IDPegawai,
		arsip.IDJenisArsip,
		arsip.File,
		arsip.IDStatus,
		arsip.ApprovedBy,
	).Scan(&arsip.IDArsip)

	if err != nil {
		return fmt.Errorf("error creating arsip digital: %w", err)
	}

	return nil
}

// CreateUserArsipDigital creates a new arsip digital for user (pending status)
func (r *ArsipDigitalRepository) CreateUserArsipDigital(arsip *models.ArsipDigital) error {
	query := `
		INSERT INTO simpeg.t_arsip (
			id_pegawai, id_jenis_arsip, file, c_date, u_date, id_status, approved_by, approved_at
		) VALUES ($1, $2, COALESCE($3, ''), NOW(), NOW(), 1, NULL, NULL)
		RETURNING id_arsip
	`

	err := r.db.QueryRow(
		query,
		arsip.IDPegawai,
		arsip.IDJenisArsip,
		arsip.File,
	).Scan(&arsip.IDArsip)

	if err != nil {
		return fmt.Errorf("error creating arsip digital: %w", err)
	}

	return nil
}

// Update updates an existing arsip digital
func (r *ArsipDigitalRepository) Update(id int64, arsip *models.ArsipDigital) error {
	query := `
		UPDATE simpeg.t_arsip 
		SET id_jenis_arsip = $1, file = $2, u_date = NOW()
		WHERE id_arsip = $3 AND deleted_at IS NULL
	`

	result, err := r.db.Exec(query, arsip.IDJenisArsip, arsip.File, id)
	if err != nil {
		return fmt.Errorf("error updating arsip digital: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("error checking rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("arsip digital not found")
	}

	return nil
}

// Delete soft deletes an arsip digital
func (r *ArsipDigitalRepository) Delete(id int64) error {
	query := `
		UPDATE simpeg.t_arsip 
		SET deleted_at = NOW(), u_date = NOW()
		WHERE id_arsip = $1 AND deleted_at IS NULL
	`

	result, err := r.db.Exec(query, id)
	if err != nil {
		return fmt.Errorf("error deleting arsip digital: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("error checking rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("arsip digital not found")
	}

	return nil
}

// GetAllJenisArsip retrieves all jenis arsip
func (r *ArsipDigitalRepository) GetAllJenisArsip() ([]*models.JenisArsip, error) {
	query := `
		SELECT id, nama, created_at, updated_at
		FROM simpeg.m_jenis_arsip
		ORDER BY id
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, fmt.Errorf("error retrieving jenis arsip list: %w", err)
	}
	defer rows.Close()

	var jenisArsipList []*models.JenisArsip
	for rows.Next() {
		var jenisArsip models.JenisArsip
		err := rows.Scan(
			&jenisArsip.ID,
			&jenisArsip.Nama,
			&jenisArsip.CreatedAt,
			&jenisArsip.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("error scanning jenis arsip row: %w", err)
		}
		jenisArsipList = append(jenisArsipList, &jenisArsip)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating jenis arsip rows: %w", err)
	}

	return jenisArsipList, nil
}

// GetJenisArsipByID retrieves a single jenis arsip by ID
func (r *ArsipDigitalRepository) GetJenisArsipByID(id int64) (*models.JenisArsip, error) {
	query := `
		SELECT id, nama, created_at, updated_at
		FROM simpeg.m_jenis_arsip
		WHERE id = $1
	`

	var jenisArsip models.JenisArsip
	err := r.db.QueryRow(query, id).Scan(
		&jenisArsip.ID,
		&jenisArsip.Nama,
		&jenisArsip.CreatedAt,
		&jenisArsip.UpdatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("jenis arsip not found")
		}
		return nil, fmt.Errorf("error retrieving jenis arsip: %w", err)
	}

	return &jenisArsip, nil
}

// GetJenisArsipByIDs retrieves jenis arsip by multiple IDs
func (r *ArsipDigitalRepository) GetJenisArsipByIDs(ids []int64) ([]*models.JenisArsip, error) {
	if len(ids) == 0 {
		return []*models.JenisArsip{}, nil
	}

	// Create placeholders for IN clause
	placeholders := make([]string, len(ids))
	args := make([]interface{}, len(ids))
	for i, id := range ids {
		placeholders[i] = fmt.Sprintf("$%d", i+1)
		args[i] = id
	}

	query := fmt.Sprintf(`
		SELECT id, nama, created_at, updated_at
		FROM simpeg.m_jenis_arsip
		WHERE id IN (%s)
		ORDER BY id
	`, strings.Join(placeholders, ","))

	rows, err := r.db.Query(query, args...)
	if err != nil {
		return nil, fmt.Errorf("error retrieving jenis arsip list: %w", err)
	}
	defer rows.Close()

	var jenisArsipList []*models.JenisArsip
	for rows.Next() {
		var jenisArsip models.JenisArsip
		err := rows.Scan(
			&jenisArsip.ID,
			&jenisArsip.Nama,
			&jenisArsip.CreatedAt,
			&jenisArsip.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("error scanning jenis arsip row: %w", err)
		}
		jenisArsipList = append(jenisArsipList, &jenisArsip)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating jenis arsip rows: %w", err)
	}

	return jenisArsipList, nil
}

// GetPending retrieves all arsip digital with PENDING status (id_status = 1)
func (r *ArsipDigitalRepository) GetPending() ([]models.ArsipDigital, error) {
	query := `
		SELECT 
			ad.id_arsip, ad.id_pegawai, ad.id_jenis_arsip, ad.file, ad.c_date, ad.u_date,
			ad.id_status, ad.deleted_at, ad.approved_by, ad.approved_at, ad.approval_note,
			ja.nama as jenis_arsip_nama, s.kode as status_kode, s.nama as status_nama,
			p.nip, p.nama as nama_pegawai
		FROM simpeg.t_arsip ad
		LEFT JOIN simpeg.m_jenis_arsip ja ON ad.id_jenis_arsip = ja.id
		LEFT JOIN simpeg.m_status s ON ad.id_status = s.id
		LEFT JOIN simpeg.t_pegawai p ON ad.id_pegawai = p.id_pegawai
		WHERE ad.id_status = 1 AND ad.deleted_at IS NULL
		ORDER BY ad.c_date DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var arsips []models.ArsipDigital
	for rows.Next() {
		var arsip models.ArsipDigital
		err := rows.Scan(
			&arsip.IDArsip, &arsip.IDPegawai, &arsip.IDJenisArsip, &arsip.File, &arsip.CDate, &arsip.UDate,
			&arsip.IDStatus, &arsip.DeletedAt, &arsip.ApprovedBy, &arsip.ApprovedAt, &arsip.ApprovalNote,
			&arsip.JenisArsipNama, &arsip.StatusKode, &arsip.StatusNama,
			&arsip.NIP, &arsip.NamaPegawai,
		)
		if err != nil {
			return nil, err
		}
		arsips = append(arsips, arsip)
	}

	return arsips, nil
}

// Approve updates arsip digital status to APPROVED (id_status = 2)
func (r *ArsipDigitalRepository) Approve(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_arsip 
		SET id_status = 2, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_arsip = $3
	`

	result, err := r.db.Exec(query, approvedBy, note, id)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return sql.ErrNoRows
	}

	return nil
}

// Reject updates arsip digital status to REJECTED (id_status = 3)
func (r *ArsipDigitalRepository) Reject(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_arsip 
		SET id_status = 3, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_arsip = $3
	`

	result, err := r.db.Exec(query, approvedBy, note, id)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return sql.ErrNoRows
	}

	return nil
}
