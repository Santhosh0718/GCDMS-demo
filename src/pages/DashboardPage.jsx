import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Package,
  RefreshCw,
  RotateCcw,
  Truck,
  Undo2,
} from 'lucide-react';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import AnimatedKpiCard from '../components/common/AnimatedKpiCard';
import StatusBadge from '../components/common/StatusBadge';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import ChartCard from '../components/common/ChartCard';
import FormField from '../components/common/FormField';
import Tooltip from '../components/common/Tooltip';
import { useToast } from '../context/toastStore';
import {
  DASHBOARD_SRS_MOVEMENTS,
  INITIAL_DELIVERY_BOYS,
} from '../data/mockGcdmsData';

const DEFAULT_FROM_DATE = '2026-11-26';
const DEFAULT_TO_DATE = '2026-12-02';

const VIEW_BY_OPTIONS = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
];

const MEDAL_STYLES = [
  {
    rank: '1st',
    bg: '#FEF3C7',
    color: '#B45309',
    border: '#F59E0B',
  },
  {
    rank: '2nd',
    bg: '#E2E8F0',
    color: '#334155',
    border: '#94A3B8',
  },
  {
    rank: '3rd',
    bg: '#FFEDD5',
    color: '#9A3412',
    border: '#EA580C',
  },
];

function formatDayLabel(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  }).format(dt);
}

function getWeekBucket(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayOfWeek = dt.getUTCDay();
  const diffToMon = (dayOfWeek + 6) % 7;
  dt.setUTCDate(dt.getUTCDate() - diffToMon);
  const key = dt.toISOString().slice(0, 10);
  return {
    key,
    label: `Wk of ${formatDayLabel(key)}`,
  };
}

function getMonthBucket(isoDate) {
  const [y, m] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return {
    key: isoDate.slice(0, 7),
    label: new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(dt),
  };
}

function shiftIsoDate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

function formatDelta(current, previous) {
  if (previous <= 0) {
    return current > 0
      ? { label: '▲ +100% vs prev period', isUp: true }
      : { label: '0.0% vs prev period', isUp: null };
  }
  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.abs(pct).toFixed(1);
  if (pct > 0.05) {
    return { label: `▲ +${rounded}% vs prev period`, isUp: true };
  }
  if (pct < -0.05) {
    return { label: `▼ -${rounded}% vs prev period`, isUp: false };
  }
  return { label: '0.0% vs prev period', isUp: null };
}

