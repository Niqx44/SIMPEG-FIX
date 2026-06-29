package repositories

import (
	"database/sql"
	"simpeg-backend/models"
	"time"
)

type PPKPRepository struct {
	db *sql.DB
}

func NewPPKPRepository(db *sql.DB) *PPKPRepository {
	return &PPKPRepository{db: db}
}

// GetAllPegawaiForPPKP retrieves all pegawai for PPKP page (nip, nama only)
func (r *PPKPRepository) GetAllPegawaiForPPKP() ([]models.PegawaiPPKPResponse, error) {
	query := `
		SELECT id_pegawai, nip, nama
		FROM simpeg.t_pegawai
		WHERE deleted_at IS NULL
		ORDER BY nama
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var pegawais []models.PegawaiPPKPResponse
	for rows.Next() {
		var pegawai models.PegawaiPPKPResponse
		err := rows.Scan(&pegawai.IDPegawai, &pegawai.NIP, &pegawai.Nama)
		if err != nil {
			return nil, err
		}
		pegawais = append(pegawais, pegawai)
	}

	return pegawais, nil
}

// GetPPKPByPegawaiID retrieves all PPKP records for a specific pegawai
func (r *PPKPRepository) GetPPKPByPegawaiID(idPegawai int64) ([]models.PPKPWithPegawai, error) {
	query := `
		SELECT 
			pp.id_ppkp, pp.id_pegawai, pp.tahun, pp.kinerja, pp.orientasi_pelayanan, 
			pp.integritas, pp.komitmen, pp.disiplin, pp.kerjasama, pp.kepemimpinan, 
			pp.file, pp.c_date, pp.u_date,
			p.nip, p.nama
		FROM simpeg.t_ppkp pp
		INNER JOIN simpeg.t_pegawai p ON pp.id_pegawai = p.id_pegawai
		WHERE pp.id_pegawai = $1
		ORDER BY pp.tahun DESC
	`

	rows, err := r.db.Query(query, idPegawai)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var ppkpRecords []models.PPKPWithPegawai
	for rows.Next() {
		var ppkp models.PPKPWithPegawai
		err := rows.Scan(
			&ppkp.IDPPKP, &ppkp.IDPegawai, &ppkp.Tahun, &ppkp.Kinerja, &ppkp.OrientasiPelayanan,
			&ppkp.Integritas, &ppkp.Komitmen, &ppkp.Disiplin, &ppkp.Kerjasama, &ppkp.Kepemimpinan,
			&ppkp.File, &ppkp.CDate, &ppkp.UDate,
			&ppkp.NIP, &ppkp.Nama,
		)
		if err != nil {
			return nil, err
		}
		ppkpRecords = append(ppkpRecords, ppkp)
	}

	return ppkpRecords, nil
}

// GetPPKPByID retrieves a specific PPKP record by ID
func (r *PPKPRepository) GetPPKPByID(id int64) (*models.PPKPWithPegawai, error) {
	query := `
		SELECT 
			pp.id_ppkp, pp.id_pegawai, pp.tahun, pp.kinerja, pp.orientasi_pelayanan, 
			pp.integritas, pp.komitmen, pp.disiplin, pp.kerjasama, pp.kepemimpinan, 
			pp.file, pp.c_date, pp.u_date,
			p.nip, p.nama
		FROM simpeg.t_ppkp pp
		INNER JOIN simpeg.t_pegawai p ON pp.id_pegawai = p.id_pegawai
		WHERE pp.id_ppkp = $1
	`

	var ppkp models.PPKPWithPegawai
	err := r.db.QueryRow(query, id).Scan(
		&ppkp.IDPPKP, &ppkp.IDPegawai, &ppkp.Tahun, &ppkp.Kinerja, &ppkp.OrientasiPelayanan,
		&ppkp.Integritas, &ppkp.Komitmen, &ppkp.Disiplin, &ppkp.Kerjasama, &ppkp.Kepemimpinan,
		&ppkp.File, &ppkp.CDate, &ppkp.UDate,
		&ppkp.NIP, &ppkp.Nama,
	)

	if err != nil {
		return nil, err
	}

	return &ppkp, nil
}

// CreatePPKP creates a new PPKP record
func (r *PPKPRepository) CreatePPKP(ppkp *models.PPKP) error {
	query := `
		INSERT INTO simpeg.t_ppkp 
		(id_pegawai, tahun, kinerja, orientasi_pelayanan, integritas, komitmen, disiplin, kerjasama, kepemimpinan, file, c_date, u_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
		RETURNING id_ppkp
	`

	now := time.Now()
	err := r.db.QueryRow(query,
		ppkp.IDPegawai, ppkp.Tahun, ppkp.Kinerja, ppkp.OrientasiPelayanan,
		ppkp.Integritas, ppkp.Komitmen, ppkp.Disiplin, ppkp.Kerjasama,
		ppkp.Kepemimpinan, ppkp.File, now, now,
	).Scan(&ppkp.IDPPKP)

	return err
}

// UpdatePPKP updates an existing PPKP record
func (r *PPKPRepository) UpdatePPKP(ppkp *models.PPKP) error {
	query := `
		UPDATE simpeg.t_ppkp 
		SET tahun = $2, kinerja = $3, orientasi_pelayanan = $4, integritas = $5, 
			komitmen = $6, disiplin = $7, kerjasama = $8, kepemimpinan = $9, 
			file = $10, u_date = $11
		WHERE id_ppkp = $1
	`

	now := time.Now()
	_, err := r.db.Exec(query,
		ppkp.IDPPKP, ppkp.Tahun, ppkp.Kinerja, ppkp.OrientasiPelayanan,
		ppkp.Integritas, ppkp.Komitmen, ppkp.Disiplin, ppkp.Kerjasama,
		ppkp.Kepemimpinan, ppkp.File, now,
	)

	return err
}

// DeletePPKP deletes a PPKP record
func (r *PPKPRepository) DeletePPKP(id int64) error {
	query := `DELETE FROM simpeg.t_ppkp WHERE id_ppkp = $1`
	_, err := r.db.Exec(query, id)
	return err
}

// CheckPPKPExists checks if a PPKP record exists for a pegawai in a specific year
func (r *PPKPRepository) CheckPPKPExists(idPegawai int64, tahun int) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM simpeg.t_ppkp WHERE id_pegawai = $1 AND tahun = $2)`
	
	var exists bool
	err := r.db.QueryRow(query, idPegawai, tahun).Scan(&exists)
	return exists, err
}
