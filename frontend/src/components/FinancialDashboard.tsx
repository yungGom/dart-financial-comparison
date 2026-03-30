'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Divider,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  ShowChart as ShowChartIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Area,
} from 'recharts';

interface TrendDataPoint {
  year: string;
  revenue: number;
  operating_profit: number;
  net_income: number;
  total_assets: number;
  total_equity: number;
  total_liabilities: number;
  roe: number;
  roa: number;
  operating_margin: number;
  debt_to_equity: number;
  current_ratio: number;
}

interface YearlyData {
  [year: string]: {
    statements: any[];
    ratios: {
      stability: Record<string, number>;
      profitability: Record<string, number>;
      activity: Record<string, number>;
    };
    key_items: Record<string, number>;
  };
}

interface FinancialDashboardProps {
  companyName: string;
  fsDivName: string;
  yearlyData: YearlyData;
  trend: TrendDataPoint[];
}

function formatAmount(value: number): string {
  if (value === 0) return '0';
  const absValue = Math.abs(value);
  if (absValue >= 1e12) return `${(value / 1e12).toFixed(1)}조`;
  if (absValue >= 1e8) return `${(value / 1e8).toFixed(0)}억`;
  if (absValue >= 1e4) return `${(value / 1e4).toFixed(0)}만`;
  return value.toLocaleString();
}

