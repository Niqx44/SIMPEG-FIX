package repositories

import (
	"database/sql"
	"fmt"
	"simpeg-backend/models"
	"time"
)

type RiwayatGolonganRepository struct {
	db *sql.DB
}

func NewRiwayatGolonganRepository(db *sql.DB) *RiwayatGolonganRepository {
	return &RiwayatGolonganRepository{db: db}
}

// GetByID retrieves a single riwayat golongan by ID
func (r *RiwayatGolonganRepository) GetByID(id int64) (*models.RiwayatGolongan, error) {
	query := `
		SELECT 
			rg.id_rigol, rg.id_pegawai, rg.id_jenis_kp, rg.id_golongan,
			rg.masa_kerja, rg.gaji_pokok, rg.no_sk, rg.pejabat_ttd, rg.instansi,
			rg.tgl_sk, rg.tmt, rg.file, rg.catatan, rg.id_status, rg.deleted_at, rg.approved_by, rg.approved_at, rg.approval_note, rg.c_date, rg.u_date,
			COALESCE(jkp.nama, '') as nama_jenis_kp,
			COALESCE(g.kode, '') as nama_golongan,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_golongan rg
		LEFT JOIN simpeg.m_jenis_kp jkp ON rg.id_jenis_kp = jkp.id
		LEFT JOIN simpeg.m_golongan g ON rg.id_golongan = g.id
		LEFT JOIN simpeg.m_status s ON rg.id_status = s.id
		WHERE rg.id_rigol = $1
	`

	var riwayat models.RiwayatGolongan
	err := r.db.QueryRow(query, id).Scan(
		&riwayat.IDRigol, &riwayat.IDPegawai, &riwayat.IDJenisKP, &riwayat.IDGolongan,
		&riwayat.MasaKerja, &riwayat.GajiPokok, &riwayat.NoSK, &riwayat.PejabatTTD, &riwayat.Instansi,
		&riwayat.TglSK, &riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
		&riwayat.NamaJenisKP, &riwayat.NamaGolongan, &riwayat.StatusKode, &riwayat.StatusNama,
	)

	if err != nil {
		return nil, err
	}

	// Set default values for joined fields
	riwayat.NamaJenisKP.String = ""
	riwayat.NamaJenisKP.Valid = true
	riwayat.NamaGolongan.String = ""
	riwayat.NamaGolongan.Valid = true

	return &riwayat, nil
}

