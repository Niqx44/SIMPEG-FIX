package repositories

import (
	"database/sql"
	"fmt"
	"simpeg-backend/models"
	"time"

	"golang.org/x/crypto/bcrypt"
)

type PegawaiFullRepository struct {
	db *sql.DB
}

func NewPegawaiFullRepository(db *sql.DB) *PegawaiFullRepository {
	return &PegawaiFullRepository{db: db}
}

// GetPegawaiFullByID retrieves complete pegawai data from multiple tables
// Only returns pegawai where t_pegawai.deleted_at IS NULL (active pegawai)
// Child tables data included even if pegawai was soft deleted for audit purposes
func (r *PegawaiFullRepository) GetPegawaiFullByID(id int64) (*models.PegawaiFull, error) {
	query := `
		SELECT 
			p.id_pegawai, p.nip, p.nama, p.email, p.no_hp, p.foto, p.is_active, p.status_pegawai,
			p.id_status_detail, p.status_changed_at, p.status_changed_by,
			p.nik, p.no_ktp, p.npwp, p.nidn, p.jk, p.tgl_lahir, p.tmp_lahir, p.agama, p.alamat,
			p.created_at, p.updated_at,
			COALESCE(ap.no_karpeg, '') as no_karpeg,
			kp.tmt_cpns,
			kp.tmt_pns,
			COALESCE(kp.jenis_kepegawaian, '') as jenis_kepegawaian,
			COALESCE(kp.jenis_ketenagaan, '') as jenis_ketenagaan,
			COALESCE(pp.pendidikan, '') as pendidikan_terakhir
		FROM simpeg.t_pegawai p
		LEFT JOIN simpeg.t_administrasi_pegawai ap ON p.id_pegawai = ap.id_pegawai
		LEFT JOIN simpeg.t_kepegawaian_pegawai kp ON p.id_pegawai = kp.id_pegawai
		LEFT JOIN simpeg.t_pendidikan_pegawai pp ON p.id_pegawai = pp.id_pegawai
		WHERE p.id_pegawai = $1 AND p.deleted_at IS NULL
	`

	var pegawai models.PegawaiFull
	err := r.db.QueryRow(query, id).Scan(
		&pegawai.IDPegawai, &pegawai.NIP, &pegawai.Nama, &pegawai.Email, &pegawai.NoHP, &pegawai.Foto,
		&pegawai.IsActive, &pegawai.StatusPegawai, &pegawai.IDStatusDetail, &pegawai.StatusChangedAt, &pegawai.StatusChangedBy,
		&pegawai.NIK, &pegawai.NoKTP, &pegawai.NPWP, &pegawai.NIDN, &pegawai.JK, &pegawai.TglLahir, &pegawai.TmpLahir, &pegawai.Agama,
		&pegawai.Alamat, &pegawai.CreatedAt, &pegawai.UpdatedAt,
		&pegawai.NoKarpeg, &pegawai.TMTCpns, &pegawai.TMTPns, &pegawai.JenisKepegawaian, &pegawai.JenisKetenagaan, &pegawai.PendidikanTerakhir,
	)

	if err != nil {
		return nil, err
	}

	return &pegawai, nil
}

