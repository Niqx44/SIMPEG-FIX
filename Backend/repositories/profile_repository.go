package repositories

import (
	"database/sql"
	"simpeg-backend/models"
	"time"
)

type ProfileRepository struct {
	db *sql.DB
}

func NewProfileRepository(db *sql.DB) *ProfileRepository {
	return &ProfileRepository{db: db}
}

func (r *ProfileRepository) GetProfileByID(idPegawai int64) (*models.ProfileResponse, error) {
	query := `
		SELECT 
			p.id_pegawai, p.nip, p.nama, p.email, p.no_hp, p.foto,
			p.nik, p.no_ktp, p.npwp, p.nidn, p.jk, p.tgl_lahir, p.tmp_lahir,
			p.agama, p.alamat, p.status_pegawai, p.id_status_detail,
			p.status_changed_at, p.status_changed_by, p.is_active,
			p.created_at, p.updated_at
		FROM simpeg.t_pegawai p
		WHERE p.id_pegawai = $1
	`

	var profile models.ProfileResponse
	var statusChangedAt sql.NullTime
	var statusChangedBy sql.NullInt64
	var foto sql.NullString
	var nik sql.NullString
	var noKTP sql.NullString
	var npwp sql.NullString
	var nidn sql.NullString
	var jk sql.NullString
	var tglLahir sql.NullTime
	var tmpLahir sql.NullString
	var agama sql.NullString
	var alamat sql.NullString
	var idStatusDetail sql.NullInt64

	err := r.db.QueryRow(query, idPegawai).Scan(
		&profile.IDPegawai, &profile.NIP, &profile.Nama, &profile.Email, &profile.NoHP, &foto,
		&nik, &noKTP, &npwp, &nidn, &jk, &tglLahir, &tmpLahir,
		&agama, &alamat, &profile.StatusPegawai, &idStatusDetail,
		&statusChangedAt, &statusChangedBy, &profile.IsActive,
		&profile.CreatedAt, &profile.UpdatedAt,
	)

	if err != nil {
		return nil, err
	}

	// Handle null values
	if foto.Valid {
		profile.Foto = foto.String
	}
	if nik.Valid {
		profile.NIK = nik.String
	}
	if noKTP.Valid {
		profile.NoKTP = noKTP.String
	}
	if npwp.Valid {
		profile.NPWP = npwp.String
	}
	if nidn.Valid {
		profile.NIDN = nidn.String
	}
	if jk.Valid {
		profile.JK = jk.String
	}
	if tglLahir.Valid {
		profile.TglLahir = tglLahir.Time
	}
	if tmpLahir.Valid {
		profile.TmpLahir = tmpLahir.String
	}
	if agama.Valid {
		profile.Agama = agama.String
	}
	if alamat.Valid {
		profile.Alamat = alamat.String
	}
	if idStatusDetail.Valid {
		profile.IDStatusDetail = int(idStatusDetail.Int64)
	}
	if statusChangedAt.Valid {
		profile.StatusChangedAt = statusChangedAt.Time
	}
	if statusChangedBy.Valid {
		profile.StatusChangedBy = statusChangedBy.Int64
	}

	// Get kepegawaian data
	kepegawaian, err := r.getKepegawaianByPegawaiID(idPegawai)
	if err != nil {
		// Log error but don't fail the entire profile fetch
		// This allows profile to work even when kepegawaian table is empty for testing
		kepegawaian = nil
	}
	if kepegawaian != nil {
		profile.Kepegawaian = kepegawaian
	}

	// Get pendidikan data
	pendidikan, err := r.getPendidikanByPegawaiID(idPegawai)
	if err != nil {
		// Log error but don't fail the entire profile fetch
		// This allows profile to work even when pendidikan table is empty for testing
		pendidikan = nil
	}
	if pendidikan != nil {
		profile.Pendidikan = pendidikan
	}

	// Get status detail if id_status_detail exists
	if profile.IDStatusDetail > 0 {
		statusDetail, err := r.getStatusPegawaiDetail(profile.IDStatusDetail)
		if err != nil {
			// Log error but don't fail the entire profile fetch
			// This allows profile to work even when status detail table is empty for testing
			statusDetail = nil
		}
		if statusDetail != nil {
			profile.StatusDetail = statusDetail
		}
	}

	return &profile, nil
}

