package repositories

import (
	"database/sql"
	"simpeg-backend/models"
)

type AuthRepository struct {
	db *sql.DB
}

func NewAuthRepository(db *sql.DB) *AuthRepository {
	return &AuthRepository{db: db}
}

func (r *AuthRepository) GetPegawaiByNIP(nip string) (*models.PegawaiFull, error) {
	query := `
		SELECT id_pegawai, nip, nama, email, password, no_hp, foto, created_at, updated_at, 
		       is_active, status_pegawai, deleted_at, nik, no_ktp, npwp, nidn, jk, 
		       tgl_lahir, tmp_lahir, agama, alamat
		FROM simpeg.t_pegawai
		WHERE nip = $1 AND deleted_at IS NULL AND is_active = true
	`

	var pegawai models.PegawaiFull
	err := r.db.QueryRow(query, nip).Scan(
		&pegawai.IDPegawai,
		&pegawai.NIP,
		&pegawai.Nama,
		&pegawai.Email,
		&pegawai.Password,
		&pegawai.NoHP,
		&pegawai.Foto,
		&pegawai.CreatedAt,
		&pegawai.UpdatedAt,
		&pegawai.IsActive,
		&pegawai.StatusPegawai,
		&pegawai.DeletedAt,
		&pegawai.NIK,
		&pegawai.NoKTP,
		&pegawai.NPWP,
		&pegawai.NIDN,
		&pegawai.JK,
		&pegawai.TglLahir,
		&pegawai.TmpLahir,
		&pegawai.Agama,
		&pegawai.Alamat,
	)

	if err != nil {
		return nil, err
	}

	return &pegawai, nil
}

func (r *AuthRepository) GetUserRoles(idPegawai int64) ([]models.Role, error) {
	query := `
		SELECT r.id_role, r.nama_role
		FROM simpeg.t_user_role ur
		INNER JOIN simpeg.m_role r ON ur.id_role = r.id_role
		WHERE ur.id_pegawai = $1
	`

	rows, err := r.db.Query(query, idPegawai)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var roles []models.Role
	for rows.Next() {
		var role models.Role
		err := rows.Scan(&role.IDRole, &role.NamaRole)
		if err != nil {
			return nil, err
		}
		roles = append(roles, role)
	}

	return roles, nil
}

func (r *AuthRepository) GetPegawaiByID(idPegawai int64) (*models.PegawaiFull, error) {
	query := `
		SELECT id_pegawai, nip, nama, email, password, no_hp, foto, created_at, updated_at, 
		       is_active, status_pegawai, deleted_at, nik, no_ktp, npwp, nidn, jk, 
		       tgl_lahir, tmp_lahir, agama, alamat
		FROM simpeg.t_pegawai
		WHERE id_pegawai = $1 AND deleted_at IS NULL
	`

	var pegawai models.PegawaiFull
	err := r.db.QueryRow(query, idPegawai).Scan(
		&pegawai.IDPegawai,
		&pegawai.NIP,
		&pegawai.Nama,
		&pegawai.Email,
		&pegawai.Password,
		&pegawai.NoHP,
		&pegawai.Foto,
		&pegawai.CreatedAt,
		&pegawai.UpdatedAt,
		&pegawai.IsActive,
		&pegawai.StatusPegawai,
		&pegawai.DeletedAt,
		&pegawai.NIK,
		&pegawai.NoKTP,
		&pegawai.NPWP,
		&pegawai.NIDN,
		&pegawai.JK,
		&pegawai.TglLahir,
		&pegawai.TmpLahir,
		&pegawai.Agama,
		&pegawai.Alamat,
	)

	if err != nil {
		return nil, err
	}

	return &pegawai, nil
}

func (r *AuthRepository) UpdatePassword(idPegawai int64, hashedPassword string) error {
	query := `
		UPDATE simpeg.t_pegawai 
		SET password = $2, updated_at = CURRENT_TIMESTAMP
		WHERE id_pegawai = $1 AND deleted_at IS NULL
	`

	_, err := r.db.Exec(query, idPegawai, hashedPassword)
	return err
}