// GetAllPegawaiFull retrieves all complete pegawai data
func (r *PegawaiFullRepository) GetAllPegawaiFull() ([]models.PegawaiFull, error) {
	query := `
		SELECT 
			p.id_pegawai, p.nip, p.nama, p.email, p.no_hp, p.foto, p.is_active, p.status_pegawai,
			p.id_status_detail, p.status_changed_at, p.status_changed_by,
			p.nik, p.no_ktp, p.npwp, p.nidn, p.jk, p.tgl_lahir, p.tmp_lahir, p.agama, p.alamat,
			p.created_at, p.updated_at,
			COALESCE(ap.no_karpeg, '') as no_karpeg,
			kp.tmt_cpns,
			kp.tmt_pns,
			COALESCE(kp.jenis_kepegawaian, '') as jenis_kepegawaian,
			COALESCE(kp.jenis_ketenagaan, '') as jenis_ketenagaan,
			COALESCE(pp.pendidikan, '') as pendidikan_terakhir,
			-- Add status detail fields
			COALESCE(sp.nama_status, '') as status_detail_nama_status,
			COALESCE(sp.kategori, '') as status_detail_kategori,
			COALESCE(sp.deskripsi, '') as status_detail_deskripsi
		FROM simpeg.t_pegawai p
		LEFT JOIN simpeg.t_administrasi_pegawai ap ON p.id_pegawai = ap.id_pegawai
		LEFT JOIN simpeg.t_kepegawaian_pegawai kp ON p.id_pegawai = kp.id_pegawai
		LEFT JOIN simpeg.t_pendidikan_pegawai pp ON p.id_pegawai = pp.id_pegawai
		LEFT JOIN simpeg.m_status_pegawai sp ON p.id_status_detail = sp.id_status
		WHERE p.deleted_at IS NULL
		ORDER BY p.nama ASC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var pegawais []models.PegawaiFull
	for rows.Next() {
		var pegawai models.PegawaiFull
		var statusDetailNamaStatus sql.NullString
		var statusDetailKategori sql.NullString
		var statusDetailDeskripsi sql.NullString

		err := rows.Scan(
			&pegawai.IDPegawai, &pegawai.NIP, &pegawai.Nama, &pegawai.Email, &pegawai.NoHP, &pegawai.Foto,
			&pegawai.IsActive, &pegawai.StatusPegawai, &pegawai.IDStatusDetail, &pegawai.StatusChangedAt, &pegawai.StatusChangedBy,
			&pegawai.NIK, &pegawai.NoKTP, &pegawai.NPWP, &pegawai.NIDN, &pegawai.JK, &pegawai.TglLahir, &pegawai.TmpLahir, &pegawai.Agama,
			&pegawai.Alamat, &pegawai.CreatedAt, &pegawai.UpdatedAt,
			&pegawai.NoKarpeg, &pegawai.TMTCpns, &pegawai.TMTPns, &pegawai.JenisKepegawaian, &pegawai.JenisKetenagaan, &pegawai.PendidikanTerakhir,
			&statusDetailNamaStatus, &statusDetailKategori, &statusDetailDeskripsi,
		)
		if err != nil {
			return nil, err
		}

		// Debug log
		fmt.Printf("DEBUG: Pegawai %s - id_status_detail: %v, status_pegawai: %v, status_detail_nama: %v\n",
			pegawai.Nama, pegawai.IDStatusDetail, pegawai.StatusPegawai, statusDetailNamaStatus.String)

		// Fill status_detail object for frontend compatibility
		if pegawai.IDStatusDetail.Valid && pegawai.IDStatusDetail.Int64 > 0 {
			pegawai.StatusDetail = models.StatusPegawai{
				IDStatus:   pegawai.IDStatusDetail.Int64,
				NamaStatus: statusDetailNamaStatus.String,
				Kategori:   statusDetailKategori.String,
				Deskripsi:  statusDetailDeskripsi.String,
			}
		} else {
			// Set empty status detail if none exists
			kategori := "TIDAK_AKTIF"
			namaStatus := pegawai.StatusPegawai.String
			if pegawai.StatusPegawai.String == "Aktif" {
				kategori = "AKTIF"
			}
			pegawai.StatusDetail = models.StatusPegawai{
				IDStatus:   0,
				NamaStatus: namaStatus, // Use status_pegawai as fallback
				Kategori:   kategori,
				Deskripsi:  "",
			}
		}

		pegawais = append(pegawais, pegawai)
	}

	return pegawais, nil
}

// GetPegawaiPensiun retrieves pegawai data with status pensiun (id_status_detail = 4)
func (r *PegawaiFullRepository) GetPegawaiPensiun() ([]models.PensiunResponse, error) {
	query := `
		SELECT 
			p.id_pegawai, 
			p.nip, 
			p.nama, 
			COALESCE(kp.nama_jabatan, '') as jabatan,
			COALESCE(sp.nama_status, '') as status,
			p.id_status_detail
		FROM simpeg.t_pegawai p
		LEFT JOIN simpeg.t_kepegawaian_pegawai kp ON p.id_pegawai = kp.id_pegawai
		LEFT JOIN simpeg.m_status_pegawai sp ON p.id_status_detail = sp.id_status
		WHERE p.deleted_at IS NULL 
		AND p.id_status_detail = 4
		ORDER BY p.nama ASC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var pensiunList []models.PensiunResponse
	for rows.Next() {
		var pensiun models.PensiunResponse
		err := rows.Scan(
			&pensiun.IDPegawai,
			&pensiun.NIP,
			&pensiun.Nama,
			&pensiun.Jabatan,
			&pensiun.Status,
			&pensiun.IDStatusDetail,
		)
		if err != nil {
			return nil, err
		}

		pensiunList = append(pensiunList, pensiun)
	}

	return pensiunList, nil
}

