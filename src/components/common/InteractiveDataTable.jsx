import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Inbox,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import EmptyState from './EmptyState';
import LoadingSkeleton from './LoadingSkeleton';
import SearchInput from './SearchInput';
import Tooltip from './Tooltip';

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

export default function InteractiveDataTable({
  title,
  subtitle,
  toolbar,
  filterSection,
  hasActiveFilters = false,
  onResetFilters,
  onRefresh,
  onExport,
  exportLabel = 'Export',
  columns = [],
  data = [],
  rowKey = 'id',
  selectedRowKey,
  getRowClassName,
  loading = false,
  error = null,
  onRetry,
  emptyTitle = 'No records found',
  emptyMessage = 'Try adjusting your filters or create a new entry.',
  emptyIcon = Inbox,
  emptyAction,
  searchable = false,
  searchPlaceholder = 'Search records...',
  searchKeys,
  pageSize = 0,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  initialSort = null,
  onRowClick,
  footer,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortState, setSortState] = useState(initialSort);
  const [currentPage, setCurrentPage] = useState(1);
  const [activePageSize, setActivePageSize] = useState(pageSize);
  const [internalSelectedKey, setInternalSelectedKey] = useState(null);

  const resolveKey = (row, index) => {
    if (typeof rowKey === 'function') return rowKey(row, index);
    return row[rowKey] ?? index;
  };

  const activeSelectedKey =
    selectedRowKey !== undefined ? selectedRowKey : internalSelectedKey;

  const filteredData = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!searchable || !query) return data;

    const keys =
      searchKeys && searchKeys.length > 0
        ? searchKeys
        : columns.map((col) => col.key);

    return data.filter((row) =>
      keys.some((key) => {
        const val = row[key];
        return val !== null && val !== undefined
          ? String(val).toLowerCase().includes(query)
          : false;
      }),
    );
  }, [data, searchable, searchQuery, searchKeys, columns]);

  const sortedData = useMemo(() => {
    if (!sortState?.key) return filteredData;
    const targetCol = columns.find((c) => c.key === sortState.key);
    if (!targetCol) return filteredData;

    const dir = sortState.direction === 'desc' ? -1 : 1;
    return [...filteredData].sort((a, b) => {
      const aVal = targetCol.sortValue
        ? targetCol.sortValue(a)
        : a[targetCol.key];
      const bVal = targetCol.sortValue
        ? targetCol.sortValue(b)
        : b[targetCol.key];

      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return (aVal - bVal) * dir;
      }
      return String(aVal).localeCompare(String(bVal)) * dir;
    });
  }, [filteredData, sortState, columns]);

  const effectivePageSize = activePageSize;
  const totalItems = sortedData.length;
  const totalPages =
    effectivePageSize > 0
      ? Math.max(1, Math.ceil(totalItems / effectivePageSize))
      : 1;
  const safePage = Math.min(currentPage, totalPages);

  const visibleData = useMemo(() => {
    if (effectivePageSize <= 0) return sortedData;
    const start = (safePage - 1) * effectivePageSize;
    return sortedData.slice(start, start + effectivePageSize);
  }, [sortedData, effectivePageSize, safePage]);

  const handleSort = (colKey) => {
    setCurrentPage(1);
    setSortState((prev) => {
      if (!prev || prev.key !== colKey) {
        return { key: colKey, direction: 'asc' };
      }
      if (prev.direction === 'asc') {
        return { key: colKey, direction: 'desc' };
      }
      return null;
    });
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (nextSize) => {
    setActivePageSize(Number(nextSize));
    setCurrentPage(1);
  };

  const handleResetAll = () => {
    handleSearchChange('');
    onResetFilters?.();
  };

  const handleSelectAndClick = (row, key) => {
    setInternalSelectedKey(key);
    onRowClick?.(row);
  };

  const showToolbar =
    searchable ||
    filterSection ||
    typeof onRefresh === 'function' ||
    typeof onExport === 'function';
  const showPagination =
    effectivePageSize > 0 && !loading && !error && totalItems > 0;
  const startIndex =
    totalItems === 0 ? 0 : (safePage - 1) * effectivePageSize + 1;
  const endIndex = Math.min(safePage * effectivePageSize, totalItems);
  const anyFiltersActive = Boolean(searchQuery) || hasActiveFilters;

  const sizeOptions = useMemo(() => {
    const base = new Set(pageSizeOptions);
    if (pageSize > 0) base.add(pageSize);
    return Array.from(base).sort((a, b) => a - b);
  }, [pageSize, pageSizeOptions]);

  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, safePage - Math.floor(maxButtons / 2));
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  }, [safePage, totalPages]);

  const selectCol = columns.find((col) => col.key === 'select');
  const actionCol = columns.find((col) => col.key === 'actions');
  const dataCols = columns.filter(
    (col) => col.key !== 'actions' && col.key !== 'select',
  );

  const renderCellValue = (col, row, rowIndex) => {
    const rawValue = row[col.key];
    if (col.render) {
      return col.render(rawValue, row, rowIndex);
    }
    if (col.ellipsis && rawValue !== null && rawValue !== undefined) {
      const text = String(rawValue);
      return (
        <Tooltip content={text} placement="top">
          <span
            className="gcdms-grid-ellipsis"
            style={{ maxWidth: col.maxWidth || '200px' }}
          >
            {text}
          </span>
        </Tooltip>
      );
    }
    return rawValue;
  };

  return (
    <div className="gcdms-table-card">
      {(title || subtitle || toolbar) && (
        <div className="gcdms-table-card__header">
          <div className="min-w-0">
            {title && <h2 className="gcdms-section-title">{title}</h2>}
            {subtitle && (
              <p
                className="mb-0 mt-1"
                style={{
                  fontSize: 'var(--gcdms-text-sm)',
                  color: 'var(--gcdms-grid-text-secondary)',
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
          {toolbar && (
            <div className="d-flex flex-wrap align-items-center gap-2">
              {toolbar}
            </div>
          )}
        </div>
      )}

      {showToolbar && (
        <div className="gcdms-grid-toolbar">
          <div className="gcdms-grid-toolbar__left">
            {searchable && (
              <div className="gcdms-filter-bar__search">
                <SearchInput
                  size="sm"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder={searchPlaceholder}
                  ariaLabel={searchPlaceholder}
                />
              </div>
            )}
            {filterSection}
            {anyFiltersActive && (
              <Tooltip content="Clear all active search and filters">
                <button
                  type="button"
                  className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                  onClick={handleResetAll}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </Tooltip>
            )}
          </div>

          <div className="gcdms-grid-toolbar__right">
            <span className="gcdms-grid-count-pill tabular-nums">
              {totalItems === data.length
                ? `${totalItems} ${totalItems === 1 ? 'record' : 'records'}`
                : `${totalItems} of ${data.length} records`}
            </span>

            {typeof onRefresh === 'function' && (
              <Tooltip content="Refresh grid data">
                <button
                  type="button"
                  className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                  aria-label="Refresh grid"
                  onClick={onRefresh}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                </button>
              </Tooltip>
            )}

            {typeof onExport === 'function' && (
              <Tooltip
                content={
                  totalItems === 0
                    ? 'No records available to export'
                    : `Export ${totalItems} rows`
                }
              >
                <button
                  type="button"
                  className="btn btn-outline-primary gcdms-btn gcdms-btn--sm"
                  disabled={totalItems === 0}
                  onClick={() => onExport(sortedData)}
                >
                  <Download size={14} aria-hidden="true" />
                  <span>{exportLabel}</span>
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSkeleton
          variant="table"
          rows={effectivePageSize > 0 ? effectivePageSize : 5}
        />
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load records"
          message={error}
          action={
            typeof onRetry === 'function' ? (
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={onRetry}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Retry</span>
              </button>
            ) : null
          }
        />
      ) : visibleData.length === 0 ? (
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          message={emptyMessage}
          action={
            emptyAction ||
            (anyFiltersActive ? (
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={handleResetAll}
              >
                Clear Active Filters
              </button>
            ) : null)
          }
        />
      ) : (
        <>
          {/* Tablet & Desktop Kendo-Inspired Data Grid */}
          <div className="gcdms-grid-scroll d-none d-md-block">
            <table className="table table-hover gcdms-table align-middle">
              <thead>
                <tr>
                  {columns.map((col) => {
                    const isSorted = sortState?.key === col.key;
                    const alignRight = col.align === 'right';
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        className={[
                          alignRight ? 'text-end' : '',
                          isSorted ? 'gcdms-grid-th--sorted' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        style={{
                          width: col.width,
                          minWidth: col.minWidth,
                        }}
                        aria-sort={
                          isSorted
                            ? sortState.direction === 'asc'
                              ? 'ascending'
                              : 'descending'
                            : col.sortable
                              ? 'none'
                              : undefined
                        }
                      >
                        {col.renderHeader ? (
                          col.renderHeader(visibleData)
                        ) : col.sortable ? (
                          <Tooltip
                            content={
                              isSorted
                                ? `Sorted ${sortState.direction === 'asc' ? 'ascending' : 'descending'} — click to change`
                                : `Sort by ${col.label || col.key}`
                            }
                            placement="top"
                          >
                            <button
                              type="button"
                              className={`gcdms-table-sort-btn ${
                                alignRight ? 'gcdms-table-sort-btn--right' : ''
                              }`}
                              onClick={() => handleSort(col.key)}
                            >
                              <span>{col.label}</span>
                              {isSorted ? (
                                sortState.direction === 'asc' ? (
                                  <ArrowUp size={14} aria-hidden="true" />
                                ) : (
                                  <ArrowDown size={14} aria-hidden="true" />
                                )
                              ) : (
                                <ArrowUpDown
                                  size={13}
                                  className="opacity-50"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          </Tooltip>
                        ) : (
                          col.label
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {visibleData.map((row, rowIndex) => {
                  const key = resolveKey(row, rowIndex);
                  const isSelected =
                    activeSelectedKey !== null &&
                    activeSelectedKey !== undefined &&
                    key === activeSelectedKey;
                  const clickable = typeof onRowClick === 'function';

                  const customRowClass =
                    typeof getRowClassName === 'function'
                      ? getRowClassName(row, rowIndex)
                      : '';

                  return (
                    <tr
                      key={key}
                      className={[
                        clickable ? 'gcdms-table-row--clickable' : '',
                        isSelected ? 'gcdms-grid-row--selected' : '',
                        customRowClass,
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={
                        clickable
                          ? () => handleSelectAndClick(row, key)
                          : () => setInternalSelectedKey(key)
                      }
                      tabIndex={clickable ? 0 : undefined}
                      onKeyDown={
                        clickable
                          ? (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleSelectAndClick(row, key);
                              }
                            }
                          : undefined
                      }
                    >
                      {columns.map((col) => {
                        const cellClasses = [
                          col.align === 'right' ? 'text-end' : '',
                          col.numeric ? 'tabular-nums' : '',
                          col.cellClassName || '',
                        ]
                          .filter(Boolean)
                          .join(' ');

                        return (
                          <td
                            key={col.key}
                            className={cellClasses || undefined}
                            style={
                              col.maxWidth
                                ? { maxWidth: col.maxWidth }
                                : undefined
                            }
                          >
                            {renderCellValue(col, row, rowIndex)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Grid Cards (< 768px) */}
          <div className="d-md-none gcdms-mobile-grid-list">
            {visibleData.map((row, rowIndex) => {
              const key = resolveKey(row, rowIndex);
              const isSelected =
                activeSelectedKey !== null &&
                activeSelectedKey !== undefined &&
                key === activeSelectedKey;
              const clickable = typeof onRowClick === 'function';

              const customRowClass =
                typeof getRowClassName === 'function'
                  ? getRowClassName(row, rowIndex)
                  : '';

              return (
                <div
                  key={key}
                  className={[
                    'gcdms-mobile-grid-card',
                    clickable ? 'gcdms-table-row--clickable' : '',
                    isSelected ? 'gcdms-grid-row--selected' : '',
                    customRowClass,
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={
                    clickable
                      ? () => handleSelectAndClick(row, key)
                      : () => setInternalSelectedKey(key)
                  }
                >
                  {selectCol && (
                    <div className="d-flex align-items-center justify-content-between mb-2 pb-2 border-bottom">
                      <span className="gcdms-mobile-grid-field__label">
                        Select Row
                      </span>
                      {selectCol.render
                        ? selectCol.render(row[selectCol.key], row, rowIndex)
                        : null}
                    </div>
                  )}
                  {dataCols.map((col) => (
                    <div key={col.key} className="gcdms-mobile-grid-field">
                      <span className="gcdms-mobile-grid-field__label">
                        {col.label || col.key}
                      </span>
                      <span
                        className={`gcdms-mobile-grid-field__value ${
                          col.numeric ? 'tabular-nums' : ''
                        }`}
                      >
                        {renderCellValue(col, row, rowIndex)}
                      </span>
                    </div>
                  ))}
                  {actionCol && (
                    <div className="d-flex justify-content-end gap-2 mt-2 pt-2 border-top">
                      {actionCol.render
                        ? actionCol.render(row[actionCol.key], row, rowIndex)
                        : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {(footer || showPagination) && (
        <div className="gcdms-table-card__footer">
          {showPagination ? (
            <>
              <div className="d-flex flex-wrap align-items-center gap-3">
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 'var(--gcdms-text-sm)',
                    color: 'var(--gcdms-grid-text-secondary)',
                  }}
                >
                  Showing <strong>{startIndex}–{endIndex}</strong> of{' '}
                  <strong>{totalItems}</strong> items
                </span>
                <div className="d-inline-flex align-items-center gap-2">
                  <label
                    htmlFor="gcdms-page-size-select"
                    className="mb-0"
                    style={{
                      fontSize: 'var(--gcdms-text-xs)',
                      color: 'var(--gcdms-grid-text-secondary)',
                    }}
                  >
                    Items per page:
                  </label>
                  <Tooltip content="Select rows per page">
                    <select
                      id="gcdms-page-size-select"
                      aria-label="Items per page"
                      className="form-select form-select-sm gcdms-control gcdms-control--sm"
                      style={{
                        width: 'auto',
                        minHeight: 32,
                        paddingRight: '1.85rem',
                      }}
                      value={effectivePageSize}
                      onChange={(e) => handlePageSizeChange(e.target.value)}
                    >
                      {sizeOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </Tooltip>
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                {footer}
                <div
                  className="d-inline-flex align-items-center gap-1"
                  role="navigation"
                  aria-label="Grid pagination"
                >
                  <Tooltip
                    content={
                      safePage <= 1 ? 'Already on first page' : 'First page'
                    }
                  >
                    <button
                      type="button"
                      className="gcdms-pager-btn"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage(1)}
                      aria-label="First page"
                    >
                      <ChevronsLeft size={14} />
                    </button>
                  </Tooltip>
                  <Tooltip
                    content={
                      safePage <= 1 ? 'Already on first page' : 'Previous page'
                    }
                  >
                    <button
                      type="button"
                      className="gcdms-pager-btn"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={14} />
                    </button>
                  </Tooltip>

                  {pageNumbers.map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      className={`gcdms-pager-btn tabular-nums ${
                        pageNum === safePage ? 'is-active' : ''
                      }`}
                      onClick={() => setCurrentPage(pageNum)}
                      aria-label={`Page ${pageNum}`}
                      aria-current={pageNum === safePage ? 'page' : undefined}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <Tooltip
                    content={
                      safePage >= totalPages
                        ? 'Already on last page'
                        : 'Next page'
                    }
                  >
                    <button
                      type="button"
                      className="gcdms-pager-btn"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      aria-label="Next page"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </Tooltip>
                  <Tooltip
                    content={
                      safePage >= totalPages
                        ? 'Already on last page'
                        : 'Last page'
                    }
                  >
                    <button
                      type="button"
                      className="gcdms-pager-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage(totalPages)}
                      aria-label="Last page"
                    >
                      <ChevronsRight size={14} />
                    </button>
                  </Tooltip>
                </div>
              </div>
            </>
          ) : (
            footer
          )}
        </div>
      )}
    </div>
  );
}
