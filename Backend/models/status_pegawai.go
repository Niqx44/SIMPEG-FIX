package models

import "time"

// StatusPegawai represents master status pegawai
type StatusPegawai struct {
	IDStatus   int64     `json:"id_status"`
	NamaStatus string    `json:"nama_status"`
	Kategori   string    `json:"kategori"`
	Deskripsi  string    `json:"deskripsi"`
	IsActive   bool      `json:"is_active"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

// RiwayatStatus represents status change history
type RiwayatStatus struct {
	IDRiwayat      int64         `json:"id_riwayat"`
	IDPegawai      int64         `json:"id_pegawai"`
	IDStatus       int64         `json:"id_status"`
	TanggalMulai   string        `json:"tanggal_mulai"`
	TanggalSelesai string        `json:"tanggal_selesai"`
	Keterangan     string        `json:"keterangan"`
	CreatedBy      int64         `json:"created_by"`
	CreatedAt      time.Time     `json:"created_at"`
	StatusDetail   StatusPegawai `json:"status_detail"`
}

// StatusChangeRequest represents request to change pegawai status
type StatusChangeRequest struct {
	IDPegawai      int64  `json:"id_pegawai" validate:"required"`
	IDStatus       int64  `json:"id_status" validate:"required"`
	TanggalMulai   string `json:"tanggal_mulai" validate:"required"`
	TanggalSelesai string `json:"tanggal_selesai"`
	Keterangan     string `json:"keterangan"`
}

// StatusChangeResponse represents response after status change
type StatusChangeResponse struct {
	IDRiwayat    int64     `json:"id_riwayat"`
	IDPegawai    int64     `json:"id_pegawai"`
	StatusLama   string    `json:"status_lama"`
	StatusBaru   string    `json:"status_baru"`
	TanggalMulai string    `json:"tanggal_mulai"`
	Keterangan   string    `json:"keterangan"`
	ChangedAt    time.Time `json:"changed_at"`
}

// PegawaiWithStatus represents pegawai with complete status information
type PegawaiWithStatus struct {
	IDPegawai       int64           `json:"id_pegawai"`
	NIP             string          `json:"nip"`
	Nama            string          `json:"nama"`
	Email           string          `json:"email"`
	NoHP            string          `json:"no_hp"`
	IsActive        bool            `json:"is_active"`
	StatusPegawai   string          `json:"status_pegawai"`
	StatusDetail    StatusPegawai   `json:"status_detail"`
	StatusHistory   []RiwayatStatus `json:"status_history"`
	StatusChangedAt time.Time       `json:"status_changed_at"`
	CreatedAt       time.Time       `json:"created_at"`
	UpdatedAt       time.Time       `json:"updated_at"`
}

// GetAllStatusRequest represents request to get all status options
type GetAllStatusRequest struct {
	Kategori string `json:"kategori"` // Filter by 'AKTIF' or 'TIDAK_AKTIF'
}

// GetAllStatusResponse represents response for status options
type GetAllStatusResponse struct {
	StatusList []StatusPegawai `json:"status_list"`
	Total      int             `json:"total"`
}
