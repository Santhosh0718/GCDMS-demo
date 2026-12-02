import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import AnimatedKpiCard from '../components/common/AnimatedKpiCard';
import StatusBadge from '../components/common/StatusBadge';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import ChartCard from '../components/common/ChartCard';
import DetailDrawer from '../components/common/DetailDrawer';
import ProgressIndicator from '../components/common/ProgressIndicator';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import Tooltip from '../components/common/Tooltip';
import { useToast } from '../context/toastStore';
import {
  DASHBOARD_TREND_BY_RANGE,
  INITIAL_ALLOCATIONS,
  INITIAL_STOCK_SKUS,
  INITIAL_TRANSACTIONS,
  LOW_STOCK_ALERTS,
  WAREHOUSE_STOCK_SPLIT,
} from '../data/mockGcdmsData';

const QUEUE_FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'discrepancy', label: 'Variance' },
  { key: 'approved', label: 'Approved' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [trendRange, setTrendRange] = useState('14d');
  const [statusFilter, setStatusFilter] = useState('all');
  const [allocations, setAllocations] = useState(INITIAL_ALLOCATIONS);
  const [selectedAllocation, setSelectedAllocation] = useState(null);
  const [confirmApproveTarget, setConfirmApproveTarget] = useState(null);
  const [approving, setApproving] = useState(false);

  const totalTrackedCylinders = useMemo(
    () => WAREHOUSE_STOCK_SPLIT.reduce((sum, item) => sum + item.count, 0),
    [],
  );

  const pendingCount = useMemo(
    () =>
      allocations.filter(
        (item) => item.status === 'pending' || item.status === 'discrepancy',
      ).length,
    [allocations],
  );

  const trendData = DASHBOARD_TREND_BY_RANGE[trendRange];

  const trendSeries = useMemo(
    () => [
      { name: 'Issued Full', data: trendData.issued },
      { name: 'Empty Returned', data: trendData.returned },
    ],
    [trendData],
  );

  const trendOptions = useMemo(
    () => ({
      chart: {
        toolbar: { show: false },
        fontFamily: 'var(--gcdms-font-sans)',
        zoom: { enabled: false },
        animations: {
          enabled: true,
          speed: 550,
        },
      },
      colors: ['#0251B0', '#0284C7'],
      dataLabels: { enabled: false },
      stroke: {
        curve: 'smooth',
        width: [3, 2.5],
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.22,
          opacityTo: 0.02,
          stops: [0, 95, 100],
        },
      },
      grid: {
        borderColor: '#D6E0E5',
        strokeDashArray: 4,
        padding: { left: 6, right: 8 },
      },
      xaxis: {
        categories: trendData.categories,
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: {
          style: { colors: '#64748B', fontSize: '12px' },
        },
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
        markers: { size: 6 },
      },
      tooltip: {
        shared: true,
        intersect: false,
        y: {
          formatter: (val) => `${val} cylinders`,
        },
      },
    }),
    [trendData.categories],
  );

  const skuDonutSeries = useMemo(
    () => INITIAL_STOCK_SKUS.map((sku) => sku.fullCount),
    [],
  );

  const skuDonutOptions = useMemo(
    () => ({
      chart: {
        fontFamily: 'var(--gcdms-font-sans)',
      },
      labels: INITIAL_STOCK_SKUS.map((sku) => sku.name),
      colors: ['#0251B0', '#E9A23B', '#0284C7', '#16865B'],
      stroke: { width: 2, colors: ['#ffffff'] },
      dataLabels: { enabled: false },
      legend: {
        position: 'bottom',
        fontSize: '12px',
        labels: { colors: '#172B3A' },
      },
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: '12px',
                color: '#64748B',
              },
              value: {
                show: true,
                fontSize: '22px',
                fontWeight: 700,
                color: '#172B3A',
                formatter: (val) => Number(val).toLocaleString(),
              },
              total: {
                show: true,
                label: 'Full Units',
                color: '#64748B',
                fontSize: '12px',
                formatter: () => '1,248',
              },
            },
          },
        },
      },
      tooltip: {
        y: {
          formatter: (val) => `${val} full cylinders`,
        },
      },
    }),
    [],
  );

  const statusCounts = useMemo(() => {
    const counts = { all: allocations.length };
    for (const row of allocations) {
      counts[row.status] = (counts[row.status] || 0) + 1;
    }
    return counts;
  }, [allocations]);

  const filteredAllocations = useMemo(() => {
    if (statusFilter === 'all') return allocations;
    return allocations.filter((row) => row.status === statusFilter);
  }, [allocations, statusFilter]);

  const handleConfirmApproval = () => {
    if (!confirmApproveTarget) return;
    setApproving(true);
    setTimeout(() => {
      setAllocations((prev) =>
        prev.map((row) =>
          row.id === confirmApproveTarget.id
            ? { ...row, status: 'approved' }
            : row,
        ),
      );
      if (selectedAllocation?.id === confirmApproveTarget.id) {
        setSelectedAllocation((prev) =>
          prev ? { ...prev, status: 'approved' } : prev,
        );
      }
      showToast({
        type: 'success',
        title: `Challan ${confirmApproveTarget.id} Approved`,
        message: `${confirmApproveTarget.deliveryBoy}'s day closing has been reconciled.`,
      });
      setApproving(false);
      setConfirmApproveTarget(null);
    }, 350);
  };

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Challan ID',
        sortable: true,
        minWidth: '115px',
        render: (value) => (
          <span
            className="font-mono-code fw-semibold px-2 py-1 rounded-2"
            style={{
              backgroundColor: 'var(--gcdms-surface-subtle)',
              color: 'var(--gcdms-primary)',
            }}
          >
            {value}
          </span>
        ),
      },
      {
        key: 'deliveryBoy',
        label: 'Delivery Boy',
        sortable: true,
        minWidth: '185px',
        render: (value, row) => (
          <div>
            <div className="fw-semibold" style={{ color: 'var(--gcdms-ink)' }}>
              {value}
            </div>
            <div
              style={{
                fontSize: 'var(--gcdms-text-xs)',
                color: 'var(--gcdms-ink-secondary)',
              }}
            >
              {row.vehicleNo} · {row.shiftTime}
            </div>
          </div>
        ),
      },
      { key: 'zone', label: 'Route / Zone', sortable: true, minWidth: '140px' },
      { key: 'sku', label: 'Cylinder SKU', sortable: true, minWidth: '150px' },
      {
        key: 'issuedFull',
        label: 'Issued Full',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '110px',
      },
      {
        key: 'emptyReturned',
        label: 'Empty Returned',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '130px',
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        minWidth: '140px',
        render: (value) => <StatusBadge status={value} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        width: '110px',
        render: (_, row) => (
          <div className="d-inline-flex align-items-center justify-content-end gap-1">
            <Tooltip
              content={
                row.status === 'approved'
                  ? 'Already approved'
                  : row.status === 'pending'
                    ? `Approve closing for ${row.id}`
                    : 'Available once submitted for closing'
              }
            >
              <button
                type="button"
                className="btn btn-sm btn-accent-lime gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                disabled={row.status !== 'pending'}
                aria-label={`Quick approve ${row.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmApproveTarget(row);
                }}
              >
                <CheckCircle2 size={15} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip content={`Inspect challan ${row.id}`}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label={`Inspect challan ${row.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedAllocation(row);
                }}
              >
                <Eye size={15} aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <ModernPageHeader
        eyebrow={
          <>
            <Sparkles size={12} aria-hidden="true" />
            <span>Live Depot Overview</span>
          </>
        }
        title="Gas Cylinder Operations Command"
        subtitle="Track warehouse stock health, active delivery allocations, empty cylinder recovery, and pending shift approvals."
        actions={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => navigate('/transactions')}
            >
              <ArrowLeftRight size={15} aria-hidden="true" />
              <span>Audit Ledger</span>
            </button>
            <button
              type="button"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
              onClick={() => navigate('/daily-allocation')}
            >
              <Plus size={15} aria-hidden="true" />
              <span>New Allocation</span>
            </button>
          </>
        }
      />

      {/* Primary KPI Bento Row */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={0}
            label="Full Cylinders in Warehouse"
            value="1,248"
            delta="+64 refilled"
            deltaTone="lime"
            hint="4 active SKUs"
            icon={Package}
            tone="lime"
            surface="blue"
            onClick={() => navigate('/cylinder-stock')}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={1}
            label="Cylinders Allocated Today"
            value="312"
            delta="14 routes"
            deltaTone="info"
            hint="Morning & afternoon"
            icon={Truck}
            tone="info"
            onClick={() => navigate('/daily-allocation')}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={2}
            label="Empty Cylinders Collected"
            value="246"
            delta="78.8% recovered"
            deltaTone="success"
            hint="6 defective held"
            icon={RefreshCw}
            tone="success"
            onClick={() => navigate('/transactions')}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={3}
            label="Pending Day Closings"
            value={pendingCount}
            delta="Needs review"
            deltaTone="warning"
            hint="1 variance flagged"
            icon={ClipboardCheck}
            tone="warning"
            surface="tint"
            onClick={() => navigate('/day-closing')}
          />
        </div>
      </div>

      {/* Analytics Row: Delivery & Return Trends + SKU Distribution */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-8">
          <ChartCard
            title="Delivery & Empty Return Trends"
            subtitle="Full cylinder dispatches compared against empty recovery across shifts."
            infoTooltip="Compares daily full cylinders dispatched to routes versus empty cylinders returned at day closing."
            type="area"
            series={trendSeries}
            options={trendOptions}
            height={285}
            actions={
              <div
                className="gcdms-tabs"
                role="group"
                aria-label="Chart date range"
              >
                {[
                  { key: '7d', label: '7D' },
                  { key: '14d', label: '14D' },
                  { key: '30d', label: '30D' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    className={`gcdms-tab-btn ${
                      trendRange === opt.key ? 'is-active' : ''
                    }`}
                    onClick={() => setTrendRange(opt.key)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            }
          />
        </div>

        <div className="col-12 col-lg-4">
          <ChartCard
            title="Cylinder Stock Distribution"
            subtitle="Ready full-stock share by cylinder capacity."
            infoTooltip="Shows current warehouse full cylinder availability grouped by cylinder weight category."
            type="donut"
            series={skuDonutSeries}
            options={skuDonutOptions}
            height={285}
            actions={
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={() => navigate('/cylinder-stock')}
              >
                <span>SKUs</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            }
          />
        </div>
      </div>

      {/* Inventory Health, Alerts & Recent Transactions */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.08 }}
            className="gcdms-card h-100 d-flex flex-column"
          >
            <div className="gcdms-card__header">
              <div>
                <h2 className="h6 fw-bold mb-0">Inventory Health & Split</h2>
                <p
                  className="mb-0 mt-1"
                  style={{
                    fontSize: 'var(--gcdms-text-sm)',
                    color: 'var(--gcdms-ink-secondary)',
                  }}
                >
                  {totalTrackedCylinders.toLocaleString()} total tracked units
                </p>
              </div>
              <span className="gcdms-badge gcdms-badge--primary">
                <ShieldCheck size={13} aria-hidden="true" />
                <span>99.0% Verified</span>
              </span>
            </div>

            <div className="gcdms-card__body d-flex flex-column gap-3 flex-grow-1 justify-content-center">
              {WAREHOUSE_STOCK_SPLIT.map((item) => {
                const pct = Math.round(
                  (item.count / totalTrackedCylinders) * 100,
                );
                return (
                  <div key={item.key}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <StatusBadge status={item.status} label={item.label} />
                      <span className="fw-bold tabular-nums small">
                        {item.count.toLocaleString()}{' '}
                        <span className="text-secondary fw-normal">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <ProgressIndicator
                      value={item.count}
                      max={totalTrackedCylinders}
                      tone={item.tone}
                      size="md"
                    />
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        <div className="col-12 col-lg-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.12 }}
            className="gcdms-card h-100 d-flex flex-column"
          >
            <div className="gcdms-card__header">
              <div>
                <h2 className="h6 fw-bold mb-0">
                  Low-Stock Alerts & Recent Ledger Activity
                </h2>
                <p
                  className="mb-0 mt-1"
                  style={{
                    fontSize: 'var(--gcdms-text-sm)',
                    color: 'var(--gcdms-ink-secondary)',
                  }}
                >
                  Immediate threshold alerts and latest warehouse movements.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={() => navigate('/transactions')}
              >
                <span>All Activity</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="gcdms-card__body d-flex flex-column gap-2">
              {LOW_STOCK_ALERTS.map((alert) => (
                <div
                  key={alert.id}
                  className={`gcdms-alert-row ${
                    alert.severity === 'warning' ? 'gcdms-alert-row--cream' : ''
                  }`}
                >
                  <div className="d-flex align-items-center gap-3 min-w-0">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                      style={{
                        width: 36,
                        height: 36,
                        backgroundColor:
                          alert.severity === 'warning'
                            ? 'rgba(217, 130, 43, 0.18)'
                            : 'var(--gcdms-info-soft)',
                        color:
                          alert.severity === 'warning'
                            ? 'var(--gcdms-warning-ink)'
                            : 'var(--gcdms-info-ink)',
                      }}
                      aria-hidden="true"
                    >
                      <AlertTriangle size={17} />
                    </span>
                    <div className="min-w-0">
                      <div className="fw-semibold small text-truncate">
                        {alert.sku} — {alert.remaining} full units left
                      </div>
                      <div
                        className="text-truncate"
                        style={{
                          fontSize: 'var(--gcdms-text-xs)',
                          color: 'var(--gcdms-ink-secondary)',
                        }}
                      >
                        Threshold: {alert.threshold} · {alert.eta}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary gcdms-btn gcdms-btn--sm flex-shrink-0"
                    onClick={() => navigate('/cylinder-stock')}
                  >
                    Restock
                  </button>
                </div>
              ))}

              <div className="mt-2 pt-2 border-top">
                <div
                  className="fw-bold text-uppercase mb-2"
                  style={{
                    fontSize: '0.68rem',
                    letterSpacing: '0.06em',
                    color: 'var(--gcdms-ink-secondary)',
                  }}
                >
                  Recent Transactions
                </div>
                <div className="d-flex flex-column gap-2">
                  {INITIAL_TRANSACTIONS.slice(0, 3).map((tx) => (
                    <div key={tx.id} className="gcdms-alert-row">
                      <div className="min-w-0">
                        <div className="d-flex align-items-center gap-2">
                          <span className="font-mono-code fw-semibold">
                            {tx.id}
                          </span>
                          <span className="fw-semibold small text-truncate">
                            {tx.typeLabel} · {tx.sku}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: 'var(--gcdms-text-xs)',
                            color: 'var(--gcdms-ink-secondary)',
                          }}
                        >
                          {tx.actor} · {tx.timestamp}
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <span
                          className="fw-bold tabular-nums small"
                          style={{
                            color:
                              tx.quantity >= 0
                                ? 'var(--gcdms-success-ink)'
                                : 'var(--gcdms-ink)',
                          }}
                        >
                          {tx.quantity >= 0 ? `+${tx.quantity}` : tx.quantity}
                        </span>
                        <StatusBadge status={tx.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Operational Dispatch & Closing Queue */}
      <InteractiveDataTable
        title="Today's Dispatch & Closing Queue"
        subtitle="Inspect delivery challans, verify empty cylinder returns, or approve pending closings."
        columns={columns}
        data={filteredAllocations}
        selectedRowKey={selectedAllocation?.id}
        searchable
        searchPlaceholder="Search challan, delivery boy, zone, or SKU..."
        searchKeys={['id', 'deliveryBoy', 'zone', 'sku', 'vehicleNo']}
        pageSize={5}
        hasActiveFilters={statusFilter !== 'all'}
        onResetFilters={() => setStatusFilter('all')}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Queue Refreshed',
            message: 'Latest challan dispatch and return counts synced.',
          })
        }
        onRowClick={(row) => setSelectedAllocation(row)}
        filterSection={
          <div className="gcdms-tabs" role="tablist" aria-label="Queue status">
            {QUEUE_FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.key}
                className={`gcdms-tab-btn ${
                  statusFilter === tab.key ? 'is-active' : ''
                }`}
                onClick={() => setStatusFilter(tab.key)}
              >
                <span>{tab.label}</span>
                <span className="gcdms-tab-count tabular-nums">
                  {statusCounts[tab.key] || 0}
                </span>
              </button>
            ))}
          </div>
        }
        toolbar={
          <button
            type="button"
            className="btn btn-outline-primary gcdms-btn gcdms-btn--sm"
            onClick={() => navigate('/day-closing')}
          >
            Review Pending Closings ({pendingCount})
          </button>
        }
      />

      {/* Slide-over Challan Inspection Drawer */}
      <DetailDrawer
        open={Boolean(selectedAllocation)}
        onClose={() => setSelectedAllocation(null)}
        title={
          selectedAllocation ? `Challan ${selectedAllocation.id}` : 'Challan'
        }
        subtitle={
          selectedAllocation
            ? `${selectedAllocation.deliveryBoy} · ${selectedAllocation.zone}`
            : undefined
        }
        headerExtra={
          selectedAllocation ? (
            <StatusBadge status={selectedAllocation.status} />
          ) : null
        }
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setSelectedAllocation(null)}
            >
              Close
            </button>
            {selectedAllocation?.status === 'pending' && (
              <button
                type="button"
                className="btn btn-accent-lime gcdms-btn gcdms-btn--sm"
                onClick={() => setConfirmApproveTarget(selectedAllocation)}
              >
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Quick Approve</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
              onClick={() => {
                setSelectedAllocation(null);
                navigate('/day-closing');
              }}
            >
              Open in Day Closing
            </button>
          </>
        }
      >
        {selectedAllocation && (
          <>
            <div className="gcdms-drawer__section">
              <div className="gcdms-kv-list">
                <div>
                  <div className="gcdms-kv-item__label">Delivery Boy</div>
                  <div className="gcdms-kv-item__value">
                    {selectedAllocation.deliveryBoy}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Vehicle Number</div>
                  <div className="gcdms-kv-item__value font-mono-code">
                    {selectedAllocation.vehicleNo}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Route / Zone</div>
                  <div className="gcdms-kv-item__value">
                    {selectedAllocation.zone}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Dispatch Time</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedAllocation.shiftTime}
                  </div>
                </div>
              </div>
            </div>

            <div className="gcdms-drawer__section">
              <div className="fw-semibold small mb-3">
                Cylinder Reconciliation ({selectedAllocation.sku})
              </div>
              <div className="gcdms-kv-list">
                <div>
                  <div className="gcdms-kv-item__label">Issued Full</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedAllocation.issuedFull}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Empty Returned</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedAllocation.emptyReturned}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Defective Flagged</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedAllocation.defectiveReturned}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">
                    Unaccounted / Pending
                  </div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {Math.max(
                      0,
                      selectedAllocation.issuedFull -
                        selectedAllocation.emptyReturned -
                        selectedAllocation.defectiveReturned,
                    )}
                  </div>
                </div>
              </div>
              {selectedAllocation.notes && (
                <div
                  className="mt-3 p-3 rounded-3 small"
                  style={{
                    backgroundColor: 'var(--gcdms-brand-tint)',
                    border: '1px solid var(--gcdms-brand-tint-border)',
                    color: 'var(--gcdms-ink)',
                  }}
                >
                  <strong>Supervisor Note:</strong> {selectedAllocation.notes}
                </div>
              )}
            </div>
          </>
        )}
      </DetailDrawer>

      {/* Quick Approval Confirmation Dialog */}
      <ConfirmationDialog
        open={Boolean(confirmApproveTarget)}
        title="Approve Day Closing"
        message={
          confirmApproveTarget
            ? `Confirm reconciliation for challan ${confirmApproveTarget.id} (${confirmApproveTarget.deliveryBoy}) with ${confirmApproveTarget.emptyReturned} empty and ${confirmApproveTarget.defectiveReturned} defective cylinders returned?`
            : ''
        }
        confirmLabel="Approve Closing"
        tone="primary"
        loading={approving}
        onCancel={() => setConfirmApproveTarget(null)}
        onConfirm={handleConfirmApproval}
      />
    </>
  );
}
