package repositories

import (
	"database/sql"
	"log"
	"simpeg-backend/models"
)

type DashboardRepository struct {
	db *sql.DB
}

func NewDashboardRepository(db *sql.DB) *DashboardRepository {
	return &DashboardRepository{db: db}
}

// GetOverviewCards retrieves data for the 4 overview cards
func (r *DashboardRepository) GetOverviewCards() (*models.OverviewCards, error) {
	overview := &models.OverviewCards{}

	// Get total pegawai from t_pegawai (exclude deleted)
	query := `SELECT COUNT(*) FROM simpeg.t_pegawai WHERE deleted_at IS NULL`
	err := r.db.QueryRow(query).Scan(&overview.TotalPegawai)
	if err != nil {
		return nil, err
	}

	// Get tenaga pendidik from t_kepegawaian_pegawai where jenis_ketenagaan = 'Tenaga Pendidik'
	query = `SELECT COUNT(*) FROM simpeg.t_kepegawaian_pegawai kp 
			 INNER JOIN simpeg.t_pegawai p ON kp.id_pegawai = p.id_pegawai 
			 WHERE kp.jenis_ketenagaan = 'Tenaga Pendidik' AND p.deleted_at IS NULL`
	err = r.db.QueryRow(query).Scan(&overview.TenagaPendidik)
	if err != nil {
		return nil, err
	}

	// Get tenaga kependidikan from t_kepegawaian_pegawai where jenis_ketenagaan = 'Tendik'
	query = `SELECT COUNT(*) FROM simpeg.t_kepegawaian_pegawai kp 
			 INNER JOIN simpeg.t_pegawai p ON kp.id_pegawai = p.id_pegawai 
			 WHERE kp.jenis_ketenagaan = 'Tendik' AND p.deleted_at IS NULL`
	err = r.db.QueryRow(query).Scan(&overview.TenagaKependidikan)
	if err != nil {
		return nil, err
	}

	// Get total unit kerja from m_unit
	query = `SELECT COUNT(*) FROM simpeg.m_unit WHERE is_active = true`
	err = r.db.QueryRow(query).Scan(&overview.UnitKerja)
	if err != nil {
		return nil, err
	}

	return overview, nil
}

// GetGolonganStatistics retrieves data for golongan chart
func (r *DashboardRepository) GetGolonganStatistics() ([]models.GolonganStat, error) {
	query := `
		SELECT 
			COALESCE(g.kode, 'Tidak Diketahui') as name,
			COUNT(*) as amount
		FROM simpeg.t_kepegawaian_pegawai kp
		INNER JOIN simpeg.t_pegawai p ON kp.id_pegawai = p.id_pegawai
		LEFT JOIN simpeg.m_golongan g ON kp.id_golongan = g.id
		WHERE p.deleted_at IS NULL AND kp.id_golongan IS NOT NULL
		GROUP BY g.kode
		ORDER BY g.kode DESC
	`

	log.Printf("Executing golongan query: %s", query)
	rows, err := r.db.Query(query)
	if err != nil {
		log.Printf("Error executing golongan query: %v", err)
		return nil, err
	}
	defer rows.Close()

	var golonganStats []models.GolonganStat
	for rows.Next() {
		var stat models.GolonganStat
		err := rows.Scan(&stat.Name, &stat.Amount)
		if err != nil {
			log.Printf("Error scanning golongan row: %v", err)
			return nil, err
		}
		golonganStats = append(golonganStats, stat)
		log.Printf("Golongan stat: %+v", stat)
	}

	log.Printf("Total golongan stats: %d", len(golonganStats))

	// If no data found, return empty array (frontend will handle this)
	if len(golonganStats) == 0 {
		log.Printf("No golongan data found in database")
	}

	return golonganStats, nil
}

// GetPendidikanStatistics retrieves data for pendidikan chart
func (r *DashboardRepository) GetPendidikanStatistics() ([]models.PendidikanStat, error) {
	query := `
		SELECT 
			pendidikan_level as x,
			COUNT(*) as y
		FROM (
			SELECT 
				CASE 
					WHEN pp.pendidikan ILIKE '%s3%' THEN 'S3'
					WHEN pp.pendidikan ILIKE '%s2%' THEN 'S2'
					WHEN pp.pendidikan ILIKE '%s1%' THEN 'S1'
					WHEN pp.pendidikan ILIKE '%d4%' THEN 'D4'
					WHEN pp.pendidikan ILIKE '%d3%' THEN 'D3'
					WHEN pp.pendidikan ILIKE '%d2%' THEN 'D2'
					WHEN pp.pendidikan ILIKE '%d1%' THEN 'D1'
					WHEN pp.pendidikan ILIKE '%sd%' THEN 'SD'
					WHEN pp.pendidikan ILIKE '%smp%' THEN 'SMP'
					WHEN pp.pendidikan ILIKE '%sma%' THEN 'SMA'
					ELSE 'Lainnya'
				END as pendidikan_level
			FROM simpeg.t_pendidikan_pegawai pp
			INNER JOIN simpeg.t_pegawai p ON pp.id_pegawai = p.id_pegawai
			WHERE p.deleted_at IS NULL AND pp.pendidikan IS NOT NULL AND pp.pendidikan != ''
		) AS subquery
		GROUP BY pendidikan_level
		ORDER BY 
			CASE 
				WHEN pendidikan_level = 'S3' THEN 1
				WHEN pendidikan_level = 'S2' THEN 2
				WHEN pendidikan_level = 'S1' THEN 3
				WHEN pendidikan_level = 'D4' THEN 4
				WHEN pendidikan_level = 'D3' THEN 5
				WHEN pendidikan_level = 'D2' THEN 6
				WHEN pendidikan_level = 'D1' THEN 7
				WHEN pendidikan_level = 'SMA' THEN 8
				WHEN pendidikan_level = 'SMP' THEN 9
				WHEN pendidikan_level = 'SD' THEN 10
				ELSE 11
			END
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var pendidikanStats []models.PendidikanStat
	for rows.Next() {
		var stat models.PendidikanStat
		err := rows.Scan(&stat.X, &stat.Y)
		if err != nil {
			return nil, err
		}
		pendidikanStats = append(pendidikanStats, stat)
	}

	log.Printf("Total pendidikan stats: %d", len(pendidikanStats))

	// If no data found, return empty array (frontend will handle this)
	if len(pendidikanStats) == 0 {
		log.Printf("No pendidikan data found in database")
	}

	return pendidikanStats, nil
}
