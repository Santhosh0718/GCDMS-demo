import { useCallback, useMemo, useState } from 'react';
import {
  CheckCircle2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import Tooltip from '../components/common/Tooltip';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import DetailDrawer from '../components/common/DetailDrawer';
import AnimatedModal from '../components/common/AnimatedModal';
import FormField from '../components/common/FormField';
import { useToast } from '../context/toastStore';

const INITIAL_DAY_CLOSINGS = [
  {
    id: 'DC-301',
    deliveryBoy: 'Ramesh Sharma',
    vehicleNo: 'MH-12-TR-4410',
    issued: 42,
    fullDelivered: 38,
    emptyCollected: 38,
    closedAt: '05:15 PM',
    status: 'pending',
    rejectionReason: '',
  },
  {
    id: 'DC-302',
    deliveryBoy: 'Suresh Verma',
    vehicleNo: 'MH-12-TR-3192',
    issued: 28,
    fullDelivered: 28,
    emptyCollected: 28,
    closedAt: '04:40 PM',
    status: 'approved',
    rejectionReason: '',
  },
  {
    id: 'DC-303',
    deliveryBoy: 'Vikram Patel',
    vehicleNo: 'MH-12-TR-8824',
    issued: 36,
    fullDelivered: 32,
    emptyCollected: 31,
    closedAt: '05:32 PM',
    status: 'pending',
    rejectionReason: '',
  },
  {
    id: 'DC-304',
    deliveryBoy: 'Anil Nair',
    vehicleNo: 'MH-12-TR-1047',
    issued: 22,
    fullDelivered: 19,
    emptyCollected: 18,
    closedAt: '04:55 PM',
    status: 'rejected',
    rejectionReason:
      'Empty cylinder count mismatch (18 collected vs 19 delivered).',
  },
  {
    id: 'DC-305',
    deliveryBoy: 'Mahesh Yadav',
    vehicleNo: 'MH-12-TR-5561',
    issued: 40,
    fullDelivered: 40,
    emptyCollected: 40,
    closedAt: '04:10 PM',
    status: 'approved',
    rejectionReason: '',
  },
  {
    id: 'DC-306',
    deliveryBoy: 'Deepak Joshi',
    vehicleNo: 'MH-12-TR-7730',
    issued: 24,
    fullDelivered: 22,
    emptyCollected: 21,
    closedAt: '05:45 PM',
    status: 'pending',
    rejectionReason: '',
  },
];

const CLOSING_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
];

