import React, { useState, useEffect, useMemo } from 'react';
import { ThemeProvider, createTheme, alpha } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import InputBase from '@mui/material/InputBase';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Drawer from '@mui/material/Drawer';

import SearchIcon from '@mui/icons-material/Search';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import DeleteSweepRoundedIcon from '@mui/icons-material/DeleteSweepRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import NavigateNextRoundedIcon from '@mui/icons-material/NavigateNextRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';

import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip as ReTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, ScatterChart, Scatter,
} from 'recharts';

// ─── Theme ────────────────────────────────────────────────────────────────────
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#60a5fa' },
    background: { default: '#09090b', paper: '#141416' },
    divider: 'rgba(255,255,255,0.08)',
    text: { primary: '#f4f4f5', secondary: '#71717a' },
    success: { main: '#4ade80' },
    error: { main: '#f87171' },
  },
  typography: {
    fontFamily: '"Inter","Roboto","Helvetica","Arial",sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h6: { fontWeight: 600 },
    subtitle2: { fontWeight: 600, fontSize: '0.8125rem' },
    caption: { fontSize: '0.75rem' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: '#141416',
          border: '1px solid rgba(255,255,255,0.08)',
          backgroundImage: 'none',
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: '#141416',
          border: '1px solid rgba(255,255,255,0.08)',
          backgroundImage: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 700, borderRadius: 6, height: 22 },
        label: { px: 1, fontSize: '0.7rem' },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          mx: 1,
          '&.Mui-selected': { backgroundColor: 'rgba(96,165,250,0.12)', color: '#60a5fa' },
          '&.Mui-selected .MuiListItemIcon-root': { color: '#60a5fa' },
        },
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
  },
});

const DRAWER = 220;

const CATS = [
  { name: 'Spoilt Raw',        color: '#3b82f6', subs: ['Tomatoes','Lettuce','Onions','Carrots'] },
  { name: 'Spoilt Cooked',     color: '#60a5fa', subs: ['Burnt Pasta','Overcooked Rice','Burnt Toast'] },
  { name: 'Non Consumed Food', color: '#93c5fd', subs: ['Pizza Crust','Apple Core','Sandwich Crusts'] },
];
const CAT_COLOR = Object.fromEntries(CATS.map(c => [c.name, c.color]));

const rand = (min, max) => Math.random() * (max - min) + min;

const buildRow = (i, binWeight, t) => {
  const cat = CATS[Math.floor(rand(0, CATS.length))];
  const sub = cat.subs[Math.floor(rand(0, cat.subs.length))];
  const weight = parseFloat(rand(0.2, 2.5).toFixed(2));
  binWeight += weight;
  t.setDate(t.getDate() + 1);
  return {
    id: i, timestamp: t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    category: cat.name, subCategory: sub, weight: parseFloat(weight.toFixed(2)),
    binWeight: parseFloat(binWeight.toFixed(2)),
    sessions: Math.round(rand(4000, 25000)),
    pageViews: Math.round(rand(3000, 12000)),
    mobile: Math.round(rand(1000, 5000)),
  };
};

const generateData = () => {
  const t = new Date(); t.setDate(t.getDate() - 30);
  let bw = 10;
  return Array.from({ length: 30 }, (_, i) => buildRow(i, bw, t));
};

// ─── Tooltip ──────────────────────────────────────────────────────────────────
const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Paper sx={{ p: 1.5, minWidth: 150, border: '1px solid rgba(255,255,255,0.12)' }}>
      <Typography variant="caption" color="text.secondary" display="block" mb={0.75}>
        {label || payload[0]?.payload?.timestamp}
      </Typography>
      {payload.map((p, i) => (
        <Stack key={i} direction="row" alignItems="center" gap={1} mb={0.25}>
          <Box sx={{ w: 6, h: 6, width: 6, height: 6, borderRadius: '50%', bgcolor: p.color || p.fill, flexShrink: 0 }} />
          <Typography variant="caption" color="text.primary">
            {p.name}: <b>{typeof p.value === 'number' && p.value > 100 ? p.value.toLocaleString() : p.value}</b>
          </Typography>
        </Stack>
      ))}
    </Paper>
  );
};