// UpdateStatusPegawai updates pegawai status
func (r *PegawaiFullRepository) UpdateStatusPegawai(id int64, idStatusDetail int64, userID int64) error {
	query := `
		UPDATE simpeg.t_pegawai 
		SET id_status_detail = $1, 
			status_pegawai = (SELECT nama_status FROM simpeg.m_status_pegawai WHERE id_status = $1),
			status_changed_at = NOW(), 
			status_changed_by = $2,
			updated_at = NOW()
		WHERE id_pegawai = $3
	`

	_, err := r.db.Exec(query, idStatusDetail, userID, id)
	if err != nil {
		return err
	}

	return nil
}

// CreatePegawaiFull creates pegawai data across multiple tables
func (r *PegawaiFullRepository) CreatePegawaiFull(req *models.CreatePegawaiFullRequest, userID int64) (*models.PegawaiFull, error) {
	tx, err := r.db.Begin()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	// Auto-generate default password and hash it
	defaultPassword := "default"
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(defaultPassword), bcrypt.DefaultCost)
	if err != nil {
		return nil, fmt.Errorf("failed to hash password: %v", err)
	}

	// Parse dates
	var tglLahirDate time.Time
	if req.TglLahir != "" {
		tglLahirDate, err = time.Parse("2006-01-02", req.TglLahir)
		if err != nil {
			return nil, fmt.Errorf("invalid tgl_lahir format: %v", err)
		}
	}

	// Insert into t_pegawai
	var idPegawai int64
	pegawaiQuery := `
		INSERT INTO simpeg.t_pegawai (nip, nama, email, no_hp, foto, is_active, status_pegawai, 
			id_status_detail, status_changed_by,
			nik, no_ktp, npwp, nidn, jk, tgl_lahir, tmp_lahir, agama, alamat, password, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, NOW(), NOW())
		RETURNING id_pegawai
	`

	err = tx.QueryRow(pegawaiQuery, req.NIP, req.Nama, req.Email, req.NoHP, req.Foto,
		true, // is_active = true for new pegawai
		req.StatusPegawai, req.IDStatusDetail, userID, req.NIK, req.NoKTP, req.NPWP, req.NIDN, req.JK,
		tglLahirDate, req.TmpLahir, req.Agama, req.Alamat, string(hashedPassword)).Scan(&idPegawai)
	if err != nil {
		return nil, err
	}

	// Insert into t_administrasi_pegawai if no_karpeg is provided
	if req.NoKarpeg != "" {
		adminQuery := `
			INSERT INTO simpeg.t_administrasi_pegawai (id_pegawai, no_karpeg)
			VALUES ($1, $2)
		`
		_, err = tx.Exec(adminQuery, idPegawai, req.NoKarpeg)
		if err != nil {
			return nil, err
		}
	}

	// Insert into t_kepegawaian_pegawai if kepegawaian data is provided
	var tmtCpnsDate, tmtPnsDate time.Time
	var hasKepegawaianData bool

	if req.TMTCpns != "" {
		tmtCpnsDate, err = time.Parse("2006-01-02", req.TMTCpns)
		if err != nil {
			return nil, fmt.Errorf("invalid tmt_cpns format: %v", err)
		}
		hasKepegawaianData = true
	}

	if req.TMTPns != "" {
		tmtPnsDate, err = time.Parse("2006-01-02", req.TMTPns)
		if err != nil {
			return nil, fmt.Errorf("invalid tmt_pns format: %v", err)
		}
		hasKepegawaianData = true
	}

	if req.JenisKepegawaian != "" || req.JenisKetenagaan != "" {
		hasKepegawaianData = true
	}

	if hasKepegawaianData {
		kepegawaianQuery := `
			INSERT INTO simpeg.t_kepegawaian_pegawai (id_pegawai, tmt_cpns, tmt_pns, jenis_kepegawaian, jenis_ketenagaan)
			VALUES ($1, $2, $3, $4, $5)
		`
		_, err = tx.Exec(kepegawaianQuery, idPegawai, tmtCpnsDate, tmtPnsDate, req.JenisKepegawaian, req.JenisKetenagaan)
		if err != nil {
			return nil, err
		}
	}

	// Insert into t_pendidikan_pegawai if pendidikan data is provided
	if req.PendidikanTerakhir != "" {
		pendidikanQuery := `
			INSERT INTO simpeg.t_pendidikan_pegawai (id_pegawai, pendidikan, c_date, u_date)
			VALUES ($1, $2, NOW(), NOW())
		`
		_, err = tx.Exec(pendidikanQuery, idPegawai, req.PendidikanTerakhir)
		if err != nil {
			return nil, err
		}
	}

	// Auto-assign user role (id_role = 2) for new pegawai
	userRoleQuery := `
		INSERT INTO simpeg.t_user_role (id_pegawai, id_role)
		VALUES ($1, 2)
	`
	_, err = tx.Exec(userRoleQuery, idPegawai)
	if err != nil {
		return nil, err
	}

	// Commit transaction
	if err = tx.Commit(); err != nil {
		return nil, err
	}

	// Retrieve the complete pegawai data
	return r.GetPegawaiFullByID(idPegawai)
}