export default function DashboardPage() {
  const { showToast } = useToast();

  const [fromDate, setFromDate] = useState(DEFAULT_FROM_DATE);
  const [toDate, setToDate] = useState(DEFAULT_TO_DATE);
  const [selectedDeliveryBoy, setSelectedDeliveryBoy] = useState('all');
  const [viewBy, setViewBy] = useState('day');
  const [selectedRowKey, setSelectedRowKey] = useState(null);

  const deliveryBoyOptions = useMemo(
    () =>
      INITIAL_DELIVERY_BOYS.filter((d) =>
        DASHBOARD_SRS_MOVEMENTS.some((m) => m.deliveryBoyId === d.id),
      ),
    [],
  );

  const normalizedRange = useMemo(() => {
    if (fromDate && toDate && fromDate > toDate) {
      return { start: toDate, end: fromDate };
    }
    return { start: fromDate || '2026-01-01', end: toDate || '2026-12-31' };
  }, [fromDate, toDate]);

  const filteredRecords = useMemo(() => {
    return DASHBOARD_SRS_MOVEMENTS.filter((row) => {
      const inRange =
        row.date >= normalizedRange.start && row.date <= normalizedRange.end;
      const matchesBoy =
        selectedDeliveryBoy === 'all' ||
        row.deliveryBoyId === selectedDeliveryBoy;
      return inRange && matchesBoy;
    });
  }, [normalizedRange, selectedDeliveryBoy]);

  const previousRecords = useMemo(() => {
    const [sy, sm, sd] = normalizedRange.start.split('-').map(Number);
    const [ey, em, ed] = normalizedRange.end.split('-').map(Number);
    const startMs = Date.UTC(sy, sm - 1, sd);
    const endMs = Date.UTC(ey, em - 1, ed);
    const spanDays = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
    const prevEnd = shiftIsoDate(normalizedRange.start, -1);
    const prevStart = shiftIsoDate(normalizedRange.start, -spanDays);

    return DASHBOARD_SRS_MOVEMENTS.filter((row) => {
      const inPrev = row.date >= prevStart && row.date <= prevEnd;
      const matchesBoy =
        selectedDeliveryBoy === 'all' ||
        row.deliveryBoyId === selectedDeliveryBoy;
      return inPrev && matchesBoy;
    });
  }, [normalizedRange, selectedDeliveryBoy]);

  const kpiSummary = useMemo(() => {
    const sumMetrics = (rows) =>
      rows.reduce(
        (acc, r) => {
          acc.issued += r.issued;
          acc.delivered += r.delivered;
          acc.emptyReturned += r.emptyReturned;
          acc.fullReturned += r.fullReturned;
          return acc;
        },
        { issued: 0, delivered: 0, emptyReturned: 0, fullReturned: 0 },
      );

    const curr = sumMetrics(filteredRecords);
    const prev = sumMetrics(previousRecords);

    return {
      curr,
      deltas: {
        issued: formatDelta(curr.issued, prev.issued),
        delivered: formatDelta(curr.delivered, prev.delivered),
        emptyReturned: formatDelta(curr.emptyReturned, prev.emptyReturned),
        fullReturned: formatDelta(curr.fullReturned, prev.fullReturned),
      },
    };
  }, [filteredRecords, previousRecords]);

  const periodBuckets = useMemo(() => {
    const bucketMap = new Map();
    const sorted = [...filteredRecords].sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    for (const row of sorted) {
      let bucket;
      if (viewBy === 'week') {
        bucket = getWeekBucket(row.date);
      } else if (viewBy === 'month') {
        bucket = getMonthBucket(row.date);
      } else {
        bucket = { key: row.date, label: formatDayLabel(row.date) };
      }

      if (!bucketMap.has(bucket.key)) {
        bucketMap.set(bucket.key, {
          key: bucket.key,
          label: bucket.label,
          issued: 0,
          delivered: 0,
          emptyReturned: 0,
          fullReturned: 0,
        });
      }
      const entry = bucketMap.get(bucket.key);
      entry.issued += row.issued;
      entry.delivered += row.delivered;
      entry.emptyReturned += row.emptyReturned;
      entry.fullReturned += row.fullReturned;
    }

    return Array.from(bucketMap.values());
  }, [filteredRecords, viewBy]);

  // FR-W-05: Grouped Bar Chart (4 series)
  const movementBarSeries = useMemo(
    () => [
      {
        name: 'Full Cylinders Issued',
        data: periodBuckets.map((b) => b.issued),
      },
      {
        name: 'Full Cylinders Delivered',
        data: periodBuckets.map((b) => b.delivered),
      },
      {
        name: 'Empty Cylinders Returned',
        data: periodBuckets.map((b) => b.emptyReturned),
      },
      {
        name: 'Full Cylinders Returned',
        data: periodBuckets.map((b) => b.fullReturned),
      },
    ],
    [periodBuckets],
  );

  const movementBarOptions = useMemo(
    () => ({
      chart: {
        toolbar: { show: false },
        fontFamily: 'var(--gcdms-font-sans)',
        zoom: { enabled: false },
      },
      colors: ['#0251B0', '#16865B', '#0284C7', '#E9A23B'],
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '62%',
          borderRadius: 4,
        },
      },
      dataLabels: { enabled: false },
      stroke: { show: true, width: 2, colors: ['transparent'] },
      grid: {
        borderColor: '#D6E0E5',
        strokeDashArray: 4,
      },
      xaxis: {
        categories: periodBuckets.map((b) => b.label),
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: '#64748B', fontSize: '12px' } },
      },
      yaxis: {
        labels: {
          style: { colors: '#64748B', fontSize: '12px' },
          formatter: (val) => `${Math.round(val)}`,
        },
      },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        fontSize: '12px',
        labels: { colors: '#172B3A' },
      },
      tooltip: {
        shared: true,
        intersect: false,
        y: {
          formatter: (val) => `${val} cylinders`,
        },
      },
    }),
    [periodBuckets],
  );

  // FR-W-06: Deliveries Trend Line Chart
  const deliveriesLineSeries = useMemo(
    () => [
      {
        name: 'Full Cylinders Delivered',
        data: periodBuckets.map((b) => b.delivered),
      },
    ],
    [periodBuckets],
  );

  const deliveriesLineOptions = useMemo(
    () => ({
      chart: {
        toolbar: { show: false },
        fontFamily: 'var(--gcdms-font-sans)',
        zoom: { enabled: false },
      },
      colors: ['#0251B0'],
      dataLabels: { enabled: false },
      stroke: {
        curve: 'smooth',
        width: 3,
      },
      markers: {
        size: 4,
        colors: ['#D1FF42'],
        strokeColors: '#0251B0',
        strokeWidth: 2,
      },
      grid: {
        borderColor: '#D6E0E5',
        strokeDashArray: 4,
      },
      xaxis: {
        categories: periodBuckets.map((b) => b.label),
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: '#64748B', fontSize: '12px' } },
      },
      yaxis: {
        labels: {
          style: { colors: '#64748B', fontSize: '12px' },
          formatter: (val) => `${Math.round(val)}`,
        },
      },
      tooltip: {
        y: {
          formatter: (val) => `${val} delivered`,
        },
      },
    }),
    [periodBuckets],
  );

  // Aggregated Delivery Boy Performance (drives Donut, Top List, and Performance Grid)
  const performanceRows = useMemo(() => {
    const byDriver = new Map();
    for (const row of filteredRecords) {
      if (!byDriver.has(row.deliveryBoyId)) {
        byDriver.set(row.deliveryBoyId, {
          id: row.deliveryBoyId,
          deliveryBoy: row.deliveryBoy,
          vehicleNo: row.vehicleNo,
          issued: 0,
          delivered: 0,
          emptyReturned: 0,
          fullReturned: 0,
          status: row.status,
          deliveredCount: 0,
          latestDate: row.date,
        });
      }
      const agg = byDriver.get(row.deliveryBoyId);
      agg.issued += row.issued;
      agg.delivered += row.delivered;
      agg.emptyReturned += row.emptyReturned;
      agg.fullReturned += row.fullReturned;
      agg.deliveredCount += row.delivered;
      if (row.date >= agg.latestDate) {
        agg.latestDate = row.date;
        agg.status = row.status;
      }
    }

    return Array.from(byDriver.values()).sort(
      (a, b) => b.delivered - a.delivered,
    );
  }, [filteredRecords]);

  // FR-W-07: Contribution % Donut Chart
  const contributionDonutSeries = useMemo(
    () => performanceRows.map((r) => r.delivered),
    [performanceRows],
  );

  const contributionDonutOptions = useMemo(
    () => ({
      chart: {
        fontFamily: 'var(--gcdms-font-sans)',
      },
      labels: performanceRows.map((r) => r.deliveryBoy),
      colors: ['#0251B0', '#16865B', '#0284C7', '#E9A23B', '#64748B', '#0EA5E9'],
      stroke: { width: 2, colors: ['#FFFFFF'] },
      dataLabels: {
        enabled: true,
        formatter: (val) => `${val.toFixed(1)}%`,
      },
      legend: {
        position: 'bottom',
        fontSize: '12px',
        labels: { colors: '#172B3A' },
      },
      plotOptions: {
        pie: {
          donut: {
            size: '68%',
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: '12px',
                color: '#64748B',
              },
              value: {
                show: true,
                fontSize: '20px',
                fontWeight: 700,
                color: '#172B3A',
                formatter: (val) => `${Number(val).toLocaleString()}`,
              },
              total: {
                show: true,
                label: 'Delivered',
                color: '#64748B',
                fontSize: '12px',
                formatter: () => kpiSummary.curr.delivered.toLocaleString(),
              },
            },
          },
        },
      },
      tooltip: {
        y: {
          formatter: (val) => {
            const pct =
              kpiSummary.curr.delivered > 0
                ? ((val / kpiSummary.curr.delivered) * 100).toFixed(1)
                : '0.0';
            return `${val} delivered (${pct}%)`;
          },
        },
      },
    }),
    [performanceRows, kpiSummary.curr.delivered],
  );

  const hasCustomFilters =
    fromDate !== DEFAULT_FROM_DATE ||
    toDate !== DEFAULT_TO_DATE ||
    selectedDeliveryBoy !== 'all' ||
    viewBy !== 'day';

  const handleResetFilters = () => {
    setFromDate(DEFAULT_FROM_DATE);
    setToDate(DEFAULT_TO_DATE);
    setSelectedDeliveryBoy('all');
    setViewBy('day');
  };

  // FR-W-09: Export CSV
  const handleExportCsv = (rowsToExport) => {
    const headers = [
      'Delivery Boy',
      'Vehicle No.',
      'Issued',
      'Delivered',
      'Empty Returned',
      'Full Returned',
      'Status',
      'Delivered Count',
    ];
    const csvLines = [
      headers.join(','),
      ...rowsToExport.map((row) =>
        [
          `"${String(row.deliveryBoy).replace(/"/g, '""')}"`,
          `"${row.vehicleNo}"`,
          row.issued,
          row.delivered,
          row.emptyReturned,
          row.fullReturned,
          `"${row.status}"`,
          row.deliveredCount,
        ].join(','),
      ),
    ];

    const blob = new Blob([csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gcdms-delivery-boy-performance-${normalizedRange.start}-to-${normalizedRange.end}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast({
      type: 'success',
      title: 'CSV Exported',
      message: `Downloaded performance report for ${rowsToExport.length} delivery boys.`,
    });
  };

  // FR-W-09: Exact 8 SRS columns in exact order
  const performanceColumns = useMemo(
    () => [
      {
        key: 'deliveryBoy',
        label: 'Delivery Boy',
        sortable: true,
        minWidth: '170px',
        render: (value) => (
          <span className="fw-semibold" style={{ color: 'var(--gcdms-ink)' }}>
            {value}
          </span>
        ),
      },
      {
        key: 'vehicleNo',
        label: 'Vehicle No.',
        sortable: true,
        minWidth: '140px',
        render: (value) => (
          <span className="font-mono-code fw-semibold">{value}</span>
        ),
      },
      {
        key: 'issued',
        label: 'Issued',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '95px',
      },
      {
        key: 'delivered',
        label: 'Delivered',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '105px',
      },
      {
        key: 'emptyReturned',
        label: 'Empty Returned',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '135px',
      },
      {
        key: 'fullReturned',
        label: 'Full Returned',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '125px',
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        minWidth: '135px',
        render: (value) => <StatusBadge status={value} />,
      },
      {
        key: 'deliveredCount',
        label: 'Delivered Count',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '140px',
        render: (value) => <span className="fw-bold">{value}</span>,
      },
    ],
    [],
  );

  return (
    <>
      <ModernPageHeader
        title="Admin Dashboard"
        subtitle="Real-time cylinder movement, deliveries trend, and delivery boy performance."
      />

      {/* FR-W-03: Dashboard Filters */}
      <div className="gcdms-card mb-4">
        <div className="gcdms-card__body py-3">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-sm-6 col-lg-3">
              <FormField id="dash-from-date" label="From Date" className="mb-0">
                <input
                  id="dash-from-date"
                  type="date"
                  className="form-control gcdms-control"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-6 col-lg-3">
              <FormField id="dash-to-date" label="To Date" className="mb-0">
                <input
                  id="dash-to-date"
                  type="date"
                  className="form-control gcdms-control"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-6 col-lg-3">
              <FormField
                id="dash-delivery-boy"
                label="Delivery Boy"
                className="mb-0"
              >
                <select
                  id="dash-delivery-boy"
                  className="form-select gcdms-control"
                  value={selectedDeliveryBoy}
                  onChange={(e) => setSelectedDeliveryBoy(e.target.value)}
                >
                  <option value="all">All Delivery Boys</option>
                  {deliveryBoyOptions.map((boy) => (
                    <option key={boy.id} value={boy.id}>
                      {boy.name} ({boy.vehicleNo})
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="col-12 col-sm-6 col-lg-3">
              <div className="d-flex flex-wrap align-items-end justify-content-between gap-2">
                <div>
                  <div className="gcdms-form-label">View By</div>
                  <div
                    className="gcdms-tabs"
                    role="group"
                    aria-label="View By period"
                  >
                    {VIEW_BY_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        className={`gcdms-tab-btn ${
                          viewBy === opt.key ? 'is-active' : ''
                        }`}
                        onClick={() => setViewBy(opt.key)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {hasCustomFilters && (
                  <Tooltip content="Reset dashboard filters to default">
                    <button
                      type="button"
                      className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                      onClick={handleResetFilters}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </Tooltip>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FR-W-04: Four SRS KPI Tiles */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={0}
            label="Full Cylinders Issued"
            value={kpiSummary.curr.issued}
            delta={kpiSummary.deltas.issued.label}
            deltaTone="lime"
            icon={Package}
            tone="lime"
            surface="blue"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={1}
            label="Full Cylinders Delivered"
            value={kpiSummary.curr.delivered}
            delta={kpiSummary.deltas.delivered.label}
            deltaTone={
              kpiSummary.deltas.delivered.isUp === false ? 'danger' : 'success'
            }
            icon={CheckCircle2}
            tone="success"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={2}
            label="Empty Cylinders Returned"
            value={kpiSummary.curr.emptyReturned}
            delta={kpiSummary.deltas.emptyReturned.label}
            deltaTone={
              kpiSummary.deltas.emptyReturned.isUp === false
                ? 'danger'
                : 'info'
            }
            icon={RefreshCw}
            tone="info"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={3}
            label="Full Cylinders Returned"
            value={kpiSummary.curr.fullReturned}
            delta={kpiSummary.deltas.fullReturned.label}
            deltaTone={
              kpiSummary.deltas.fullReturned.isUp === true
                ? 'warning'
                : 'success'
            }
            icon={Undo2}
            tone="warning"
            surface="tint"
          />
        </div>
      </div>

      {/* FR-W-05 & FR-W-06: Cylinder Movement Grouped Bar Chart & Deliveries Trend Line Chart */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-7">
          <ChartCard
            title="Cylinder Movement"
            subtitle="Full Cylinders Issued, Delivered, Empty Returned, and Full Returned."
            infoTooltip="Grouped bar chart comparing all four SRS cylinder movement metrics by Day, Week, or Month."
            type="bar"
            series={periodBuckets.length > 0 ? movementBarSeries : []}
            options={movementBarOptions}
            height={295}
            empty={periodBuckets.length === 0}
            emptyMessage="No cylinder movement records found for the selected filters."
          />
        </div>

        <div className="col-12 col-lg-5">
          <ChartCard
            title="Deliveries Trend"
            subtitle="Full cylinders delivered across the selected period."
            infoTooltip="Tracks cylinder delivery volume progression over the selected date range and View By interval."
            type="line"
            series={periodBuckets.length > 0 ? deliveriesLineSeries : []}
            options={deliveriesLineOptions}
            height={295}
            empty={periodBuckets.length === 0}
            emptyMessage="No deliveries recorded for the selected filters."
          />
        </div>
      </div>

      {/* FR-W-07 & FR-W-08: Delivery Boy Contribution Donut & Ranked Top Delivery Boys */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-5">
          <ChartCard
            title="Delivery Boy Contribution"
            subtitle="Percentage share of total deliveries per delivery boy."
            infoTooltip="Shows each delivery boy's share of total delivered cylinders in the filtered window."
            type="donut"
            series={
              kpiSummary.curr.delivered > 0 ? contributionDonutSeries : []
            }
            options={contributionDonutOptions}
            height={295}
            empty={kpiSummary.curr.delivered === 0}
            emptyMessage="No delivery contributions available for the selected filters."
          />
        </div>

        <div className="col-12 col-lg-7">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="gcdms-card h-100 d-flex flex-column"
          >
            <div className="gcdms-card__header">
              <div>
                <h2 className="gcdms-section-title">Top Delivery Boys</h2>
                <p
                  className="mb-0 mt-1"
                  style={{
                    fontSize: 'var(--gcdms-text-sm)',
                    color: 'var(--gcdms-ink-secondary)',
                  }}
                >
                  Ranked by total full cylinders delivered in the selected period.
                </p>
              </div>
              <span className="gcdms-badge gcdms-badge--primary">
                <Award size={13} aria-hidden="true" />
                <span>Top Performers</span>
              </span>
            </div>

            <div className="gcdms-card__body d-flex flex-column gap-2 flex-grow-1 justify-content-center">
              {performanceRows.length === 0 ? (
                <div className="text-center text-secondary small py-4">
                  No delivery records match the current filters.
                </div>
              ) : (
                performanceRows.map((driver, idx) => {
                  const medal = MEDAL_STYLES[idx];
                  const sharePct =
                    kpiSummary.curr.delivered > 0
                      ? (
                          (driver.delivered / kpiSummary.curr.delivered) *
                          100
                        ).toFixed(1)
                      : '0.0';

                  return (
                    <div key={driver.id} className="gcdms-alert-row">
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        <span
                          className="d-inline-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0 tabular-nums"
                          style={{
                            width: 34,
                            height: 34,
                            fontSize: 'var(--gcdms-text-xs)',
                            backgroundColor: medal
                              ? medal.bg
                              : 'var(--gcdms-neutral-soft)',
                            color: medal
                              ? medal.color
                              : 'var(--gcdms-neutral-ink)',
                            border: medal
                              ? `1.5px solid ${medal.border}`
                              : '1px solid var(--gcdms-border)',
                          }}
                        >
                          {medal ? medal.rank : `#${idx + 1}`}
                        </span>
                        <div className="min-w-0">
                          <div className="fw-semibold small text-truncate">
                            {driver.deliveryBoy}
                          </div>
                          <div
                            className="text-truncate"
                            style={{
                              fontSize: 'var(--gcdms-text-xs)',
                              color: 'var(--gcdms-ink-secondary)',
                            }}
                          >
                            <Truck
                              size={12}
                              className="me-1"
                              aria-hidden="true"
                            />
                            <span className="font-mono-code">
                              {driver.vehicleNo}
                            </span>{' '}
                            · Issued {driver.issued}
                          </div>
                        </div>
                      </div>

                      <div className="text-end flex-shrink-0">
                        <div className="fw-bold tabular-nums small">
                          {driver.delivered} delivered
                        </div>
                        <div
                          className="tabular-nums"
                          style={{
                            fontSize: 'var(--gcdms-text-xs)',
                            color: 'var(--gcdms-ink-secondary)',
                          }}
                        >
                          {sharePct}% share
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* FR-W-09: Delivery Boy Performance Table + Export CSV */}
      <InteractiveDataTable
        title="Delivery Boy Performance"
        subtitle="Aggregated cylinder issuance, deliveries, returns, and status for the selected filter window."
        columns={performanceColumns}
        data={performanceRows}
        selectedRowKey={selectedRowKey}
        searchable
        searchPlaceholder="Search delivery boy or vehicle no..."
        searchKeys={['deliveryBoy', 'vehicleNo', 'status']}
        pageSize={10}
        hasActiveFilters={hasCustomFilters}
        onResetFilters={handleResetFilters}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Performance Data Refreshed',
            message: 'Delivery boy metrics recalculated from selected range.',
          })
        }
        onExport={handleExportCsv}
        exportLabel="Export CSV"
        onRowClick={(row) => setSelectedRowKey(row.id)}
      />
    </>
  );
}
