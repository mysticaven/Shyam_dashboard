import React, { useState, useEffect, useMemo } from 'react';
import { ThemeProvider, createTheme, alpha } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import InputBase from '@mui/material/InputBase';
import Button from '@mui/material/Button';
import Badge from '@mui/material/Badge';

// Icons
import SearchIcon from '@mui/icons-material/Search';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import AnalyticsRoundedIcon from '@mui/icons-material/AnalyticsRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import DeleteSweepRoundedIcon from '@mui/icons-material/DeleteSweepRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';

// Charts
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as ReTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  ScatterChart, Scatter, AreaChart, Area
} from 'recharts';

// ─── Theme: Deep Dark Dashboard (from screenshot) ───────────────────────────
const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'data-mui-color-scheme',
    cssVarPrefix: 'template',
  },
  colorSchemes: {
    dark: {
      palette: {
        mode: 'dark',
        primary: { main: '#90caf9' },
        background: { default: '#09090b', paper: '#18181b' },
        divider: '#27272a',
        text: { primary: '#f4f4f5', secondary: '#a1a1aa' },
        success: { main: '#4ade80', dark: '#166534', light: '#22c55e' },
        error: { main: '#f87171', dark: '#991b1b', light: '#ef4444' },
      },
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h5: { fontWeight: 600 },
    h4: { fontWeight: 600, fontSize: '2rem' },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600, fontSize: '0.9rem' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: 'var(--template-palette-background-paper)',
          border: `1px solid var(--template-palette-divider)`,
          borderRadius: theme.shape.borderRadius,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }),
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: 'none',
          backgroundColor: 'var(--template-palette-background-paper)',
          border: `1px solid var(--template-palette-divider)`,
          borderRadius: theme.shape.borderRadius,
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: '4px', height: '22px' },
        label: { paddingLeft: 8, paddingRight: 8, fontSize: '0.75rem' },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableTouchRipple: true, disableRipple: true },
    },
  },
});

const DRAWER_WIDTH = 0; // Hiding drawer to match screenshot exact layout style if requested, or keep small.
// Let's keep a mini sidebar or just hide it to maximize space. We'll use a hidden sidebar.

// ─── Data & Constants ────────────────────────────────────────────────────────
const CAT_COLORS = {
  'Spoilt Raw':        '#3b82f6', // Blue
  'Spoilt Cooked':     '#60a5fa', // Light Blue
  'Non Consumed Food': '#93c5fd', // Lighter Blue
};

const CATEGORIES = [
  { name: 'Spoilt Raw',        subs: ['Tomatoes', 'Lettuce', 'Onions', 'Carrots'] },
  { name: 'Spoilt Cooked',     subs: ['Burnt Pasta', 'Overcooked Rice', 'Burnt Toast'] },
  { name: 'Non Consumed Food', subs: ['Pizza Crust', 'Apple Core', 'Sandwich Crusts'] },
];

const generateMockData = () => {
  let binWeight = 2000;
  const t = new Date();
  t.setDate(t.getDate() - 30); // 30 days of data for the sparklines

  return Array.from({ length: 30 }, (_, i) => {
    const cat = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const sub = cat.subs[Math.floor(Math.random() * cat.subs.length)];
    const weight = parseFloat((Math.random() * 500 + 100).toFixed(2));
    binWeight = parseFloat((binWeight + weight).toFixed(2));
    t.setDate(t.getDate() + 1);
    
    // Sparkline random walks
    const spark1 = 10000 + Math.random() * 5000 + i * 200; // Going up
    const spark2 = 400 - Math.random() * 100 - i * 5; // Going down
    const spark3 = 200000 + Math.random() * 10000; // Neutral

    return {
      id: i,
      timestamp: t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      category: cat.name,
      subCategory: sub,
      weight,
      binWeight,
      spark1, spark2, spark3,
    };
  });
};

// ─── Custom Recharts Tooltip ────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Paper sx={{ p: 1.5, minWidth: 160, zIndex: 10, bgcolor: '#27272a', borderColor: '#3f3f46' }}>
      <Typography variant="subtitle2" color="text.primary" mb={1}>
        {label || payload[0]?.payload?.timestamp}
      </Typography>
      {payload.map((p, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: p.color || p.fill }} />
          <Typography variant="body2" color="text.secondary">
            {p.name}: <Typography component="span" fontWeight={600} color="text.primary">{p.value}</Typography>
          </Typography>
        </Box>
      ))}
    </Paper>
  );
};

