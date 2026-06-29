package repositories

// RekapNilaiRepository handles database operations for rekap nilai data
import (
	"database/sql"
	"fmt"
	"simpeg-backend/models"
)

type RekapNilaiRepository struct {
	DB *sql.DB
}

func NewRekapNilaiRepository(db *sql.DB) *RekapNilaiRepository {
	return &RekapNilaiRepository{DB: db}
}

// GetRekapNilaiByTahun gets all rekap nilai data filtered by tahun
func (r *RekapNilaiRepository) GetRekapNilaiByTahun(tahun int) ([]models.RekapNilai, error) {
	// Debug: Check available years first
	yearsQuery := `SELECT DISTINCT tahun FROM simpeg.t_ppkp ORDER BY tahun DESC`
	yearsRows, err := r.DB.Query(yearsQuery)
	if err == nil {
		defer yearsRows.Close()
		var years []int
		for yearsRows.Next() {
			var year int
			yearsRows.Scan(&year)
			years = append(years, year)
		}
		fmt.Printf("Available years in t_ppkp: %v\n", years)
	}

	// Debug: Check pegawai data
	pegawaiQuery := `SELECT COUNT(*) FROM simpeg.t_pegawai`
	var pegawaiCount int
	r.DB.QueryRow(pegawaiQuery).Scan(&pegawaiCount)
	fmt.Printf("Total pegawai: %d\n", pegawaiCount)

	// Debug: Check specific PPKP records for the year
	ppkpQuery := `SELECT id_pegawai FROM simpeg.t_ppkp WHERE tahun = ?`
	ppkpRows, err := r.DB.Query(ppkpQuery, tahun)
	if err != nil {
		fmt.Printf("Error in PPKP debug query: %v\n", err)
	} else {
		defer ppkpRows.Close()
		for ppkpRows.Next() {
			var idPegawai int64
			ppkpRows.Scan(&idPegawai)
			fmt.Printf("PPKP records - id_pegawai: %d\n", idPegawai)
		}
	}

	query := `
		SELECT 
			p.id_ppkp,
			p.id_pegawai,
			peg.nip,
			peg.nama,
			p.tahun,
			p.kinerja,
			p.orientasi_pelayanan,
			p.integritas,
			p.komitmen,
			p.disiplin,
			p.kerjasama,
			p.kepemimpinan
		FROM simpeg.t_ppkp p
		INNER JOIN simpeg.t_pegawai peg ON p.id_pegawai::bigint = peg.id_pegawai
		WHERE p.tahun = $1
		ORDER BY peg.nip ASC
	`

	rows, err := r.DB.Query(query, tahun)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var rekapNilaiList []models.RekapNilai

	for rows.Next() {
		var rekapNilai models.RekapNilai
		err := rows.Scan(
			&rekapNilai.IDPPKP,
			&rekapNilai.IDPegawai,
			&rekapNilai.NIP,
			&rekapNilai.Nama,
			&rekapNilai.Tahun,
			&rekapNilai.Kinerja,
			&rekapNilai.OrientasiPelayanan,
			&rekapNilai.Integritas,
			&rekapNilai.Komitmen,
			&rekapNilai.Disiplin,
			&rekapNilai.Kerjasama,
			&rekapNilai.Kepemimpinan,
		)
		if err != nil {
			return nil, err
		}
		rekapNilaiList = append(rekapNilaiList, rekapNilai)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return rekapNilaiList, nil
}

// GetAllRekapNilai gets all rekap nilai data without filter
func (r *RekapNilaiRepository) GetAllRekapNilai() ([]models.RekapNilai, error) {
	query := `
		SELECT 
			p.id_ppkp,
			p.id_pegawai,
			peg.nip,
			peg.nama,
			p.tahun,
			p.kinerja,
			p.orientasi_pelayanan,
			p.integritas,
			p.komitmen,
			p.disiplin,
			p.kerjasama,
			p.kepemimpinan
		FROM simpeg.t_ppkp p
		INNER JOIN simpeg.t_pegawai peg ON p.id_pegawai::bigint = peg.id_pegawai
		ORDER BY peg.nip ASC, p.tahun DESC
	`

	rows, err := r.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var rekapNilaiList []models.RekapNilai

	for rows.Next() {
		var rekapNilai models.RekapNilai
		err := rows.Scan(
			&rekapNilai.IDPPKP,
			&rekapNilai.IDPegawai,
			&rekapNilai.NIP,
			&rekapNilai.Nama,
			&rekapNilai.Tahun,
			&rekapNilai.Kinerja,
			&rekapNilai.OrientasiPelayanan,
			&rekapNilai.Integritas,
			&rekapNilai.Komitmen,
			&rekapNilai.Disiplin,
			&rekapNilai.Kerjasama,
			&rekapNilai.Kepemimpinan,
		)
		if err != nil {
			return nil, err
		}
		rekapNilaiList = append(rekapNilaiList, rekapNilai)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return rekapNilaiList, nil
}