function RatioCard({
  title,
  value,
  unit = '%',
  icon,
  color,
  description,
}: {
  title: string;
  value: number;
  unit?: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}) {
  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid #e8eaf6',
        borderRadius: 3,
        height: '100%',
        transition: 'all 0.3s',
        '&:hover': {
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: `${color}15`,
              color: color,
              mr: 1.5,
            }}
          >
            {icon}
          </Box>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>
            {title}
          </Typography>
        </Box>
        <Typography
          variant="h4"
          fontWeight={800}
          sx={{ color, mb: 0.5 }}
        >
          {value.toFixed(1)}
          <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
            {unit}
          </Typography>
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function FinancialDashboard({
  companyName,
  fsDivName,
  yearlyData,
  trend,
}: FinancialDashboardProps) {
  const [chartTab, setChartTab] = useState(0);

  const sortedYears = Object.keys(yearlyData).sort();
  const latestYear = sortedYears[sortedYears.length - 1];
  const latestData = yearlyData[latestYear];

  if (!latestData) return null;

  const { ratios, key_items } = latestData;
  const stability = ratios.stability || {};
  const profitability = ratios.profitability || {};
  const activity = ratios.activity || {};

  // 차트 데이터: 단위 변환 (억 원)
  const chartTrend = trend.map((d) => ({
    ...d,
    revenue_억: Math.round(d.revenue / 1e8),
    operating_profit_억: Math.round(d.operating_profit / 1e8),
    net_income_억: Math.round(d.net_income / 1e8),
    total_assets_억: Math.round(d.total_assets / 1e8),
    total_equity_억: Math.round(d.total_equity / 1e8),
    total_liabilities_억: Math.round(d.total_liabilities / 1e8),
  }));

  // 재무제표 카테고리별 그룹핑
  const groupStatements = (statements: any[]) => {
    const groups: Record<string, any[]> = {
      BS: [], // 재무상태표
      IS: [], // 손익계산서
      CF: [], // 현금흐름표
    };
    for (const stmt of statements) {
      const div = stmt.sj_div || '';
      if (div === 'BS') groups.BS.push(stmt);
      else if (div === 'IS' || div === 'CIS') groups.IS.push(stmt);
      else if (div === 'CF' || div === 'SCE') groups.CF.push(stmt);
    }
    return groups;
  };

  const sjDivLabels: Record<string, string> = {
    BS: '재무상태표',
    IS: '손익계산서',
    CF: '현금흐름표',
  };

  return (
    <Box>
      {/* 주요 재무비율 카드 */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        {latestYear}년 주요 재무비율
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={6} md={3}>
          <RatioCard
            title="ROE"
            value={profitability.roe || 0}
            icon={<TrendingUpIcon />}
            color="#667eea"
            description="자기자본이익률"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <RatioCard
            title="ROA"
            value={profitability.roa || 0}
            icon={<ShowChartIcon />}
            color="#764ba2"
            description="총자산이익률"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <RatioCard
            title="영업이익률"
            value={profitability.operating_margin || 0}
            icon={<SpeedIcon />}
            color="#f093fb"
            description="매출 대비 영업이익"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <RatioCard
            title="부채비율"
            value={stability.debt_to_equity || 0}
            icon={<SecurityIcon />}
            color={
              (stability.debt_to_equity || 0) > 200
                ? '#ef5350'
                : (stability.debt_to_equity || 0) > 100
                ? '#ff9800'
                : '#4caf50'
            }
            description="자기자본 대비 부채"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <RatioCard
            title="유동비율"
            value={stability.current_ratio || 0}
            icon={<AccountBalanceIcon />}
            color={
              (stability.current_ratio || 0) > 150
                ? '#4caf50'
                : (stability.current_ratio || 0) > 100
                ? '#ff9800'
                : '#ef5350'
            }
            description="유동자산 / 유동부채"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <RatioCard
            title="자기자본비율"
            value={stability.equity_ratio || 0}
            icon={<SecurityIcon />}
            color="#26a69a"
            description="총자산 대비 자기자본"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <RatioCard
            title="매출총이익률"
            value={profitability.gross_margin || 0}
            icon={<TrendingUpIcon />}
            color="#42a5f5"
            description="매출 대비 매출총이익"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <RatioCard
            title="총자산회전율"
            value={activity.asset_turnover || 0}
            unit="회"
            icon={<SpeedIcon />}
            color="#ab47bc"
            description="자산 효율성 지표"
          />
        </Grid>
      </Grid>

      {/* 트렌드 차트 */}
      {trend.length > 1 && (
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 4,
            border: '1px solid #e8eaf6',
            borderRadius: 3,
          }}
        >
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            연도별 추이
          </Typography>
          <Tabs
            value={chartTab}
            onChange={(_, v) => setChartTab(v)}
            sx={{ mb: 3, borderBottom: '1px solid #e0e0e0' }}
          >
            <Tab label="매출/이익" />
            <Tab label="자산/부채/자본" />
            <Tab label="수익성 비율" />
            <Tab label="안정성 비율" />
          </Tabs>

          {chartTab === 0 && (
            <ResponsiveContainer width="100%" height={350}>
              <ComposedChart data={chartTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(v) => `${v}억`} />
                <Tooltip formatter={(v: number) => `${v.toLocaleString()}억`} />
                <Legend />
                <Bar dataKey="revenue_억" name="매출액" fill="#667eea" radius={[4, 4, 0, 0]} />
                <Line dataKey="operating_profit_억" name="영업이익" stroke="#f093fb" strokeWidth={2} dot={{ r: 4 }} />
                <Line dataKey="net_income_억" name="당기순이익" stroke="#764ba2" strokeWidth={2} dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          )}

          {chartTab === 1 && (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chartTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(v) => `${v}억`} />
                <Tooltip formatter={(v: number) => `${v.toLocaleString()}억`} />
                <Legend />
                <Bar dataKey="total_assets_억" name="총자산" fill="#667eea" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total_liabilities_억" name="총부채" fill="#ef5350" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total_equity_억" name="자기자본" fill="#4caf50" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}

          {chartTab === 2 && (
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={chartTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Legend />
                <Line dataKey="roe" name="ROE" stroke="#667eea" strokeWidth={2} dot={{ r: 5 }} />
                <Line dataKey="roa" name="ROA" stroke="#764ba2" strokeWidth={2} dot={{ r: 5 }} />
                <Line dataKey="operating_margin" name="영업이익률" stroke="#f093fb" strokeWidth={2} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}

          {chartTab === 3 && (
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={chartTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Legend />
                <Line dataKey="debt_to_equity" name="부채비율" stroke="#ef5350" strokeWidth={2} dot={{ r: 5 }} />
                <Line dataKey="current_ratio" name="유동비율" stroke="#4caf50" strokeWidth={2} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Paper>
      )}

      {/* 주요 재무항목 요약 테이블 */}
      <Paper
        elevation={0}
        sx={{
          mb: 4,
          border: '1px solid #e8eaf6',
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <Box sx={{ p: 2, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <Typography variant="subtitle1" fontWeight={700} color="white">
            주요 재무항목 (연도별)
          </Typography>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                <TableCell><strong>항목</strong></TableCell>
                {sortedYears.map((year) => (
                  <TableCell align="right" key={year}>
                    <strong>{year}년</strong>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {[
                { key: 'revenue', label: '매출액' },
                { key: 'operating_profit', label: '영업이익' },
                { key: 'net_income', label: '당기순이익' },
                { key: 'total_assets', label: '총자산' },
                { key: 'total_liabilities', label: '총부채' },
                { key: 'total_equity', label: '자기자본' },
                { key: 'current_assets', label: '유동자산' },
                { key: 'current_liabilities', label: '유동부채' },
              ].map((item) => (
                <TableRow
                  key={item.key}
                  sx={{
                    '&:hover': { backgroundColor: '#f5f5ff' },
                  }}
                >
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {item.label}
                    </Typography>
                  </TableCell>
                  {sortedYears.map((year) => {
                    const val = yearlyData[year]?.key_items?.[item.key] || 0;
                    return (
                      <TableCell align="right" key={year}>
                        <Typography
                          variant="body2"
                          sx={{
                            color: val < 0 ? '#ef5350' : 'text.primary',
                            fontWeight: 500,
                          }}
                        >
                          {formatAmount(val)}
                        </Typography>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* 상세 재무제표 (최신연도) */}
      <Paper
        elevation={0}
        sx={{
          border: '1px solid #e8eaf6',
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <Box sx={{ p: 2, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <Typography variant="subtitle1" fontWeight={700} color="white">
            {latestYear}년 상세 재무제표
          </Typography>
        </Box>
        {(() => {
          const groups = groupStatements(latestData.statements);
          return (['BS', 'IS', 'CF'] as const).map((div) => {
            const items = groups[div];
            if (!items || items.length === 0) return null;
            return (
              <Box key={div}>
                <Box sx={{ px: 2, py: 1.5, backgroundColor: '#f8f9fa' }}>
                  <Typography variant="subtitle2" fontWeight={700} color="#667eea">
                    {sjDivLabels[div]}
                  </Typography>
                </Box>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell width="40%"><strong>계정과목</strong></TableCell>
                        <TableCell align="right"><strong>당기</strong></TableCell>
                        <TableCell align="right"><strong>전기</strong></TableCell>
                        <TableCell align="right"><strong>전전기</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {items.slice(0, 30).map((stmt: any, idx: number) => {
                        const current = Number(String(stmt.thstrm_amount || '0').replace(/,/g, '')) || 0;
                        const prev = Number(String(stmt.frmtrm_amount || '0').replace(/,/g, '')) || 0;
                        const prevPrev = Number(String(stmt.bfefrmtrm_amount || '0').replace(/,/g, '')) || 0;
                        return (
                          <TableRow
                            key={`${div}-${idx}`}
                            sx={{ '&:hover': { backgroundColor: '#f5f5ff' } }}
                          >
                            <TableCell>
                              <Typography variant="body2" fontSize={13}>
                                {stmt.account_nm}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography
                                variant="body2"
                                fontSize={13}
                                sx={{ color: current < 0 ? '#ef5350' : 'inherit' }}
                              >
                                {formatAmount(current)}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" fontSize={13} color="text.secondary">
                                {formatAmount(prev)}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" fontSize={13} color="text.secondary">
                                {formatAmount(prevPrev)}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            );
          });
        })()}
      </Paper>
    </Box>
  );
}
