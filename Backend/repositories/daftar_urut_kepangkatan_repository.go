package repositories

import (
	"database/sql"
	"simpeg-backend/models"
)

type DaftarUrutKepangkatanRepository struct {
	db *sql.DB
}

func NewDaftarUrutKepangkatanRepository(db *sql.DB) *DaftarUrutKepangkatanRepository {
	return &DaftarUrutKepangkatanRepository{db: db}
}

// GetAllDaftarUrutKepangkatan retrieves all data for daftar urut kepangkatan
func (r *DaftarUrutKepangkatanRepository) GetAllDaftarUrutKepangkatan() ([]models.DaftarUrutKepangkatan, error) {
	query := `
		SELECT 
			p.nip,
			p.nama,
			COALESCE(mp.pangkat, '') as pangkat,
			COALESCE(mg.kode, '') as golongan,
			kp.tmt_gol,
			COALESCE(kp.nama_jabatan, '') as jabatan,
			kp.masa_kerja
		FROM simpeg.t_pegawai p
		INNER JOIN simpeg.t_kepegawaian_pegawai kp ON p.id_pegawai = kp.id_pegawai
		LEFT JOIN simpeg.m_pangkat mp ON kp.id_pangkat = mp.id_pangkat
		LEFT JOIN simpeg.m_golongan mg ON kp.id_golongan = mg.id
		WHERE p.deleted_at IS NULL
		ORDER BY mg.kode ASC, kp.tmt_gol ASC, p.nama ASC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var results []models.DaftarUrutKepangkatan
	for rows.Next() {
		var result models.DaftarUrutKepangkatan
		err := rows.Scan(
			&result.NIP,
			&result.Nama,
			&result.Pangkat,
			&result.Golongan,
			&result.TMTGol,
			&result.Jabatan,
			&result.MasaKerja,
		)
		if err != nil {
			return nil, err
		}
		results = append(results, result)
	}

	return results, nil
}
