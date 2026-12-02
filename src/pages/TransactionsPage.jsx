import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Download,
  Eye,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import Tooltip from '../components/common/Tooltip';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import AnimatedKpiCard from '../components/common/AnimatedKpiCard';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import DetailDrawer from '../components/common/DetailDrawer';
import { useToast } from '../context/toastStore';
import { INITIAL_TRANSACTIONS } from '../data/mockGcdmsData';

const TX_TABS = [
  { key: 'all', label: 'All Ledger' },
  { key: 'allocation', label: 'Allocations' },
  { key: 'return', label: 'Empty Returns' },
  { key: 'refill', label: 'Plant Refills' },
  { key: 'other', label: 'Defective & Adj.' },
];

export default function TransactionsPage() {
  const { showToast } = useToast();
  const [typeFilter, setTypeFilter] = useState('all');
  const [skuFilter, setSkuFilter] = useState('all');
  const [selectedTx, setSelectedTx] = useState(null);

  const skuOptions = useMemo(
    () => Array.from(new Set(INITIAL_TRANSACTIONS.map((tx) => tx.sku))),
    [],
  );

  const summary = useMemo(() => {
    const inward = INITIAL_TRANSACTIONS.filter((tx) => tx.quantity > 0).reduce(
      (sum, tx) => sum + tx.quantity,
      0,
    );
    const flags = INITIAL_TRANSACTIONS.filter(
      (tx) => tx.type === 'defective' || tx.type === 'adjustment',
    ).length;
    return {
      total: INITIAL_TRANSACTIONS.length,
      inward,
      flags,
    };
  }, []);

  const filteredTx = useMemo(() => {
    return INITIAL_TRANSACTIONS.filter((tx) => {
      const matchesType =
        typeFilter === 'all'
          ? true
          : typeFilter === 'other'
            ? tx.type === 'defective' || tx.type === 'adjustment'
            : tx.type === typeFilter;
      const matchesSku = skuFilter === 'all' ? true : tx.sku === skuFilter;
      return matchesType && matchesSku;
    });
  }, [typeFilter, skuFilter]);

  const handleExport = () => {
    showToast({
      type: 'success',
      title: 'Audit Ledger Exported',
      message: `Prepared CSV snapshot of ${filteredTx.length} cylinder transactions.`,
    });
  };

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Tx ID',
        sortable: true,
        minWidth: '105px',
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
        key: 'timestamp',
        label: 'Timestamp',
        sortable: true,
        minWidth: '155px',
        render: (val) => (
          <span className="tabular-nums text-secondary">{val}</span>
        ),
      },
      {
        key: 'typeLabel',
        label: 'Movement',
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
              Ref: <span className="font-mono-code">{row.reference}</span>
            </div>
          </div>
        ),
      },
      { key: 'sku', label: 'Cylinder SKU', sortable: true, minWidth: '150px' },
      { key: 'actor', label: 'Handled By', sortable: true, minWidth: '140px' },
      {
        key: 'quantity',
        label: 'Net Qty',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '105px',
        render: (val) => (
          <span
            className="fw-bold d-inline-flex align-items-center gap-1"
            style={{
              color:
                val >= 0
                  ? 'var(--gcdms-success-ink)'
                  : 'var(--gcdms-ink)',
            }}
          >
            {val >= 0 ? (
              <ArrowDownLeft size={14} aria-hidden="true" />
            ) : (
              <ArrowUpRight size={14} aria-hidden="true" />
            )}
            <span>{val >= 0 ? `+${val}` : val}</span>
          </span>
        ),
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
          <Tooltip content={`Inspect audit log ${row.id}`}>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
              aria-label={`Inspect transaction ${row.id}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedTx(row);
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
        eyebrow="Stock Audit Trail"
        title="Cylinder Transactions"
        subtitle="Audit-ready movement ledger covering plant refills, route allocations, empty recoveries, and adjustments."
        actions={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <Tooltip content="Refresh transaction ledger">
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label="Refresh ledger"
                onClick={() =>
                  showToast({
                    type: 'info',
                    title: 'Ledger Synced',
                    message: 'Latest warehouse movements loaded.',
                  })
                }
              >
                <RefreshCw size={15} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip
              content={
                filteredTx.length === 0
                  ? 'No transactions match current filters'
                  : `Download CSV of ${filteredTx.length} filtered rows`
              }
            >
              <button
                type="button"
                className="btn btn-outline-primary gcdms-btn gcdms-btn--sm"
                disabled={filteredTx.length === 0}
                onClick={handleExport}
              >
                <Download size={15} aria-hidden="true" />
                <span>Export Ledger CSV</span>
              </button>
            </Tooltip>
          </div>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={0}
            label="Logged Ledger Entries"
            value={summary.total}
            delta="100% immutable"
            deltaTone="lime"
            hint="Last 48 hours"
            icon={ArrowLeftRight}
            tone="lime"
            surface="blue"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={1}
            label="Inward Stock Movements"
            value={`+${summary.inward}`}
            delta="Refills & empties"
            deltaTone="success"
            hint="Units received into depot"
            icon={ArrowDownLeft}
            tone="success"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={2}
            label="Holds & Adjustments"
            value={summary.flags}
            delta="Audit tagged"
            deltaTone="warning"
            hint="Defective / discrepancy"
            icon={ShieldAlert}
            tone="warning"
            surface="tint"
          />
        </div>
      </div>

      <InteractiveDataTable
        title="Cylinder Movement Ledger"
        subtitle="Filter by movement type or SKU and click any row for full audit metadata."
        columns={columns}
        data={filteredTx}
        selectedRowKey={selectedTx?.id}
        searchable
        searchPlaceholder="Search Tx ID, reference, actor, or remarks..."
        searchKeys={['id', 'typeLabel', 'sku', 'actor', 'reference', 'remarks']}
        pageSize={6}
        hasActiveFilters={typeFilter !== 'all' || skuFilter !== 'all'}
        onResetFilters={() => {
          setTypeFilter('all');
          setSkuFilter('all');
        }}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Ledger Synced',
            message: 'Latest warehouse movements loaded.',
          })
        }
        onExport={handleExport}
        exportLabel="Export CSV"
        onRowClick={(row) => setSelectedTx(row)}
        filterSection={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="gcdms-tabs" role="tablist" aria-label="Movement type">
              {TX_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={typeFilter === tab.key}
                  className={`gcdms-tab-btn ${
                    typeFilter === tab.key ? 'is-active' : ''
                  }`}
                  onClick={() => setTypeFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by SKU"
              className="form-select gcdms-control gcdms-control--sm"
              style={{ width: 'auto', minWidth: 170 }}
              value={skuFilter}
              onChange={(e) => setSkuFilter(e.target.value)}
            >
              <option value="all">All Cylinder SKUs</option>
              {skuOptions.map((sku) => (
                <option key={sku} value={sku}>
                  {sku}
                </option>
              ))}
            </select>
          </div>
        }
      />

      <DetailDrawer
        open={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        title={selectedTx ? `Transaction ${selectedTx.id}` : 'Transaction'}
        subtitle={
          selectedTx
            ? `${selectedTx.typeLabel} · ${selectedTx.timestamp}`
            : undefined
        }
        headerExtra={
          selectedTx ? <StatusBadge status={selectedTx.status} /> : null
        }
        footer={
          <button
            type="button"
            className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
            onClick={() => setSelectedTx(null)}
          >
            Close
          </button>
        }
      >
        {selectedTx && (
          <div className="gcdms-drawer__section">
            <div className="gcdms-kv-list mb-3">
              <div>
                <div className="gcdms-kv-item__label">Cylinder SKU</div>
                <div className="gcdms-kv-item__value">{selectedTx.sku}</div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Quantity Delta</div>
                <div className="gcdms-kv-item__value tabular-nums">
                  {selectedTx.quantity >= 0
                    ? `+${selectedTx.quantity}`
                    : selectedTx.quantity}{' '}
                  units
                </div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Handled By</div>
                <div className="gcdms-kv-item__value">{selectedTx.actor}</div>
              </div>
              <div>
                <div className="gcdms-kv-item__label">Source Reference</div>
                <div className="gcdms-kv-item__value font-mono-code">
                  {selectedTx.reference}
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
              <strong>Audit Remarks:</strong> {selectedTx.remarks}
            </div>
          </div>
        )}
      </DetailDrawer>
    </>
  );
}
