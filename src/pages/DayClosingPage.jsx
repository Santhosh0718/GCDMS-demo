import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import Tooltip from '../components/common/Tooltip';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import AnimatedKpiCard from '../components/common/AnimatedKpiCard';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import DetailDrawer from '../components/common/DetailDrawer';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import FormField from '../components/common/FormField';
import { useToast } from '../context/toastStore';
import { INITIAL_ALLOCATIONS } from '../data/mockGcdmsData';

const CLOSING_TABS = [
  { key: 'all', label: 'All Challans' },
  { key: 'pending', label: 'Pending' },
  { key: 'discrepancy', label: 'Variance' },
  { key: 'approved', label: 'Approved' },
];

export default function DayClosingPage() {
  const { showToast } = useToast();
  const [closings, setClosings] = useState(INITIAL_ALLOCATIONS);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRow, setSelectedRow] = useState(null);
  const [reconcileDraft, setReconcileDraft] = useState({
    deliveredCount: 0,
    unsoldFull: 0,
    emptyReturned: 0,
    defectiveReturned: 0,
    notes: '',
  });
  const [confirmState, setConfirmState] = useState(null);
  const [processing, setProcessing] = useState(false);

  const summary = useMemo(() => {
    const pending = closings.filter((c) => c.status === 'pending').length;
    const variance = closings.filter((c) => c.status === 'discrepancy').length;
    const approved = closings.filter((c) => c.status === 'approved').length;
    return { all: closings.length, pending, variance, approved };
  }, [closings]);

  const filteredClosings = useMemo(() => {
    if (statusFilter === 'all') return closings;
    return closings.filter((c) => c.status === statusFilter);
  }, [closings, statusFilter]);

  const openInspectDrawer = (row) => {
    setSelectedRow(row);
    setReconcileDraft({
      deliveredCount: row.deliveredCount,
      unsoldFull: row.unsoldFull,
      emptyReturned: row.emptyReturned,
      defectiveReturned: row.defectiveReturned,
      notes: row.notes || '',
    });
  };

  const draftVariance = useMemo(() => {
    if (!selectedRow) return 0;
    const accounted =
      Number(reconcileDraft.unsoldFull || 0) +
      Number(reconcileDraft.emptyReturned || 0) +
      Number(reconcileDraft.defectiveReturned || 0);
    return selectedRow.issuedFull - accounted;
  }, [selectedRow, reconcileDraft]);

  const handleConfirmAction = () => {
    if (!confirmState) return;
    setProcessing(true);
    setTimeout(() => {
      const { row, action } = confirmState;
      const nextStatus = action === 'approve' ? 'approved' : 'discrepancy';
      const updatedValues =
        selectedRow?.id === row.id
          ? {
              deliveredCount: Number(reconcileDraft.deliveredCount),
              unsoldFull: Number(reconcileDraft.unsoldFull),
              emptyReturned: Number(reconcileDraft.emptyReturned),
              defectiveReturned: Number(reconcileDraft.defectiveReturned),
              notes: reconcileDraft.notes,
            }
          : {};

      setClosings((prev) =>
        prev.map((item) =>
          item.id === row.id
            ? { ...item, ...updatedValues, status: nextStatus }
            : item,
        ),
      );
      if (selectedRow?.id === row.id) {
        setSelectedRow((prev) =>
          prev ? { ...prev, ...updatedValues, status: nextStatus } : prev,
        );
      }

      showToast({
        type: action === 'approve' ? 'success' : 'warning',
        title:
          action === 'approve'
            ? `Closing ${row.id} Approved`
            : `Variance Flagged on ${row.id}`,
        message:
          action === 'approve'
            ? `${row.deliveryBoy}'s cylinder counts verified and locked.`
            : `${row.deliveryBoy}'s challan marked for supervisor audit.`,
      });
      setProcessing(false);
      setConfirmState(null);
    }, 320);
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
        minWidth: '190px',
        render: (val, row) => (
          <div>
            <div className="fw-semibold">{val}</div>
            <div
              style={{
                fontSize: 'var(--gcdms-text-xs)',
                color: 'var(--gcdms-ink-secondary)',
              }}
            >
              {row.zone} · {row.sku}
            </div>
          </div>
        ),
      },
      {
        key: 'issuedFull',
        label: 'Issued',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '90px',
      },
      {
        key: 'emptyReturned',
        label: 'Empty',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '90px',
      },
      {
        key: 'defectiveReturned',
        label: 'Defective',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '100px',
      },
      {
        key: 'variance',
        label: 'Unaccounted',
        align: 'right',
        numeric: true,
        minWidth: '120px',
        sortValue: (row) =>
          Math.max(
            0,
            row.issuedFull -
              row.unsoldFull -
              row.emptyReturned -
              row.defectiveReturned,
          ),
        render: (_, row) => {
          const v = Math.max(
            0,
            row.issuedFull -
              row.unsoldFull -
              row.emptyReturned -
              row.defectiveReturned,
          );
          return (
            <span
              className="fw-bold"
              style={{
                color: v > 0 ? 'var(--gcdms-danger)' : 'var(--gcdms-success-ink)',
              }}
            >
              {v}
            </span>
          );
        },
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        minWidth: '135px',
        render: (val) => <StatusBadge status={val} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        width: '120px',
        render: (_, row) => (
          <div className="d-inline-flex align-items-center justify-content-end gap-1">
            <Tooltip
              content={
                row.status === 'approved'
                  ? 'Closing already approved'
                  : `Approve ${row.id} closing`
              }
            >
              <button
                type="button"
                className="btn btn-sm btn-accent-lime gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                disabled={row.status === 'approved'}
                aria-label={`Approve ${row.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmState({ row, action: 'approve' });
                }}
              >
                <CheckCircle2 size={15} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip content={`Reconcile ${row.id} counts`}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label={`Reconcile ${row.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  openInspectDrawer(row);
                }}
              >
                <Eye size={15} />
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
        eyebrow="End-of-Shift Verification"
        title="Day Closing Approval"
        subtitle="Verify delivered, unsold, empty, and defective cylinder counts before approving shift closure."
        actions={
          <Tooltip content="Refresh pending shift closings">
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
              aria-label="Refresh day closings"
              onClick={() =>
                showToast({
                  type: 'info',
                  title: 'Closings Synced',
                  message: 'Latest delivery boy return counts loaded.',
                })
              }
            >
              <RefreshCw size={15} aria-hidden="true" />
            </button>
          </Tooltip>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={0}
            label="Pending Approval"
            value={summary.pending}
            delta="Awaiting sign-off"
            deltaTone="warning"
            hint="Priority shift closings"
            icon={ClipboardCheck}
            tone="warning"
            surface="tint"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={1}
            label="Variance Flagged"
            value={summary.variance}
            delta="Audit required"
            deltaTone="danger"
            hint="Unaccounted cylinders"
            icon={AlertTriangle}
            tone="danger"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={2}
            label="Approved Closings"
            value={summary.approved}
            delta="Reconciled"
            deltaTone="lime"
            hint="Ledger synced"
            icon={CheckCircle2}
            tone="lime"
            surface="blue"
          />
        </div>
      </div>

      <InteractiveDataTable
        title="Shift Reconciliation Queue"
        subtitle="Click any row to adjust physical return counts and approve or flag variance."
        columns={columns}
        data={filteredClosings}
        selectedRowKey={selectedRow?.id}
        searchable
        searchPlaceholder="Search challan ID, delivery boy, or zone..."
        searchKeys={['id', 'deliveryBoy', 'zone', 'sku']}
        pageSize={6}
        hasActiveFilters={statusFilter !== 'all'}
        onResetFilters={() => setStatusFilter('all')}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Closings Synced',
            message: 'Latest delivery boy return counts loaded.',
          })
        }
        onRowClick={openInspectDrawer}
        filterSection={
          <div className="gcdms-tabs" role="tablist" aria-label="Closing status">
            {CLOSING_TABS.map((tab) => (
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
                  {tab.key === 'discrepancy'
                    ? summary.variance
                    : summary[tab.key] || 0}
                </span>
              </button>
            ))}
          </div>
        }
      />

      <DetailDrawer
        open={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title={
          selectedRow ? `Reconcile ${selectedRow.id}` : 'Reconciliation'
        }
        subtitle={
          selectedRow
            ? `${selectedRow.deliveryBoy} · ${selectedRow.sku}`
            : undefined
        }
        headerExtra={
          selectedRow ? <StatusBadge status={selectedRow.status} /> : null
        }
        footer={
          selectedRow && (
            <>
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={() => setSelectedRow(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm text-danger"
                onClick={() =>
                  setConfirmState({ row: selectedRow, action: 'flag' })
                }
              >
                <XCircle size={15} />
                <span>Flag Variance</span>
              </button>
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={() =>
                  setConfirmState({ row: selectedRow, action: 'approve' })
                }
              >
                <CheckCircle2 size={15} />
                <span>Approve Closing</span>
              </button>
            </>
          )
        }
      >
        {selectedRow && (
          <>
            <div className="gcdms-drawer__section">
              <div className="gcdms-kv-list mb-3">
                <div>
                  <div className="gcdms-kv-item__label">Issued Full</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedRow.issuedFull} cylinders
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Calculated Variance</div>
                  <div
                    className="gcdms-kv-item__value tabular-nums"
                    style={{
                      color:
                        draftVariance === 0
                          ? 'var(--gcdms-success-ink)'
                          : 'var(--gcdms-danger)',
                    }}
                  >
                    {draftVariance} units
                  </div>
                </div>
              </div>
            </div>

            <div className="gcdms-drawer__section">
              <div className="row g-3">
                <div className="col-6">
                  <FormField
                    id="dc-delivered"
                    label="Delivered"
                    className="mb-0"
                  >
                    <input
                      id="dc-delivered"
                      type="number"
                      min="0"
                      max={selectedRow.issuedFull}
                      className="form-control gcdms-control"
                      value={reconcileDraft.deliveredCount}
                      onChange={(e) =>
                        setReconcileDraft((d) => ({
                          ...d,
                          deliveredCount: e.target.value,
                        }))
                      }
                    />
                  </FormField>
                </div>
                <div className="col-6">
                  <FormField
                    id="dc-unsold"
                    label="Unsold Full"
                    className="mb-0"
                  >
                    <input
                      id="dc-unsold"
                      type="number"
                      min="0"
                      max={selectedRow.issuedFull}
                      className="form-control gcdms-control"
                      value={reconcileDraft.unsoldFull}
                      onChange={(e) =>
                        setReconcileDraft((d) => ({
                          ...d,
                          unsoldFull: e.target.value,
                        }))
                      }
                    />
                  </FormField>
                </div>
                <div className="col-6">
                  <FormField
                    id="dc-empty"
                    label="Empty Returned"
                    className="mb-0"
                  >
                    <input
                      id="dc-empty"
                      type="number"
                      min="0"
                      max={selectedRow.issuedFull}
                      className="form-control gcdms-control"
                      value={reconcileDraft.emptyReturned}
                      onChange={(e) =>
                        setReconcileDraft((d) => ({
                          ...d,
                          emptyReturned: e.target.value,
                        }))
                      }
                    />
                  </FormField>
                </div>
                <div className="col-6">
                  <FormField
                    id="dc-defective"
                    label="Defective"
                    className="mb-0"
                  >
                    <input
                      id="dc-defective"
                      type="number"
                      min="0"
                      max={selectedRow.issuedFull}
                      className="form-control gcdms-control"
                      value={reconcileDraft.defectiveReturned}
                      onChange={(e) =>
                        setReconcileDraft((d) => ({
                          ...d,
                          defectiveReturned: e.target.value,
                        }))
                      }
                    />
                  </FormField>
                </div>
                <div className="col-12">
                  <FormField
                    id="dc-notes"
                    label="Supervisor Remarks"
                    className="mb-0"
                  >
                    <textarea
                      id="dc-notes"
                      rows={2}
                      className="form-control gcdms-control"
                      value={reconcileDraft.notes}
                      onChange={(e) =>
                        setReconcileDraft((d) => ({
                          ...d,
                          notes: e.target.value,
                        }))
                      }
                    />
                  </FormField>
                </div>
              </div>
            </div>
          </>
        )}
      </DetailDrawer>

      <ConfirmationDialog
        open={Boolean(confirmState)}
        title={
          confirmState?.action === 'approve'
            ? 'Approve Day Closing'
            : 'Flag Reconciliation Variance'
        }
        message={
          confirmState
            ? confirmState.action === 'approve'
              ? `Lock closing counts for challan ${confirmState.row.id} (${confirmState.row.deliveryBoy}) and update warehouse inventory?`
              : `Mark challan ${confirmState.row.id} with a discrepancy alert for follow-up audit?`
            : ''
        }
        confirmLabel={
          confirmState?.action === 'approve' ? 'Approve & Lock' : 'Flag Variance'
        }
        tone={confirmState?.action === 'approve' ? 'primary' : 'danger'}
        loading={processing}
        onCancel={() => setConfirmState(null)}
        onConfirm={handleConfirmAction}
      />
    </>
  );
}
