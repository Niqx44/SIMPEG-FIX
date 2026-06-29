package repositories

import (
	"database/sql"
	"fmt"
	"simpeg-backend/models"
	"time"
)

type RiwayatRisetRepository struct {
	db *sql.DB
}

func NewRiwayatRisetRepository(db *sql.DB) *RiwayatRisetRepository {
	return &RiwayatRisetRepository{db: db}
}

// GetByID retrieves a single riwayat riset by ID
func (r *RiwayatRisetRepository) GetByID(id int64) (*models.RiwayatRiset, error) {
	query := `
		SELECT 
			rr.id_riset, rr.id_pegawai, rr.publikasi, rr.tingkat, rr.jenis,
			rr.instansi, rr.sumber_dana, rr.ket, rr.tgl_awal, rr.tgl_akhir,
			rr.file, rr.catatan, rr.c_date, rr.u_date, rr.id_status, 
			rr.deleted_at, rr.approved_by, rr.approved_at, rr.approval_note,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_riset rr
		LEFT JOIN simpeg.m_status s ON rr.id_status = s.id
		WHERE rr.id_riset = $1
	`

	var riwayat models.RiwayatRiset
	err := r.db.QueryRow(query, id).Scan(
		&riwayat.IDRiset, &riwayat.IDPegawai, &riwayat.Publikasi, &riwayat.Tingkat, &riwayat.Jenis,
		&riwayat.Instansi, &riwayat.SumberDana, &riwayat.Ket, &riwayat.TglAwal, &riwayat.TglAkhir,
		&riwayat.File, &riwayat.Catatan, &riwayat.CDate, &riwayat.UDate, &riwayat.IDStatus,
		&riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
		&riwayat.StatusKode, &riwayat.StatusNama,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// GetByPegawaiID retrieves all riwayat riset for a specific pegawai
func (r *RiwayatRisetRepository) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatRiset, error) {
	fmt.Printf("=== GET RIWAYAT RISET BY PEGAWAI ID ===\n")
	fmt.Printf("Pegawai ID: %d\n", pegawaiID)

	query := `
		SELECT 
			rr.id_riset, rr.id_pegawai, rr.publikasi, rr.tingkat, rr.jenis,
			rr.instansi, rr.sumber_dana, rr.ket, rr.tgl_awal, rr.tgl_akhir,
			rr.file, rr.catatan, rr.c_date, rr.u_date, rr.id_status, 
			rr.deleted_at, rr.approved_by, rr.approved_at, rr.approval_note,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_riset rr
		LEFT JOIN simpeg.m_status s ON rr.id_status = s.id
		WHERE rr.id_pegawai = $1 AND rr.deleted_at IS NULL
		ORDER BY rr.tgl_awal DESC NULLS LAST
	`

	rows, err := r.db.Query(query, pegawaiID)
	if err != nil {
		fmt.Printf("Query error: %v\n", err)
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatRiset
	for rows.Next() {
		var riwayat models.RiwayatRiset
		err := rows.Scan(
			&riwayat.IDRiset, &riwayat.IDPegawai, &riwayat.Publikasi, &riwayat.Tingkat, &riwayat.Jenis,
			&riwayat.Instansi, &riwayat.SumberDana, &riwayat.Ket, &riwayat.TglAwal, &riwayat.TglAkhir,
			&riwayat.File, &riwayat.Catatan, &riwayat.CDate, &riwayat.UDate, &riwayat.IDStatus,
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

// Create creates a new riwayat riset with auto approval
func (r *RiwayatRisetRepository) Create(req *models.CreateRiwayatRisetRequest, approvedBy int64) (*models.RiwayatRiset, error) {
	// Parse dates
	var tglAwal, tglAkhir time.Time
	var err error

	if req.TglAwal != "" {
		tglAwal, err = time.Parse("2006-01-02", req.TglAwal)
		if err != nil {
			return nil, err
		}
	}

	if req.TglAkhir != "" {
		tglAkhir, err = time.Parse("2006-01-02", req.TglAkhir)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_riset (
			id_pegawai, publikasi, tingkat, jenis, instansi, sumber_dana,
			ket, tgl_awal, tgl_akhir, file, catatan, id_status, approved_by, approved_at, c_date, u_date
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 2, $12, NOW(), NOW(), NOW())
		RETURNING id_riset, id_pegawai, publikasi, tingkat, jenis, instansi, sumber_dana,
		ket, tgl_awal, tgl_akhir, file, c_date, u_date, catatan, id_status, deleted_at, approved_by, approved_at, approval_note
	`

	var riwayat models.RiwayatRiset
	err = r.db.QueryRow(query,
		req.IDPegawai,
		nullString(req.Publikasi),
		nullString(req.Tingkat),
		nullString(req.Jenis),
		nullString(req.Instansi),
		nullString(req.SumberDana),
		nullString(req.Ket),
		nullTime(tglAwal, req.TglAwal != ""),
		nullTime(tglAkhir, req.TglAkhir != ""),
		nullString(req.File),
		nullString(req.Catatan),
		approvedBy,
	).Scan(
		&riwayat.IDRiset, &riwayat.IDPegawai, &riwayat.Publikasi, &riwayat.Tingkat, &riwayat.Jenis, &riwayat.Instansi, &riwayat.SumberDana,
		&riwayat.Ket, &riwayat.TglAwal, &riwayat.TglAkhir, &riwayat.File, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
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

// Update updates an existing riwayat riset
func (r *RiwayatRisetRepository) Update(id int64, req *models.UpdateRiwayatRisetRequest) (*models.RiwayatRiset, error) {
	// Parse dates
	var tglAwal, tglAkhir time.Time
	var err error

	if req.TglAwal != "" {
		tglAwal, err = time.Parse("2006-01-02", req.TglAwal)
		if err != nil {
			return nil, err
		}
	}

	if req.TglAkhir != "" {
		tglAkhir, err = time.Parse("2006-01-02", req.TglAkhir)
		if err != nil {
			return nil, err
		}
	}

	query := `
		UPDATE simpeg.t_riwayat_riset SET
			publikasi = $1,
			tingkat = $2,
			jenis = $3,
			instansi = $4,
			sumber_dana = $5,
			ket = $6,
			tgl_awal = $7,
			tgl_akhir = $8,
			file = $9,
			catatan = $10,
			u_date = NOW()
		WHERE id_riset = $11
	`

	_, err = r.db.Exec(query,
		nullString(req.Publikasi),
		nullString(req.Tingkat),
		nullString(req.Jenis),
		nullString(req.Instansi),
		nullString(req.SumberDana),
		nullString(req.Ket),
		nullTime(tglAwal, req.TglAwal != ""),
		nullTime(tglAkhir, req.TglAkhir != ""),
		nullString(req.File),
		nullString(req.Catatan),
		id,
	)

	if err != nil {
		return nil, err
	}

	return r.GetByID(id)
}

// Delete soft deletes a riwayat riset
func (r *RiwayatRisetRepository) Delete(id int64) error {
	query := `UPDATE simpeg.t_riwayat_riset SET deleted_at = NOW() WHERE id_riset = $1`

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

// GetPending retrieves all riwayat riset with PENDING status (id_status = 1)
func (r *RiwayatRisetRepository) GetPending() ([]models.RiwayatRiset, error) {
	query := `
		SELECT 
			rr.id_riset, rr.id_pegawai, rr.publikasi, rr.tingkat, rr.jenis, rr.instansi,
			rr.sumber_dana, rr.ket, rr.tgl_awal, rr.tgl_akhir, rr.file, rr.catatan,
			rr.c_date, rr.u_date, rr.id_status, rr.deleted_at, rr.approved_by, rr.approved_at, rr.approval_note,
			s.kode as status_kode, s.nama as status_nama,
			p.nip, p.nama as nama_pegawai
		FROM simpeg.t_riwayat_riset rr
		LEFT JOIN simpeg.m_status s ON rr.id_status = s.id
		LEFT JOIN simpeg.t_pegawai p ON rr.id_pegawai = p.id_pegawai
		WHERE rr.id_status = 1 AND rr.deleted_at IS NULL
		ORDER BY rr.c_date DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatRiset
	for rows.Next() {
		var riwayat models.RiwayatRiset
		err := rows.Scan(
			&riwayat.IDRiset, &riwayat.IDPegawai, &riwayat.Publikasi, &riwayat.Tingkat, &riwayat.Jenis, &riwayat.Instansi,
			&riwayat.SumberDana, &riwayat.Ket, &riwayat.TglAwal, &riwayat.TglAkhir, &riwayat.File, &riwayat.Catatan,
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

// Approve updates riwayat riset status to APPROVED (id_status = 2)
func (r *RiwayatRisetRepository) Approve(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_riset 
		SET id_status = 2, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_riset = $3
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

// Reject updates riwayat riset status to REJECTED (id_status = 3)
func (r *RiwayatRisetRepository) Reject(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_riset 
		SET id_status = 3, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_riset = $3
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

// CreateUserRiwayat creates a new riwayat riset with PENDING status for user
func (r *RiwayatRisetRepository) CreateUserRiwayat(req *models.CreateRiwayatRisetRequest) (*models.RiwayatRiset, error) {
	// Parse dates
	var tglAwal, tglAkhir time.Time
	var err error

	if req.TglAwal != "" {
		tglAwal, err = time.Parse("2006-01-02", req.TglAwal)
		if err != nil {
			return nil, err
		}
	}

	if req.TglAkhir != "" {
		tglAkhir, err = time.Parse("2006-01-02", req.TglAkhir)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_riset 
		(id_pegawai, publikasi, tingkat, jenis, instansi, sumber_dana, ket, tgl_awal, tgl_akhir, file, catatan, id_status, approved_by, approved_at, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 1, NULL, NULL, NOW(), NOW())
		RETURNING id_riset, id_pegawai, publikasi, tingkat, jenis, instansi, sumber_dana, ket, tgl_awal, tgl_akhir, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatRiset
	err = r.db.QueryRow(query,
		req.IDPegawai,
		nullString(req.Publikasi),
		nullString(req.Tingkat),
		nullString(req.Jenis),
		nullString(req.Instansi),
		nullString(req.SumberDana),
		nullString(req.Ket),
		nullTime(tglAwal, req.TglAwal != ""),
		nullTime(tglAkhir, req.TglAkhir != ""),
		nullString(req.File),
		nullString(req.Catatan),
	).Scan(
		&riwayat.IDRiset, &riwayat.IDPegawai, &riwayat.Publikasi, &riwayat.Tingkat, &riwayat.Jenis, &riwayat.Instansi, &riwayat.SumberDana, &riwayat.Ket, &riwayat.TglAwal, &riwayat.TglAkhir, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}
