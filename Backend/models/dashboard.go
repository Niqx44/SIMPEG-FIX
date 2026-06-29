package models

// DashboardStatistics represents the main dashboard data structure
type DashboardStatistics struct {
	OverviewCards   OverviewCards    `json:"overviewCards"`
	GolonganChart   []GolonganStat   `json:"golonganChart"`
	PendidikanChart []PendidikanStat `json:"pendidikanChart"`
}

// OverviewCards represents the 4 main cards on dashboard
type OverviewCards struct {
	TotalPegawai       int `json:"totalPegawai"`
	TenagaPendidik     int `json:"tenagaPendidik"`
	TenagaKependidikan int `json:"tenagaKependidikan"`
	UnitKerja          int `json:"unitKerja"`
}

// GolonganStat represents data for golongan chart
type GolonganStat struct {
	Name   string `json:"name"`
	Amount int    `json:"amount"`
}

// PendidikanStat represents data for pendidikan chart
type PendidikanStat struct {
	X string `json:"x"`
	Y int    `json:"y"`
}
