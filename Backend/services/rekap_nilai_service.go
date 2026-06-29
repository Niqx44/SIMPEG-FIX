package services

import (
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type RekapNilaiService struct {
	Repo *repositories.RekapNilaiRepository
}

func NewRekapNilaiService(repo *repositories.RekapNilaiRepository) *RekapNilaiService {
	return &RekapNilaiService{Repo: repo}
}

// GetRekapNilaiByTahun gets rekap nilai data filtered by tahun
func (s *RekapNilaiService) GetRekapNilaiByTahun(tahun int) ([]models.RekapNilaiListResponse, error) {
	rekapNilaiList, err := s.Repo.GetRekapNilaiByTahun(tahun)
	if err != nil {
		return nil, err
	}

	var response []models.RekapNilaiListResponse
	for _, rekapNilai := range rekapNilaiList {
		response = append(response, models.RekapNilaiListResponse{
			IDPPKP:             rekapNilai.IDPPKP,
			IDPegawai:          rekapNilai.IDPegawai,
			NIP:                rekapNilai.NIP,
			Nama:               rekapNilai.Nama,
			Tahun:              rekapNilai.Tahun,
			Kinerja:            rekapNilai.Kinerja,
			OrientasiPelayanan: rekapNilai.OrientasiPelayanan,
			Integritas:         rekapNilai.Integritas,
			Komitmen:           rekapNilai.Komitmen,
			Disiplin:           rekapNilai.Disiplin,
			Kerjasama:          rekapNilai.Kerjasama,
			Kepemimpinan:       rekapNilai.Kepemimpinan,
		})
	}

	return response, nil
}

// GetAllRekapNilai gets all rekap nilai data
func (s *RekapNilaiService) GetAllRekapNilai() ([]models.RekapNilaiListResponse, error) {
	rekapNilaiList, err := s.Repo.GetAllRekapNilai()
	if err != nil {
		return nil, err
	}

	var response []models.RekapNilaiListResponse
	for _, rekapNilai := range rekapNilaiList {
		response = append(response, models.RekapNilaiListResponse{
			IDPPKP:             rekapNilai.IDPPKP,
			IDPegawai:          rekapNilai.IDPegawai,
			NIP:                rekapNilai.NIP,
			Nama:               rekapNilai.Nama,
			Tahun:              rekapNilai.Tahun,
			Kinerja:            rekapNilai.Kinerja,
			OrientasiPelayanan: rekapNilai.OrientasiPelayanan,
			Integritas:         rekapNilai.Integritas,
			Komitmen:           rekapNilai.Komitmen,
			Disiplin:           rekapNilai.Disiplin,
			Kerjasama:          rekapNilai.Kerjasama,
			Kepemimpinan:       rekapNilai.Kepemimpinan,
		})
	}

	return response, nil
}
