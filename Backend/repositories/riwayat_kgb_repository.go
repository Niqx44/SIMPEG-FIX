package repositories

import (
	"database/sql"
	"simpeg-backend/models"
	"simpeg-backend/utils"
	"time"
)

type RiwayatKGBRepository struct {
	db *sql.DB
}

func NewRiwayatKGBRepository(db *sql.DB) *RiwayatKGBRepository {
	return &RiwayatKGBRepository{db: db}
}

// GetByID retrieves a single riwayat KGB by ID
func (r *RiwayatKGBRepository) GetByID(id int64) (*models.RiwayatKGB, error) {
	query := `
		SELECT 
			rk.id_rikgb, rk.id_pegawai, rk.tgl_kgb, rk.masa_kerja,
			rk.file, rk.c_date, rk.u_date, rk.catatan, rk.id_status, 
			rk.deleted_at, rk.approved_by, rk.approved_at, rk.approval_note,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_kgb rk
		LEFT JOIN simpeg.m_status s ON rk.id_status = s.id
		WHERE rk.id_rikgb = $1
	`

	var riwayat models.RiwayatKGB
	err := r.db.QueryRow(query, id).Scan(
		&riwayat.IDRiwayatKGB, &riwayat.IDPegawai, &riwayat.TglKGB, &riwayat.MasaKerja,
		&riwayat.File, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus,
		&riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
		&riwayat.StatusKode, &riwayat.StatusNama,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// GetByPegawaiID retrieves all riwayat KGB for a specific pegawai
func (r *RiwayatKGBRepository) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatKGB, error) {
	query := `
		SELECT 
			rk.id_rikgb, rk.id_pegawai, rk.tgl_kgb, rk.masa_kerja,
			rk.file, rk.c_date, rk.u_date, rk.catatan, rk.id_status, 
			rk.deleted_at, rk.approved_by, rk.approved_at, rk.approval_note,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_kgb rk
		LEFT JOIN simpeg.m_status s ON rk.id_status = s.id
		WHERE rk.id_pegawai = $1 AND rk.deleted_at IS NULL
		ORDER BY rk.tgl_kgb DESC
	`

	rows, err := r.db.Query(query, pegawaiID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatKGB
	for rows.Next() {
		var riwayat models.RiwayatKGB
		err := rows.Scan(
			&riwayat.IDRiwayatKGB, &riwayat.IDPegawai, &riwayat.TglKGB, &riwayat.MasaKerja,
			&riwayat.File, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus,
			&riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
			&riwayat.StatusKode, &riwayat.StatusNama,
		)
		if err != nil {
			return nil, err
		}
		riwayats = append(riwayats, riwayat)
	}

	return riwayats, nil
}

// Create creates a new riwayat KGB
func (r *RiwayatKGBRepository) Create(req *models.CreateRiwayatKGBRequest, approvedBy int64) (*models.RiwayatKGB, error) {
	query := `
		INSERT INTO simpeg.t_riwayat_kgb (
			id_pegawai, tgl_kgb, masa_kerja, file, catatan, 
			c_date, u_date, id_status, approved_by, approved_at
		) VALUES ($1, $2, $3, $4, $5, NOW(), NOW(), 2, $6, NOW())
		RETURNING id_rikgb, id_pegawai, tgl_kgb, masa_kerja, file, catatan, 
				  c_date, u_date, id_status, approved_by, approved_at
	`

	var riwayat models.RiwayatKGB
	var tglKGB sql.NullTime
	if req.TglKGB != "" {
		if parsedTime, err := time.Parse("2006-01-02", req.TglKGB); err == nil {
			tglKGB = sql.NullTime{Time: parsedTime, Valid: true}
		}
	}

	err := r.db.QueryRow(query,
		req.IDPegawai, tglKGB, req.MasaKerja, req.File, req.Catatan, approvedBy,
	).Scan(
		&riwayat.IDRiwayatKGB, &riwayat.IDPegawai, &riwayat.TglKGB, &riwayat.MasaKerja,
		&riwayat.File, &riwayat.Catatan, &riwayat.CDate, &riwayat.UDate,
		&riwayat.IDStatus, &riwayat.ApprovedBy, &riwayat.ApprovedAt,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// Update updates an existing riwayat KGB
func (r *RiwayatKGBRepository) Update(id int64, req *models.UpdateRiwayatKGBRequest) (*models.RiwayatKGB, error) {
	query := `
		UPDATE simpeg.t_riwayat_kgb 
		SET tgl_kgb = $1, masa_kerja = $2, file = $3, catatan = $4, u_date = NOW()
		WHERE id_rikgb = $5 AND deleted_at IS NULL
		RETURNING id_rikgb, id_pegawai, tgl_kgb, masa_kerja, file, catatan, 
				  c_date, u_date, id_status, approved_by, approved_at
	`

	var riwayat models.RiwayatKGB
	var tglKGB sql.NullTime
	if req.TglKGB != "" {
		if parsedTime, err := time.Parse("2006-01-02", req.TglKGB); err == nil {
			tglKGB = sql.NullTime{Time: parsedTime, Valid: true}
		}
	}

	err := r.db.QueryRow(query,
		tglKGB, req.MasaKerja, req.File, req.Catatan, id,
	).Scan(
		&riwayat.IDRiwayatKGB, &riwayat.IDPegawai, &riwayat.TglKGB, &riwayat.MasaKerja,
		&riwayat.File, &riwayat.Catatan, &riwayat.CDate, &riwayat.UDate,
		&riwayat.IDStatus, &riwayat.ApprovedBy, &riwayat.ApprovedAt,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// CreateUserRiwayat creates a new riwayat kgb with PENDING status for user
func (r *RiwayatKGBRepository) CreateUserRiwayat(req *models.CreateRiwayatKGBRequest) (*models.RiwayatKGB, error) {
	// Parse dates
	var tglKGB time.Time
	var err error

	if req.TglKGB != "" {
		tglKGB, err = time.Parse("2006-01-02", req.TglKGB)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_kgb 
		(id_pegawai, tgl_kgb, masa_kerja, file, catatan, id_status, approved_by, approved_at, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, 1, NULL, NULL, NOW(), NOW())
		RETURNING id_rikgb, id_pegawai, tgl_kgb, masa_kerja, file, catatan, c_date, u_date, catatan, id_status, deleted_at, approved_by, approved_at, approval_note
	`

	var riwayat models.RiwayatKGB
	err = r.db.QueryRow(query,
		req.IDPegawai,
		utils.NullTime(tglKGB, req.TglKGB != ""),
		utils.NullString(req.MasaKerja),
		utils.NullString(req.File),
		utils.NullString(req.Catatan),
	).Scan(
		&riwayat.IDRiwayatKGB, &riwayat.IDPegawai, &riwayat.TglKGB, &riwayat.MasaKerja, &riwayat.File, &riwayat.Catatan, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// Delete soft deletes a riwayat KGB
func (r *RiwayatKGBRepository) Delete(id int64) error {
	query := `UPDATE simpeg.t_riwayat_kgb SET deleted_at = NOW() WHERE id_rikgb = $1`
	_, err := r.db.Exec(query, id)
	return err
}

// GetPending retrieves all riwayat KGB with PENDING status (id_status = 1)
func (r *RiwayatKGBRepository) GetPending() ([]models.RiwayatKGB, error) {
	query := `
		SELECT 
			rk.id_rikgb, rk.id_pegawai, rk.tgl_kgb, rk.masa_kerja, rk.file, rk.catatan,
			rk.c_date, rk.u_date, rk.id_status, rk.deleted_at, rk.approved_by, rk.approved_at, rk.approval_note,
			s.kode as status_kode, s.nama as status_nama,
			p.nip, p.nama as nama_pegawai
		FROM simpeg.t_riwayat_kgb rk
		LEFT JOIN simpeg.m_status s ON rk.id_status = s.id
		LEFT JOIN simpeg.t_pegawai p ON rk.id_pegawai = p.id_pegawai
		WHERE rk.id_status = 1 AND rk.deleted_at IS NULL
		ORDER BY rk.c_date DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatKGB
	for rows.Next() {
		var riwayat models.RiwayatKGB
		err := rows.Scan(
			&riwayat.IDRiwayatKGB, &riwayat.IDPegawai, &riwayat.TglKGB, &riwayat.MasaKerja, &riwayat.File, &riwayat.Catatan,
			&riwayat.CDate, &riwayat.UDate, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
			&riwayat.StatusKode, &riwayat.StatusNama,
			&riwayat.NIP, &riwayat.NamaPegawai,
		)
		if err != nil {
			return nil, err
		}
		riwayats = append(riwayats, riwayat)
	}

	return riwayats, nil
}

// Approve updates riwayat KGB status to APPROVED (id_status = 2)
func (r *RiwayatKGBRepository) Approve(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_kgb 
		SET id_status = 2, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_rikgb = $3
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

// Reject updates riwayat KGB status to REJECTED (id_status = 3)
func (r *RiwayatKGBRepository) Reject(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_kgb 
		SET id_status = 3, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_rikgb = $3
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
