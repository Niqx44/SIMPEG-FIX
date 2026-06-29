package repositories

import (
	"database/sql"
	"simpeg-backend/models"
	"time"
)

type RiwayatJabatanRepository struct {
	db *sql.DB
}

func NewRiwayatJabatanRepository(db *sql.DB) *RiwayatJabatanRepository {
	return &RiwayatJabatanRepository{db: db}
}

// GetByID retrieves a single riwayat jabatan by ID
func (r *RiwayatJabatanRepository) GetByID(id int64) (*models.RiwayatJabatan, error) {
	query := `
		SELECT 
			rj.id_rijab, rj.id_pegawai, rj.id_jabatan, rj.id_jenis_jabatan, rj.kum,
			rj.tmt, rj.file, rj.catatan, rj.id_status, rj.deleted_at, rj.approved_by, rj.approved_at, rj.approval_note, rj.c_date, rj.u_date,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_jabatan rj
		LEFT JOIN simpeg.m_status s ON rj.id_status = s.id
		WHERE rj.id_rijab = $1
	`

	var riwayat models.RiwayatJabatan
	err := r.db.QueryRow(query, id).Scan(
		&riwayat.IDRijab, &riwayat.IDPegawai, &riwayat.IDJabatan, &riwayat.IDJenisJabatan, &riwayat.KUM,
		&riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
		&riwayat.StatusKode, &riwayat.StatusNama,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// GetByPegawaiID retrieves all riwayat jabatan for a specific pegawai
func (r *RiwayatJabatanRepository) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatJabatan, error) {
	query := `
		SELECT 
			rj.id_rijab, rj.id_pegawai, rj.id_jabatan, rj.id_jenis_jabatan, rj.kum,
			rj.tmt, rj.file, rj.catatan, rj.id_status, rj.deleted_at, rj.approved_by, rj.approved_at, rj.approval_note, rj.c_date, rj.u_date,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_jabatan rj
		LEFT JOIN simpeg.m_status s ON rj.id_status = s.id
		WHERE rj.id_pegawai = $1 AND rj.deleted_at IS NULL
		ORDER BY rj.tmt DESC NULLS LAST
	`

	rows, err := r.db.Query(query, pegawaiID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatJabatan
	for rows.Next() {
		var riwayat models.RiwayatJabatan
		err := rows.Scan(
			&riwayat.IDRijab, &riwayat.IDPegawai, &riwayat.IDJabatan, &riwayat.IDJenisJabatan, &riwayat.KUM,
			&riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
			&riwayat.StatusKode, &riwayat.StatusNama,
		)
		if err != nil {
			return nil, err
		}
		riwayats = append(riwayats, riwayat)
	}

	return riwayats, nil
}

// Create creates a new riwayat jabatan with auto approval
func (r *RiwayatJabatanRepository) Create(req *models.CreateRiwayatJabatanRequest, approvedBy int64) (*models.RiwayatJabatan, error) {
	// Parse date
	var tmt time.Time
	var err error

	if req.TMT != "" {
		tmt, err = time.Parse("2006-01-02", req.TMT)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_jabatan 
		(id_pegawai, id_jabatan, id_jenis_jabatan, kum, tmt, file, catatan, id_status, approved_by, approved_at, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7, 2, $8, NOW(), NOW(), NOW())
		RETURNING id_rijab, id_pegawai, id_jabatan, id_jenis_jabatan, kum, tmt, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatJabatan
	err = r.db.QueryRow(query,
		req.IDPegawai, req.IDJabatan, req.IDJenisJabatan, req.KUM, tmt, req.File, req.Catatan, approvedBy,
	).Scan(
		&riwayat.IDRijab, &riwayat.IDPegawai, &riwayat.IDJabatan, &riwayat.IDJenisJabatan, &riwayat.KUM,
		&riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// Update updates an existing riwayat jabatan
func (r *RiwayatJabatanRepository) Update(id int64, req *models.UpdateRiwayatJabatanRequest) (*models.RiwayatJabatan, error) {
	// Parse date
	var tmt time.Time
	var err error

	if req.TMT != "" {
		tmt, err = time.Parse("2006-01-02", req.TMT)
		if err != nil {
			return nil, err
		}
	}

	query := `
		UPDATE simpeg.t_riwayat_jabatan 
		SET id_jabatan = $2, id_jenis_jabatan = $3, kum = $4, tmt = $5, file = $6, catatan = $7, u_date = NOW()
		WHERE id_rijab = $1
		RETURNING id_rijab, id_pegawai, id_jabatan, id_jenis_jabatan, kum, tmt, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatJabatan
	err = r.db.QueryRow(query, id,
		req.IDJabatan, req.IDJenisJabatan, req.KUM, tmt, req.File, req.Catatan,
	).Scan(
		&riwayat.IDRijab, &riwayat.IDPegawai, &riwayat.IDJabatan, &riwayat.IDJenisJabatan, &riwayat.KUM,
		&riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// Delete soft deletes a riwayat jabatan
func (r *RiwayatJabatanRepository) Delete(id int64) error {
	query := `UPDATE simpeg.t_riwayat_jabatan SET deleted_at = NOW() WHERE id_rijab = $1`

	result, err := r.db.Exec(query, id)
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

// CreateUserRiwayat creates a new riwayat jabatan with PENDING status for user
func (r *RiwayatJabatanRepository) CreateUserRiwayat(req *models.CreateRiwayatJabatanRequest) (*models.RiwayatJabatan, error) {
	// Parse dates
	var tmt time.Time
	var err error

	if req.TMT != "" {
		tmt, err = time.Parse("2006-01-02", req.TMT)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_jabatan 
		(id_pegawai, id_jabatan, id_jenis_jabatan, kum, tmt, file, catatan, id_status, approved_by, approved_at, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7, 1, NULL, NULL, NOW(), NOW())
		RETURNING id_rijab, id_pegawai, id_jabatan, id_jenis_jabatan, kum, tmt, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatJabatan
	err = r.db.QueryRow(query, req.IDPegawai, req.IDJabatan, req.IDJenisJabatan, req.KUM, tmt, req.File, req.Catatan).Scan(
		&riwayat.IDRijab, &riwayat.IDPegawai, &riwayat.IDJabatan, &riwayat.IDJenisJabatan, &riwayat.KUM,
		&riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// GetPending retrieves all riwayat jabatan with PENDING status
func (r *RiwayatJabatanRepository) GetPending() ([]models.RiwayatJabatan, error) {
	query := `
		SELECT 
			rj.id_rijab, rj.id_pegawai, rj.id_jabatan, rj.id_jenis_jabatan, rj.kum,
			rj.tmt, rj.file, rj.catatan, rj.id_status, rj.deleted_at, rj.approved_by, rj.approved_at, rj.approval_note, rj.c_date, rj.u_date,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama,
			COALESCE(p.nip, '') as nip_pegawai,
			COALESCE(p.nama, '') as nama_pegawai,
			COALESCE(j.nama, '') as nama_jabatan,
			COALESCE(jj.nama, '') as nama_jenis_jabatan
		FROM simpeg.t_riwayat_jabatan rj
		LEFT JOIN simpeg.m_status s ON rj.id_status = s.id
		LEFT JOIN simpeg.t_pegawai p ON rj.id_pegawai = p.id_pegawai
		LEFT JOIN simpeg.m_jabatan j ON rj.id_jabatan = j.id
		LEFT JOIN simpeg.m_jenis_jabatan jj ON rj.id_jenis_jabatan = jj.id
		WHERE rj.id_status = 1 AND rj.deleted_at IS NULL
		ORDER BY rj.c_date DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatJabatan
	for rows.Next() {
		var riwayat models.RiwayatJabatan
		err := rows.Scan(
			&riwayat.IDRijab, &riwayat.IDPegawai, &riwayat.IDJabatan, &riwayat.IDJenisJabatan, &riwayat.KUM,
			&riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
			&riwayat.StatusKode, &riwayat.StatusNama,
			&riwayat.NIP, &riwayat.NamaPegawai,
			&riwayat.NamaJabatan, &riwayat.NamaJenisJabatan,
		)
		if err != nil {
			return nil, err
		}
		// Set valid flags for joined fields
		if riwayat.StatusKode.String == "" {
			riwayat.StatusKode.Valid = false
		} else {
			riwayat.StatusKode.Valid = true
		}
		if riwayat.StatusNama.String == "" {
			riwayat.StatusNama.Valid = false
		} else {
			riwayat.StatusNama.Valid = true
		}
		if riwayat.NIP.String == "" {
			riwayat.NIP.Valid = false
		} else {
			riwayat.NIP.Valid = true
		}
		if riwayat.NamaPegawai.String == "" {
			riwayat.NamaPegawai.Valid = false
		} else {
			riwayat.NamaPegawai.Valid = true
		}
		if riwayat.NamaJabatan.String == "" {
			riwayat.NamaJabatan.Valid = false
		} else {
			riwayat.NamaJabatan.Valid = true
		}
		if riwayat.NamaJenisJabatan.String == "" {
			riwayat.NamaJenisJabatan.Valid = false
		} else {
			riwayat.NamaJenisJabatan.Valid = true
		}
		riwayats = append(riwayats, riwayat)
	}

	return riwayats, nil
}

// Approve updates riwayat jabatan status to APPROVED
func (r *RiwayatJabatanRepository) Approve(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_jabatan
		SET id_status = 2, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_rijab = $3
	`
	_, err := r.db.Exec(query, approvedBy, note, id)
	return err
}

// Reject updates riwayat jabatan status to REJECTED
func (r *RiwayatJabatanRepository) Reject(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_jabatan
		SET id_status = 3, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_rijab = $3
	`
	_, err := r.db.Exec(query, approvedBy, note, id)
	return err
}