// UpdatePegawaiFull updates pegawai data across multiple tables
func (r *PegawaiFullRepository) UpdatePegawaiFull(id int64, req *models.UpdatePegawaiFullRequest) (*models.PegawaiFull, error) {
	fmt.Printf("=== UPDATE PEGAWAI FULL REPOSITORY ===")
	fmt.Printf("ID: %d", id)
	fmt.Printf("Request: %+v", req)

	tx, err := r.db.Begin()
	if err != nil {
		fmt.Printf("Transaction begin error: %v", err)
		return nil, err
	}
	defer func() {
		if p := recover(); p != nil {
			fmt.Printf("Transaction panic, rolling back: %v", p)
			tx.Rollback()
		}
	}()
	// Parse dates
	var tglLahirDate time.Time
	if req.TglLahir != "" {
		tglLahirDate, err = time.Parse("2006-01-02", req.TglLahir)
		if err != nil {
			return nil, fmt.Errorf("invalid tgl_lahir format: %v", err)
		}
	}

	// Update t_pegawai
	pegawaiQuery := `
		UPDATE simpeg.t_pegawai 
		SET nip = $1, nama = $2, email = $3, no_hp = $4, jk = $5, tmp_lahir = $6, tgl_lahir = $7, no_ktp = $8, agama = $9, nidn = $10, alamat = $11, foto = $12, updated_at = NOW()
		WHERE id_pegawai = $13
	`
	_, err = tx.Exec(pegawaiQuery, req.NIP, req.Nama, req.Email, req.NoHP, req.JK, req.TmpLahir, tglLahirDate, req.NoKTP, req.Agama, req.NIDN, req.Alamat, req.Foto, id)
	if err != nil {
		return nil, err
	}

	// Update or insert t_administrasi_pegawai
	if req.NoKarpeg != "" {
		// Check if record exists
		var exists bool
		checkQuery := "SELECT EXISTS(SELECT 1 FROM simpeg.t_administrasi_pegawai WHERE id_pegawai = $1)"
		err = tx.QueryRow(checkQuery, id).Scan(&exists)
		if err != nil {
			return nil, err
		}

		if exists {
			// Update
			updateQuery := "UPDATE simpeg.t_administrasi_pegawai SET no_karpeg = $1 WHERE id_pegawai = $2"
			_, err = tx.Exec(updateQuery, req.NoKarpeg, id)
		} else {
			// Insert
			insertQuery := "INSERT INTO simpeg.t_administrasi_pegawai (id_pegawai, no_karpeg) VALUES ($1, $2)"
			_, err = tx.Exec(insertQuery, id, req.NoKarpeg)
		}
		if err != nil {
			return nil, err
		}
	}

	// Update or insert t_kepegawaian_pegawai
	var tmtCpnsDate, tmtPnsDate time.Time
	var hasKepegawaianData bool

	if req.TMTCpns != "" {
		tmtCpnsDate, err = time.Parse("2006-01-02", req.TMTCpns)
		if err != nil {
			return nil, fmt.Errorf("invalid tmt_cpns format: %v", err)
		}
		hasKepegawaianData = true
	}

	if req.TMTPns != "" {
		tmtPnsDate, err = time.Parse("2006-01-02", req.TMTPns)
		if err != nil {
			return nil, fmt.Errorf("invalid tmt_pns format: %v", err)
		}
		hasKepegawaianData = true
	}

	if req.JenisKepegawaian != "" || req.JenisKetenagaan != "" {
		hasKepegawaianData = true
	}

	if hasKepegawaianData {
		// Check if record exists
		var exists bool
		checkQuery := "SELECT EXISTS(SELECT 1 FROM simpeg.t_kepegawaian_pegawai WHERE id_pegawai = $1)"
		err = tx.QueryRow(checkQuery, id).Scan(&exists)
		if err != nil {
			return nil, err
		}

		if exists {
			// Update
			updateQuery := "UPDATE simpeg.t_kepegawaian_pegawai SET tmt_cpns = $1, tmt_pns = $2, jenis_kepegawaian = $3, jenis_ketenagaan = $4 WHERE id_pegawai = $5"
			_, err = tx.Exec(updateQuery, tmtCpnsDate, tmtPnsDate, req.JenisKepegawaian, req.JenisKetenagaan, id)
		} else {
			// Insert
			insertQuery := "INSERT INTO simpeg.t_kepegawaian_pegawai (id_pegawai, tmt_cpns, tmt_pns, jenis_kepegawaian, jenis_ketenagaan) VALUES ($1, $2, $3, $4, $5)"
			_, err = tx.Exec(insertQuery, id, tmtCpnsDate, tmtPnsDate, req.JenisKepegawaian, req.JenisKetenagaan)
		}
		if err != nil {
			return nil, err
		}
	}

	// Update or insert t_pendidikan_pegawai
	if req.PendidikanTerakhir != "" {
		// Check if record exists
		var exists bool
		checkQuery := "SELECT EXISTS(SELECT 1 FROM simpeg.t_pendidikan_pegawai WHERE id_pegawai = $1)"
		err = tx.QueryRow(checkQuery, id).Scan(&exists)
		if err != nil {
			return nil, err
		}

		if exists {
			// Update
			updateQuery := "UPDATE simpeg.t_pendidikan_pegawai SET pendidikan = $1, u_date = NOW() WHERE id_pegawai = $2"
			_, err = tx.Exec(updateQuery, req.PendidikanTerakhir, id)
		} else {
			// Insert
			insertQuery := "INSERT INTO simpeg.t_pendidikan_pegawai (id_pegawai, pendidikan, c_date, u_date) VALUES ($1, $2, NOW(), NOW())"
			_, err = tx.Exec(insertQuery, id, req.PendidikanTerakhir)
		}
		if err != nil {
			return nil, err
		}
	}

	// Commit transaction
	if err = tx.Commit(); err != nil {
		return nil, err
	}

	// Retrieve the updated pegawai data
	return r.GetPegawaiFullByID(id)
}

