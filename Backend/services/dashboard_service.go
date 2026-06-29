package services

import (
	"simpeg-backend/models"
	"simpeg-backend/repositories"
)

type DashboardService struct {
	repo *repositories.DashboardRepository
}

func NewDashboardService(repo *repositories.DashboardRepository) *DashboardService {
	return &DashboardService{repo: repo}
}

// GetDashboardStatistics retrieves all dashboard data
func (s *DashboardService) GetDashboardStatistics() (*models.DashboardStatistics, error) {
	// Get overview cards data
	overviewCards, err := s.repo.GetOverviewCards()
	if err != nil {
		return nil, err
	}

	// Get golongan statistics
	golonganChart, err := s.repo.GetGolonganStatistics()
	if err != nil {
		return nil, err
	}

	// Get pendidikan statistics
	pendidikanChart, err := s.repo.GetPendidikanStatistics()
	if err != nil {
		return nil, err
	}

	// Combine all data
	dashboardStats := &models.DashboardStatistics{
		OverviewCards:   *overviewCards,
		GolonganChart:   golonganChart,
		PendidikanChart: pendidikanChart,
	}

	return dashboardStats, nil
}