func (r *ProfileRepository) getKepegawaianByPegawaiID(idPegawai int64) (*models.KepegawaianProfile, error) {
	query := `
		SELECT 
			id_kepegawaian, id_pegawai, jenis_kepegawaian, jenis_asn,
			tmt_cpns, tmt_pns, masa_kerja, masa_pensiun,
			id_golongan, tmt_gol, id_pangkat, tmt_pangkat,
			id_jns_jabatan, nama_jabatan
		FROM simpeg.t_kepegawaian_pegawai
		WHERE id_pegawai = $1
	`

	var kepegawaian models.KepegawaianProfile
	var tmtCpns, tmtPns, masaPensiun, tmtGol, tmtPangkat sql.NullTime
	var masaKerja sql.NullInt64
	var idGolongan, idPangkat, idJnsJabatan sql.NullInt64
	var jenisKepegawaian, jenisASN, namaJabatan sql.NullString

	err := r.db.QueryRow(query, idPegawai).Scan(
		&kepegawaian.IDKepegawaian, &idPegawai, &jenisKepegawaian, &jenisASN,
		&tmtCpns, &tmtPns, &masaKerja, &masaPensiun,
		&idGolongan, &tmtGol, &idPangkat, &tmtPangkat,
		&idJnsJabatan, &namaJabatan,
	)

	if err != nil {
		return nil, err
	}

	// Handle null values
	if jenisKepegawaian.Valid {
		kepegawaian.JenisKepegawaian = jenisKepegawaian.String
	}
	if jenisASN.Valid {
		kepegawaian.JenisASN = jenisASN.String
	}
	if tmtCpns.Valid {
		kepegawaian.TMTCpns = tmtCpns.Time
	}
	if tmtPns.Valid {
		kepegawaian.TMTPns = tmtPns.Time
	}
	if masaKerja.Valid {
		kepegawaian.MasaKerja = int(masaKerja.Int64)
	}
	if masaPensiun.Valid {
		kepegawaian.MasaPensiun = masaPensiun.Time
	}
	if idGolongan.Valid {
		kepegawaian.IDGolongan = int(idGolongan.Int64)
	}
	if tmtGol.Valid {
		kepegawaian.TMTGol = tmtGol.Time
	}
	if idPangkat.Valid {
		kepegawaian.IDPangkat = int(idPangkat.Int64)
	}
	if tmtPangkat.Valid {
		kepegawaian.TMTPangkat = tmtPangkat.Time
	}
	if idJnsJabatan.Valid {
		kepegawaian.IDJnsJabatan = int(idJnsJabatan.Int64)
	}
	if namaJabatan.Valid {
		kepegawaian.NamaJabatan = namaJabatan.String
	}

	return &kepegawaian, nil
}

func (r *ProfileRepository) getPendidikanByPegawaiID(idPegawai int64) ([]models.PendidikanProfile, error) {
	query := `
		SELECT id_pendidikan, id_pegawai, pendidikan
		FROM simpeg.t_pendidikan_pegawai
		WHERE id_pegawai = $1
		ORDER BY id_pendidikan
	`

	rows, err := r.db.Query(query, idPegawai)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var pendidikan []models.PendidikanProfile
	for rows.Next() {
		var p models.PendidikanProfile
		err := rows.Scan(&p.IDPendidikan, &idPegawai, &p.Pendidikan)
		if err != nil {
			return nil, err
		}
		pendidikan = append(pendidikan, p)
	}

	return pendidikan, nil
}

func (r *ProfileRepository) getStatusPegawaiDetail(idStatus int) (*models.StatusPegawaiDetail, error) {
	query := `
		SELECT id_status, nama_status, kategori, deskripsi, created_at, updated_at, is_active
		FROM simpeg.m_status_pegawai
		WHERE id_status = $1
	`

	var status models.StatusPegawaiDetail
	err := r.db.QueryRow(query, idStatus).Scan(
		&status.IDStatus, &status.NamaStatus, &status.Kategori, &status.Deskripsi,
		&status.CreatedAt, &status.UpdatedAt, &status.IsActive,
	)

	if err != nil {
		return nil, err
	}

	return &status, nil
}