export default function DayClosingPage() {
  const { showToast } = useToast();

  const [closings, setClosings] = useState(INITIAL_DAY_CLOSINGS);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState([]);
  const [inspectRow, setInspectRow] = useState(null);

  // FR-W-18: Rejection Reason Modal state (supports single row or bulk reject)
  const [rejectTargetIds, setRejectTargetIds] = useState([]);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionError, setRejectionError] = useState('');

  const summary = useMemo(() => {
    const pending = closings.filter((c) => c.status === 'pending').length;
    const approved = closings.filter((c) => c.status === 'approved').length;
    const rejected = closings.filter((c) => c.status === 'rejected').length;
    return { all: closings.length, pending, approved, rejected };
  }, [closings]);

  const filteredClosings = useMemo(() => {
    if (statusFilter === 'all') return closings;
    return closings.filter((c) => c.status === statusFilter);
  }, [closings, statusFilter]);

  const selectedEligibleCount = selectedIds.length;

  const toggleRowSelection = useCallback((row) => {
    if (row.status === 'approved') return;
    setSelectedIds((prev) =>
      prev.includes(row.id)
        ? prev.filter((id) => id !== row.id)
        : [...prev, row.id],
    );
  }, []);

  const toggleSelectAllEligible = useCallback(
    (visibleRows) => {
      const visibleEligibleIds = visibleRows
        .filter((r) => r.status !== 'approved')
        .map((r) => r.id);

      if (visibleEligibleIds.length === 0) return;

      const allSelected = visibleEligibleIds.every((id) =>
        selectedIds.includes(id),
      );

      if (allSelected) {
        setSelectedIds((prev) =>
          prev.filter((id) => !visibleEligibleIds.includes(id)),
        );
      } else {
        setSelectedIds((prev) =>
          Array.from(new Set([...prev, ...visibleEligibleIds])),
        );
      }
    },
    [selectedIds],
  );

  // FR-W-17 & FR-W-19: Immediate mock approval (single or bulk)
  const handleApproveRows = useCallback(
    (targetIds) => {
      const idSet = new Set(targetIds);
      const eligibleTargetIds = closings
        .filter((r) => idSet.has(r.id) && r.status !== 'approved')
        .map((r) => r.id);

      if (eligibleTargetIds.length === 0) return;

      const approveSet = new Set(eligibleTargetIds);
      setClosings((prev) =>
        prev.map((row) =>
          approveSet.has(row.id)
            ? { ...row, status: 'approved', rejectionReason: '' }
            : row,
        ),
      );
      setSelectedIds((prev) => prev.filter((id) => !approveSet.has(id)));
      setInspectRow((prev) =>
        prev && approveSet.has(prev.id)
          ? { ...prev, status: 'approved', rejectionReason: '' }
          : prev,
      );

      showToast({
        type: 'success',
        title:
          eligibleTargetIds.length === 1
            ? 'Day Closing Approved'
            : `${eligibleTargetIds.length} Day Closings Approved`,
        message:
          eligibleTargetIds.length === 1
            ? 'Closing status updated to Approved and row locked.'
            : 'Selected day closings updated to Approved and locked.',
      });
    },
    [closings, showToast],
  );

  // FR-W-18: Open Rejection Reason Modal (single or bulk)
  const openRejectModal = useCallback((targetIds) => {
    if (!targetIds || targetIds.length === 0) return;
    setRejectTargetIds(targetIds);
    setRejectionReason('');
    setRejectionError('');
    setRejectModalOpen(true);
  }, []);

  const handleConfirmReject = (event) => {
    event.preventDefault();
    const trimmed = rejectionReason.trim();
    if (!trimmed) {
      setRejectionError('Rejection reason is mandatory.');
      return;
    }

    const rejectSet = new Set(rejectTargetIds);
    setClosings((prev) =>
      prev.map((row) =>
        rejectSet.has(row.id)
          ? { ...row, status: 'rejected', rejectionReason: trimmed }
          : row,
      ),
    );
    setSelectedIds((prev) => prev.filter((id) => !rejectSet.has(id)));
    setInspectRow((prev) =>
      prev && rejectSet.has(prev.id)
        ? { ...prev, status: 'rejected', rejectionReason: trimmed }
        : prev,
    );

    showToast({
      type: 'warning',
      title:
        rejectTargetIds.length === 1
          ? 'Day Closing Rejected'
          : `${rejectTargetIds.length} Day Closings Rejected`,
      message: `Reason recorded: "${trimmed}"`,
    });

    setRejectModalOpen(false);
    setRejectTargetIds([]);
    setRejectionReason('');
    setRejectionError('');
  };

  // FR-W-16 & FR-W-17: Selection checkbox + exact 9 SRS columns
  const columns = useMemo(
    () => [
      {
        key: 'select',
        label: '',
        width: '48px',
        renderHeader: (visibleRows) => {
          const visibleEligible = visibleRows.filter(
            (r) => r.status !== 'approved',
          );
          const allSelected =
            visibleEligible.length > 0 &&
            visibleEligible.every((r) => selectedIds.includes(r.id));
          const someSelected =
            !allSelected &&
            visibleEligible.some((r) => selectedIds.includes(r.id));

          return (
            <Tooltip
              content={
                visibleEligible.length === 0
                  ? 'No eligible rows to select'
                  : allSelected
                    ? 'Deselect all eligible rows'
                    : 'Select all eligible rows'
              }
              placement="top"
            >
              <input
                type="checkbox"
                className="form-check-input m-0"
                aria-label="Select all eligible day closings"
                disabled={visibleEligible.length === 0}
                checked={allSelected}
                ref={(el) => {
                  if (el) el.indeterminate = someSelected;
                }}
                onChange={() => toggleSelectAllEligible(visibleRows)}
              />
            </Tooltip>
          );
        },
        render: (_, row) => {
          const isApproved = row.status === 'approved';
          const isChecked = !isApproved && selectedIds.includes(row.id);

          return (
            <Tooltip
              content={
                isApproved
                  ? 'Approved rows cannot be selected'
                  : isChecked
                    ? `Deselect ${row.deliveryBoy}`
                    : `Select ${row.deliveryBoy}`
              }
              placement="right"
            >
              <input
                type="checkbox"
                className="form-check-input m-0"
                aria-label={`Select closing for ${row.deliveryBoy}`}
                disabled={isApproved}
                checked={isChecked}
                onClick={(e) => e.stopPropagation()}
                onChange={() => toggleRowSelection(row)}
              />
            </Tooltip>
          );
        },
      },
      {
        key: 'deliveryBoy',
        label: 'Delivery Boy',
        sortable: true,
        minWidth: '170px',
        render: (val) => <span className="fw-semibold">{val}</span>,
      },
      {
        key: 'vehicleNo',
        label: 'Vehicle No.',
        sortable: true,
        minWidth: '140px',
        render: (val) => (
          <span className="font-mono-code fw-semibold">{val}</span>
        ),
      },
      {
        key: 'issued',
        label: 'Issued',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '90px',
      },
      {
        key: 'fullDelivered',
        label: 'Full Delivered',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '125px',
      },
      {
        key: 'emptyCollected',
        label: 'Empty Collected',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '140px',
      },
      {
        key: 'remaining',
        label: 'Remaining',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '110px',
        sortValue: (row) => Math.max(0, row.issued - row.fullDelivered),
        render: (_, row) => {
          const remaining = Math.max(0, row.issued - row.fullDelivered);
          return <span className="fw-semibold">{remaining}</span>;
        },
      },
      {
        key: 'closedAt',
        label: 'Closed At',
        sortable: true,
        minWidth: '110px',
        render: (val) => <span className="tabular-nums">{val}</span>,
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        minWidth: '140px',
        render: (val) => <StatusBadge status={val} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        width: '185px',
        render: (_, row) => {
          const isApproved = row.status === 'approved';
          const isRejected = row.status === 'rejected';

          return (
            <div className="d-inline-flex align-items-center justify-content-end gap-1">
              <Tooltip
                content={
                  isApproved
                    ? 'Already approved'
                    : `Approve ${row.deliveryBoy}'s closing`
                }
              >
                <button
                  type="button"
                  className="btn btn-sm btn-accent-lime gcdms-btn gcdms-btn--sm"
                  disabled={isApproved}
                  aria-label={`Approve ${row.deliveryBoy}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleApproveRows([row.id]);
                  }}
                >
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Approve</span>
                </button>
              </Tooltip>

              <Tooltip
                content={
                  isApproved
                    ? 'Approved rows cannot be rejected'
                    : isRejected
                      ? `Update rejection reason for ${row.deliveryBoy}`
                      : `Reject ${row.deliveryBoy}'s closing`
                }
              >
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm text-danger"
                  disabled={isApproved}
                  aria-label={`Reject ${row.deliveryBoy}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    openRejectModal([row.id]);
                  }}
                >
                  <XCircle size={14} aria-hidden="true" />
                  <span>Reject</span>
                </button>
              </Tooltip>
            </div>
          );
        },
      },
    ],
    [
      selectedIds,
      toggleRowSelection,
      toggleSelectAllEligible,
      handleApproveRows,
      openRejectModal,
    ],
  );

  return (
    <>
      <ModernPageHeader
        eyebrow="End-of-Shift Verification"
        title="Day Closing Summary & Approval"
        subtitle="Review today's submitted delivery boy closings, approve reconciled counts, or reject with a reason."
        actions={
          <Tooltip content="Refresh day closing submissions">
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
              aria-label="Refresh day closings"
              onClick={() =>
                showToast({
                  type: 'info',
                  title: 'Closings Refreshed',
                  message: "Today's day closing submissions synced.",
                })
              }
            >
              <RefreshCw size={15} aria-hidden="true" />
            </button>
          </Tooltip>
        }
      />

      <InteractiveDataTable
        title="Day Closing Summary"
        subtitle="Select eligible rows for bulk action or use row-level Approve and Reject controls."
        columns={columns}
        data={filteredClosings}
        selectedRowKey={inspectRow?.id}
        getRowClassName={(row) =>
          row.status === 'approved' ? 'gcdms-grid-row--approved' : ''
        }
        searchable
        searchPlaceholder="Search delivery boy or vehicle no..."
        searchKeys={['deliveryBoy', 'vehicleNo', 'status']}
        pageSize={10}
        hasActiveFilters={statusFilter !== 'all'}
        onResetFilters={() => {
          setStatusFilter('all');
          setSelectedIds([]);
        }}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Closings Refreshed',
            message: "Today's day closing submissions synced.",
          })
        }
        onRowClick={(row) => setInspectRow(row)}
        toolbar={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <Tooltip
              content={
                selectedEligibleCount === 0
                  ? 'Select one or more eligible rows first'
                  : `Approve ${selectedEligibleCount} selected closing(s)`
              }
            >
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                disabled={selectedEligibleCount === 0}
                onClick={() => handleApproveRows(selectedIds)}
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>
                  APPROVE SELECTED
                  {selectedEligibleCount > 0
                    ? ` (${selectedEligibleCount})`
                    : ''}
                </span>
              </button>
            </Tooltip>

            <Tooltip
              content={
                selectedEligibleCount === 0
                  ? 'Select one or more eligible rows first'
                  : `Reject ${selectedEligibleCount} selected closing(s)`
              }
            >
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm text-danger"
                disabled={selectedEligibleCount === 0}
                onClick={() => openRejectModal(selectedIds)}
              >
                <XCircle size={14} aria-hidden="true" />
                <span>
                  REJECT SELECTED
                  {selectedEligibleCount > 0
                    ? ` (${selectedEligibleCount})`
                    : ''}
                </span>
              </button>
            </Tooltip>
          </div>
        }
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
                onClick={() => {
                  setStatusFilter(tab.key);
                  setSelectedIds([]);
                }}
              >
                <span>{tab.label}</span>
                <span className="gcdms-tab-count tabular-nums">
                  {summary[tab.key] || 0}
                </span>
              </button>
            ))}
          </div>
        }
      />

      {/* Row Summary Inspection Drawer */}
      <DetailDrawer
        open={Boolean(inspectRow)}
        onClose={() => setInspectRow(null)}
        title={inspectRow ? inspectRow.deliveryBoy : 'Closing Summary'}
        subtitle={
          inspectRow
            ? `${inspectRow.vehicleNo} · Closed at ${inspectRow.closedAt}`
            : undefined
        }
        headerExtra={
          inspectRow ? <StatusBadge status={inspectRow.status} /> : null
        }
        footer={
          inspectRow && (
            <>
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={() => setInspectRow(null)}
              >
                Close
              </button>
              {inspectRow.status !== 'approved' && (
                <>
                  <button
                    type="button"
                    className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm text-danger"
                    onClick={() => openRejectModal([inspectRow.id])}
                  >
                    <XCircle size={15} />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary gcdms-btn gcdms-btn--sm"
                    onClick={() => handleApproveRows([inspectRow.id])}
                  >
                    <CheckCircle2 size={15} />
                    <span>Approve</span>
                  </button>
                </>
              )}
            </>
          )
        }
      >
        {inspectRow && (
          <div className="gcdms-drawer__section">
            <div className="gcdms-kv-list">
              <div>
                <div className="gcdms-kv-item__label">Issued</div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {inspectRow.issued}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Full Delivered</div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {inspectRow.fullDelivered}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Empty Collected</div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {inspectRow.emptyCollected}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Remaining</div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {Math.max(0, inspectRow.issued - inspectRow.fullDelivered)}
                </div>
              </div>
            </div>

            {inspectRow.rejectionReason && (
              <div
                className="mt-3 p-3 rounded-3 small"
                style={{
                  backgroundColor: 'var(--gcdms-danger-soft)',
                  border: '1px solid var(--gcdms-danger)',
                  color: 'var(--gcdms-danger-ink)',
                }}
              >
                <strong>Rejection Reason:</strong>{' '}
                {inspectRow.rejectionReason}
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* FR-W-18: Mandatory Rejection Reason Modal */}
      <AnimatedModal
        open={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title={
          rejectTargetIds.length > 1
            ? `Reject ${rejectTargetIds.length} Selected Closings`
            : 'Reject Day Closing'
        }
        subtitle="Provide a clear reason for rejecting the submitted day closing."
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setRejectModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="reject-closing-form"
              className="btn btn-danger gcdms-btn gcdms-btn--sm"
            >
              Confirm Reject
            </button>
          </>
        }
      >
        <form id="reject-closing-form" onSubmit={handleConfirmReject} noValidate>
          <FormField
            id="dc-rejection-reason"
            label="Rejection Reason"
            required
            error={rejectionError}
            className="mb-0"
          >
            <textarea
              id="dc-rejection-reason"
              rows={3}
              className={`form-control gcdms-control ${
                rejectionError ? 'is-invalid' : ''
              }`}
              placeholder="e.g. Empty cylinder count mismatch or missing customer remark..."
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value);
                if (rejectionError) setRejectionError('');
              }}
            />
          </FormField>
        </form>
      </AnimatedModal>
    </>
  );
}
