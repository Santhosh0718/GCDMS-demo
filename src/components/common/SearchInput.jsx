import { forwardRef } from 'react';
import { Search, X } from 'lucide-react';
import Tooltip from './Tooltip';

const SearchInput = forwardRef(function SearchInput(
  {
    value = '',
    onChange,
    onClear,
    onFocus,
    onBlur,
    onKeyDown,
    placeholder = 'Search...',
    ariaLabel = 'Search',
    size = 'md',
    shortcutHint,
    className = '',
  },
  ref,
) {
  const sizeClass = size === 'sm' ? 'gcdms-control--sm' : '';
  const hasValue = String(value).length > 0;

  return (
    <div className={`gcdms-search-wrap ${className}`}>
      <Search
        size={size === 'sm' ? 14 : 16}
        className="gcdms-search-wrap__icon"
        aria-hidden="true"
      />
      <input
        ref={ref}
        type="search"
        className={`form-control gcdms-control ${sizeClass} gcdms-search-wrap__input`}
        placeholder={placeholder}
        aria-label={ariaLabel}
        value={value}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        onChange={(e) => onChange?.(e.target.value)}
      />
      {hasValue ? (
        <Tooltip content="Clear search" placement="top">
          <button
            type="button"
            className="gcdms-search-wrap__clear"
            aria-label="Clear search"
            onClick={() => {
              onChange?.('');
              onClear?.();
            }}
          >
            <X size={13} />
          </button>
        </Tooltip>
      ) : shortcutHint ? (
        <span className="gcdms-search-kbd d-none d-xl-inline-block">
          {shortcutHint}
        </span>
      ) : null}
    </div>
  );
});

export default SearchInput;