// ─── Stat Card with sparkline ─────────────────────────────────────────────────
const CHIP_STYLES = {
  up:   { bg: 'rgba(74,222,128,0.15)', color: '#4ade80' },
  down: { bg: 'rgba(248,113,113,0.15)', color: '#f87171' },
  flat: { bg: 'rgba(161,161,170,0.15)', color: '#a1a1aa' },
};

function StatCard({ title, value, interval, badge, badgeDir, dataKey, data }) {
  const cs = CHIP_STYLES[badgeDir] || CHIP_STYLES.flat;
  const strokeColor = badgeDir === 'up' ? '#4ade80' : badgeDir === 'down' ? '#f87171' : '#71717a';
  return (
    <Card sx={{ height: 200, display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ px: 2.5, pt: 2.5, pb: 1, flexShrink: 0 }}>
        <Typography variant="subtitle2" color="text.secondary" mb={1.5}>{title}</Typography>
        <Stack direction="row" alignItems="center" gap={1.5} mb={0.5}>
          <Typography variant="h4" component="p">{value}</Typography>
          <Chip label={badge} size="small" sx={{ bgcolor: cs.bg, color: cs.color, fontWeight: 700, fontSize: '0.7rem', height: 22 }} />
        </Stack>
        <Typography variant="caption" color="text.secondary">{interval}</Typography>
      </CardContent>
      <Box sx={{ flex: 1, minHeight: 0, px: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.25} />
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey={dataKey} stroke={strokeColor} strokeWidth={2}
              fill={`url(#grad-${dataKey})`} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Card>
  );
}

// ─── Highlighted CTA Card ─────────────────────────────────────────────────────
function CtaCard() {
  return (
    <Card sx={{ height: 200, bgcolor: '#1a1a2e', borderColor: 'rgba(96,165,250,0.2)', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <AutoAwesomeRoundedIcon sx={{ color: '#93c5fd', mb: 1.5 }} />
        <Typography variant="subtitle2" color="text.primary" mb={0.75}>Explore your data</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ flexGrow: 1, lineHeight: 1.6 }}>
          Uncover performance and visitor insights with our data wizardry.
        </Typography>
        <Button
          variant="outlined"
          size="small"
          endIcon={<ChevronRightRoundedIcon />}
          sx={{ alignSelf: 'flex-start', mt: 1.5, borderColor: '#60a5fa', color: '#60a5fa',
            textTransform: 'none', fontWeight: 600, fontSize: '0.75rem',
            '&:hover': { bgcolor: 'rgba(96,165,250,0.1)' }
          }}
        >
          GET INSIGHTS
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV = [
  { label: 'Dashboard', icon: <DashboardRoundedIcon fontSize="small" /> },
  { label: 'Analytics',  icon: <BarChartRoundedIcon fontSize="small" /> },
  { label: 'Settings',   icon: <SettingsRoundedIcon fontSize="small" /> },
];

function Sidebar({ streaming, setStreaming }) {
  return (
    <Drawer variant="permanent" sx={{
      width: DRAWER, flexShrink: 0,
      display: { xs: 'none', md: 'block' },
      '& .MuiDrawer-paper': {
        width: DRAWER, boxSizing: 'border-box',
        bgcolor: '#0e0e10', border: 'none',
        borderRight: '1px solid rgba(255,255,255,0.07)',
      },
    }}>
      {/* Logo */}
      <Stack direction="row" alignItems="center" gap={1.25} sx={{ px: 2.5, py: 2.25 }}>
        <DeleteSweepRoundedIcon sx={{ color: '#60a5fa', fontSize: 22 }} />
        <Typography variant="subtitle2" color="text.primary" sx={{ fontSize: '0.9rem' }}>
          EcoSort Analytics
        </Typography>
      </Stack>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.07)' }} />

      <List dense sx={{ px: 1, pt: 1.5 }}>
        {NAV.map((n, i) => (
          <ListItem key={n.label} disablePadding sx={{ mb: 0.25 }}>
            <ListItemButton selected={i === 0} sx={{
              borderRadius: 2, px: 1.5, py: 0.875,
              '&.Mui-selected': { bgcolor: 'rgba(96,165,250,0.1)' },
            }}>
              <ListItemIcon sx={{ minWidth: 32, color: i === 0 ? '#60a5fa' : '#52525b' }}>
                {n.icon}
              </ListItemIcon>
              <ListItemText primary={n.label} primaryTypographyProps={{ fontSize: '0.8125rem', fontWeight: i === 0 ? 600 : 400, color: i === 0 ? '#f4f4f5' : '#71717a' }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Stream toggle at bottom */}
      <Box sx={{ mt: 'auto', p: 2 }}>
        <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.07)' }} />
        <Button
          fullWidth size="small" variant="outlined"
          startIcon={streaming ? <PauseRoundedIcon fontSize="small" /> : <PlayArrowRoundedIcon fontSize="small" />}
          onClick={() => setStreaming(s => !s)}
          sx={{
            borderColor: 'rgba(255,255,255,0.1)', color: streaming ? '#4ade80' : '#71717a',
            textTransform: 'none', fontWeight: 600, fontSize: '0.75rem', borderRadius: 2,
            '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' },
          }}
        >
          {streaming ? 'Streaming Live' : 'Paused'}
        </Button>
      </Box>
    </Drawer>
  );
}

// ─── Top Header ───────────────────────────────────────────────────────────────
function Header() {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
      <Breadcrumbs separator={<NavigateNextRoundedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />}>
        <Typography variant="caption" color="text.secondary">Dashboard</Typography>
        <Typography variant="caption" fontWeight={600} color="text.primary">Home</Typography>
      </Breadcrumbs>

      <Stack direction="row" alignItems="center" gap={1.5}>
        <Paper sx={{ display: 'flex', alignItems: 'center', px: 1.5, py: 0.625, width: 220, bgcolor: 'transparent' }}>
          <SearchIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 1 }} />
          <InputBase placeholder="Search…" sx={{ fontSize: '0.8125rem', color: 'text.primary', width: '100%' }} />
        </Paper>

        <Button variant="outlined" size="small" startIcon={<CalendarTodayIcon sx={{ fontSize: 13 }} />}
          sx={{ borderColor: 'rgba(255,255,255,0.12)', color: '#60a5fa', textTransform: 'none',
            fontWeight: 600, fontSize: '0.75rem', borderRadius: 2, px: 1.5, py: 0.625,
            '&:hover': { bgcolor: 'rgba(96,165,250,0.07)' } }}>
          APR 17, 2023
        </Button>

        <IconButton size="small" sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
          <Badge variant="dot" color="error">
            <NotificationsNoneRoundedIcon fontSize="small" />
          </Badge>
        </IconButton>
      </Stack>
    </Stack>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState([]);
  const [streaming, setStreaming] = useState(true);

  useEffect(() => { setData(generateData()); }, []);

  useEffect(() => {
    if (!streaming) return;
    const id = setInterval(() => {
      setData(prev => {
        const t = new Date(); t.setDate(t.getDate() - 1);
        const last = prev[prev.length - 1];
        const row = buildRow(Date.now(), last.binWeight, t);
        const next = [...prev.slice(1), row];
        return next;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [streaming]);

  const { pieData, totalWeight, byCategory } = useMemo(() => {
    if (!data.length) return { pieData: [], totalWeight: 0, byCategory: {} };
    const totals = {};
    data.forEach(d => { totals[d.category] = (totals[d.category] || 0) + d.weight; });
    const pieData = Object.entries(totals).map(([name, value]) => ({ name, value: +value.toFixed(2) }));
    const totalWeight = +pieData.reduce((s, p) => s + p.value, 0).toFixed(2);
    const byCategory = {};
    CATS.forEach(cat => { byCategory[cat.name] = data.filter(d => d.category === cat.name); });
    return { pieData, totalWeight, byCategory };
  }, [data]);

  const lastBin = data.length ? data[data.length - 1].binWeight : 0;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
        <Sidebar streaming={streaming} setStreaming={setStreaming} />

        <Box component="main" sx={{ flexGrow: 1, overflow: 'auto', p: { xs: 2, md: 3 } }}>
          <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
            <Header />

            {/* Page title */}
            <Typography variant="h6" color="text.primary" mb={2.5}>Overview</Typography>

            <Grid container spacing={2.5}>

              {/* ── KPI Sparkline Cards ── */}
              <Grid item xs={12} sm={6} md={3}>
                <StatCard title="Current Bin Load" value={`${lastBin} kg`} interval="Real-time reading" badge="+2.5%" badgeDir="up" dataKey="binWeight" data={data} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard title="Total Waste" value={`${totalWeight} kg`} interval="Session total" badge="+12%" badgeDir="up" dataKey="sessions" data={data} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard title="Events Logged" value={data.length} interval="Data points recorded" badge="+5%" badgeDir="flat" dataKey="pageViews" data={data} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CtaCard />
              </Grid>

              {/* ── Sessions Area Chart ── */}
              <Grid item xs={12} md={7}>
                <Card sx={{ p: 2.5, height: 380 }}>
                  <Typography variant="subtitle2" color="text.secondary" mb={0.5}>
                    Bin Weight Progression
                  </Typography>
                  <Stack direction="row" alignItems="center" gap={1} mb={0.5}>
                    <Typography variant="h4">{lastBin} kg</Typography>
                    <Chip label="+35%" size="small" sx={{ bgcolor: 'rgba(74,222,128,0.15)', color: '#4ade80', fontWeight: 700 }} />
                  </Stack>
                  <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                    Sessions per day for the last 30 days
                  </Typography>
                  <Box sx={{ height: 240 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="gradBin" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="timestamp" tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} tickMargin={8} />
                        <YAxis tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <ReTooltip content={<ChartTip />} />
                        <Area type="monotone" dataKey="binWeight" stroke="#3b82f6" strokeWidth={2.5}
                          fill="url(#gradBin)" dot={false} activeDot={{ r: 4, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Box>
                </Card>
              </Grid>

              {/* ── Pie Chart ── */}
              <Grid item xs={12} md={5}>
                <Card sx={{ p: 2.5, height: 380 }}>
                  <Typography variant="subtitle2" color="text.secondary" mb={0.5}>
                    Waste Logs & Analytics
                  </Typography>
                  <Stack direction="row" alignItems="center" gap={1} mb={0.5}>
                    <Typography variant="h4">{totalWeight} kg</Typography>
                    <Chip label="-8%" size="small" sx={{ bgcolor: 'rgba(248,113,113,0.15)', color: '#f87171', fontWeight: 700 }} />
                  </Stack>
                  <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                    Total processed waste for the last 30 days
                  </Typography>
                  <Box sx={{ height: 256 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="46%" innerRadius={60} outerRadius={90}
                          paddingAngle={3} dataKey="value" stroke="none">
                          {pieData.map((e, i) => <Cell key={i} fill={CAT_COLOR[e.name] || '#60a5fa'} />)}
                        </Pie>
                        <ReTooltip content={<ChartTip />} />
                        <Legend iconType="circle" iconSize={8}
                          wrapperStyle={{ fontSize: 12, color: '#71717a', paddingTop: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </Card>
              </Grid>

              {/* ── Scatter / Dot Chart ── */}
              <Grid item xs={12}>
                <Card sx={{ p: 2.5, height: 320 }}>
                  <Typography variant="subtitle2" color="text.secondary" mb={0.25}>
                    Individual Disposal Events
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                    Scatter plot by item weight and category
                  </Typography>
                  <Box sx={{ height: 230 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="timestamp" type="category" allowDuplicatedCategory={false}
                          tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} tickMargin={8} />
                        <YAxis dataKey="weight" name="Weight" unit=" kg"
                          tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <ReTooltip cursor={{ stroke: 'rgba(255,255,255,0.1)' }} content={<ChartTip />} />
                        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#71717a' }} />
                        {CATS.map(cat => (
                          <Scatter key={cat.name} name={cat.name} data={byCategory[cat.name] || []} fill={cat.color} opacity={0.85} />
                        ))}
                      </ScatterChart>
                    </ResponsiveContainer>
                  </Box>
                </Card>
              </Grid>

            </Grid>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
