package services

import (
	"fmt"
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type DaftarUrutKepangkatanService struct {
	repo *repositories.DaftarUrutKepangkatanRepository
}

func NewDaftarUrutKepangkatanService(repo *repositories.DaftarUrutKepangkatanRepository) *DaftarUrutKepangkatanService {
	return &DaftarUrutKepangkatanService{repo: repo}
}

// GetAllDaftarUrutKepangkatan retrieves all data for daftar urut kepangkatan
func (s *DaftarUrutKepangkatanService) GetAllDaftarUrutKepangkatan() ([]models.DaftarUrutKepangkatan, error) {
	data, err := s.repo.GetAllDaftarUrutKepangkatan()
	if err != nil {
		return nil, err
	}
	return data, nil
}

// ConvertToResponse converts DaftarUrutKepangkatan to DaftarUrutKepangkatanResponse
func (s *DaftarUrutKepangkatanService) ConvertToResponse(data models.DaftarUrutKepangkatan) models.DaftarUrutKepangkatanResponse {
	response := models.DaftarUrutKepangkatanResponse{
		NIP:       data.NIP,
		Nama:      data.Nama,
		Pangkat:   data.Pangkat.String,
		Golongan:  data.Golongan.String,
		Jabatan:   data.Jabatan.String,
		MasaKerja: "",
	}

	// Handle nullable TMT Golongan
	if data.TMTGol.Valid {
		response.TMTGol = data.TMTGol.Time.Format("2006-01-02")
	}

	// Handle nullable Masa Kerja
	if data.MasaKerja.Valid {
		response.MasaKerja = fmt.Sprintf("%d", data.MasaKerja.Int64)
	}

	return response
}

// ConvertToResponseList converts array of DaftarUrutKepangkatan to array of DaftarUrutKepangkatanResponse
func (s *DaftarUrutKepangkatanService) ConvertToResponseList(dataList []models.DaftarUrutKepangkatan) []models.DaftarUrutKepangkatanResponse {
	var responses []models.DaftarUrutKepangkatanResponse
	for _, data := range dataList {
		response := s.ConvertToResponse(data)
		responses = append(responses, response)
	}
	return responses
}