// DeletePegawaiFull soft deletes pegawai (recommended approach)
// Only soft deletes from t_pegawai to preserve data from other forms
// Child tables (t_administrasi_pegawai, t_kepegawaian_pegawai) keep their data
// This allows other forms to continue working and maintains data integrity
func (r *PegawaiFullRepository) DeletePegawaiFull(id int64) error {
	// Soft delete from t_pegawai only
	// Child tables data preserved for other forms integration
	query := `UPDATE simpeg.t_pegawai SET deleted_at = NOW() WHERE id_pegawai = $1`
	_, err := r.db.Exec(query, id)
	return err
}

// GetPegawaiFullByNIP retrieves complete pegawai data by NIP
// Only returns pegawai where t_pegawai.deleted_at IS NULL (active pegawai)
func (r *PegawaiFullRepository) GetPegawaiFullByNIP(nip string) (*models.PegawaiFull, error) {
	query := `
		SELECT 
			p.id_pegawai, p.nip, p.nama, p.email, p.no_hp, p.foto, p.is_active, p.status_pegawai,
			p.id_status_detail, p.status_changed_at, p.status_changed_by,
			p.nik, p.no_ktp, p.npwp, p.nidn, p.jk, p.tgl_lahir, p.tmp_lahir, p.agama, p.alamat,
			p.created_at, p.updated_at,
			COALESCE(ap.no_karpeg, '') as no_karpeg,
			kp.tmt_cpns,
			kp.tmt_pns,
			COALESCE(kp.jenis_kepegawaian, '') as jenis_kepegawaian,
			COALESCE(kp.jenis_ketenagaan, '') as jenis_ketenagaan,
			COALESCE(pp.pendidikan, '') as pendidikan_terakhir
		FROM simpeg.t_pegawai p
		LEFT JOIN simpeg.t_administrasi_pegawai ap ON p.id_pegawai = ap.id_pegawai
		LEFT JOIN simpeg.t_kepegawaian_pegawai kp ON p.id_pegawai = kp.id_pegawai
		LEFT JOIN simpeg.t_pendidikan_pegawai pp ON p.id_pegawai = pp.id_pegawai
		WHERE p.nip = $1 AND p.deleted_at IS NULL
	`

	var pegawai models.PegawaiFull
	err := r.db.QueryRow(query, nip).Scan(
		&pegawai.IDPegawai, &pegawai.NIP, &pegawai.Nama, &pegawai.Email, &pegawai.NoHP, &pegawai.Foto,
		&pegawai.IsActive, &pegawai.StatusPegawai, &pegawai.IDStatusDetail, &pegawai.StatusChangedAt, &pegawai.StatusChangedBy,
		&pegawai.NIK, &pegawai.NoKTP, &pegawai.NPWP, &pegawai.NIDN, &pegawai.JK, &pegawai.TglLahir, &pegawai.TmpLahir, &pegawai.Agama,
		&pegawai.Alamat, &pegawai.CreatedAt, &pegawai.UpdatedAt,
		&pegawai.NoKarpeg, &pegawai.TMTCpns, &pegawai.TMTPns, &pegawai.JenisKepegawaian, &pegawai.JenisKetenagaan, &pegawai.PendidikanTerakhir,
	)

	fmt.Printf("=== GET PEGAWAI BY NIP DEBUG ===")
	fmt.Printf("JenisKetenagaan: %s", pegawai.JenisKetenagaan.String)
	fmt.Printf("PendidikanTerakhir: %s", pegawai.PendidikanTerakhir.String)

	if err != nil {
		return nil, err
	}

	return &pegawai, nil
}

