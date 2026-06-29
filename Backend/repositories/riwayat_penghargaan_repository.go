package repositories

import (
	"database/sql"
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/utils"
	"time"
)

type RiwayatPenghargaanRepository struct {
	db *sql.DB
}

func NewRiwayatPenghargaanRepository(db *sql.DB) *RiwayatPenghargaanRepository {
	return &RiwayatPenghargaanRepository{db: db}
}

// GetByID retrieves a single riwayat penghargaan by ID
func (r *RiwayatPenghargaanRepository) GetByID(id int64) (*models.RiwayatPenghargaan, error) {
	query := `
		SELECT 
			rp.id_ripeng, rp.id_pegawai, rp.penghargaan, rp.tingkat, rp.penyelenggara,
			rp.tgl, rp.no_penghargaan, rp.ket, rp.file, rp.catatan, rp.c_date, rp.u_date, rp.id_status, 
			rp.deleted_at, rp.approved_by, rp.approved_at, rp.approval_note,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_penghargaan rp
		LEFT JOIN simpeg.m_status s ON rp.id_status = s.id
		WHERE rp.id_ripeng = $1
	`

	var riwayat models.RiwayatPenghargaan
	err := r.db.QueryRow(query, id).Scan(
		&riwayat.IDPenghargaan, &riwayat.IDPegawai, &riwayat.Penghargaan, &riwayat.Tingkat, &riwayat.Penyelenggara,
		&riwayat.Tgl, &riwayat.NoPenghargaan, &riwayat.Ket, &riwayat.File, &riwayat.Catatan, &riwayat.CDate, &riwayat.UDate, &riwayat.IDStatus,
		&riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
		&riwayat.StatusKode, &riwayat.StatusNama,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// GetByPegawaiID retrieves all riwayat penghargaan for a specific pegawai
func (r *RiwayatPenghargaanRepository) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatPenghargaan, error) {
	fmt.Printf("=== GET RIWAYAT PENGHARGAAN BY PEGAWAI ID ===\n")
	fmt.Printf("Pegawai ID: %d\n", pegawaiID)

	query := `
		SELECT 
			rp.id_ripeng, rp.id_pegawai, rp.penghargaan, rp.tingkat, rp.penyelenggara,
			rp.tgl, rp.no_penghargaan, rp.ket, rp.file, rp.catatan, rp.c_date, rp.u_date, rp.id_status, 
			rp.deleted_at, rp.approved_by, rp.approved_at, rp.approval_note,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_penghargaan rp
		LEFT JOIN simpeg.m_status s ON rp.id_status = s.id
		WHERE rp.id_pegawai = $1 AND rp.deleted_at IS NULL
		ORDER BY rp.tgl DESC NULLS LAST
	`

	rows, err := r.db.Query(query, pegawaiID)
	if err != nil {
		fmt.Printf("Query error: %v\n", err)
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatPenghargaan
	for rows.Next() {
		var riwayat models.RiwayatPenghargaan
		err := rows.Scan(
			&riwayat.IDPenghargaan, &riwayat.IDPegawai, &riwayat.Penghargaan, &riwayat.Tingkat, &riwayat.Penyelenggara,
			&riwayat.Tgl, &riwayat.NoPenghargaan, &riwayat.Ket, &riwayat.File, &riwayat.Catatan, &riwayat.CDate, &riwayat.UDate, &riwayat.IDStatus,
			&riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
			&riwayat.StatusKode, &riwayat.StatusNama,
		)
		if err != nil {
			fmt.Printf("Scan error: %v\n", err)
			return nil, err
		}
		riwayats = append(riwayats, riwayat)
	}

	return riwayats, nil
}

// Create creates a new riwayat penghargaan with auto approval
func (r *RiwayatPenghargaanRepository) Create(req *models.CreateRiwayatPenghargaanRequest, approvedBy int64) (*models.RiwayatPenghargaan, error) {
	// Parse date
	var tgl time.Time
	var err error

	if req.Tgl != "" {
		tgl, err = time.Parse("2006-01-02", req.Tgl)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_penghargaan (
			id_pegawai, penghargaan, tingkat, penyelenggara, tgl, no_penghargaan,
			ket, file, catatan, id_status, approved_by, approved_at, c_date, u_date
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 2, $10, NOW(), NOW(), NOW())
		RETURNING id_ripeng, id_pegawai, penghargaan, tingkat, penyelenggara, tgl, no_penghargaan,
		ket, file, c_date, u_date, catatan, id_status, deleted_at, approved_by, approved_at, approval_note
	`

	var riwayat models.RiwayatPenghargaan
	err = r.db.QueryRow(query,
		req.IDPegawai,
		utils.NullString(req.Penghargaan),
		utils.NullString(req.Tingkat),
		utils.NullString(req.Penyelenggara),
		utils.NullTime(tgl, req.Tgl != ""),
		utils.NullString(req.NoPenghargaan),
		utils.NullString(req.Ket),
		utils.NullString(req.File),
		utils.NullString(req.Catatan),
		approvedBy,
	).Scan(
		&riwayat.IDPenghargaan, &riwayat.IDPegawai, &riwayat.Penghargaan, &riwayat.Tingkat, &riwayat.Penyelenggara, &riwayat.Tgl, &riwayat.NoPenghargaan,
		&riwayat.Ket, &riwayat.File, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
	)

	if err != nil {
		return nil, err
	}

	// Set default values for joined fields
	riwayat.StatusKode.String = "APPROVED"
	riwayat.StatusKode.Valid = true
	riwayat.StatusNama.String = "Disetujui"
	riwayat.StatusNama.Valid = true

	return &riwayat, nil
}

// Update updates an existing riwayat penghargaan
func (r *RiwayatPenghargaanRepository) Update(id int64, req *models.UpdateRiwayatPenghargaanRequest) (*models.RiwayatPenghargaan, error) {
	// Parse date
	var tgl time.Time
	var err error

	if req.Tgl != "" {
		tgl, err = time.Parse("2006-01-02", req.Tgl)
		if err != nil {
			return nil, err
		}
	}

	query := `
		UPDATE simpeg.t_riwayat_penghargaan SET
			penghargaan = $1,
			tingkat = $2,
			penyelenggara = $3,
			tgl = $4,
			no_penghargaan = $5,
			ket = $6,
			file = $7,
			catatan = $8,
			u_date = NOW()
		WHERE id_ripeng = $9
	`

	_, err = r.db.Exec(query,
		utils.NullString(req.Penghargaan),
		utils.NullString(req.Tingkat),
		utils.NullString(req.Penyelenggara),
		utils.NullTime(tgl, req.Tgl != ""),
		utils.NullString(req.NoPenghargaan),
		utils.NullString(req.Ket),
		utils.NullString(req.File),
		utils.NullString(req.Catatan),
		id,
	)

	if err != nil {
		return nil, err
	}

	return r.GetByID(id)
}

// Delete soft deletes a riwayat penghargaan
func (r *RiwayatPenghargaanRepository) Delete(id int64) error {
	query := `UPDATE simpeg.t_riwayat_penghargaan SET deleted_at = NOW() WHERE id_ripeng = $1`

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

// GetPending retrieves all riwayat penghargaan with PENDING status (id_status = 1)
func (r *RiwayatPenghargaanRepository) GetPending() ([]models.RiwayatPenghargaan, error) {
	query := `
		SELECT 
			rp.id_ripeng, rp.id_pegawai, rp.penghargaan, rp.tingkat, rp.penyelenggara, rp.tgl,
			rp.no_penghargaan, rp.ket, rp.file, rp.catatan, rp.c_date, rp.u_date, rp.id_status,
			rp.deleted_at, rp.approved_by, rp.approved_at, rp.approval_note,
			s.kode as status_kode, s.nama as status_nama,
			p.nip, p.nama as nama_pegawai
		FROM simpeg.t_riwayat_penghargaan rp
		LEFT JOIN simpeg.m_status s ON rp.id_status = s.id
		LEFT JOIN simpeg.t_pegawai p ON rp.id_pegawai = p.id_pegawai
		WHERE rp.id_status = 1 AND rp.deleted_at IS NULL
		ORDER BY rp.c_date DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatPenghargaan
	for rows.Next() {
		var riwayat models.RiwayatPenghargaan
		err := rows.Scan(
			&riwayat.IDPenghargaan, &riwayat.IDPegawai, &riwayat.Penghargaan, &riwayat.Tingkat, &riwayat.Penyelenggara, &riwayat.Tgl,
			&riwayat.NoPenghargaan, &riwayat.Ket, &riwayat.File, &riwayat.Catatan, &riwayat.CDate, &riwayat.UDate, &riwayat.IDStatus,
			&riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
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

// Approve updates riwayat penghargaan status to APPROVED (id_status = 2)
func (r *RiwayatPenghargaanRepository) Approve(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_penghargaan 
		SET id_status = 2, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_ripeng = $3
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

// Reject updates riwayat penghargaan status to REJECTED (id_status = 3)
func (r *RiwayatPenghargaanRepository) Reject(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_penghargaan 
		SET id_status = 3, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_ripeng = $3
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

// CreateUserRiwayat creates a new riwayat penghargaan with PENDING status for user
func (r *RiwayatPenghargaanRepository) CreateUserRiwayat(req *models.CreateRiwayatPenghargaanRequest) (*models.RiwayatPenghargaan, error) {
	// Parse dates
	var tgl time.Time
	var err error

	if req.Tgl != "" {
		tgl, err = time.Parse("2006-01-02", req.Tgl)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_penghargaan 
		(id_pegawai, penghargaan, tingkat, penyelenggara, tgl, no_penghargaan, ket, file, catatan, id_status, approved_by, approved_at, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 1, NULL, NULL, NOW(), NOW())
		RETURNING id_ripeng, id_pegawai, penghargaan, tingkat, penyelenggara, tgl, no_penghargaan, ket, file, c_date, u_date, catatan, id_status, deleted_at, approved_by, approved_at, approval_note
	`

	var riwayat models.RiwayatPenghargaan
	err = r.db.QueryRow(query,
		req.IDPegawai,
		utils.NullString(req.Penghargaan),
		utils.NullString(req.Tingkat),
		utils.NullString(req.Penyelenggara),
		utils.NullTime(tgl, req.Tgl != ""),
		utils.NullString(req.NoPenghargaan),
		utils.NullString(req.Ket),
		utils.NullString(req.File),
		utils.NullString(req.Catatan),
	).Scan(
		&riwayat.IDPenghargaan, &riwayat.IDPegawai, &riwayat.Penghargaan, &riwayat.Tingkat, &riwayat.Penyelenggara, &riwayat.Tgl, &riwayat.NoPenghargaan, &riwayat.Ket, &riwayat.File, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}
