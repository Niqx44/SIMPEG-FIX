package repositories

import (
	"database/sql"
	"simpeg-backend/models"
	"time"
)

type NotifikasiRepository struct {
	db *sql.DB
}

func NewNotifikasiRepository(db *sql.DB) *NotifikasiRepository {
	return &NotifikasiRepository{db: db}
}

// Create creates a new notification
func (r *NotifikasiRepository) Create(req *models.CreateNotifikasiRequest) (*models.Notifikasi, error) {
	query := `
		INSERT INTO simpeg.t_notifikasi (id_pegawai, jenis_notif, judul, deskripsi, is_read, status, c_date, u_date)
		VALUES ($1, $2, $3, $4, false, 'active', $5, $6)
		RETURNING id_notif, id_pegawai, jenis_notif, judul, deskripsi, is_read, status, c_date, u_date
	`

	now := time.Now()
	var notifikasi models.Notifikasi

	err := r.db.QueryRow(query, req.IDPegawai, req.JenisNotif, req.Judul, req.Deskripsi, now, now).Scan(
		&notifikasi.IDNotif,
		&notifikasi.IDPegawai,
		&notifikasi.JenisNotif,
		&notifikasi.Judul,
		&notifikasi.Deskripsi,
		&notifikasi.IsRead,
		&notifikasi.Status,
		&notifikasi.CDate,
		&notifikasi.UDate,
	)

	if err != nil {
		return nil, err
	}

	return &notifikasi, nil
}

// GetByID retrieves a single notification by ID
func (r *NotifikasiRepository) GetByID(id int64) (*models.Notifikasi, error) {
	query := `
		SELECT id_notif, id_pegawai, jenis_notif, judul, deskripsi, is_read, status, c_date, u_date
		FROM simpeg.t_notifikasi
		WHERE id_notif = $1 AND status = 'active'
	`

	var notifikasi models.Notifikasi
	err := r.db.QueryRow(query, id).Scan(
		&notifikasi.IDNotif,
		&notifikasi.IDPegawai,
		&notifikasi.JenisNotif,
		&notifikasi.Judul,
		&notifikasi.Deskripsi,
		&notifikasi.IsRead,
		&notifikasi.Status,
		&notifikasi.CDate,
		&notifikasi.UDate,
	)

	if err != nil {
		return nil, err
	}

	return &notifikasi, nil
}

// GetByPegawaiID retrieves all notifications for a specific pegawai
func (r *NotifikasiRepository) GetByPegawaiID(pegawaiID int64) ([]models.Notifikasi, error) {
	query := `
		SELECT id_notif, id_pegawai, jenis_notif, judul, deskripsi, is_read, status, c_date, u_date
		FROM simpeg.t_notifikasi
		WHERE id_pegawai = $1 AND status = 'active'
		ORDER BY c_date DESC
	`

	rows, err := r.db.Query(query, pegawaiID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var notifikasis []models.Notifikasi
	for rows.Next() {
		var notifikasi models.Notifikasi
		err := rows.Scan(
			&notifikasi.IDNotif,
			&notifikasi.IDPegawai,
			&notifikasi.JenisNotif,
			&notifikasi.Judul,
			&notifikasi.Deskripsi,
			&notifikasi.IsRead,
			&notifikasi.Status,
			&notifikasi.CDate,
			&notifikasi.UDate,
		)
		if err != nil {
			return nil, err
		}
		notifikasis = append(notifikasis, notifikasi)
	}

	return notifikasis, nil
}

// MarkAsRead marks a notification as read
func (r *NotifikasiRepository) MarkAsRead(id int64) error {
	query := `
		UPDATE simpeg.t_notifikasi
		SET is_read = true, u_date = $1
		WHERE id_notif = $2
	`

	_, err := r.db.Exec(query, time.Now(), id)
	return err
}

// GetAll retrieves all notifications (for admin)
func (r *NotifikasiRepository) GetAll() ([]models.Notifikasi, error) {
	query := `
		SELECT n.id_notif, n.id_pegawai, n.jenis_notif, n.judul, n.deskripsi, n.is_read, n.status, n.c_date, n.u_date
		FROM simpeg.t_notifikasi n
		WHERE n.status = 'active'
		ORDER BY n.c_date DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var notifikasis []models.Notifikasi
	for rows.Next() {
		var notifikasi models.Notifikasi
		err := rows.Scan(
			&notifikasi.IDNotif,
			&notifikasi.IDPegawai,
			&notifikasi.JenisNotif,
			&notifikasi.Judul,
			&notifikasi.Deskripsi,
			&notifikasi.IsRead,
			&notifikasi.Status,
			&notifikasi.CDate,
			&notifikasi.UDate,
		)
		if err != nil {
			return nil, err
		}
		notifikasis = append(notifikasis, notifikasi)
	}

	return notifikasis, nil
}

// GetAllWithPegawai retrieves all notifications with pegawai data (for admin)
func (r *NotifikasiRepository) GetAllWithPegawai() ([]models.NotifikasiResponse, error) {
	query := `
		SELECT n.id_notif, n.id_pegawai, n.jenis_notif, n.judul, n.deskripsi, n.is_read, n.status, 
		       n.c_date, n.u_date, p.nip, p.nama, p.foto
		FROM simpeg.t_notifikasi n
		LEFT JOIN simpeg.t_pegawai p ON n.id_pegawai = p.id_pegawai
		WHERE n.status = 'active'
		ORDER BY n.c_date DESC
	`

	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var responses []models.NotifikasiResponse
	for rows.Next() {
		var response models.NotifikasiResponse
		var nip, nama, foto sql.NullString
		err := rows.Scan(
			&response.IDNotif,
			&response.IDPegawai,
			&response.JenisNotif,
			&response.Judul,
			&response.Deskripsi,
			&response.IsRead,
			&response.Status,
			&response.CDate,
			&response.UDate,
			&nip,
			&nama,
			&foto,
		)
		if err != nil {
			return nil, err
		}

		if nip.Valid {
			response.NIP = nip.String
		}
		if nama.Valid {
			response.Nama = nama.String
		}
		if foto.Valid {
			response.Foto = foto.String
		}

		responses = append(responses, response)
	}

	return responses, nil
}

// MarkAllAsRead marks all notifications for a pegawai as read
func (r *NotifikasiRepository) MarkAllAsRead(pegawaiID int64) error {
	query := `
		UPDATE simpeg.t_notifikasi
		SET is_read = true, u_date = $1
		WHERE id_pegawai = $2 AND is_read = false AND status = 'active'
	`

	_, err := r.db.Exec(query, time.Now(), pegawaiID)
	return err
}

// GetUnreadCount gets count of unread notifications for a pegawai
func (r *NotifikasiRepository) GetUnreadCount(pegawaiID int64) (int, error) {
	query := `
		SELECT COUNT(*)
		FROM simpeg.t_notifikasi
		WHERE id_pegawai = $1 AND is_read = false AND status = 'active'
	`

	var count int
	err := r.db.QueryRow(query, pegawaiID).Scan(&count)
	return count, err
}
