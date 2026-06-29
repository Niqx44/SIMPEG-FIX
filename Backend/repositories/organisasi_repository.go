package repositories

import (
	"database/sql"
	"fmt"
	"log"
	"simpeg-backend/models"
	"time"
)

type OrganisasiRepository struct {
	DB *sql.DB
}

func NewOrganisasiRepository(db *sql.DB) *OrganisasiRepository {
	return &OrganisasiRepository{DB: db}
}

func (r *OrganisasiRepository) GetAllOrganisasi() ([]models.Organisasi, error) {
	query := `
		SELECT id_org, kode_org, nama_org, eselon, org_induk, pimpinan, jab_pimpinan, c_date
		FROM simpeg.t_organisasi
		ORDER BY kode_org ASC
	`

	rows, err := r.DB.Query(query)
	if err != nil {
		log.Printf("Error getting all organisasi: %v", err)
		return nil, err
	}
	defer rows.Close()

	var organisasiList []models.Organisasi
	for rows.Next() {
		var org models.Organisasi
		err := rows.Scan(
			&org.IDOrg,
			&org.KodeOrg,
			&org.NamaOrg,
			&org.Eselon,
			&org.OrgInduk,
			&org.Pimpinan,
			&org.JabPimpinan,
			&org.CDate,
		)
		if err != nil {
			log.Printf("Error scanning organisasi row: %v", err)
			return nil, err
		}
		organisasiList = append(organisasiList, org)
	}

	if err = rows.Err(); err != nil {
		log.Printf("Error iterating organisasi rows: %v", err)
		return nil, err
	}

	return organisasiList, nil
}

func (r *OrganisasiRepository) GetOrganisasiByID(id int) (*models.Organisasi, error) {
	query := `
		SELECT id_org, kode_org, nama_org, eselon, org_induk, pimpinan, jab_pimpinan, c_date
		FROM simpeg.t_organisasi
		WHERE id_org = $1
	`

	var org models.Organisasi
	err := r.DB.QueryRow(query, id).Scan(
		&org.IDOrg,
		&org.KodeOrg,
		&org.NamaOrg,
		&org.Eselon,
		&org.OrgInduk,
		&org.Pimpinan,
		&org.JabPimpinan,
		&org.CDate,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("organisasi with id %d not found", id)
		}
		log.Printf("Error getting organisasi by id %d: %v", id, err)
		return nil, err
	}

	return &org, nil
}

func (r *OrganisasiRepository) CheckKodeOrgExists(kodeOrg string, excludeID int) (bool, error) {
	var count int
	var query string
	var args []interface{}

	if excludeID > 0 {
		query = `
			SELECT COUNT(*) 
			FROM simpeg.t_organisasi 
			WHERE kode_org = $1 AND id_org != $2
		`
		args = []interface{}{kodeOrg, excludeID}
	} else {
		query = `
			SELECT COUNT(*) 
			FROM simpeg.t_organisasi 
			WHERE kode_org = $1
		`
		args = []interface{}{kodeOrg}
	}

	err := r.DB.QueryRow(query, args...).Scan(&count)
	if err != nil {
		log.Printf("Error checking kode_org existence: %v", err)
		return false, err
	}

	return count > 0, nil
}

func (r *OrganisasiRepository) CreateOrganisasi(req models.CreateOrganisasiRequest) (*models.Organisasi, error) {
	exists, err := r.CheckKodeOrgExists(req.KodeOrg, 0)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, fmt.Errorf("kode organisasi %s sudah ada", req.KodeOrg)
	}

	query := `
		INSERT INTO simpeg.t_organisasi (kode_org, nama_org, eselon, org_induk, pimpinan, jab_pimpinan, c_date)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id_org, kode_org, nama_org, eselon, org_induk, pimpinan, jab_pimpinan, c_date
	`

	var org models.Organisasi
	err = r.DB.QueryRow(query,
		req.KodeOrg,
		req.NamaOrg,
		req.Eselon,
		req.OrgInduk,
		req.Pimpinan,
		req.JabPimpinan,
		time.Now(),
	).Scan(
		&org.IDOrg,
		&org.KodeOrg,
		&org.NamaOrg,
		&org.Eselon,
		&org.OrgInduk,
		&org.Pimpinan,
		&org.JabPimpinan,
		&org.CDate,
	)

	if err != nil {
		log.Printf("Error creating organisasi: %v", err)
		return nil, err
	}

	return &org, nil
}

func (r *OrganisasiRepository) UpdateOrganisasi(id int, req models.UpdateOrganisasiRequest) (*models.Organisasi, error) {
	exists, err := r.CheckKodeOrgExists(req.KodeOrg, id)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, fmt.Errorf("kode organisasi %s sudah ada", req.KodeOrg)
	}

	query := `
		UPDATE simpeg.t_organisasi 
		SET kode_org = $1, nama_org = $2, eselon = $3, org_induk = $4, pimpinan = $5, jab_pimpinan = $6
		WHERE id_org = $7
		RETURNING id_org, kode_org, nama_org, eselon, org_induk, pimpinan, jab_pimpinan, c_date
	`

	var org models.Organisasi
	err = r.DB.QueryRow(query,
		req.KodeOrg,
		req.NamaOrg,
		req.Eselon,
		req.OrgInduk,
		req.Pimpinan,
		req.JabPimpinan,
		id,
	).Scan(
		&org.IDOrg,
		&org.KodeOrg,
		&org.NamaOrg,
		&org.Eselon,
		&org.OrgInduk,
		&org.Pimpinan,
		&org.JabPimpinan,
		&org.CDate,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("organisasi with id %d not found", id)
		}
		log.Printf("Error updating organisasi: %v", err)
		return nil, err
	}

	return &org, nil
}

func (r *OrganisasiRepository) DeleteOrganisasi(id int) error {
	query := `DELETE FROM simpeg.t_organisasi WHERE id_org = $1`

	result, err := r.DB.Exec(query, id)
	if err != nil {
		log.Printf("Error deleting organisasi: %v", err)
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		log.Printf("Error getting rows affected: %v", err)
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf("organisasi with id %d not found", id)
	}

	return nil
}