// GetPegawaiFullByIDWithDeleted retrieves pegawai data including deleted ones
// Useful for audit and other forms that need to access deleted pegawai data
func (r *PegawaiFullRepository) GetPegawaiFullByIDWithDeleted(id int64) (*models.PegawaiFull, error) {
	query := `
		SELECT 
			p.id_pegawai, p.nip, p.nama, p.email, p.no_hp, p.foto, p.is_active, p.status_pegawai,
			p.nik, p.no_ktp, p.npwp, p.nidn, p.jk, p.tgl_lahir, p.tmp_lahir, p.agama, p.alamat,
			p.created_at, p.updated_at, p.deleted_at,
			COALESCE(ap.no_karpeg, '') as no_karpeg,
			COALESCE(kp.tmt_cpns, NOW()) as tmt_cpns,
			COALESCE(kp.tmt_pns, NOW()) as tmt_pns,
			COALESCE(kp.jenis_kepegawaian, '') as jenis_kepegawaian
		FROM simpeg.t_pegawai p
		LEFT JOIN simpeg.t_administrasi_pegawai ap ON p.id_pegawai = ap.id_pegawai
		LEFT JOIN simpeg.t_kepegawaian_pegawai kp ON p.id_pegawai = kp.id_pegawai
		WHERE p.id_pegawai = $1
	`

	var pegawai models.PegawaiFull
	err := r.db.QueryRow(query, id).Scan(
		&pegawai.IDPegawai, &pegawai.NIP, &pegawai.Nama, &pegawai.Email, &pegawai.NoHP, &pegawai.Foto,
		&pegawai.IsActive, &pegawai.StatusPegawai, &pegawai.NIK, &pegawai.NoKTP, &pegawai.NPWP,
		&pegawai.NIDN, &pegawai.JK, &pegawai.TglLahir, &pegawai.TmpLahir, &pegawai.Agama,
		&pegawai.Alamat, &pegawai.CreatedAt, &pegawai.UpdatedAt,
		&pegawai.NoKarpeg, &pegawai.TMTCpns, &pegawai.TMTPns, &pegawai.JenisKepegawaian,
	)

	if err != nil {
		return nil, err
	}

	return &pegawai, nil
}

