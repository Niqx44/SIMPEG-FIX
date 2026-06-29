package repositories

import (
	"database/sql"
	"fmt"
	"strings"
	"time"

	"simpeg-backend/models"
)

type CutiRepository struct {
	db *sql.DB
}

func NewCutiRepository(db *sql.DB) *CutiRepository {
	return &CutiRepository{db: db}
}

// GetAllPegawaiForCuti gets all pegawai for cuti page
func (r *CutiRepository) GetAllPegawaiForCuti() ([]models.PegawaiForCuti, error) {
	query := `
		SELECT id_pegawai, nip, nama 
		FROM simpeg.t_pegawai 
		ORDER BY nama ASC
	`

	fmt.Printf("DEBUG: Executing query: %s\n", query)
	rows, err := r.db.Query(query)
	if err != nil {
		fmt.Printf("DEBUG: Error getting all pegawai for cuti: %v\n", err)
		return nil, fmt.Errorf("error getting all pegawai for cuti: %w", err)
	}
	defer rows.Close()

	var pegawais []models.PegawaiForCuti
	for rows.Next() {
		var pegawai models.PegawaiForCuti
		err := rows.Scan(&pegawai.IDPegawai, &pegawai.NIP, &pegawai.Nama)
		if err != nil {
			return nil, fmt.Errorf("error scanning pegawai row: %w", err)
		}
		pegawais = append(pegawais, pegawai)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating pegawai rows: %w", err)
	}

	return pegawais, nil
}

// GetAllCuti gets all cuti with pegawai information
func (r *CutiRepository) GetAllCuti() ([]models.CutiWithPegawai, error) {
	query := `
		SELECT 
			c.id_cuti, c.id_pegawai, p.nip, p.nama,
			c.id_jenis_cuti, c.alasan_cuti, c.mulai_tgl, c.sampai_tgl, 
			c.file_dokumen, c.c_date, c.u_date
		FROM simpeg.t_cuti c
		LEFT JOIN simpeg.t_pegawai p ON c.id_pegawai = p.id_pegawai
		ORDER BY c.u_date DESC
	`

	fmt.Printf("DEBUG: Executing GetAllCuti query: %s\n", query)
	rows, err := r.db.Query(query)
	if err != nil {
		fmt.Printf("DEBUG: Error getting all cuti: %v\n", err)
		return nil, fmt.Errorf("error getting all cuti: %w", err)
	}
	defer rows.Close()

	var cutis []models.CutiWithPegawai
	for rows.Next() {
		var cuti models.CutiWithPegawai
		err := rows.Scan(
			&cuti.IDCuti, &cuti.IDPegawai, &cuti.NIP, &cuti.Nama,
			&cuti.IDJenisCuti, &cuti.AlasanCuti, &cuti.MulaiTgl, &cuti.SampaiTgl,
			&cuti.FileDokumen, &cuti.CDate, &cuti.UDate,
		)
		if err != nil {
			return nil, fmt.Errorf("error scanning cuti row: %w", err)
		}

		// Calculate lama cuti
		cuti.LamaCuti = calculateLamaCuti(cuti.MulaiTgl, cuti.SampaiTgl)
		cutis = append(cutis, cuti)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating cuti rows: %w", err)
	}

	return cutis, nil
}

// GetCutiByID gets a single cuti by ID
func (r *CutiRepository) GetCutiByID(id int) (*models.CutiWithPegawai, error) {
	query := `
		SELECT 
			c.id_cuti, c.id_pegawai, p.nip, p.nama,
			c.id_jenis_cuti, c.alasan_cuti, c.mulai_tgl, c.sampai_tgl, 
			c.file_dokumen, c.c_date, c.u_date
		FROM simpeg.t_cuti c
		LEFT JOIN simpeg.t_pegawai p ON c.id_pegawai = p.id_pegawai
		WHERE c.id_cuti = $1
	`

	var cuti models.CutiWithPegawai
	err := r.db.QueryRow(query, id).Scan(
		&cuti.IDCuti, &cuti.IDPegawai, &cuti.NIP, &cuti.Nama,
		&cuti.IDJenisCuti, &cuti.AlasanCuti, &cuti.MulaiTgl, &cuti.SampaiTgl,
		&cuti.FileDokumen, &cuti.CDate, &cuti.UDate,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("cuti with ID %d not found", id)
		}
		return nil, fmt.Errorf("error getting cuti by ID: %w", err)
	}

	// Calculate lama cuti
	cuti.LamaCuti = calculateLamaCuti(cuti.MulaiTgl, cuti.SampaiTgl)

	return &cuti, nil
}

// CreateCuti creates a new cuti record
func (r *CutiRepository) CreateCuti(cuti *models.Cuti) error {
	query := `
		INSERT INTO simpeg.t_cuti (id_pegawai, id_jenis_cuti, alasan_cuti, mulai_tgl, sampai_tgl, file_dokumen, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id_cuti
	`

	now := time.Now()
	err := r.db.QueryRow(query,
		cuti.IDPegawai, cuti.IDJenisCuti, cuti.AlasanCuti,
		cuti.MulaiTgl.Time, cuti.SampaiTgl.Time, cuti.FileDokumen,
		now, now,
	).Scan(&cuti.IDCuti)

	if err != nil {
		return fmt.Errorf("error creating cuti: %w", err)
	}

	cuti.CDate = now
	cuti.UDate = now

	return nil
}

