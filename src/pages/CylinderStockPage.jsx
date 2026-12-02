import { useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Eye,
  Package,
  PackagePlus,
  RefreshCw,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import AnimatedKpiCard from '../components/common/AnimatedKpiCard';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import ProgressIndicator from '../components/common/ProgressIndicator';
import DetailDrawer from '../components/common/DetailDrawer';
import AnimatedModal from '../components/common/AnimatedModal';
import FormField from '../components/common/FormField';
import Tooltip from '../components/common/Tooltip';
import { useToast } from '../context/toastStore';
import { INITIAL_STOCK_SKUS } from '../data/mockGcdmsData';

const STOCK_FILTER_TABS = [
  { key: 'all', label: 'All SKUs' },
  { key: 'healthy', label: 'Healthy' },
  { key: 'low_stock', label: 'Low Stock' },
];

export default function CylinderStockPage() {
  const { showToast } = useToast();
  const [skus, setSkus] = useState(INITIAL_STOCK_SKUS);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedSku, setSelectedSku] = useState(null);
  const [refillOpen, setRefillOpen] = useState(false);
  const [refillForm, setRefillForm] = useState({
    skuId: INITIAL_STOCK_SKUS[0].id,
    operation: 'refill',
    quantity: '',
    reference: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const totals = useMemo(
    () =>
      skus.reduce(
        (acc, item) => {
          acc.full += item.fullCount;
          acc.empty += item.emptyCount;
          acc.inTransit += item.inTransitCount;
          acc.defective += item.defectiveCount;
          return acc;
        },
        { full: 0, empty: 0, inTransit: 0, defective: 0 },
      ),
    [skus],
  );

  const enrichedSkus = useMemo(
    () =>
      skus.map((item) => ({
        ...item,
        stockStatus:
          item.fullCount < item.minThreshold ? 'low_stock' : 'healthy',
      })),
    [skus],
  );

  const filterCounts = useMemo(() => {
    const low = enrichedSkus.filter((s) => s.stockStatus === 'low_stock').length;
    return {
      all: enrichedSkus.length,
      healthy: enrichedSkus.length - low,
      low_stock: low,
    };
  }, [enrichedSkus]);

  const filteredSkus = useMemo(() => {
    if (statusFilter === 'all') return enrichedSkus;
    return enrichedSkus.filter((s) => s.stockStatus === statusFilter);
  }, [enrichedSkus, statusFilter]);

  const openRefillModal = useCallback(
    (presetSkuId) => {
      setRefillForm({
        skuId: presetSkuId || skus[0]?.id || '',
        operation: 'refill',
        quantity: '',
        reference: '',
      });
      setFormErrors({});
      setRefillOpen(true);
    },
    [skus],
  );

  const handleApplyAdjustment = (event) => {
    event.preventDefault();
    const qty = Number(refillForm.quantity);
    const targetSku = skus.find((s) => s.id === refillForm.skuId);
    const nextErrors = {};

    if (!targetSku) {
      nextErrors.skuId = 'Select a valid cylinder SKU.';
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      nextErrors.quantity = 'Enter a positive whole number of cylinders.';
    } else if (
      refillForm.operation === 'defective' &&
      targetSku &&
      qty > targetSku.fullCount
    ) {
      nextErrors.quantity = `Cannot quarantine more than ${targetSku.fullCount} full units.`;
    }
    if (!refillForm.reference.trim()) {
      nextErrors.reference = 'GRN or slip reference number is required.';
    }

    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !targetSku) return;

    setSkus((prev) =>
      prev.map((item) => {
        if (item.id !== targetSku.id) return item;
        if (refillForm.operation === 'refill') {
          return {
            ...item,
            fullCount: item.fullCount + qty,
            emptyCount: Math.max(0, item.emptyCount - qty),
            lastRefill: 'Just now',
          };
        }
        if (refillForm.operation === 'empty_in') {
          return {
            ...item,
            emptyCount: item.emptyCount + qty,
          };
        }
        return {
          ...item,
          fullCount: Math.max(0, item.fullCount - qty),
          defectiveCount: item.defectiveCount + qty,
        };
      }),
    );

    showToast({
      type: refillForm.operation === 'defective' ? 'warning' : 'success',
      title: 'Inventory Updated',
      message: `${qty} × ${targetSku.name} recorded under ${refillForm.reference.trim()}.`,
    });
    setRefillOpen(false);
  };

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
        minWidth: '210px',
        render: (val, row) => (
          <div>
            <div className="fw-semibold">{val}</div>
            <div
              style={{
                fontSize: 'var(--gcdms-text-xs)',
                color: 'var(--gcdms-ink-secondary)',
              }}
            >
              {row.category} · Last refill: {row.lastRefill}
            </div>
          </div>
        ),
      },
      {
        key: 'fullCount',
        label: 'Full Ready',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '110px',
        render: (val, row) => (
          <span
            className="fw-bold"
            style={{
              color:
                val < row.minThreshold
                  ? 'var(--gcdms-warning-ink)'
                  : 'var(--gcdms-success-ink)',
            }}
          >
            {val.toLocaleString()}
          </span>
        ),
      },
      {
        key: 'emptyCount',
        label: 'Empty',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '95px',
      },
      {
        key: 'inTransitCount',
        label: 'In Transit',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '105px',
      },
      {
        key: 'defectiveCount',
        label: 'Defective',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '105px',
      },
      {
        key: 'stockStatus',
        label: 'Health',
        sortable: true,
        minWidth: '125px',
        render: (val) => <StatusBadge status={val} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        width: '150px',
        render: (_, row) => (
          <div className="d-inline-flex align-items-center justify-content-end gap-1">
            <Tooltip content={`Adjust or refill ${row.name} stock`}>
              <button
                type="button"
                className="btn btn-sm btn-accent-lime gcdms-btn gcdms-btn--sm"
                onClick={(e) => {
                  e.stopPropagation();
                  openRefillModal(row.id);
                }}
              >
                <PackagePlus size={14} aria-hidden="true" />
                <span>Adjust</span>
              </button>
            </Tooltip>
            <Tooltip content={`Inspect ${row.name} details`}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label={`Inspect ${row.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSku(row);
                }}
              >
                <Eye size={15} />
              </button>
            </Tooltip>
          </div>
        ),
      },
    ],
    [openRefillModal],
  );

  return (
    <>
      <ModernPageHeader
        eyebrow="Warehouse Inventory"
        title="Cylinder Stock Management"
        subtitle="Monitor full, empty, in-transit, and quarantined defective cylinders across all depot SKUs."
        actions={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <Tooltip content="Refresh warehouse SKU counts">
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label="Refresh stock counts"
                onClick={() =>
                  showToast({
                    type: 'info',
                    title: 'Inventory Refreshed',
                    message: 'Warehouse cylinder balances are synchronized.',
                  })
                }
              >
                <RefreshCw size={15} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip content="Record plant refills, empties, or holds">
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={() => openRefillModal()}
              >
                <PackagePlus size={15} aria-hidden="true" />
                <span>Log Stock Movement</span>
              </button>
            </Tooltip>
          </div>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={0}
            label="Full Cylinders Ready"
            value={totals.full}
            delta={`${filterCounts.low_stock} SKU low`}
            deltaTone="lime"
            hint="Available for allocation"
            icon={Package}
            tone="lime"
            surface="blue"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={1}
            label="Empty Cylinders"
            value={totals.empty}
            delta="Plant queue"
            deltaTone="neutral"
            hint="Awaiting bottling dispatch"
            icon={RefreshCw}
            tone="primary"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={2}
            label="In Transit on Routes"
            value={totals.inTransit}
            delta="Active fleet"
            deltaTone="info"
            hint="With delivery boys"
            icon={Truck}
            tone="info"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <AnimatedKpiCard
            index={3}
            label="Defective / Hold"
            value={totals.defective}
            delta="Safety audit"
            deltaTone="warning"
            hint="Tagged for plant check"
            icon={ShieldAlert}
            tone="warning"
            surface="tint"
          />
        </div>
      </div>

      {/* SKU Capacity Health Cards */}
      <div className="row g-3 mb-4">
        {enrichedSkus.map((sku) => {
          const isLow = sku.stockStatus === 'low_stock';
          return (
            <div className="col-12 col-sm-6 col-xl-3" key={sku.id}>
              <div
                className={`gcdms-card p-3 h-100 ${
                  isLow ? 'gcdms-card--cream' : ''
                }`}
              >
                <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                  <div>
                    <div className="fw-bold small">{sku.name}</div>
                    <div
                      style={{
                        fontSize: 'var(--gcdms-text-xs)',
                        color: 'var(--gcdms-ink-secondary)',
                      }}
                    >
                      Min threshold: {sku.minThreshold}
                    </div>
                  </div>
                  <StatusBadge status={sku.stockStatus} />
                </div>
                <div className="d-flex align-items-baseline justify-content-between mb-2">
                  <span className="h4 fw-bold tabular-nums mb-0">
                    {sku.fullCount.toLocaleString()}
                  </span>
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: 'var(--gcdms-text-xs)',
                      color: 'var(--gcdms-ink-secondary)',
                    }}
                  >
                    / {sku.capacity} cap
                  </span>
                </div>
                <ProgressIndicator
                  value={sku.fullCount}
                  max={sku.capacity}
                  tone={isLow ? 'warning' : 'success'}
                  size="sm"
                />
                {isLow && (
                  <div
                    className="d-flex align-items-center gap-1 mt-2 fw-medium"
                    style={{
                      fontSize: 'var(--gcdms-text-xs)',
                      color: 'var(--gcdms-warning-ink)',
                    }}
                  >
                    <AlertTriangle size={13} />
                    <span>Below safety threshold</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <InteractiveDataTable
        title="Warehouse SKU Inventory"
        subtitle="Track cylinder counts by SKU and record bottling plant refills or safety holds."
        columns={columns}
        data={filteredSkus}
        selectedRowKey={selectedSku?.id}
        searchable
        searchPlaceholder="Search SKU code or cylinder type..."
        searchKeys={['id', 'name', 'category']}
        pageSize={5}
        hasActiveFilters={statusFilter !== 'all'}
        onResetFilters={() => setStatusFilter('all')}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Inventory Refreshed',
            message: 'Warehouse cylinder balances are synchronized.',
          })
        }
        onRowClick={(row) => setSelectedSku(row)}
        filterSection={
          <div className="gcdms-tabs" role="tablist" aria-label="Stock health">
            {STOCK_FILTER_TABS.map((tab) => (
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
                  {filterCounts[tab.key] || 0}
                </span>
              </button>
            ))}
          </div>
        }
      />

      <DetailDrawer
        open={Boolean(selectedSku)}
        onClose={() => setSelectedSku(null)}
        title={selectedSku ? selectedSku.name : 'SKU Details'}
        subtitle={
          selectedSku
            ? `${selectedSku.id} · ${selectedSku.category}`
            : undefined
        }
        headerExtra={
          selectedSku ? <StatusBadge status={selectedSku.stockStatus} /> : null
        }
        footer={
          selectedSku && (
            <>
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={() => setSelectedSku(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={() => {
                  const id = selectedSku.id;
                  setSelectedSku(null);
                  openRefillModal(id);
                }}
              >
                <PackagePlus size={15} />
                <span>Log Movement</span>
              </button>
            </>
          )
        }
      >
        {selectedSku && (
          <>
            <div className="gcdms-drawer__section">
              <div className="gcdms-kv-list">
                <div>
                  <div className="gcdms-kv-item__label">Full Ready</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedSku.fullCount}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Empty Warehouse</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedSku.emptyCount}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">In Transit</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedSku.inTransitCount}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Defective / Hold</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedSku.defectiveCount}
                  </div>
                </div>
              </div>
            </div>
            <div className="gcdms-drawer__section">
              <ProgressIndicator
                label="Warehouse Capacity Utilization"
                value={selectedSku.fullCount}
                max={selectedSku.capacity}
                valueText={`${selectedSku.fullCount} / ${selectedSku.capacity}`}
                tone={selectedSku.stockStatus === 'low_stock' ? 'warning' : 'success'}
                size="lg"
              />
            </div>
          </>
        )}
      </DetailDrawer>

      <AnimatedModal
        open={refillOpen}
        onClose={() => setRefillOpen(false)}
        title="Log Warehouse Stock Movement"
        subtitle="Record bottling plant refills, empty intake, or defective quarantines."
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setRefillOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="stock-movement-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
            >
              Confirm Movement
            </button>
          </>
        }
      >
        <form
          id="stock-movement-form"
          onSubmit={handleApplyAdjustment}
          noValidate
        >
          <div className="row g-3">
            <div className="col-12">
              <FormField
                id="stk-sku"
                label="Cylinder SKU"
                required
                error={formErrors.skuId}
                className="mb-0"
              >
                <select
                  id="stk-sku"
                  className="form-select gcdms-control"
                  value={refillForm.skuId}
                  onChange={(e) =>
                    setRefillForm((f) => ({ ...f, skuId: e.target.value }))
                  }
                >
                  {skus.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.fullCount} full ready)
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="stk-op"
                label="Movement Type"
                required
                className="mb-0"
              >
                <select
                  id="stk-op"
                  className="form-select gcdms-control"
                  value={refillForm.operation}
                  onChange={(e) =>
                    setRefillForm((f) => ({ ...f, operation: e.target.value }))
                  }
                >
                  <option value="refill">Plant Refill Inward (+Full)</option>
                  <option value="empty_in">Empty Cylinder Intake (+Empty)</option>
                  <option value="defective">Quarantine Defective (+Hold)</option>
                </select>
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="stk-qty"
                label="Cylinder Quantity"
                required
                error={formErrors.quantity}
                className="mb-0"
              >
                <input
                  id="stk-qty"
                  type="number"
                  min="1"
                  className={`form-control gcdms-control ${
                    formErrors.quantity ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. 50"
                  value={refillForm.quantity}
                  onChange={(e) =>
                    setRefillForm((f) => ({ ...f, quantity: e.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12">
              <FormField
                id="stk-ref"
                label="GRN / Reference Slip"
                required
                error={formErrors.reference}
                className="mb-0"
              >
                <input
                  id="stk-ref"
                  type="text"
                  className={`form-control gcdms-control ${
                    formErrors.reference ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. GRN-782"
                  value={refillForm.reference}
                  onChange={(e) =>
                    setRefillForm((f) => ({
                      ...f,
                      reference: e.target.value.toUpperCase(),
                    }))
                  }
                />
              </FormField>
            </div>
          </div>
        </form>
      </AnimatedModal>
    </>
  );
}
