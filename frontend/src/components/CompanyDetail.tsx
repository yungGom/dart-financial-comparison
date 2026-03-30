'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Fade,
  Paper,
  Checkbox,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  LinearProgress,
  Slide,
} from '@mui/material';
import {
  Business as BusinessIcon,
  CalendarMonth as CalendarIcon,
  Assessment as AssessmentIcon,
  AccountTree as AccountTreeIcon,
  Description as DescriptionIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import CompanySearch from '@/components/CompanySearch';
import FinancialDashboard from '@/components/FinancialDashboard';
import { apiService } from '@/services/api';
import { Company, FsDiv } from '@/types/financial';

export default function CompanyDetail() {
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [fsDiv, setFsDiv] = useState<FsDiv>('CFS');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<any>(null);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 10 }, (_, i) => currentYear - i);

  const handleCompaniesChange = (companies: Company[]) => {
    setSelectedCompany(companies.length > 0 ? companies[0] : null);
    setDetailData(null);
  };

  const handleAnalyze = async () => {
    if (!selectedCompany || selectedYears.length === 0) {
      setError('기업과 연도를 선택해주세요.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await apiService.getCompanyDetail({
        company: selectedCompany,
        years: selectedYears,
        fs_div: fsDiv,
      });
      setDetailData(result);
    } catch (err: any) {
      console.error('Detail fetch failed:', err);
      setError(err.response?.data?.detail || '재무정보 조회 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      {/* 기업 검색 */}
      <Paper
        elevation={0}
        sx={{
          p: 4,
          mb: 3,
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(10px)',
          borderRadius: 4,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <BusinessIcon sx={{ fontSize: 32, color: '#667eea', mr: 2 }} />
          <Box>
            <Typography variant="h5" fontWeight={700}>
              기업 선택
            </Typography>
            <Typography variant="body2" color="text.secondary">
              재무정보를 조회할 기업을 검색하세요
            </Typography>
          </Box>
        </Box>
        <CompanySearch onCompaniesChange={handleCompaniesChange} maxCompanies={1} />

        {selectedCompany && (
          <Fade in>
            <Chip
              icon={<BusinessIcon />}
              label={selectedCompany.name}
              color="primary"
              sx={{
                fontWeight: 600,
                px: 1,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              }}
            />
          </Fade>
        )}
      </Paper>

      {/* 연도 & 옵션 선택 */}
      {selectedCompany && (
        <Fade in timeout={500}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              mb: 3,
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)',
              borderRadius: 4,
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            }}
          >
            {/* 연도 선택 */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <CalendarIcon sx={{ fontSize: 32, color: '#667eea', mr: 2 }} />
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  연도 선택
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  여러 연도를 선택하면 트렌드 분석이 가능합니다
                </Typography>
              </Box>
            </Box>

            <Grid container spacing={1.5} sx={{ mb: 4 }}>
              {yearOptions.map((year) => {
                const yearStr = year.toString();
                const isSelected = selectedYears.includes(yearStr);
                return (
                  <Grid item xs={4} sm={3} md={2} lg={1.5} key={year}>
                    <Card
                      elevation={isSelected ? 6 : 0}
                      sx={{
                        cursor: 'pointer',
                        border: isSelected ? '2px solid #667eea' : '2px solid #e0e0e0',
                        background: isSelected
                          ? 'linear-gradient(135deg, rgba(102,126,234,0.1) 0%, rgba(118,75,162,0.1) 100%)'
                          : 'white',
                        transition: 'all 0.2s',
                        '&:hover': {
                          borderColor: '#667eea',
                          transform: 'scale(1.03)',
                        },
                      }}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedYears(selectedYears.filter((y) => y !== yearStr));
                        } else {
                          setSelectedYears([...selectedYears, yearStr]);
                        }
                        setDetailData(null);
                      }}
                    >
                      <CardContent sx={{ textAlign: 'center', py: 2, px: 1, '&:last-child': { pb: 2 } }}>
                        <Typography
                          variant="h6"
                          fontWeight={800}
                          sx={{ color: isSelected ? '#667eea' : '#666' }}
                        >
                          {year}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            {/* 재무제표 구분 */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <DescriptionIcon sx={{ color: '#667eea', mr: 1 }} />
              <Typography variant="subtitle1" fontWeight={700} color="#667eea">
                재무제표 유형
              </Typography>
            </Box>
            <ToggleButtonGroup
              value={fsDiv}
              exclusive
              onChange={(_, newValue) => {
                if (newValue !== null) {
                  setFsDiv(newValue);
                  setDetailData(null);
                }
              }}
              sx={{
                width: '100%',
                mb: 3,
                '& .MuiToggleButton-root': {
                  flex: 1,
                  py: 1.5,
                  fontWeight: 600,
                  textTransform: 'none',
                  border: '2px solid #e0e0e0',
                  '&.Mui-selected': {
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    borderColor: '#667eea',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                    },
                  },
                },
              }}
            >
              <ToggleButton value="CFS">
                <AccountTreeIcon sx={{ mr: 1 }} /> 연결재무제표
              </ToggleButton>
              <ToggleButton value="OFS">
                <DescriptionIcon sx={{ mr: 1 }} /> 별도재무제표
              </ToggleButton>
            </ToggleButtonGroup>

            {/* 분석 버튼 */}
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handleAnalyze}
              disabled={loading || selectedYears.length === 0}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <AssessmentIcon />}
              sx={{
                py: 2,
                fontWeight: 700,
                fontSize: '1.1rem',
                borderRadius: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 4px 15px rgba(102,126,234,0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                  boxShadow: '0 6px 20px rgba(102,126,234,0.5)',
                },
              }}
            >
              {loading ? '조회 중...' : '재무정보 조회'}
            </Button>
          </Paper>
        </Fade>
      )}

      {/* 에러 표시 */}
      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* 로딩 */}
      {loading && (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 3,
            textAlign: 'center',
            background: 'rgba(255,255,255,0.95)',
            borderRadius: 4,
          }}
        >
          <CircularProgress sx={{ color: '#667eea', mb: 2 }} />
          <Typography variant="body1" color="text.secondary">
            DART에서 재무정보를 조회하고 있습니다...
          </Typography>
          <LinearProgress
            sx={{
              mt: 2,
              height: 6,
              borderRadius: 3,
              backgroundColor: 'rgba(102,126,234,0.1)',
            }}
          />
        </Paper>
      )}

      {/* 결과 대시보드 */}
      {detailData && !loading && (
        <Fade in timeout={800}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)',
              borderRadius: 4,
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <AssessmentIcon sx={{ fontSize: 32, color: '#667eea', mr: 2 }} />
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    {detailData.company_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {detailData.corp_code}
                  </Typography>
                </Box>
              </Box>
              <Chip
                icon={fsDiv === 'CFS' ? <AccountTreeIcon /> : <DescriptionIcon />}
                label={detailData.fs_div_name}
                sx={{
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  '& .MuiChip-icon': { color: 'white' },
                }}
              />
            </Box>

            <FinancialDashboard
              companyName={detailData.company_name}
              fsDivName={detailData.fs_div_name}
              yearlyData={detailData.yearly_data}
              trend={detailData.trend}
            />
          </Paper>
        </Fade>
      )}
    </Box>
  );
}