// GetByPegawaiID retrieves all riwayat golongan for a specific pegawai
func (r *RiwayatGolonganRepository) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatGolongan, error) {
	fmt.Printf("=== GET RIWAYAT GOLONGAN BY PEGAWAI ID ===\n")
	fmt.Printf("Pegawai ID: %d\n", pegawaiID)

	query := `
		SELECT 
			rg.id_rigol, rg.id_pegawai, rg.id_jenis_kp, rg.id_golongan,
			rg.masa_kerja, rg.gaji_pokok, rg.no_sk, rg.pejabat_ttd, rg.instansi,
			rg.tgl_sk, rg.tmt, rg.file, rg.catatan, rg.id_status, rg.deleted_at, rg.approved_by, rg.approved_at, rg.approval_note, rg.c_date, rg.u_date,
			COALESCE(jkp.nama, '') as nama_jenis_kp,
			COALESCE(g.kode, '') as nama_golongan,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_golongan rg
		LEFT JOIN simpeg.m_jenis_kp jkp ON rg.id_jenis_kp = jkp.id
		LEFT JOIN simpeg.m_golongan g ON rg.id_golongan = g.id
		LEFT JOIN simpeg.m_status s ON rg.id_status = s.id
		WHERE rg.id_pegawai = $1 AND rg.deleted_at IS NULL
		ORDER BY rg.tmt DESC NULLS LAST
	`

	rows, err := r.db.Query(query, pegawaiID)
	if err != nil {
		fmt.Printf("Query error: %v\n", err)
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatGolongan
	for rows.Next() {
		var riwayat models.RiwayatGolongan
		err := rows.Scan(
			&riwayat.IDRigol, &riwayat.IDPegawai, &riwayat.IDJenisKP, &riwayat.IDGolongan,
			&riwayat.MasaKerja, &riwayat.GajiPokok, &riwayat.NoSK, &riwayat.PejabatTTD, &riwayat.Instansi,
			&riwayat.TglSK, &riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
			&riwayat.NamaJenisKP, &riwayat.NamaGolongan, &riwayat.StatusKode, &riwayat.StatusNama,
		)
		if err != nil {
			fmt.Printf("Scan error: %v\n", err)
			return nil, err
		}
		// Set valid flags for joined fields
		if riwayat.NamaJenisKP.String == "" {
			riwayat.NamaJenisKP.Valid = false
		} else {
			riwayat.NamaJenisKP.Valid = true
		}
		if riwayat.NamaGolongan.String == "" {
			riwayat.NamaGolongan.Valid = false
		} else {
			riwayat.NamaGolongan.Valid = true
		}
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
		riwayats = append(riwayats, riwayat)
	}

	return riwayats, nil
}

// Create creates a new riwayat golongan with auto approval
func (r *RiwayatGolonganRepository) Create(req *models.CreateRiwayatGolonganRequest, approvedBy int64) (*models.RiwayatGolongan, error) {
	// Parse dates
	var tglSK, tmt time.Time
	var err error

	if req.TglSK != "" {
		tglSK, err = time.Parse("2006-01-02", req.TglSK)
		if err != nil {
			return nil, err
		}
	}

	if req.TMT != "" {
		tmt, err = time.Parse("2006-01-02", req.TMT)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_golongan (
			id_pegawai, id_jenis_kp, id_golongan, masa_kerja, gaji_pokok,
			no_sk, pejabat_ttd, instansi, tgl_sk, tmt, file, catatan, id_status, approved_by, approved_at, c_date, u_date
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 2, $13, NOW(), NOW(), NOW())
		RETURNING id_rigol, id_pegawai, id_jenis_kp, id_golongan, masa_kerja, gaji_pokok,
		no_sk, pejabat_ttd, instansi, tgl_sk, tmt, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatGolongan
	err = r.db.QueryRow(query,
		req.IDPegawai,
		req.IDJenisKP,
		req.IDGolongan,
		nullString(req.MasaKerja),
		nullInt64(req.GajiPokok),
		nullString(req.NoSK),
		nullString(req.PejabatTTD),
		nullString(req.Instansi),
		nullTime(tglSK, req.TglSK != ""),
		nullTime(tmt, req.TMT != ""),
		nullString(req.File),
		nullString(req.Catatan),
		approvedBy,
	).Scan(
		&riwayat.IDRigol, &riwayat.IDPegawai, &riwayat.IDJenisKP, &riwayat.IDGolongan, &riwayat.MasaKerja, &riwayat.GajiPokok,
		&riwayat.NoSK, &riwayat.PejabatTTD, &riwayat.Instansi, &riwayat.TglSK, &riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
	)

	if err != nil {
		return nil, err
	}

	// Set valid flags for joined fields
	if riwayat.NamaJenisKP.String == "" {
		riwayat.NamaJenisKP.Valid = false
	} else {
		riwayat.NamaJenisKP.Valid = true
	}
	if riwayat.NamaGolongan.String == "" {
		riwayat.NamaGolongan.Valid = false
	} else {
		riwayat.NamaGolongan.Valid = true
	}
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

	return &riwayat, nil
}

// CreateUserRiwayat creates a new riwayat golongan with PENDING status for user
func (r *RiwayatGolonganRepository) CreateUserRiwayat(req *models.CreateRiwayatGolonganRequest) (*models.RiwayatGolongan, error) {
	// Parse dates
	var tglSK, tmt time.Time
	var err error

	if req.TglSK != "" {
		tglSK, err = time.Parse("2006-01-02", req.TglSK)
		if err != nil {
			return nil, err
		}
	}

	if req.TMT != "" {
		tmt, err = time.Parse("2006-01-02", req.TMT)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_golongan (
			id_pegawai, id_jenis_kp, id_golongan, masa_kerja, gaji_pokok,
			no_sk, pejabat_ttd, instansi, tgl_sk, tmt, file, catatan, id_status, approved_by, approved_at, c_date, u_date
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 1, NULL, NULL, NOW(), NOW())
		RETURNING id_rigol, id_pegawai, id_jenis_kp, id_golongan, masa_kerja, gaji_pokok,
		no_sk, pejabat_ttd, instansi, tgl_sk, tmt, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatGolongan
	err = r.db.QueryRow(query,
		req.IDPegawai,
		req.IDJenisKP,
		req.IDGolongan,
		nullString(req.MasaKerja),
		nullInt64(req.GajiPokok),
		nullString(req.NoSK),
		nullString(req.PejabatTTD),
		nullString(req.Instansi),
		nullTime(tglSK, req.TglSK != ""),
		nullTime(tmt, req.TMT != ""),
		nullString(req.File),
		nullString(req.Catatan),
	).Scan(
		&riwayat.IDRigol, &riwayat.IDPegawai, &riwayat.IDJenisKP, &riwayat.IDGolongan, &riwayat.MasaKerja, &riwayat.GajiPokok,
		&riwayat.NoSK, &riwayat.PejabatTTD, &riwayat.Instansi, &riwayat.TglSK, &riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
	)

	if err != nil {
		return nil, err
	}

	// Set default values for joined fields
	riwayat.NamaJenisKP.String = ""
	riwayat.NamaJenisKP.Valid = true
	riwayat.NamaGolongan.String = ""
	riwayat.NamaGolongan.Valid = true
	riwayat.StatusKode.String = "PENDING"
	riwayat.StatusKode.Valid = true
	riwayat.StatusNama.String = "Menunggu Persetujuan"
	riwayat.StatusNama.Valid = true

	return &riwayat, nil
}

// Update updates an existing riwayat golongan
func (r *RiwayatGolonganRepository) Update(id int64, req *models.UpdateRiwayatGolonganRequest) (*models.RiwayatGolongan, error) {
	// Parse dates
	var tglSK, tmt time.Time
	var err error

	if req.TglSK != "" {
		tglSK, err = time.Parse("2006-01-02", req.TglSK)
		if err != nil {
			return nil, err
		}
	}

	if req.TMT != "" {
		tmt, err = time.Parse("2006-01-02", req.TMT)
		if err != nil {
			return nil, err
		}
	}

	query := `
		UPDATE simpeg.t_riwayat_golongan SET
			id_jenis_kp = $1,
			id_golongan = $2,
			masa_kerja = $3,
			gaji_pokok = $4,
			no_sk = $5,
			pejabat_ttd = $6,
			instansi = $7,
			tgl_sk = $8,
			tmt = $9,
			file = $10,
			catatan = $11,
			u_date = NOW()
		WHERE id_rigol = $12
	`

	_, err = r.db.Exec(query,
		nullInt64(req.IDJenisKP),
		nullInt64(req.IDGolongan),
		nullString(req.MasaKerja),
		nullInt64(req.GajiPokok),
		nullString(req.NoSK),
		nullString(req.PejabatTTD),
		nullString(req.Instansi),
		nullTime(tglSK, req.TglSK != ""),
		nullTime(tmt, req.TMT != ""),
		nullString(req.File),
		nullString(req.Catatan),
		id,
	)

	if err != nil {
		return nil, err
	}

	return r.GetByID(id)
}

// Delete soft deletes a riwayat golongan
func (r *RiwayatGolonganRepository) Delete(id int64) error {
	query := `UPDATE simpeg.t_riwayat_golongan SET deleted_at = NOW() WHERE id_rigol = $1`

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

// Helper functions for handling nullable values
func nullString(s string) sql.NullString {
	if s == "" {
		return sql.NullString{Valid: false}
	}
	return sql.NullString{String: s, Valid: true}
}

func nullInt64(i int64) sql.NullInt64 {
	if i == 0 {
		return sql.NullInt64{Valid: false}
	}
	return sql.NullInt64{Int64: i, Valid: true}
}

func nullTime(t time.Time, valid bool) sql.NullTime {
	if !valid || t.IsZero() {
		return sql.NullTime{Valid: false}
	}
	return sql.NullTime{Time: t, Valid: true}
}

// GetPending retrieves all riwayat golongan with PENDING status
func (r *RiwayatGolonganRepository) GetPending() ([]models.RiwayatGolongan, error) {
	query := `
		SELECT 
			rg.id_rigol, rg.id_pegawai, rg.id_jenis_kp, rg.id_golongan,
			rg.masa_kerja, rg.gaji_pokok, rg.no_sk, rg.pejabat_ttd, rg.instansi,
			rg.tgl_sk, rg.tmt, rg.file, rg.catatan, rg.id_status, rg.deleted_at, rg.approved_by, rg.approved_at, rg.approval_note, rg.c_date, rg.u_date,
			COALESCE(jkp.nama, '') as nama_jenis_kp,
			COALESCE(g.kode, '') as nama_golongan,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama,
			COALESCE(p.nip, '') as nip_pegawai,
			COALESCE(p.nama, '') as nama_pegawai
		FROM simpeg.t_riwayat_golongan rg
		LEFT JOIN simpeg.m_jenis_kp jkp ON rg.id_jenis_kp = jkp.id
		LEFT JOIN simpeg.m_golongan g ON rg.id_golongan = g.id
		LEFT JOIN simpeg.m_status s ON rg.id_status = s.id
		LEFT JOIN simpeg.t_pegawai p ON rg.id_pegawai = p.id_pegawai
		WHERE rg.id_status = 1 AND rg.deleted_at IS NULL
		ORDER BY rg.c_date DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatGolongan
	for rows.Next() {
		var riwayat models.RiwayatGolongan
		err := rows.Scan(
			&riwayat.IDRigol, &riwayat.IDPegawai, &riwayat.IDJenisKP, &riwayat.IDGolongan,
			&riwayat.MasaKerja, &riwayat.GajiPokok, &riwayat.NoSK, &riwayat.PejabatTTD, &riwayat.Instansi,
			&riwayat.TglSK, &riwayat.TMT, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
			&riwayat.NamaJenisKP, &riwayat.NamaGolongan, &riwayat.StatusKode, &riwayat.StatusNama,
			&riwayat.NIP, &riwayat.NamaPegawai,
		)
		if err != nil {
			return nil, err
		}
		// Set valid flags for joined fields
		if riwayat.NamaJenisKP.String == "" {
			riwayat.NamaJenisKP.Valid = false
		} else {
			riwayat.NamaJenisKP.Valid = true
		}
		if riwayat.NamaGolongan.String == "" {
			riwayat.NamaGolongan.Valid = false
		} else {
			riwayat.NamaGolongan.Valid = true
		}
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

// Approve updates riwayat golongan status to APPROVED
func (r *RiwayatGolonganRepository) Approve(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_golongan 
		SET id_status = 2, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_rigol = $3 AND id_status = 1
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

// Reject updates riwayat golongan status to REJECTED
func (r *RiwayatGolonganRepository) Reject(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_golongan 
		SET id_status = 3, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_rigol = $3 AND id_status = 1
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
