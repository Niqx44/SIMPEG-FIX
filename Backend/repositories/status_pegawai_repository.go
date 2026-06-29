package repositories

import (
	"database/sql"
	"fmt"
	"simpeg-backend/models"
	"time"
)

type StatusPegawaiRepository struct {
	db *sql.DB
}

func NewStatusPegawaiRepository(db *sql.DB) *StatusPegawaiRepository {
	return &StatusPegawaiRepository{db: db}
}

// GetAllStatus gets all status options with optional category filter
func (r *StatusPegawaiRepository) GetAllStatus(kategori string) ([]models.StatusPegawai, error) {
	query := `
		SELECT id_status, nama_status, kategori, deskripsi, created_at, updated_at
		FROM simpeg.m_status_pegawai
	`

	var args []interface{}
	if kategori != "" {
		query += " WHERE kategori = $1"
		args = append(args, kategori)
	}

	query += " ORDER BY kategori, nama_status"

	rows, err := r.db.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var statusList []models.StatusPegawai
	for rows.Next() {
		var status models.StatusPegawai
		err := rows.Scan(
			&status.IDStatus,
			&status.NamaStatus,
			&status.Kategori,
			&status.Deskripsi,
			&status.CreatedAt,
			&status.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		statusList = append(statusList, status)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return statusList, nil
}

// GetStatusByID gets status by ID
func (r *StatusPegawaiRepository) GetStatusByID(idStatus int64) (*models.StatusPegawai, error) {
	query := `
		SELECT id_status, nama_status, kategori, deskripsi, created_at, updated_at
		FROM simpeg.m_status_pegawai
		WHERE id_status = $1
	`

	var status models.StatusPegawai
	err := r.db.QueryRow(query, idStatus).Scan(
		&status.IDStatus,
		&status.NamaStatus,
		&status.Kategori,
		&status.Deskripsi,
		&status.CreatedAt,
		&status.UpdatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("status not found")
		}
		return nil, err
	}

	return &status, nil
}

// ChangePegawaiStatus changes pegawai status and creates history record
func (r *StatusPegawaiRepository) ChangePegawaiStatus(req *models.StatusChangeRequest, changedBy int64) (*models.StatusChangeResponse, error) {
	tx, err := r.db.Begin()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	// Get current status (from status_detail, not status_pegawai)
	var currentStatus string
	var currentStatusID int64
	err = tx.QueryRow(`
		SELECT COALESCE(sp.nama_status, p.status_pegawai, 'Tidak diketahui'), COALESCE(p.id_status_detail, 0)
		FROM simpeg.t_pegawai p
		LEFT JOIN simpeg.m_status_pegawai sp ON p.id_status_detail = sp.id_status
		WHERE p.id_pegawai = $1 AND p.deleted_at IS NULL
	`, req.IDPegawai).Scan(&currentStatus, &currentStatusID)

	if err != nil {
		return nil, err
	}

	// Get new status details
	var newStatus models.StatusPegawai
	err = tx.QueryRow(`
		SELECT id_status, nama_status, kategori, deskripsi
		FROM simpeg.m_status_pegawai
		WHERE id_status = $1
	`, req.IDStatus).Scan(
		&newStatus.IDStatus,
		&newStatus.NamaStatus,
		&newStatus.Kategori,
		&newStatus.Deskripsi,
	)

	if err != nil {
		return nil, err
	}

	// Parse tanggal mulai
	tanggalMulai, err := time.Parse("2006-01-02", req.TanggalMulai)
	if err != nil {
		return nil, fmt.Errorf("invalid tanggal_mulai format: %v", err)
	}

	// Parse tanggal selesai if provided
	var tanggalSelesai *time.Time
	if req.TanggalSelesai != "" {
		parsedTanggalSelesai, err := time.Parse("2006-01-02", req.TanggalSelesai)
		if err != nil {
			return nil, fmt.Errorf("invalid tanggal_selesai format: %v", err)
		}
		tanggalSelesai = &parsedTanggalSelesai
	}

	// Create history record
	var idRiwayat int64
	riwayatQuery := `
		INSERT INTO simpeg.t_riwayat_status (id_pegawai, id_status, tanggal_mulai, tanggal_selesai, keterangan, created_by)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id_riwayat
	`

	err = tx.QueryRow(riwayatQuery, req.IDPegawai, req.IDStatus, tanggalMulai, tanggalSelesai, req.Keterangan, changedBy).Scan(&idRiwayat)
	if err != nil {
		return nil, err
	}

	// Get current status category
	var currentKategori string
	err = tx.QueryRow(`
		SELECT COALESCE(sp.kategori, 'TIDAK_AKTIF')
		FROM simpeg.t_pegawai p
		LEFT JOIN simpeg.m_status_pegawai sp ON p.id_status_detail = sp.id_status
		WHERE p.id_pegawai = $1 AND p.deleted_at IS NULL
	`, req.IDPegawai).Scan(&currentKategori)

	if err != nil {
		fmt.Printf("ERROR: Get current kategori failed: %v\n", err)
		return nil, err
	}

	// Update pegawai - only change status_pegawai and is_active if category changes
	pegawaiQuery := `UPDATE simpeg.t_pegawai SET id_status_detail = $1, 
		status_pegawai = CASE WHEN $2 != $3 THEN 
			CASE WHEN $4 IN ('Aktif', 'Beralih ke Dosen', 'Beralih ke PNS') THEN 'Aktif' 
			WHEN $4 IN ('Diberhentikan', 'Meninggal', 'Pensiun', 'Pindah') THEN 'Tidak Aktif' 
			ELSE COALESCE(CASE WHEN $5 = 'AKTIF' THEN 'Aktif' ELSE 'Tidak Aktif' END, 'Tidak Aktif') END 
		ELSE status_pegawai END, 
		is_active = CASE WHEN $2 != $3 THEN 
			CASE WHEN $4 IN ('Aktif', 'Beralih ke Dosen', 'Beralih ke PNS') THEN true 
			WHEN $4 IN ('Diberhentikan', 'Meninggal', 'Pensiun', 'Pindah') THEN false 
			ELSE COALESCE(CASE WHEN $5 = 'AKTIF' THEN true ELSE false END, false) END 
		ELSE is_active END, 
		status_changed_at = NOW(), status_changed_by = $6 WHERE id_pegawai = $7`

	fmt.Printf("DEBUG: Current kategori: %s, New kategori: %s\n", currentKategori, newStatus.Kategori)
	fmt.Printf("DEBUG: Query: %s\n", pegawaiQuery)
	fmt.Printf("DEBUG: Executing update query with params: id_status=%d, nama_status=%s, kategori=%s, changed_by=%d, id_pegawai=%d\n",
		req.IDStatus, newStatus.NamaStatus, newStatus.Kategori, changedBy, req.IDPegawai)

	_, err = tx.Exec(pegawaiQuery,
		req.IDStatus,         // $1: id_status_detail
		currentKategori,      // $2: current_kategori
		newStatus.Kategori,   // $3: new_kategori
		newStatus.NamaStatus, // $4: new_nama_status (for logic)
		newStatus.Kategori,   // $5: new_kategori (for logic)
		changedBy,            // $6: status_changed_by
		req.IDPegawai,        // $7: id_pegawai
	)
	if err != nil {
		fmt.Printf("ERROR: Update pegawai status failed: %v\n", err)
		return nil, err
	}
	fmt.Printf("DEBUG: Update pegawai status successful\n")

	// Commit transaction
	if err = tx.Commit(); err != nil {
		return nil, err
	}

	// Prepare response
	response := &models.StatusChangeResponse{
		IDRiwayat:    idRiwayat,
		IDPegawai:    req.IDPegawai,
		StatusLama:   currentStatus,
		StatusBaru:   newStatus.NamaStatus,
		TanggalMulai: req.TanggalMulai,
		Keterangan:   req.Keterangan,
		ChangedAt:    time.Now(),
	}

	return response, nil
}

// GetPegawaiStatusHistory gets status change history for a pegawai
func (r *StatusPegawaiRepository) GetPegawaiStatusHistory(idPegawai int64) ([]models.RiwayatStatus, error) {
	query := `
		SELECT rs.id_riwayat, rs.id_pegawai, rs.id_status, rs.tanggal_mulai, rs.tanggal_selesai, 
			   rs.keterangan, rs.created_by, rs.created_at,
			   sp.id_status, sp.nama_status, sp.kategori, sp.deskripsi
		FROM simpeg.t_riwayat_status rs
		JOIN simpeg.m_status_pegawai sp ON rs.id_status = sp.id_status
		WHERE rs.id_pegawai = $1
		ORDER BY rs.tanggal_mulai DESC, rs.created_at DESC
	`

	fmt.Printf("DEBUG: History SQL Query: %s\n", query)

	rows, err := r.db.Query(query, idPegawai)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var history []models.RiwayatStatus
	for rows.Next() {
		var riwayat models.RiwayatStatus
		var statusDetail models.StatusPegawai
		var tanggalSelesai sql.NullTime
		var keterangan sql.NullString
		var createdBy sql.NullInt64
		var statusDetailID sql.NullInt64 // Add this for the 12th field

		err := rows.Scan(
			&riwayat.IDRiwayat,
			&riwayat.IDPegawai,
			&riwayat.IDStatus,
			&riwayat.TanggalMulai,
			&tanggalSelesai,
			&keterangan,
			&createdBy,
			&riwayat.CreatedAt,
			&statusDetailID, // This handles the 12th field
			&statusDetail.NamaStatus,
			&statusDetail.Kategori,
			&statusDetail.Deskripsi,
		)
		if err != nil {
			fmt.Printf("DEBUG: History Scan error: %v\n", err)
			return nil, err
		}

		// Handle nullable fields
		if tanggalSelesai.Valid {
			riwayat.TanggalSelesai = tanggalSelesai.Time.Format("2006-01-02")
		}
		if keterangan.Valid {
			riwayat.Keterangan = keterangan.String
		}
		if createdBy.Valid {
			riwayat.CreatedBy = createdBy.Int64
		}
		if statusDetailID.Valid {
			statusDetail.IDStatus = statusDetailID.Int64
		}

		riwayat.StatusDetail = statusDetail
		history = append(history, riwayat)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return history, nil
}

// GetPegawaiWithStatus gets pegawai with complete status information
func (r *StatusPegawaiRepository) GetPegawaiWithStatus(idPegawai int64) (*models.PegawaiWithStatus, error) {
	// Debug: Check actual table structure
	fmt.Printf("DEBUG: Checking table structure for pegawai %d\n", idPegawai)

	// Get pegawai basic info - select exactly 11 fields to match the Scan()
	pegawaiQuery := `
		SELECT id_pegawai, nip, nama, COALESCE(email, ''), COALESCE(no_hp, ''),
			   is_active, COALESCE(status_pegawai, ''), status_changed_at, created_at, updated_at
		FROM simpeg.t_pegawai p
		WHERE p.id_pegawai = $1 AND p.deleted_at IS NULL
	`

	fmt.Printf("DEBUG: SQL Query: %s\n", pegawaiQuery)

	var pegawai models.PegawaiWithStatus
	err := r.db.QueryRow(pegawaiQuery, idPegawai).Scan(
		&pegawai.IDPegawai,
		&pegawai.NIP,
		&pegawai.Nama,
		&pegawai.Email,
		&pegawai.NoHP,
		&pegawai.IsActive,
		&pegawai.StatusPegawai,
		&pegawai.StatusChangedAt,
		&pegawai.CreatedAt,
		&pegawai.UpdatedAt,
	)

	if err != nil {
		fmt.Printf("DEBUG: Scan error: %v\n", err)
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("pegawai not found")
		}
		return nil, err
	}

	fmt.Printf("DEBUG: Pegawai retrieved successfully\n")

	// Get current status detail separately
	statusQuery := `
		SELECT id_status, nama_status, kategori, deskripsi, created_at, updated_at
		FROM simpeg.m_status_pegawai sp
		WHERE id_status = (SELECT id_status_detail FROM simpeg.t_pegawai WHERE id_pegawai = $1)
	`

	var statusDetail models.StatusPegawai
	err = r.db.QueryRow(statusQuery, idPegawai).Scan(
		&statusDetail.IDStatus,
		&statusDetail.NamaStatus,
		&statusDetail.Kategori,
		&statusDetail.Deskripsi,
		&statusDetail.CreatedAt,
		&statusDetail.UpdatedAt,
	)

	if err != nil && err != sql.ErrNoRows {
		fmt.Printf("DEBUG: Status detail error: %v\n", err)
		return nil, err
	}

	pegawai.StatusDetail = statusDetail

	// Get status history
	history, err := r.GetPegawaiStatusHistory(idPegawai)
	if err != nil {
		fmt.Printf("DEBUG: History error: %v\n", err)
		return nil, err
	}
	pegawai.StatusHistory = history

	return &pegawai, nil
}
