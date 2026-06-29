package repositories

import (
	"database/sql"
	"simpeg-backend/models"
	"time"
)

type RiwayatPendidikanRepository struct {
	db *sql.DB
}

func NewRiwayatPendidikanRepository(db *sql.DB) *RiwayatPendidikanRepository {
	return &RiwayatPendidikanRepository{db: db}
}

// GetByID retrieves a single riwayat pendidikan by ID
func (r *RiwayatPendidikanRepository) GetByID(id int64) (*models.RiwayatPendidikan, error) {
	query := `
		SELECT 
			rp.id_ripen, rp.id_pegawai, rp.jenjang, rp.lembaga, rp.prodi,
			rp.tgl_lulus, rp.no_ijazah, rp.ijazah_cpns, rp.ijazah_terakhir, rp.file, rp.catatan, rp.id_status, rp.deleted_at, rp.approved_by, rp.approved_at, rp.approval_note, rp.c_date, rp.u_date,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_pendidikan rp
		LEFT JOIN simpeg.m_status s ON rp.id_status = s.id
		WHERE rp.id_ripen = $1
	`

	var riwayat models.RiwayatPendidikan
	err := r.db.QueryRow(query, id).Scan(
		&riwayat.IDRipen, &riwayat.IDPegawai, &riwayat.Jenjang, &riwayat.Lembaga, &riwayat.Prodi,
		&riwayat.TglLulus, &riwayat.NoIjazah, &riwayat.IjazahCpns, &riwayat.IjazahTerakhir, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
		&riwayat.StatusKode, &riwayat.StatusNama,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// GetByPegawaiID retrieves all riwayat pendidikan for a specific pegawai
func (r *RiwayatPendidikanRepository) GetByPegawaiID(pegawaiID int64) ([]models.RiwayatPendidikan, error) {
	query := `
		SELECT 
			rp.id_ripen, rp.id_pegawai, rp.jenjang, rp.lembaga, rp.prodi,
			rp.tgl_lulus, rp.no_ijazah, rp.ijazah_cpns, rp.ijazah_terakhir, rp.file, rp.catatan, rp.id_status, rp.deleted_at, rp.approved_by, rp.approved_at, rp.approval_note, rp.c_date, rp.u_date,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama
		FROM simpeg.t_riwayat_pendidikan rp
		LEFT JOIN simpeg.m_status s ON rp.id_status = s.id
		WHERE rp.id_pegawai = $1 AND rp.deleted_at IS NULL
		ORDER BY rp.tgl_lulus DESC NULLS LAST
	`

	rows, err := r.db.Query(query, pegawaiID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var riwayats []models.RiwayatPendidikan
	for rows.Next() {
		var riwayat models.RiwayatPendidikan
		err := rows.Scan(
			&riwayat.IDRipen, &riwayat.IDPegawai, &riwayat.Jenjang, &riwayat.Lembaga, &riwayat.Prodi,
			&riwayat.TglLulus, &riwayat.NoIjazah, &riwayat.IjazahCpns, &riwayat.IjazahTerakhir, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
			&riwayat.StatusKode, &riwayat.StatusNama,
		)
		if err != nil {
			return nil, err
		}
		riwayats = append(riwayats, riwayat)
	}

	return riwayats, nil
}

// Create creates a new riwayat pendidikan with auto approval
func (r *RiwayatPendidikanRepository) Create(req *models.CreateRiwayatPendidikanRequest, approvedBy int64) (*models.RiwayatPendidikan, error) {
	// Parse date
	var tglLulus time.Time
	var err error

	if req.TglLulus != "" {
		tglLulus, err = time.Parse("2006-01-02", req.TglLulus)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_pendidikan 
		(id_pegawai, jenjang, lembaga, prodi, tgl_lulus, no_ijazah, ijazah_cpns, ijazah_terakhir, file, catatan, id_status, approved_by, approved_at, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 2, $11, NOW(), NOW(), NOW())
		RETURNING id_ripen, id_pegawai, jenjang, lembaga, prodi, tgl_lulus, no_ijazah, ijazah_cpns, ijazah_terakhir, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatPendidikan
	err = r.db.QueryRow(query,
		req.IDPegawai, req.Jenjang, req.Lembaga, req.Prodi, tglLulus, req.NoIjazah, req.IjazahCpns, req.IjazahTerakhir, req.File, req.Catatan, approvedBy,
	).Scan(
		&riwayat.IDRipen, &riwayat.IDPegawai, &riwayat.Jenjang, &riwayat.Lembaga, &riwayat.Prodi,
		&riwayat.TglLulus, &riwayat.NoIjazah, &riwayat.IjazahCpns, &riwayat.IjazahTerakhir, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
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

// Update updates an existing riwayat pendidikan
func (r *RiwayatPendidikanRepository) Update(id int64, req *models.UpdateRiwayatPendidikanRequest) (*models.RiwayatPendidikan, error) {
	// Parse date
	var tglLulus time.Time
	var err error

	if req.TglLulus != "" {
		tglLulus, err = time.Parse("2006-01-02", req.TglLulus)
		if err != nil {
			return nil, err
		}
	}

	query := `
		UPDATE simpeg.t_riwayat_pendidikan 
		SET jenjang = $2, lembaga = $3, prodi = $4, tgl_lulus = $5, no_ijazah = $6, ijazah_cpns = $7, ijazah_terakhir = $8, file = $9, catatan = $10, u_date = NOW()
		WHERE id_ripen = $1
		RETURNING id_ripen, id_pegawai, jenjang, lembaga, prodi, tgl_lulus, no_ijazah, ijazah_cpns, ijazah_terakhir, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatPendidikan
	err = r.db.QueryRow(query, id,
		req.Jenjang, req.Lembaga, req.Prodi, tglLulus, req.NoIjazah, req.IjazahCpns, req.IjazahTerakhir, req.File, req.Catatan,
	).Scan(
		&riwayat.IDRipen, &riwayat.IDPegawai, &riwayat.Jenjang, &riwayat.Lembaga, &riwayat.Prodi,
		&riwayat.TglLulus, &riwayat.NoIjazah, &riwayat.IjazahCpns, &riwayat.IjazahTerakhir, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// Delete soft deletes a riwayat pendidikan
func (r *RiwayatPendidikanRepository) Delete(id int64) error {
	query := `UPDATE simpeg.t_riwayat_pendidikan SET deleted_at = NOW() WHERE id_ripen = $1`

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

// CreateUserRiwayat creates a new riwayat pendidikan with PENDING status for user
func (r *RiwayatPendidikanRepository) CreateUserRiwayat(req *models.CreateRiwayatPendidikanRequest) (*models.RiwayatPendidikan, error) {
	// Parse dates
	var tglLulus time.Time
	var err error

	if req.TglLulus != "" {
		tglLulus, err = time.Parse("2006-01-02", req.TglLulus)
		if err != nil {
			return nil, err
		}
	}

	query := `
		INSERT INTO simpeg.t_riwayat_pendidikan 
		(id_pegawai, jenjang, lembaga, prodi, tgl_lulus, no_ijazah, ijazah_cpns, ijazah_terakhir, file, catatan, id_status, approved_by, approved_at, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, NULL, NULL, NOW(), NOW())
		RETURNING id_ripen, id_pegawai, jenjang, lembaga, prodi, tgl_lulus, no_ijazah, ijazah_cpns, ijazah_terakhir, file, catatan, id_status, deleted_at, approved_by, approved_at, approval_note, c_date, u_date
	`

	var riwayat models.RiwayatPendidikan
	err = r.db.QueryRow(query, req.IDPegawai, req.Jenjang, req.Lembaga, req.Prodi, tglLulus, req.NoIjazah, req.IjazahCpns, req.IjazahTerakhir, req.File, req.Catatan).Scan(
		&riwayat.IDRipen, &riwayat.IDPegawai, &riwayat.Jenjang, &riwayat.Lembaga, &riwayat.Prodi, &riwayat.TglLulus, &riwayat.NoIjazah, &riwayat.IjazahCpns, &riwayat.IjazahTerakhir, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
	)

	if err != nil {
		return nil, err
	}

	return &riwayat, nil
}

// GetPending retrieves all riwayat pendidikan with PENDING status
func (r *RiwayatPendidikanRepository) GetPending() ([]models.RiwayatPendidikan, error) {
	query := `
		SELECT 
			rp.id_ripen, rp.id_pegawai, rp.jenjang, rp.lembaga, rp.prodi,
			rp.tgl_lulus, rp.no_ijazah, rp.ijazah_cpns, rp.ijazah_terakhir, rp.file, rp.catatan, rp.id_status, rp.deleted_at, rp.approved_by, rp.approved_at, rp.approval_note, rp.c_date, rp.u_date,
			COALESCE(s.kode, '') as status_kode,
			COALESCE(s.nama, '') as status_nama,
			COALESCE(p.nip, '') as nip_pegawai,
			COALESCE(p.nama, '') as nama_pegawai
		FROM simpeg.t_riwayat_pendidikan rp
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

	var riwayats []models.RiwayatPendidikan
	for rows.Next() {
		var riwayat models.RiwayatPendidikan
		err := rows.Scan(
			&riwayat.IDRipen, &riwayat.IDPegawai, &riwayat.Jenjang, &riwayat.Lembaga, &riwayat.Prodi,
			&riwayat.TglLulus, &riwayat.NoIjazah, &riwayat.IjazahCpns, &riwayat.IjazahTerakhir, &riwayat.File, &riwayat.Catatan, &riwayat.IDStatus, &riwayat.DeletedAt, &riwayat.ApprovedBy, &riwayat.ApprovedAt, &riwayat.ApprovalNote, &riwayat.CDate, &riwayat.UDate,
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

// Approve updates riwayat pendidikan status to APPROVED
func (r *RiwayatPendidikanRepository) Approve(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_pendidikan
		SET id_status = 2, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_ripen = $3
	`
	_, err := r.db.Exec(query, approvedBy, note, id)
	return err
}

// Reject updates riwayat pendidikan status to REJECTED
func (r *RiwayatPendidikanRepository) Reject(id int64, approvedBy int64, note string) error {
	query := `
		UPDATE simpeg.t_riwayat_pendidikan
		SET id_status = 3, approved_by = $1, approved_at = NOW(), approval_note = $2, u_date = NOW()
		WHERE id_ripen = $3
	`
	_, err := r.db.Exec(query, approvedBy, note, id)
	return err
}