// GetStatusDetailByID retrieves status detail by ID
func (r *PegawaiFullRepository) GetStatusDetailByID(id int64) (*models.StatusPegawai, error) {
	query := `
		SELECT id_status, nama_status, kategori, deskripsi, is_active, created_at, updated_at
		FROM simpeg.m_status_pegawai
		WHERE id_status = $1 AND deleted_at IS NULL
	`

	var status models.StatusPegawai
	err := r.db.QueryRow(query, id).Scan(
		&status.IDStatus,
		&status.NamaStatus,
		&status.Kategori,
		&status.Deskripsi,
		&status.IsActive,
		&status.CreatedAt,
		&status.UpdatedAt,
	)

	if err != nil {
		return nil, err
	}

	return &status, nil
}

// GetStatusDetail retrieves all status detail
func (r *PegawaiFullRepository) GetStatusDetail() ([]*models.StatusPegawai, error) {
	query := `
		SELECT id_status, nama_status, kategori, deskripsi, is_active, created_at, updated_at
		FROM simpeg.m_status_pegawai
		WHERE deleted_at IS NULL
	`

	var status []*models.StatusPegawai
	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var s models.StatusPegawai
		err = rows.Scan(
			&s.IDStatus,
			&s.NamaStatus,
			&s.Kategori,
			&s.Deskripsi,
			&s.IsActive,
			&s.CreatedAt,
			&s.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		status = append(status, &s)
	}

	return status, nil
}

// UpdatePegawaiFullByNIP updates existing pegawai data by NIP
func (r *PegawaiFullRepository) UpdatePegawaiFullByNIP(nip string, req *models.UpdatePegawaiFullRequest) (*models.PegawaiFull, error) {
	// Get pegawai by NIP first to get ID
	pegawai, err := r.GetPegawaiFullByNIP(nip)
	if err != nil {
		return nil, err
	}

	// Use existing UpdatePegawaiFull method
	return r.UpdatePegawaiFull(pegawai.IDPegawai, req)
}

// ResetPassword resets pegawai password to default
func (r *PegawaiFullRepository) ResetPassword(id int64) error {
	// Hash default password
	defaultPassword := "default"
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(defaultPassword), bcrypt.DefaultCost)
	if err != nil {
		return fmt.Errorf("failed to hash password: %v", err)
	}

	// Update password in database
	query := `UPDATE simpeg.t_pegawai SET password = $1, updated_at = NOW() WHERE id_pegawai = $2`
	_, err = r.db.Exec(query, string(hashedPassword), id)
	if err != nil {
		return fmt.Errorf("failed to update password: %v", err)
	}

	return nil
}
