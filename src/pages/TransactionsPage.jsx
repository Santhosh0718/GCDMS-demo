import { useMemo, useState } from 'react';
import {
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import Tooltip from '../components/common/Tooltip';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import DetailDrawer from '../components/common/DetailDrawer';
import FormField from '../components/common/FormField';
import { useToast } from '../context/toastStore';

/**
 * Configurable Balance Check equations referenced in the GCDMS SRS.
 * Keep configurable here until the final business rule is confirmed:
 * - 'delivered_plus_full_returned': Issued = Delivered + Full Returned
 * - 'delivered_plus_empty_and_full_returned': Issued = Delivered + Empty Returned + Full Returned (Product Functions)
 */
const BALANCE_CHECK_RULES = {
  delivered_plus_full_returned: {
    label: 'Issued = Delivered + Full Returned',
    evaluate: (tx) => tx.issued === tx.delivered + tx.fullReturned,
  },
  delivered_plus_empty_and_full_returned: {
    label: 'Issued = Delivered + Empty Returned + Full Returned',
    evaluate: (tx) =>
      tx.issued === tx.delivered + tx.emptyReturned + tx.fullReturned,
  },
};

const ACTIVE_BALANCE_RULE_KEY = 'delivered_plus_full_returned';

function evaluateBalanceCheck(tx, ruleKey = ACTIVE_BALANCE_RULE_KEY) {
  const rule =
    BALANCE_CHECK_RULES[ruleKey] ||
    BALANCE_CHECK_RULES.delivered_plus_full_returned;
  const passed = Boolean(rule.evaluate(tx));
  return {
    passed,
    status: passed ? 'passed' : 'mismatch',
    label: passed ? 'Passed' : 'Mismatch',
    ruleLabel: rule.label,
  };
}

const DELIVERY_BOYS = [
  { id: 'DB-101', name: 'Ramesh Sharma' },
  { id: 'DB-102', name: 'Suresh Verma' },
  { id: 'DB-103', name: 'Vikram Patel' },
  { id: 'DB-104', name: 'Anil Nair' },
  { id: 'DB-105', name: 'Mahesh Yadav' },
  { id: 'DB-106', name: 'Deepak Joshi' },
];

const INITIAL_TRANSACTION_SUMMARIES = [
  {
    id: 'TXS-201',
    date: '2026-12-02',
    deliveryBoyId: 'DB-101',
    deliveryBoy: 'Ramesh Sharma',
    issued: 42,
    delivered: 38,
    emptyReturned: 38,
    fullReturned: 4,
  },
  {
    id: 'TXS-202',
    date: '2026-12-02',
    deliveryBoyId: 'DB-102',
    deliveryBoy: 'Suresh Verma',
    issued: 28,
    delivered: 28,
    emptyReturned: 28,
    fullReturned: 0,
  },
  {
    id: 'TXS-203',
    date: '2026-12-02',
    deliveryBoyId: 'DB-104',
    deliveryBoy: 'Anil Nair',
    issued: 24,
    delivered: 19,
    emptyReturned: 18,
    fullReturned: 3,
  },
  {
    id: 'TXS-204',
    date: '2026-12-02',
    deliveryBoyId: 'DB-105',
    deliveryBoy: 'Mahesh Yadav',
    issued: 40,
    delivered: 40,
    emptyReturned: 40,
    fullReturned: 0,
  },
  {
    id: 'TXS-205',
    date: '2026-12-01',
    deliveryBoyId: 'DB-103',
    deliveryBoy: 'Vikram Patel',
    issued: 36,
    delivered: 32,
    emptyReturned: 31,
    fullReturned: 4,
  },
  {
    id: 'TXS-206',
    date: '2026-12-01',
    deliveryBoyId: 'DB-106',
    deliveryBoy: 'Deepak Joshi',
    issued: 30,
    delivered: 27,
    emptyReturned: 25,
    fullReturned: 3,
  },
  {
    id: 'TXS-207',
    date: '2026-11-30',
    deliveryBoyId: 'DB-101',
    deliveryBoy: 'Ramesh Sharma',
    issued: 46,
    delivered: 43,
    emptyReturned: 41,
    fullReturned: 3,
  },
  {
    id: 'TXS-208',
    date: '2026-11-30',
    deliveryBoyId: 'DB-103',
    deliveryBoy: 'Vikram Patel',
    issued: 36,
    delivered: 29,
    emptyReturned: 27,
    fullReturned: 5,
  },
  {
    id: 'TXS-209',
    date: '2026-11-29',
    deliveryBoyId: 'DB-105',
    deliveryBoy: 'Mahesh Yadav',
    issued: 44,
    delivered: 42,
    emptyReturned: 40,
    fullReturned: 2,
  },
  {
    id: 'TXS-210',
    date: '2026-11-29',
    deliveryBoyId: 'DB-102',
    deliveryBoy: 'Suresh Verma',
    issued: 34,
    delivered: 32,
    emptyReturned: 31,
    fullReturned: 2,
  },
  {
    id: 'TXS-211',
    date: '2026-11-28',
    deliveryBoyId: 'DB-104',
    deliveryBoy: 'Anil Nair',
    issued: 28,
    delivered: 24,
    emptyReturned: 22,
    fullReturned: 4,
  },
  {
    id: 'TXS-212',
    date: '2026-11-28',
    deliveryBoyId: 'DB-106',
    deliveryBoy: 'Deepak Joshi',
    issued: 32,
    delivered: 29,
    emptyReturned: 27,
    fullReturned: 3,
  },
];

const EMPTY_FILTERS = {
  fromDate: '',
  toDate: '',
  deliveryBoyId: 'all',
  searchQuery: '',
};

function formatDisplayDate(isoDate) {
  if (!isoDate) return '-';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

function validateDateRange(fromDate, toDate) {
  const errors = {};
  if (fromDate && toDate && fromDate > toDate) {
    errors.fromDate = 'From Date must not be later than To Date.';
    errors.toDate = 'To Date must not be earlier than From Date.';
  }
  return errors;
}

export default function TransactionsPage() {
  const { showToast } = useToast();
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [dateErrors, setDateErrors] = useState({});
  const [selectedRow, setSelectedRow] = useState(null);

  const enrichedTransactions = useMemo(
    () =>
      INITIAL_TRANSACTION_SUMMARIES.map((tx) => {
        const balance = evaluateBalanceCheck(tx);
        return {
          ...tx,
          balancePassed: balance.passed,
          balanceStatus: balance.status,
          balanceLabel: balance.label,
          balanceRuleLabel: balance.ruleLabel,
        };
      }),
    [],
  );

  const filteredTransactions = useMemo(() => {
    const query = appliedFilters.searchQuery.trim().toLowerCase();
    return enrichedTransactions.filter((row) => {
      if (appliedFilters.fromDate && row.date < appliedFilters.fromDate) {
        return false;
      }
      if (appliedFilters.toDate && row.date > appliedFilters.toDate) {
        return false;
      }
      if (
        appliedFilters.deliveryBoyId !== 'all' &&
        row.deliveryBoyId !== appliedFilters.deliveryBoyId
      ) {
        return false;
      }
      if (query && !row.deliveryBoy.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [enrichedTransactions, appliedFilters]);

  const hasActiveFilters = Boolean(
    appliedFilters.fromDate ||
    appliedFilters.toDate ||
    appliedFilters.deliveryBoyId !== 'all' ||
    appliedFilters.searchQuery.trim(),
  );

  const hasDraftInput = Boolean(
    draftFilters.fromDate ||
    draftFilters.toDate ||
    draftFilters.deliveryBoyId !== 'all' ||
    draftFilters.searchQuery.trim(),
  );

  const handleDateChange = (field, value) => {
    const next = { ...draftFilters, [field]: value };
    setDraftFilters(next);
    setDateErrors(validateDateRange(next.fromDate, next.toDate));
  };

  const handleApplyFilter = (event) => {
    event.preventDefault();
    const errors = validateDateRange(
      draftFilters.fromDate,
      draftFilters.toDate,
    );
    setDateErrors(errors);

    if (Object.keys(errors).length > 0) {
      showToast({
        type: 'error',
        title: 'Invalid Date Range',
        message: 'From Date must not be later than To Date.',
      });
      return;
    }

    setAppliedFilters({ ...draftFilters });
  };

  const handleResetFilters = () => {
    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setDateErrors({});
    setSelectedRow(null);
  };

  const columns = useMemo(
    () => [
      {
        key: 'date',
        label: 'Date',
        sortable: true,
        minWidth: '130px',
        render: (val) => (
          <span className="fw-semibold tabular-nums">
            {formatDisplayDate(val)}
          </span>
        ),
      },
      {
        key: 'deliveryBoy',
        label: 'Delivery Boy',
        sortable: true,
        minWidth: '175px',
        render: (val) => (
          <span className="fw-semibold" style={{ color: 'var(--gcdms-ink)' }}>
            {val}
          </span>
        ),
      },
      {
        key: 'issued',
        label: 'Full Cylinders Issued',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '165px',
        render: (val) => <span className="fw-semibold">{val}</span>,
      },
      {
        key: 'delivered',
        label: 'Full Cylinders Delivered',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '175px',
      },
      {
        key: 'emptyReturned',
        label: 'Empty Cylinders Returned',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '185px',
      },
      {
        key: 'fullReturned',
        label: 'Full Cylinders Returned',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '175px',
      },
      {
        key: 'balanceStatus',
        label: 'Balance Check',
        sortable: true,
        minWidth: '140px',
        render: (_, row) => (
          <StatusBadge
            tone={row.balancePassed ? 'success' : 'danger'}
            label={row.balanceLabel}
          />
        ),
      },
    ],
    [],
  );

  return (
    <>
      <ModernPageHeader
        eyebrow="Cylinder Movement Overview"
        title="Cylinder Transactions Summary"
        subtitle="Review issued, delivered, empty returned, and full returned cylinder counts with balance reconciliation status."
        actions={
          <Tooltip content="Refresh transaction summary">
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
              aria-label="Refresh summary"
              onClick={() =>
                showToast({
                  type: 'info',
                  title: 'Summary Refreshed',
                  message: 'Displayed mock transaction records reloaded.',
                })
              }
            >
              <RefreshCw size={15} aria-hidden="true" />
            </button>
          </Tooltip>
        }
      />

      {/* Search and Filter Section */}
      <div className="gcdms-card mb-4">
        <div className="gcdms-card__body py-3">
          <form onSubmit={handleApplyFilter} noValidate>
            <div className="row g-3 align-items-start">
              <div className="col-12 col-sm-6 col-lg-3">
                <FormField
                  id="tx-from-date"
                  label="From Date"
                  error={dateErrors.fromDate}
                  className="mb-0"
                >
                  <input
                    id="tx-from-date"
                    type="date"
                    max={draftFilters.toDate || undefined}
                    className={`form-control gcdms-control ${dateErrors.fromDate ? 'is-invalid' : ''
                      }`}
                    value={draftFilters.fromDate}
                    onChange={(e) =>
                      handleDateChange('fromDate', e.target.value)
                    }
                  />
                </FormField>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <FormField
                  id="tx-to-date"
                  label="To Date"
                  error={dateErrors.toDate}
                  className="mb-0"
                >
                  <input
                    id="tx-to-date"
                    type="date"
                    min={draftFilters.fromDate || undefined}
                    className={`form-control gcdms-control ${dateErrors.toDate ? 'is-invalid' : ''
                      }`}
                    value={draftFilters.toDate}
                    onChange={(e) => handleDateChange('toDate', e.target.value)}
                  />
                </FormField>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <FormField
                  id="tx-delivery-boy"
                  label="Delivery Boy"
                  className="mb-0"
                >
                  <select
                    id="tx-delivery-boy"
                    className="form-select gcdms-control"
                    value={draftFilters.deliveryBoyId}
                    onChange={(e) =>
                      setDraftFilters((prev) => ({
                        ...prev,
                        deliveryBoyId: e.target.value,
                      }))
                    }
                  >
                    <option value="all">All Delivery Boys</option>
                    {DELIVERY_BOYS.map((boy) => (
                      <option key={boy.id} value={boy.id}>
                        {boy.name}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <FormField id="tx-search" label="Search" className="mb-0">
                  <div className="gcdms-search-wrap">
                    <Search
                      size={16}
                      className="gcdms-search-wrap__icon"
                      aria-hidden="true"
                    />
                    <input
                      id="tx-search"
                      type="search"
                      className="form-control gcdms-control gcdms-search-wrap__input"
                      placeholder="Search delivery boy name..."
                      aria-label="Search by delivery boy name"
                      value={draftFilters.searchQuery}
                      onChange={(e) =>
                        setDraftFilters((prev) => ({
                          ...prev,
                          searchQuery: e.target.value,
                        }))
                      }
                    />
                    {draftFilters.searchQuery && (
                      <Tooltip content="Clear search" placement="top">
                        <button
                          type="button"
                          className="gcdms-search-wrap__clear"
                          aria-label="Clear search"
                          onClick={() =>
                            setDraftFilters((prev) => ({
                              ...prev,
                              searchQuery: '',
                            }))
                          }
                        >
                          <X size={13} />
                        </button>
                      </Tooltip>
                    )}
                  </div>
                </FormField>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3 pt-3 border-top">
              <div className="small text-secondary tabular-nums">
                Showing <strong>{filteredTransactions.length}</strong> of{' '}
                <strong>{enrichedTransactions.length}</strong> transaction
                records
              </div>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                  disabled={!hasActiveFilters && !hasDraftInput}
                  onClick={handleResetFilters}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <button
                  type="submit"
                  className="btn btn-primary gcdms-btn gcdms-btn--sm"
                >
                  <Filter size={14} aria-hidden="true" />
                  <span>Apply Filter</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Transaction Summary Cards */}


      {/* Transaction Summary Grid */}
      <InteractiveDataTable
        title="Transaction Breakdown"
        subtitle="Filtered cylinder counts per delivery boy and date with balance check status."
        columns={columns}
        data={filteredTransactions}
        selectedRowKey={selectedRow?.id}
        pageSize={8}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        emptyIcon={SearchX}
        emptyTitle="No matching transaction records"
        emptyMessage="No cylinder transactions match the selected date range, delivery boy, or search text."
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              className="btn btn-outline-primary gcdms-btn gcdms-btn--sm"
              onClick={handleResetFilters}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          ) : null
        }
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Summary Refreshed',
            message: 'Displayed mock transaction records reloaded.',
          })
        }
        onRowClick={(row) => setSelectedRow(row)}
      />

      <DetailDrawer
        open={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title={selectedRow ? selectedRow.deliveryBoy : 'Transaction Summary'}
        subtitle={
          selectedRow ? formatDisplayDate(selectedRow.date) : undefined
        }
        headerExtra={
          selectedRow ? (
            <StatusBadge
              tone={selectedRow.balancePassed ? 'success' : 'danger'}
              label={selectedRow.balanceLabel}
            />
          ) : null
        }
        footer={
          <button
            type="button"
            className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
            onClick={() => setSelectedRow(null)}
          >
            Close
          </button>
        }
      >
        {selectedRow && (
          <div className="gcdms-drawer__section">
            <div className="gcdms-kv-list mb-3">
              <div>
                <div className="gcdms-kv-item__label">Date</div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {formatDisplayDate(selectedRow.date)}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Delivery Boy</div>
                <div className="gcdms-kv-item__value">
                  {selectedRow.deliveryBoy}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">
                  Full Cylinders Issued
                </div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {selectedRow.issued}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">
                  Full Cylinders Delivered
                </div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {selectedRow.delivered}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">
                  Empty Cylinders Returned
                </div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {selectedRow.emptyReturned}
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">
                  Full Cylinders Returned
                </div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {selectedRow.fullReturned}
                </div>
              </div>
            </div>
            <div
              className="p-3 rounded-3 small"
              style={{
                backgroundColor: 'var(--gcdms-surface-subtle)',
                border: '1px solid var(--gcdms-border)',
              }}
            >
              <strong>Balance Check ({selectedRow.balanceLabel}):</strong>{' '}
              Evaluated using configurable rule{' '}
              <span className="font-mono-code">
                {selectedRow.balanceRuleLabel}
              </span>
              .
            </div>
          </div>
        )}
      </DetailDrawer>
    </>
  );
}
