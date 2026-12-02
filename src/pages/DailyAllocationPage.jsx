import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Eye,
  Package,
  Plus,
  Truck,
} from 'lucide-react';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import AnimatedKpiCard from '../components/common/AnimatedKpiCard';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import DetailDrawer from '../components/common/DetailDrawer';
import FormField from '../components/common/FormField';
import ProgressIndicator from '../components/common/ProgressIndicator';
import Tooltip from '../components/common/Tooltip';
import { useToast } from '../context/toastStore';
import {
  INITIAL_ALLOCATIONS,
  INITIAL_DELIVERY_BOYS,
  INITIAL_STOCK_SKUS,
} from '../data/mockGcdmsData';

export default function DailyAllocationPage() {
  const { showToast } = useToast();
  const [allocations, setAllocations] = useState(INITIAL_ALLOCATIONS);
  const [skus, setSkus] = useState(INITIAL_STOCK_SKUS);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedChallan, setSelectedChallan] = useState(null);

  const onDutyDrivers = useMemo(
    () => INITIAL_DELIVERY_BOYS.filter((d) => d.status === 'on_duty'),
    [],
  );

  const [form, setForm] = useState({
    deliveryBoyId: onDutyDrivers[0]?.id || '',
    skuId: INITIAL_STOCK_SKUS[0]?.id || '',
    quantity: '',
    shiftTime: '08:30 AM',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const selectedSkuObj = useMemo(
    () => skus.find((s) => s.id === form.skuId),
    [skus, form.skuId],
  );

  const summary = useMemo(() => {
    const totalIssued = allocations.reduce((s, a) => s + a.issuedFull, 0);
    const activeCount = allocations.filter(
      (a) => a.status === 'in_progress' || a.status === 'pending',
    ).length;
    return {
      challans: allocations.length,
      totalIssued,
      activeCount,
    };
  }, [allocations]);

  const filteredAllocations = useMemo(() => {
    if (statusFilter === 'all') return allocations;
    return allocations.filter((a) => a.status === statusFilter);
  }, [allocations, statusFilter]);

  const handleIssueAllocation = (event) => {
    event.preventDefault();
    const driver = onDutyDrivers.find((d) => d.id === form.deliveryBoyId);
    const sku = skus.find((s) => s.id === form.skuId);
    const qty = Number(form.quantity);

    const errors = {};
    if (!driver) errors.deliveryBoyId = 'Select an on-duty delivery boy.';
    if (!sku) errors.skuId = 'Select a cylinder SKU.';
    if (!Number.isInteger(qty) || qty <= 0) {
      errors.quantity = 'Enter a valid cylinder quantity greater than 0.';
    } else if (sku && qty > sku.fullCount) {
      errors.quantity = `Exceeds available full stock (${sku.fullCount} units left).`;
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0 || !driver || !sku) return;

    setSubmitting(true);
    setTimeout(() => {
      const nextId = `AL-${2049 + allocations.length}`;
      const created = {
        id: nextId,
        deliveryBoyId: driver.id,
        deliveryBoy: driver.name,
        zone: driver.zone,
        skuId: sku.id,
        sku: sku.name,
        issuedFull: qty,
        deliveredCount: 0,
        unsoldFull: qty,
        emptyReturned: 0,
        defectiveReturned: 0,
        shiftTime: form.shiftTime,
        vehicleNo: driver.vehicleNo,
        status: 'in_progress',
        notes: form.notes.trim() || 'Dispatched from depot loading bay.',
      };

      setAllocations((prev) => [created, ...prev]);
      setSkus((prev) =>
        prev.map((item) =>
          item.id === sku.id
            ? {
                ...item,
                fullCount: item.fullCount - qty,
                inTransitCount: item.inTransitCount + qty,
              }
            : item,
        ),
      );
      setForm((prev) => ({ ...prev, quantity: '', notes: '' }));
      setSubmitting(false);

      showToast({
        type: 'success',
        title: `Challan ${nextId} Issued`,
        message: `${qty} × ${sku.name} allocated to ${driver.name} (${driver.zone}).`,
      });
    }, 300);
  };

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Challan ID',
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
        key: 'deliveryBoy',
        label: 'Delivery Boy',
        sortable: true,
        minWidth: '180px',
        render: (val, row) => (
          <div>
            <div className="fw-semibold">{val}</div>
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
      { key: 'zone', label: 'Route', sortable: true, minWidth: '130px' },
      { key: 'sku', label: 'Cylinder SKU', sortable: true, minWidth: '145px' },
      {
        key: 'issuedFull',
        label: 'Issued Full',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '110px',
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        minWidth: '130px',
        render: (val) => <StatusBadge status={val} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        width: '80px',
        render: (_, row) => (
          <Tooltip content={`Inspect challan ${row.id}`}>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
              aria-label={`Inspect challan ${row.id}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedChallan(row);
              }}
            >
              <Eye size={15} />
            </button>
          </Tooltip>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <ModernPageHeader
        eyebrow="Dispatch & Load Issue"
        title="Daily Allocation"
        subtitle="Issue full cylinder loads to on-duty delivery boys with real-time warehouse stock-limit validation."
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={0}
            label="Issued Challans Today"
            value={summary.challans}
            delta={`${summary.activeCount} active`}
            deltaTone="lime"
            hint="Current operational shift"
            icon={ClipboardList}
            tone="lime"
            surface="blue"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={1}
            label="Total Cylinders Issued"
            value={summary.totalIssued}
            delta="Stock validated"
            deltaTone="success"
            hint="Across all SKUs"
            icon={Truck}
            tone="success"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={2}
            label="Available Full Buffer"
            value={skus.reduce((s, item) => s + item.fullCount, 0)}
            delta="Ready to allocate"
            deltaTone="warning"
            hint="Live warehouse balance"
            icon={Package}
            tone="tint"
            surface="tint"
          />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-4">
          <div className="gcdms-card h-100">
            <div className="gcdms-card__header">
              <div>
                <h2 className="h6 fw-bold mb-0">Issue New Challan</h2>
                <p
                  className="mb-0 mt-1"
                  style={{
                    fontSize: 'var(--gcdms-text-xs)',
                    color: 'var(--gcdms-ink-secondary)',
                  }}
                >
                  Automatically deducts from warehouse full stock.
                </p>
              </div>
            </div>
            <div className="gcdms-card__body">
              <form onSubmit={handleIssueAllocation} noValidate>
                <FormField
                  id="alloc-driver"
                  label="Delivery Boy (On Duty)"
                  required
                  error={formErrors.deliveryBoyId}
                >
                  <select
                    id="alloc-driver"
                    className={`form-select gcdms-control ${
                      formErrors.deliveryBoyId ? 'is-invalid' : ''
                    }`}
                    value={form.deliveryBoyId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, deliveryBoyId: e.target.value }))
                    }
                  >
                    {onDutyDrivers.map((driver) => (
                      <option key={driver.id} value={driver.id}>
                        {driver.name} — {driver.zone}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField
                  id="alloc-sku"
                  label="Cylinder SKU"
                  required
                  error={formErrors.skuId}
                >
                  <select
                    id="alloc-sku"
                    className={`form-select gcdms-control ${
                      formErrors.skuId ? 'is-invalid' : ''
                    }`}
                    value={form.skuId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, skuId: e.target.value }))
                    }
                  >
                    {skus.map((sku) => (
                      <option key={sku.id} value={sku.id}>
                        {sku.name} ({sku.fullCount} available)
                      </option>
                    ))}
                  </select>
                </FormField>

                {selectedSkuObj && (
                  <div
                    className="p-3 rounded-3 mb-3"
                    style={{
                      backgroundColor: 'var(--gcdms-surface-subtle)',
                      border: '1px solid var(--gcdms-border)',
                    }}
                  >
                    <ProgressIndicator
                      label={`${selectedSkuObj.name} Ready Stock`}
                      value={selectedSkuObj.fullCount}
                      max={selectedSkuObj.capacity}
                      valueText={`${selectedSkuObj.fullCount} units`}
                      tone={
                        selectedSkuObj.fullCount < selectedSkuObj.minThreshold
                          ? 'warning'
                          : 'primary'
                      }
                      size="sm"
                    />
                  </div>
                )}

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <FormField
                      id="alloc-qty"
                      label="Quantity"
                      required
                      error={formErrors.quantity}
                      className="mb-0"
                    >
                      <input
                        id="alloc-qty"
                        type="number"
                        min="1"
                        className={`form-control gcdms-control ${
                          formErrors.quantity ? 'is-invalid' : ''
                        }`}
                        placeholder="e.g. 24"
                        value={form.quantity}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, quantity: e.target.value }))
                        }
                      />
                    </FormField>
                  </div>
                  <div className="col-6">
                    <FormField
                      id="alloc-shift"
                      label="Dispatch Slot"
                      className="mb-0"
                    >
                      <select
                        id="alloc-shift"
                        className="form-select gcdms-control"
                        value={form.shiftTime}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, shiftTime: e.target.value }))
                        }
                      >
                        <option value="07:00 AM">07:00 AM (Morning)</option>
                        <option value="08:30 AM">08:30 AM (Mid-Morning)</option>
                        <option value="02:00 PM">02:00 PM (Afternoon)</option>
                      </select>
                    </FormField>
                  </div>
                </div>

                <FormField id="alloc-notes" label="Dispatch Notes">
                  <input
                    id="alloc-notes"
                    type="text"
                    className="form-control gcdms-control"
                    placeholder="Optional route or priority instruction"
                    value={form.notes}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, notes: e.target.value }))
                    }
                  />
                </FormField>

                <button
                  type="submit"
                  className="btn btn-primary gcdms-btn w-100"
                  disabled={submitting}
                >
                  {submitting ? (
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden="true"
                    />
                  ) : (
                    <Plus size={16} aria-hidden="true" />
                  )}
                  <span>
                    {submitting ? 'Issuing Challan...' : 'Issue Allocation'}
                  </span>
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-8">
          <InteractiveDataTable
            title="Active & Recent Daily Allocations"
            subtitle="Track route dispatches and click any challan to inspect full load counts."
            columns={columns}
            data={filteredAllocations}
            selectedRowKey={selectedChallan?.id}
            searchable
            searchPlaceholder="Search challan, driver, or route..."
            searchKeys={['id', 'deliveryBoy', 'zone', 'sku']}
            pageSize={6}
            hasActiveFilters={statusFilter !== 'all'}
            onResetFilters={() => setStatusFilter('all')}
            onRefresh={() =>
              showToast({
                type: 'info',
                title: 'Allocations Synced',
                message: 'Latest active route challans loaded.',
              })
            }
            onRowClick={(row) => setSelectedChallan(row)}
            filterSection={
              <div className="gcdms-tabs" role="tablist" aria-label="Filter">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'in_progress', label: 'In Progress' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'approved', label: 'Approved' },
                ].map((tab) => (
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
                    {tab.label}
                  </button>
                ))}
              </div>
            }
          />
        </div>
      </div>

      <DetailDrawer
        open={Boolean(selectedChallan)}
        onClose={() => setSelectedChallan(null)}
        title={
          selectedChallan ? `Challan ${selectedChallan.id}` : 'Challan Detail'
        }
        subtitle={
          selectedChallan
            ? `${selectedChallan.deliveryBoy} · ${selectedChallan.zone}`
            : undefined
        }
        headerExtra={
          selectedChallan ? (
            <StatusBadge status={selectedChallan.status} />
          ) : null
        }
        footer={
          <button
            type="button"
            className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
            onClick={() => setSelectedChallan(null)}
          >
            Close
          </button>
        }
      >
        {selectedChallan && (
          <div className="gcdms-drawer__section">
            <div className="gcdms-kv-list mb-3">
              <div>
                <div className="gcdms-kv-item__label">Cylinder SKU</div>
                <div className="gcdms-kv-item__value">
                  {selectedChallan.sku}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Issued Full</div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {selectedChallan.issuedFull} units
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Vehicle</div>
                <div className="gcdms-kv-item__value font-mono-code">
                  {selectedChallan.vehicleNo}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Dispatch Time</div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {selectedChallan.shiftTime}
                </div>
              </div>
            </div>
            <div
              className="p-3 rounded-3 small d-flex align-items-start gap-2"
              style={{
                backgroundColor: 'var(--gcdms-brand-tint)',
                border: '1px solid var(--gcdms-brand-tint-border)',
              }}
            >
              <CheckCircle2
                size={16}
                className="flex-shrink-0 mt-1"
                style={{ color: 'var(--gcdms-primary)' }}
              />
              <span>{selectedChallan.notes}</span>
            </div>
          </div>
        )}
      </DetailDrawer>
    </>
  );
}
