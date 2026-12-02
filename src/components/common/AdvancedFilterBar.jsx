import { RotateCcw } from 'lucide-react';
import SearchInput from './SearchInput';
import Tooltip from './Tooltip';

export default function AdvancedFilterBar({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search records...',
  searchLabel = 'Search table',
  children,
  onReset,
  hasActiveFilters = false,
}) {
  return (
    <div className="gcdms-filter-bar">
      <div className="d-flex flex-wrap align-items-center gap-2 flex-grow-1">
        {typeof onSearchChange === 'function' && (
          <div className="gcdms-filter-bar__search">
            <SearchInput
              size="sm"
              value={searchValue}
              onChange={onSearchChange}
              placeholder={searchPlaceholder}
              ariaLabel={searchLabel}
            />
          </div>
        )}
        {children}
      </div>

      {hasActiveFilters && typeof onReset === 'function' && (
        <Tooltip content="Clear all active search and filter criteria">
          <button
            type="button"
            className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
            onClick={onReset}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </Tooltip>
      )}
    </div>
  );
}