// ─── Stat Card Component with Sparkline ─────────────────────────────────────
function StatCard({ title, value, interval, trend, sparkData, dataKey, color }) {
  // Map colors to hex for Recharts
  const colorMap = {
    'success': '#4ade80',
    'error': '#f87171',
    'default': '#a1a1aa'
  };
  const strokeColor = colorMap[color] || colorMap.default;
  const bgColors = {
    'success': { bg: '#166534', text: '#4ade80' },
    'error': { bg: '#991b1b', text: '#f87171' },
    'default': { bg: '#27272a', text: '#a1a1aa' }
  };
  const chipStyle = bgColors[color] || bgColors.default;

  return (
    <Card variant="outlined" sx={{ height: '100%', flexGrow: 1, position: 'relative' }}>
      <CardContent sx={{ pb: 0, zIndex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Typography component="h2" variant="subtitle2" color="text.primary">
            {title}
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" gap={1.5} mb={0.5}>
          <Typography variant="h4" component="p" color="text.primary">
            {value}
          </Typography>
          {trend && (
            <Chip 
              size="small" 
              label={trend} 
              sx={{ 
                bgcolor: chipStyle.bg, 
                color: chipStyle.text, 
                fontWeight: 700 
              }} 
            />
          )}
        </Stack>
        <Typography variant="caption" color="text.secondary">
          {interval}
        </Typography>
      </CardContent>
      {/* Sparkline anchored to bottom */}
      <Box sx={{ width: '100%', height: 60, mt: 'auto' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sparkData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`color-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey={dataKey} stroke={strokeColor} fillOpacity={1} fill={`url(#color-${dataKey})`} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Card>
  );
}

// ─── Highlighted Card ───────────────────────────────────────────────────────
function HighlightedCard() {
  return (
    <Card sx={{ height: '100%', bgcolor: '#1e1e24', borderColor: '#333338' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 3 }}>
        <AutoAwesomeRoundedIcon sx={{ color: '#fff', mb: 2 }} />
        <Typography variant="subtitle1" color="#fff" mb={1}>
          Explore your data
        </Typography>
        <Typography variant="body2" color="#a1a1aa" mb={3} sx={{ flexGrow: 1 }}>
          Uncover performance and visitor insights with our data wizardry.
        </Typography>
        <Button 
          variant="contained" 
          disableElevation 
          sx={{ 
            bgcolor: '#93c5fd', 
            color: '#000', 
            fontWeight: 600, 
            alignSelf: 'flex-start',
            '&:hover': { bgcolor: '#bfdbfe' }
          }}
          endIcon={<NavigateNextIcon />}
        >
          GET INSIGHTS
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Header ─────────────────────────────────────────────────────────────────
const Header = () => (
  <Stack direction="row" sx={{ width: '100%', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
    <Breadcrumbs aria-label="breadcrumb" separator={<NavigateNextIcon fontSize="small" sx={{color: 'text.secondary'}} />}>
      <Typography variant="body2" color="text.secondary">Dashboard</Typography>
      <Typography variant="body2" color="text.primary" fontWeight={600}>Home</Typography>
    </Breadcrumbs>
    
    <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
      {/* Search Input */}
      <Paper sx={{ display: 'flex', alignItems: 'center', px: 1.5, py: 0.5, bgcolor: 'transparent', width: 250 }}>
        <SearchIcon sx={{ color: 'text.secondary', fontSize: 20, mr: 1 }} />
        <InputBase placeholder="Search..." sx={{ color: 'text.primary', fontSize: '0.875rem', width: '100%' }} />
      </Paper>
      
      {/* Date Picker Button */}
      <Button 
        variant="outlined" 
        startIcon={<CalendarTodayIcon sx={{fontSize: 16}}/>} 
        sx={{ 
          color: '#60a5fa', 
          borderColor: 'var(--template-palette-divider)',
          textTransform: 'none',
          fontWeight: 600,
          px: 2,
          py: 0.75
        }}
      >
        APR 17, 2023
      </Button>

      <IconButton size="small" sx={{ color: 'text.primary' }}>
        <Badge variant="dot" color="error">
          <NotificationsRoundedIcon />
        </Badge>
      </IconButton>
    </Stack>
  </Stack>
);

// ─── Main Application ────────────────────────────────────────────────────────
export default function App(props) {
  const [data, setData] = useState([]);

  useEffect(() => {
    setData(generateMockData());
  }, []);

  const { pieData, totalWeight, scatterByCategory } = useMemo(() => {
    if (!data.length) return { pieData: [], totalWeight: 0, scatterByCategory: {} };

    const totals = data.reduce((acc, d) => {
      acc[d.category] = (acc[d.category] || 0) + d.weight;
      return acc;
    }, {});

    const pie = Object.entries(totals).map(([name, value]) => ({
      name, value: parseFloat(value.toFixed(2)),
    }));

    const total = parseFloat(pie.reduce((s, p) => s + p.value, 0).toFixed(2));

    const scatter = CATEGORIES.reduce((acc, cat) => {
      acc[cat.name] = data.filter(d => d.category === cat.name);
      return acc;
    }, {});

    return { pieData: pie, totalWeight: total, scatterByCategory: scatter };
  }, [data]);

  return (
    <ThemeProvider theme={theme} defaultMode="dark">
      <CssBaseline enableColorScheme />
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
        
        {/* Main content wrapper */}
        <Box component="main" sx={{ flexGrow: 1, overflow: 'auto', p: { xs: 2, md: 4 } }}>
          <Stack spacing={2} sx={{ maxWidth: 1400, mx: 'auto' }}>
            <Header />
            
            <Typography component="h1" variant="h5" sx={{ mb: 1, color: 'text.primary' }}>
              Overview
            </Typography>
            
            <Grid container spacing={2}>
              {/* Stat Cards Row */}
              <Grid item xs={12} sm={6} md={3}>
                <StatCard 
                  title="Users" 
                  value="14k" 
                  interval="Last 30 days" 
                  trend="+25%"
                  color="success"
                  sparkData={data}
                  dataKey="spark1"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard 
                  title="Conversions" 
                  value="325" 
                  interval="Last 30 days" 
                  trend="-25%"
                  color="error"
                  sparkData={data}
                  dataKey="spark2"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard 
                  title="Event count" 
                  value="200k" 
                  interval="Last 30 days" 
                  trend="+5%"
                  color="default"
                  sparkData={data}
                  dataKey="spark3"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <HighlightedCard />
              </Grid>

              {/* Line Chart (Sessions) */}
              <Grid item xs={12} md={7}>
                <Card sx={{ height: 420, p: 3 }}>
                  <Typography variant="subtitle2" color="text.primary" gutterBottom>
                    Sessions
                  </Typography>
                  <Stack direction="row" alignItems="center" gap={1.5} mb={0.5}>
                    <Typography variant="h4" color="text.primary">13,277</Typography>
                    <Chip size="small" label="+35%" sx={{ bgcolor: '#166534', color: '#4ade80', fontWeight: 700 }} />
                  </Stack>
                  <Typography variant="caption" color="text.secondary" display="block" mb={4}>
                    Sessions per day for the last 30 days
                  </Typography>
                  
                  <Box sx={{ height: 260, width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                        <XAxis dataKey="timestamp" stroke="#a1a1aa" fontSize={11} tickMargin={10} tick={{fill: '#a1a1aa'}} />
                        <YAxis stroke="#a1a1aa" fontSize={11} tickFormatter={v => v.toLocaleString()} tick={{fill: '#a1a1aa'}} />
                        <ReTooltip content={<ChartTooltip />} />
                        <Area type="monotone" dataKey="spark1" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSessions)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Box>
                </Card>
              </Grid>

              {/* Pie/Dot Chart Container mirroring Page views */}
              <Grid item xs={12} md={5}>
                <Card sx={{ height: 420, p: 3 }}>
                  <Typography variant="subtitle2" color="text.primary" gutterBottom>
                    Waste Logs & Analytics
                  </Typography>
                  <Stack direction="row" alignItems="center" gap={1.5} mb={0.5}>
                    <Typography variant="h4" color="text.primary">{totalWeight.toLocaleString()}kg</Typography>
                    <Chip size="small" label="-8%" sx={{ bgcolor: '#991b1b', color: '#f87171', fontWeight: 700 }} />
                  </Stack>
                  <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                    Total processed waste for the last 30 days
                  </Typography>
                  
                  <Box sx={{ height: 260, width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="45%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none">
                          {pieData.map((entry, i) => (
                            <Cell key={i} fill={CAT_COLORS[entry.name] || '#bdbdbd'} />
                          ))}
                        </Pie>
                        <ReTooltip content={<ChartTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10, color: '#a1a1aa' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </Card>
              </Grid>
              
              {/* Keep the dot/scatter chart the user originally wanted, but dark themed */}
              <Grid item xs={12}>
                <Card sx={{ height: 350, p: 3 }}>
                  <Typography variant="subtitle2" color="text.primary" gutterBottom>
                    Individual Disposal Events
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                    Scatter plot of specific items
                  </Typography>
                  <Box sx={{ height: 240, width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                        <XAxis dataKey="timestamp" type="category" allowDuplicatedCategory={false} stroke="#a1a1aa" fontSize={11} tickMargin={10} />
                        <YAxis dataKey="weight" name="Weight" unit=" kg" stroke="#a1a1aa" fontSize={11} />
                        <ReTooltip cursor={{ strokeDasharray: '3 3' }} content={<ChartTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                        {CATEGORIES.map(cat => (
                          <Scatter key={cat.name} name={cat.name} data={scatterByCategory[cat.name] || []} fill={CAT_COLORS[cat.name]} />
                        ))}
                      </ScatterChart>
                    </ResponsiveContainer>
                  </Box>
                </Card>
              </Grid>

            </Grid>
          </Stack>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
