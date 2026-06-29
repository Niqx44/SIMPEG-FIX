package services

import (
	"database/sql"
	"fmt"
	"simpeg-backend/models"
	"strings"
)

type KenaikanPangkatService struct {
	db *sql.DB
}

func NewKenaikanPangkatService(db *sql.DB) *KenaikanPangkatService {
	return &KenaikanPangkatService{
		db: db,
	}
}

func (s *KenaikanPangkatService) GetAllKenaikanPangkat() ([]models.KenaikanPangkat, error) {
	query := `
		WITH latest_riwayat AS (
			SELECT 
				rg.id_pegawai,
				rg.file,
				ROW_NUMBER() OVER (PARTITION BY rg.id_pegawai ORDER BY rg.c_date DESC) as rn
			FROM simpeg.t_riwayat_golongan rg
			WHERE rg.id_status = 2 
			AND rg.deleted_at IS NULL
		)
		SELECT DISTINCT
			p.nip,
			p.nama,
			COALESCE(pend.pendidikan, '-') as pendidikan,
			COALESCE(gol.kode, '-') as golongan,
			COALESCE(TO_CHAR(kep.tmt_gol, 'DD-MM-YYYY'), '-') as tmt_golongan,
			COALESCE(lrg.file, '-') as file
		FROM simpeg.t_pegawai p
		INNER JOIN latest_riwayat lrg ON p.id_pegawai::text = lrg.id_pegawai::text AND lrg.rn = 1
		LEFT JOIN simpeg.t_kepegawaian_pegawai kep ON p.id_pegawai::text = kep.id_pegawai::text
		LEFT JOIN simpeg.m_golongan gol ON kep.id_golongan = gol.id
		LEFT JOIN simpeg.t_pendidikan_pegawai pend ON p.id_pegawai::text = pend.id_pegawai::text
		WHERE p.is_active = true
		AND p.deleted_at IS NULL
		ORDER BY p.nama
	`

	fmt.Printf("Debug: Executing query with DISTINCT to eliminate duplicates\n")

	rows, err := s.db.Query(query)
	if err != nil {
		return nil, fmt.Errorf("error executing query: %w", err)
	}
	defer rows.Close()

	var kenPangkats []models.KenaikanPangkat

	for rows.Next() {
		var kenPangkat models.KenaikanPangkat
		var nip, nama, pendidikan, golongan, tmtGolongan, file sql.NullString

		err := rows.Scan(
			&nip,
			&nama,
			&pendidikan,
			&golongan,
			&tmtGolongan,
			&file,
		)

		if err != nil {
			return nil, fmt.Errorf("error scanning row: %w", err)
		}

		kenPangkat.NIP = s.getStringValue(nip)
		kenPangkat.Nama = s.getStringValue(nama)
		kenPangkat.Pendidikan = s.getStringValue(pendidikan)
		kenPangkat.Golongan = s.getStringValue(golongan)
		kenPangkat.TMTGolongan = s.getStringValue(tmtGolongan)
		kenPangkat.File = s.getStringValue(file)

		kenPangkats = append(kenPangkats, kenPangkat)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating rows: %w", err)
	}

	fmt.Printf("Debug: Found %d kenaikan pangkat records\n", len(kenPangkats))
	return kenPangkats, nil
}

func (s *KenaikanPangkatService) SearchKenaikanPangkat(searchTerm string) ([]models.KenaikanPangkat, error) {
	query := `
		WITH latest_riwayat AS (
			SELECT 
				rg.id_pegawai,
				rg.file,
				ROW_NUMBER() OVER (PARTITION BY rg.id_pegawai ORDER BY rg.c_date DESC) as rn
			FROM simpeg.t_riwayat_golongan rg
			WHERE rg.id_status = 2 
			AND rg.deleted_at IS NULL
		)
		SELECT DISTINCT
			p.nip,
			p.nama,
			COALESCE(pend.pendidikan, '-') as pendidikan,
			COALESCE(gol.kode, '-') as golongan,
			COALESCE(TO_CHAR(kep.tmt_gol, 'DD-MM-YYYY'), '-') as tmt_golongan,
			COALESCE(lrg.file, '-') as file
		FROM simpeg.t_pegawai p
		INNER JOIN latest_riwayat lrg ON p.id_pegawai::text = lrg.id_pegawai::text AND lrg.rn = 1
		LEFT JOIN simpeg.t_kepegawaian_pegawai kep ON p.id_pegawai::text = kep.id_pegawai::text
		LEFT JOIN simpeg.m_golongan gol ON kep.id_golongan = gol.id
		LEFT JOIN simpeg.t_pendidikan_pegawai pend ON p.id_pegawai::text = pend.id_pegawai::text
		WHERE p.is_active = true
		AND p.deleted_at IS NULL
		AND (
			LOWER(p.nip) LIKE LOWER($1) OR
			LOWER(p.nama) LIKE LOWER($1) OR
			LOWER(pend.pendidikan) LIKE LOWER($1) OR
			LOWER(gol.kode) LIKE LOWER($1)
		)
		ORDER BY p.nama
	`

	fmt.Printf("Debug: Executing search query with CTE logic\n")

	searchPattern := "%" + strings.ToLower(searchTerm) + "%"

	rows, err := s.db.Query(query, searchPattern)
	if err != nil {
		return nil, fmt.Errorf("error executing search query: %w", err)
	}
	defer rows.Close()

	var kenPangkats []models.KenaikanPangkat

	for rows.Next() {
		var kenPangkat models.KenaikanPangkat
		var nip, nama, pendidikan, golongan, tmtGolongan, file sql.NullString

		err := rows.Scan(
			&nip,
			&nama,
			&pendidikan,
			&golongan,
			&tmtGolongan,
			&file,
		)

		if err != nil {
			return nil, fmt.Errorf("error scanning search row: %w", err)
		}

		kenPangkat.NIP = s.getStringValue(nip)
		kenPangkat.Nama = s.getStringValue(nama)
		kenPangkat.Pendidikan = s.getStringValue(pendidikan)
		kenPangkat.Golongan = s.getStringValue(golongan)
		kenPangkat.TMTGolongan = s.getStringValue(tmtGolongan)
		kenPangkat.File = s.getStringValue(file)

		kenPangkats = append(kenPangkats, kenPangkat)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating search rows: %w", err)
	}

	fmt.Printf("Debug: Found %d search results for term: %s\n", len(kenPangkats), searchTerm)
	return kenPangkats, nil
}

func (s *KenaikanPangkatService) getStringValue(ns sql.NullString) string {
	if ns.Valid {
		return strings.TrimSpace(ns.String)
	}
	return "-"
}
