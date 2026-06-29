package repositories

import (
	"database/sql"
	"fmt"
	"simpeg-backend/models"
	"time"
)

type RiwayatDiklatRepository struct {
	db *sql.DB
}

func NewRiwayatDiklatRepository(db *sql.DB) *RiwayatDiklatRepository {
	return &RiwayatDiklatRepository{db: db}
}

// GetByID retrieves a single riwayat diklat by ID
func (r *RiwayatDiklatRepository) GetByID(id int64) (*models.RiwayatDiklat, error) {
	query := `
		SELECT 
			rd.id_diklat, rd.id_pegawai, rd.jenis_diklat, rd.diklat,
			rd.tgl_awal, rd.tgl_akhir, rd.penyelenggara, rd.no_sk, rd.lokasi,
			rd.ket, rd.file, rd.c_date, rd.u_date, rd.catatan, rd.id_status, 
			rd.deleted_at, rd.approved_by, rd.approved_at, rd.approval_note,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_diklat rd
		LEFT JOIN simpeg.m_status s ON rd.id_status = s.id
		WHERE rd.id_diklat = $1
	`

	var riwayat models.RiwayatDiklat
	err := r.db.QueryRow(query, id).Scan(
		&riwayat.IDDiklat, &riwayat.IDPegawai, &riwayat.JenisDiklat, &riwayat.Diklat,
		&riwayat.TglAwal, &riwayat.TglAkhir, &riwayat.Penyelenggara, &riwayat.NoSK, &riwayat.Lokasi,
		&riwayat.Ket, &riwayat.File, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus,
		&riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
		&riwayat.StatusKode, &riwayat.StatusNama,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// GetByPegawaiID retrieves all riwayat diklat for a specific pegawai
func (r *RiwayatDiklatRepository) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatDiklat, error) {
	fmt.Printf("=== GET RIWAYAT DIKLAT BY PEGAWAI ID ===\n")
	fmt.Printf("Pegawai ID: %d\n", pegawaiID)

	query := `
		SELECT 
			rd.id_diklat, rd.id_pegawai, rd.jenis_diklat, rd.diklat,
			rd.tgl_awal, rd.tgl_akhir, rd.penyelenggara, rd.no_sk, rd.lokasi,
			rd.ket, rd.file, rd.c_date, rd.u_date, rd.catatan, rd.id_status, 
			rd.deleted_at, rd.approved_by, rd.approved_at, rd.approval_note,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_diklat rd
		LEFT JOIN simpeg.m_status s ON rd.id_status = s.id
		WHERE rd.id_pegawai = $1 AND rd.deleted_at IS NULL
		ORDER BY rd.tgl_awal DESC NULLS LAST
	`

	rows, err := r.db.Query(query, pegawaiID)
	if err != nil {
		fmt.Printf("Query error: %v\n", err)
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatDiklat
	for rows.Next() {
		var riwayat models.RiwayatDiklat
		err := rows.Scan(
			&riwayat.IDDiklat, &riwayat.IDPegawai, &riwayat.JenisDiklat, &riwayat.Diklat,
			&riwayat.TglAwal, &riwayat.TglAkhir, &riwayat.Penyelenggara, &riwayat.NoSK, &riwayat.Lokasi,
			&riwayat.Ket, &riwayat.File, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus,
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

// Create creates a new riwayat diklat with auto approval
func (r *RiwayatDiklatRepository) Create(req *models.CreateRiwayatDiklatRequest, approvedBy int64) (*models.RiwayatDiklat, error) {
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
		INSERT INTO simpeg.t_riwayat_diklat (
			id_pegawai, jenis_diklat, diklat, tgl_awal, tgl_akhir, penyelenggara,
			no_sk, lokasi, ket, file, catatan, id_status, approved_by, approved_at, c_date, u_date
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 2, $12, NOW(), NOW(), NOW())
		RETURNING id_diklat, id_pegawai, jenis_diklat, diklat, tgl_awal, tgl_akhir, penyelenggara,
		no_sk, lokasi, ket, file, c_date, u_date, catatan, id_status, deleted_at, approved_by, approved_at, approval_note
	`

	var riwayat models.RiwayatDiklat
	err = r.db.QueryRow(query,
		req.IDPegawai,
		nullString(req.JenisDiklat),
		nullString(req.Diklat),
		nullTime(tglAwal, req.TglAwal != ""),
		nullTime(tglAkhir, req.TglAkhir != ""),
		nullString(req.Penyelenggara),
		nullString(req.NoSK),
		nullString(req.Lokasi),
		nullString(req.Ket),
		nullString(req.File),
		nullString(req.Catatan),
		approvedBy,
	).Scan(
		&riwayat.IDDiklat, &riwayat.IDPegawai, &riwayat.JenisDiklat, &riwayat.Diklat, &riwayat.TglAwal, &riwayat.TglAkhir, &riwayat.Penyelenggara,
		&riwayat.NoSK, &riwayat.Lokasi, &riwayat.Ket, &riwayat.File, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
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

// Update updates an existing riwayat diklat
func (r *RiwayatDiklatRepository) Update(id int64, req *models.UpdateRiwayatDiklatRequest) (*models.RiwayatDiklat, error) {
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
		UPDATE simpeg.t_riwayat_diklat SET
			jenis_diklat = $1,
			diklat = $2,
			tgl_awal = $3,
			tgl_akhir = $4,
			penyelenggara = $5,
			no_sk = $6,
			lokasi = $7,
			ket = $8,
			file = $9,
			catatan = $10,
			u_date = NOW()
		WHERE id_diklat = $11
	`

	_, err = r.db.Exec(query,
		nullString(req.JenisDiklat),
		nullString(req.Diklat),
		nullTime(tglAwal, req.TglAwal != ""),
		nullTime(tglAkhir, req.TglAkhir != ""),
		nullString(req.Penyelenggara),
		nullString(req.NoSK),
		nullString(req.Lokasi),
		nullString(req.Ket),
		nullString(req.File),
		nullString(req.Catatan),
		id,
	)

	if err != nil {
		return nil, err
	}

	return r.GetByID(id)
}

// Delete soft deletes a riwayat diklat
func (r *RiwayatDiklatRepository) Delete(id int64) error {
	query := `UPDATE simpeg.t_riwayat_diklat SET deleted_at = NOW() WHERE id_diklat = $1`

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

// CreateUserRiwayat creates a new riwayat diklat with PENDING status for user
func (r *RiwayatDiklatRepository) CreateUserRiwayat(req *models.CreateRiwayatDiklatRequest) (*models.RiwayatDiklat, error) {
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
		INSERT INTO simpeg.t_riwayat_diklat 
		(id_pegawai, jenis_diklat, diklat, tgl_awal, tgl_akhir, penyelenggara, no_sk, lokasi, ket, file, catatan, id_status, approved_by, approved_at, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 1, NULL, NULL, NOW(), NOW())
		RETURNING id_diklat, id_pegawai, jenis_diklat, diklat, tgl_awal, tgl_akhir, penyelenggara, no_sk, lokasi, ket, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatDiklat
	err = r.db.QueryRow(query, req.IDPegawai, req.JenisDiklat, req.Diklat, tglAwal, tglAkhir, req.Penyelenggara, req.NoSK, req.Lokasi, req.Ket, req.File, req.Catatan).Scan(
		&riwayat.IDDiklat, &riwayat.IDPegawai, &riwayat.JenisDiklat, &riwayat.Diklat, &riwayat.TglAwal, &riwayat.TglAkhir, &riwayat.Penyelenggara, &riwayat.NoSK, &riwayat.Lokasi, &riwayat.Ket, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// GetPending retrieves all riwayat diklat with PENDING status
func (r *RiwayatDiklatRepository) GetPending() ([]models.RiwayatDiklat, error) {
	query := `
		SELECT 
			rd.id_diklat, rd.id_pegawai, rd.jenis_diklat, rd.diklat,
			rd.tgl_awal, rd.tgl_akhir, rd.penyelenggara, rd.no_sk, rd.lokasi,
			rd.ket, rd.file, rd.c_date, rd.u_date, rd.catatan, rd.id_status, 
			rd.deleted_at, rd.approved_by, rd.approved_at, rd.approval_note,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama,
			COALESCE(p.nip, '') as nip_pegawai,
			COALESCE(p.nama, '') as nama_pegawai
		FROM simpeg.t_riwayat_diklat rd
		LEFT JOIN simpeg.m_status s ON rd.id_status = s.id
		LEFT JOIN simpeg.t_pegawai p ON rd.id_pegawai = p.id_pegawai
		WHERE rd.id_status = 1 AND rd.deleted_at IS NULL
		ORDER BY rd.c_date DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatDiklat
	for rows.Next() {
		var riwayat models.RiwayatDiklat
		err := rows.Scan(
			&riwayat.IDDiklat, &riwayat.IDPegawai, &riwayat.JenisDiklat, &riwayat.Diklat,
			&riwayat.TglAwal, &riwayat.TglAkhir, &riwayat.Penyelenggara, &riwayat.NoSK, &riwayat.Lokasi,
			&riwayat.Ket, &riwayat.File, &riwayat.CDate, &riwayat.UDate, &riwayat.Catatan, &riwayat.IDStatus,
			&riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote,
			&riwayat.StatusKode, &riwayat.StatusNama,
			&riwayat.NIP, &riwayat.NamaPegawai,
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
		riwayats = append(riwayats, riwayat)
	}

	return riwayats, nil
}

// Approve updates riwayat diklat status to APPROVED
func (r *RiwayatDiklatRepository) Approve(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_diklat
		SET id_status = 2, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_diklat = $3
	`
	_, err := r.db.Exec(query, approvedBy, note, id)
	return err
}

// Reject updates riwayat diklat status to REJECTED
func (r *RiwayatDiklatRepository) Reject(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_diklat
		SET id_status = 3, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_diklat = $3
	`
	_, err := r.db.Exec(query, approvedBy, note, id)
	return err
}