func (r *ProfileRepository) UpdateProfile(idPegawai int64, req *models.UpdateProfileRequest) error {
	// Convert ProfileDate to time.Time for database
	var tglLahir *time.Time
	if req.TglLahir != nil {
		tglLahir = &req.TglLahir.Time
	}

	query := `
		UPDATE simpeg.t_pegawai SET
			nama = COALESCE($1, nama),
			email = COALESCE($2, email),
			no_hp = COALESCE($3, no_hp),
			foto = COALESCE($4, foto),
			nik = COALESCE($5, nik),
			no_ktp = COALESCE($6, no_ktp),
			npwp = COALESCE($7, npwp),
			nidn = COALESCE($8, nidn),
			jk = COALESCE($9, jk),
			tgl_lahir = COALESCE($10, tgl_lahir),
			tmp_lahir = COALESCE($11, tmp_lahir),
			agama = COALESCE($12, agama),
			alamat = COALESCE($13, alamat),
			updated_at = CURRENT_TIMESTAMP
		WHERE id_pegawai = $14
	`

	_, err := r.db.Exec(query,
		req.Nama, req.Email, req.NoHP, req.Foto,
		req.NIK, req.NoKTP, req.NPWP, req.NIDN,
		req.JK, tglLahir, req.TmpLahir, req.Agama, req.Alamat,
		idPegawai,
	)

	return err
}

func (r *ProfileRepository) UpdateKepegawaian(idPegawai int64, req *models.UpdateKepegawaianRequest) error {
	// Check if kepegawaian record exists
	var exists bool
	checkQuery := "SELECT EXISTS(SELECT 1 FROM simpeg.t_kepegawaian_pegawai WHERE id_pegawai = $1)"
	err := r.db.QueryRow(checkQuery, idPegawai).Scan(&exists)
	if err != nil {
		return err
	}

	if exists {
		// Update existing record
		query := `
			UPDATE simpeg.t_kepegawaian_pegawai SET
				jenis_kepegawaian = COALESCE($1, jenis_kepegawaian),
				jenis_asn = COALESCE($2, jenis_asn),
				tmt_cpns = COALESCE($3, tmt_cpns),
				tmt_pns = COALESCE($4, tmt_pns),
				masa_kerja = COALESCE($5, masa_kerja),
				masa_pensiun = COALESCE($6, masa_pensiun),
				id_golongan = COALESCE($7, id_golongan),
				tmt_gol = COALESCE($8, tmt_gol),
				id_pangkat = COALESCE($9, id_pangkat),
				tmt_pangkat = COALESCE($10, tmt_pangkat),
				id_jns_jabatan = COALESCE($11, id_jns_jabatan),
				nama_jabatan = COALESCE($12, nama_jabatan),
				u_date = CURRENT_TIMESTAMP
			WHERE id_pegawai = $13
		`

		_, err = r.db.Exec(query,
			req.JenisKepegawaian, req.JenisASN, req.TMTCpns, req.TMTPns,
			req.MasaKerja, req.MasaPensiun, req.IDGolongan, req.TMTGol,
			req.IDPangkat, req.TMTPangkat, req.IDJnsJabatan, req.NamaJabatan,
			idPegawai,
		)
		return err
	} else {
		// Insert new record
		query := `
			INSERT INTO simpeg.t_kepegawaian_pegawai (
				id_pegawai, jenis_kepegawaian, jenis_asn, tmt_cpns, tmt_pns,
				masa_kerja, masa_pensiun, id_golongan, tmt_gol, id_pangkat,
				tmt_pangkat, id_jns_jabatan, nama_jabatan, c_date, u_date
			) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
		`

		_, err = r.db.Exec(query,
			idPegawai, req.JenisKepegawaian, req.JenisASN, req.TMTCpns, req.TMTPns,
			req.MasaKerja, req.MasaPensiun, req.IDGolongan, req.TMTGol,
			req.IDPangkat, req.TMTPangkat, req.IDJnsJabatan, req.NamaJabatan,
		)
		return err
	}
}