// UpdateCuti updates an existing cuti record
func (r *CutiRepository) UpdateCuti(cuti *models.Cuti) error {
	query := `
		UPDATE simpeg.t_cuti 
		SET id_jenis_cuti = $1, alasan_cuti = $2, mulai_tgl = $3, sampai_tgl = $4, 
		    file_dokumen = $5, u_date = $6
		WHERE id_cuti = $7
	`

	now := time.Now()
	result, err := r.db.Exec(query,
		cuti.IDJenisCuti, cuti.AlasanCuti, cuti.MulaiTgl.Time, cuti.SampaiTgl.Time,
		cuti.FileDokumen, now, cuti.IDCuti,
	)

	if err != nil {
		return fmt.Errorf("error updating cuti: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("error getting rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("cuti with ID %d not found", cuti.IDCuti)
	}

	cuti.UDate = now
	return nil
}

// DeleteCuti deletes a cuti record
func (r *CutiRepository) DeleteCuti(id int) error {
	query := `DELETE FROM simpeg.t_cuti WHERE id_cuti = $1`

	result, err := r.db.Exec(query, id)
	if err != nil {
		return fmt.Errorf("error deleting cuti: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("error getting rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("cuti with ID %d not found", id)
	}

	return nil
}

// CheckCutiExists checks if a cuti record exists
func (r *CutiRepository) CheckCutiExists(id int) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM simpeg.t_cuti WHERE id_cuti = $1)`

	var exists bool
	err := r.db.QueryRow(query, id).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("error checking cuti existence: %w", err)
	}

	return exists, nil
}

// SearchPegawai searches pegawai by NIP or Nama
func (r *CutiRepository) SearchPegawai(searchTerm string) ([]models.PegawaiForCuti, error) {
	query := `
		SELECT id_pegawai, nip, nama 
		FROM simpeg.t_pegawai 
		WHERE nip ILIKE $1 OR nama ILIKE $1
		ORDER BY nama ASC
		LIMIT 10
	`

	searchPattern := "%" + strings.ToLower(searchTerm) + "%"

	rows, err := r.db.Query(query, searchPattern)
	if err != nil {
		return nil, fmt.Errorf("error searching pegawai: %w", err)
	}
	defer rows.Close()

	var pegawais []models.PegawaiForCuti
	for rows.Next() {
		var pegawai models.PegawaiForCuti
		err := rows.Scan(&pegawai.IDPegawai, &pegawai.NIP, &pegawai.Nama)
		if err != nil {
			return nil, fmt.Errorf("error scanning pegawai row: %w", err)
		}
		pegawais = append(pegawais, pegawai)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating pegawai rows: %w", err)
	}

	return pegawais, nil
}

// GetJenisCutiIDByName gets jenis cuti ID by name
func (r *CutiRepository) GetJenisCutiIDByName(nama string) (int, error) {
	query := `SELECT id FROM simpeg.m_jenis_cuti WHERE nama = $1`

	var id int
	err := r.db.QueryRow(query, nama).Scan(&id)
	if err != nil {
		return 0, fmt.Errorf("jenis cuti '%s' tidak ditemukan", nama)
	}

	return id, nil
}

// GetAllJenisCuti gets all jenis cuti for dropdown
func (r *CutiRepository) GetAllJenisCuti() ([]models.JenisCuti, error) {
	query := `SELECT id, nama FROM simpeg.m_jenis_cuti ORDER BY nama ASC`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, fmt.Errorf("error getting all jenis cuti: %w", err)
	}
	defer rows.Close()

	var jenisCutiList []models.JenisCuti
	for rows.Next() {
		var jenisCuti models.JenisCuti
		err := rows.Scan(&jenisCuti.ID, &jenisCuti.Nama)
		if err != nil {
			return nil, fmt.Errorf("error scanning jenis cuti row: %w", err)
		}
		jenisCutiList = append(jenisCutiList, jenisCuti)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating jenis cuti rows: %w", err)
	}

	return jenisCutiList, nil
}

// calculateLamaCuti calculates the duration between two dates
func calculateLamaCuti(mulai, sampai time.Time) string {
	if mulai.After(sampai) {
		return "0 hari"
	}

	years := sampai.Year() - mulai.Year()
	months := int(sampai.Month()) - int(mulai.Month())
	days := sampai.Day() - mulai.Day()

	// Adjust for negative days
	if days < 0 {
		// Get the last day of the previous month
		lastMonth := sampai.AddDate(0, -1, 0)
		daysInLastMonth := time.Date(lastMonth.Year(), lastMonth.Month(), 0, 0, 0, 0, 0, time.UTC).Day()
		days += daysInLastMonth
		months--
	}

	// Adjust for negative months
	if months < 0 {
		months += 12
		years--
	}

	var parts []string

	if years > 0 {
		if years == 1 {
			parts = append(parts, "1 tahun")
		} else {
			parts = append(parts, fmt.Sprintf("%d tahun", years))
		}
	}

	if months > 0 {
		if months == 1 {
			parts = append(parts, "1 bulan")
		} else {
			parts = append(parts, fmt.Sprintf("%d bulan", months))
		}
	}

	if days > 0 {
		if days == 1 {
			parts = append(parts, "1 hari")
		} else {
			parts = append(parts, fmt.Sprintf("%d hari", days))
		}
	}

	if len(parts) == 0 {
		return "0 hari"
	}

	return strings.Join(parts, " ")
}
