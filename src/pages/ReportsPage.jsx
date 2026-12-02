import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import Tooltip from '../components/common/Tooltip';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import AnimatedKpiCard from '../components/common/AnimatedKpiCard';
import ChartCard from '../components/common/ChartCard';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import ProgressIndicator from '../components/common/ProgressIndicator';
import StatusBadge from '../components/common/StatusBadge';
import { useToast } from '../context/toastStore';
import { INITIAL_DELIVERY_BOYS, INITIAL_STOCK_SKUS } from '../data/mockGcdmsData';

const REPORT_PERIODS = {
  week: {
    label: 'This Week',
    categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    dispatched: [284, 302, 291, 318, 330, 345, 312],
    recovered: [265, 288, 274, 301, 315, 326, 289],
  },
  month: {
    label: 'Last 4 Weeks',
    categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    dispatched: [1790, 1920, 2015, 2110],
    recovered: [1685, 1810, 1904, 1945],
  },
};

export default function ReportsPage() {
  const { showToast } = useToast();
  const [period, setPeriod] = useState('week');

  const activeData = REPORT_PERIODS[period];

  const barSeries = useMemo(
    () => [
      { name: 'Full Dispatched', data: activeData.dispatched },
      { name: 'Empty Recovered', data: activeData.recovered },
    ],
    [activeData],
  );

  const barOptions = useMemo(
    () => ({
      chart: {
        toolbar: { show: false },
        fontFamily: 'var(--gcdms-font-sans)',
      },
      colors: ['#0251B0', '#0284C7'],
      plotOptions: {
        bar: {
          borderRadius: 6,
          columnWidth: '52%',
        },
      },
      dataLabels: { enabled: false },
      grid: {
        borderColor: '#D6E0E5',
        strokeDashArray: 4,
      },
      xaxis: {
        categories: activeData.categories,
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: '#64748B', fontSize: '12px' } },
      },
      yaxis: {
        labels: { style: { colors: '#64748B', fontSize: '12px' } },
      },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        fontSize: '12px',
      },
      tooltip: {
        y: { formatter: (val) => `${val} cylinders` },
      },
    }),
    [activeData.categories],
  );

  const driverBarSeries = useMemo(
    () => [
      {
        name: 'Cylinders Delivered',
        data: INITIAL_DELIVERY_BOYS.slice(0, 6).map((d) => d.todayDelivered),
      },
    ],
    [],
  );

  const driverBarOptions = useMemo(
    () => ({
      chart: {
        toolbar: { show: false },
        fontFamily: 'var(--gcdms-font-sans)',
      },
      colors: ['#0251B0'],
      plotOptions: {
        bar: {
          horizontal: true,
          borderRadius: 6,
          barHeight: '56%',
        },
      },
      dataLabels: { enabled: false },
      grid: {
        borderColor: '#D6E0E5',
        strokeDashArray: 4,
      },
      xaxis: {
        categories: INITIAL_DELIVERY_BOYS.slice(0, 6).map((d) => d.name),
        labels: { style: { colors: '#64748B', fontSize: '12px' } },
      },
      yaxis: {
        labels: { style: { colors: '#172B3A', fontSize: '12px' } },
      },
    }),
    [],
  );

  const skuReportRows = useMemo(
    () =>
      INITIAL_STOCK_SKUS.map((sku) => {
        const utilization = Math.round((sku.fullCount / sku.capacity) * 100);
        return {
          ...sku,
          utilization,
          health: sku.fullCount < sku.minThreshold ? 'low_stock' : 'healthy',
        };
      }),
    [],
  );

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'SKU Code',
        sortable: true,
        minWidth: '110px',
        render: (val) => (
          <span
            className="font-mono-code fw-semibold px-2 py-1 rounded-2"
            style={{
              backgroundColor: 'var(--gcdms-surface-subtle)',
              color: 'var(--gcdms-primary)',
            }}
          >
            {val}
          </span>
        ),
      },
      {
        key: 'name',
        label: 'Cylinder Type',
        sortable: true,
        minWidth: '180px',
      },
      {
        key: 'fullCount',
        label: 'Full Ready',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '110px',
      },
      {
        key: 'inTransitCount',
        label: 'In Transit',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '110px',
      },
      {
        key: 'utilization',
        label: 'Depot Utilization',
        sortable: true,
        minWidth: '190px',
        render: (val, row) => (
          <div style={{ minWidth: 160 }}>
            <ProgressIndicator
              value={val}
              max={100}
              showPercent
              tone={row.health === 'low_stock' ? 'warning' : 'success'}
              size="sm"
            />
          </div>
        ),
      },
      {
        key: 'health',
        label: 'Status',
        sortable: true,
        minWidth: '125px',
        render: (val) => <StatusBadge status={val} />,
      },
    ],
    [],
  );

  const handleDownloadReport = () => {
    showToast({
      type: 'success',
      title: 'Operational Report Ready',
      message: `Generated ${activeData.label} reconciliation & stock movement summary.`,
    });
  };

  return (
    <>
      <ModernPageHeader
        eyebrow="Operational Intelligence"
        title="Reports & Analytics"
        subtitle="Review dispatch throughput, empty return efficiency, driver route performance, and SKU stock utilization."
        actions={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <Tooltip content="Refresh analytics metrics">
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label="Refresh reports"
                onClick={() =>
                  showToast({
                    type: 'info',
                    title: 'Analytics Updated',
                    message: 'Operational metrics refreshed for current shift.',
                  })
                }
              >
                <RefreshCw size={15} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip content="Export period reconciliation & SKU summary">
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={handleDownloadReport}
              >
                <Download size={15} aria-hidden="true" />
                <span>Export Summary</span>
              </button>
            </Tooltip>
          </div>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={0}
            label="Monthly Dispatch Volume"
            value="7,835"
            delta="+8.4% vs last mo"
            deltaTone="lime"
            hint="All cylinder SKUs"
            icon={TrendingUp}
            tone="lime"
            surface="blue"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={1}
            label="Empty Recovery Rate"
            value="93.7%"
            delta="Target >= 92%"
            deltaTone="success"
            hint="Verified at closing"
            icon={CheckCircle2}
            tone="success"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={2}
            label="Top Performing Route"
            value="98.2%"
            delta="West Highway"
            deltaTone="warning"
            hint="Zero-variance streak"
            icon={Award}
            tone="tint"
            surface="tint"
          />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-7">
          <ChartCard
            title="Dispatch vs. Empty Recovery Volume"
            subtitle="Comparative bar breakdown across operational periods."
            infoTooltip="Compares full cylinders dispatched against empty cylinders recovered across days or weeks."
            type="bar"
            series={barSeries}
            options={barOptions}
            height={295}
            actions={
              <div className="gcdms-tabs" role="group" aria-label="Period">
                <button
                  type="button"
                  className={`gcdms-tab-btn ${
                    period === 'week' ? 'is-active' : ''
                  }`}
                  onClick={() => setPeriod('week')}
                >
                  7 Days
                </button>
                <button
                  type="button"
                  className={`gcdms-tab-btn ${
                    period === 'month' ? 'is-active' : ''
                  }`}
                  onClick={() => setPeriod('month')}
                >
                  4 Weeks
                </button>
              </div>
            }
          />
        </div>

        <div className="col-12 col-lg-5">
          <ChartCard
            title="Route Throughput by Delivery Boy"
            subtitle="Today's completed cylinder deliveries per driver."
            infoTooltip="Ranks active delivery personnel by completed cylinder drops in the current shift."
            type="bar"
            series={driverBarSeries}
            options={driverBarOptions}
            height={295}
            actions={
              <span className="gcdms-badge gcdms-badge--primary">
                <BarChart3 size={13} aria-hidden="true" />
                <span>Live Shift</span>
              </span>
            }
          />
        </div>
      </div>

      <InteractiveDataTable
        title="SKU Capacity & Utilization Summary"
        subtitle="Depot stock buffer utilization and reorder threshold status across all cylinder categories."
        columns={columns}
        data={skuReportRows}
        searchable
        searchPlaceholder="Search SKU code or type..."
        searchKeys={['id', 'name']}
        pageSize={5}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Report Data Refreshed',
            message: 'SKU utilization summary updated.',
          })
        }
        onExport={handleDownloadReport}
        exportLabel="Export Summary"
      />
    </>
  );
}
