import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Clock,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Send,
  Truck,
  X,
} from 'lucide-react';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import AnimatedModal from '../components/common/AnimatedModal';
import FormField from '../components/common/FormField';
import Tooltip from '../components/common/Tooltip';
import { useToast } from '../context/toastStore';
import {
  INITIAL_ALLOCATIONS,
  INITIAL_DELIVERY_BOYS,
  INITIAL_STOCK_SKUS,
} from '../data/mockGcdmsData';

const QUICK_QTY_CHIPS = [10, 20, 40, 50, 100];

const INITIAL_GODOWNS = [
  'Main Depot Godown - Chinchwad',
  'North Sector Hub - Bhosari',
  'MIDC Commercial Store - Pimpri',
  'South Zone Sub-Depot - Katraj',
];

const INITIAL_CYLINDER_TYPES = INITIAL_STOCK_SKUS.map((sku) => sku.name);

const INITIAL_STOCK_BY_PAIR = {
  'Main Depot Godown - Chinchwad:::14.2 kg Domestic': 340,
  'Main Depot Godown - Chinchwad:::19 kg Commercial': 110,
  'Main Depot Godown - Chinchwad:::5 kg FTL Compact': 160,
  'Main Depot Godown - Chinchwad:::47.5 kg Industrial': 75,
  'North Sector Hub - Bhosari:::14.2 kg Domestic': 210,
  'North Sector Hub - Bhosari:::19 kg Commercial': 65,
  'North Sector Hub - Bhosari:::5 kg FTL Compact': 90,
  'North Sector Hub - Bhosari:::47.5 kg Industrial': 35,
  'MIDC Commercial Store - Pimpri:::14.2 kg Domestic': 95,
  'MIDC Commercial Store - Pimpri:::19 kg Commercial': 140,
  'MIDC Commercial Store - Pimpri:::5 kg FTL Compact': 40,
  'MIDC Commercial Store - Pimpri:::47.5 kg Industrial': 50,
  'South Zone Sub-Depot - Katraj:::14.2 kg Domestic': 180,
  'South Zone Sub-Depot - Katraj:::19 kg Commercial': 45,
  'South Zone Sub-Depot - Katraj:::5 kg FTL Compact': 70,
  'South Zone Sub-Depot - Katraj:::47.5 kg Industrial': 20,
};

function getStockKey(godown, cylinderType) {
  return `${godown}:::${cylinderType}`;
}

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeOptionText(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ');
}

function hasDuplicateOption(candidate, options) {
  const normalizedTarget = normalizeOptionText(candidate).toLowerCase();
  if (!normalizedTarget) return false;
  return options.some(
    (opt) => normalizeOptionText(opt).toLowerCase() === normalizedTarget,
  );
}

function formatCurrentDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatCurrentTime(date) {
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

function formatIsoDisplayDate(isoDate) {
  if (!isoDate) return '-';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

function SearchableOptionSelect({
  id,
  label,
  required = false,
  placeholder,
  options,
  value,
  onSelect,
  addNewLabel,
  onRequestAddNew,
  error,
  className = 'mb-0',
}) {
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftQuery, setDraftQuery] = useState('');
  const [showAllOnOpen, setShowAllOnOpen] = useState(true);
  const containerRef = useRef(null);
  const listboxId = useId();

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
        setIsEditing(false);
        setShowAllOnOpen(true);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const inputValue = isEditing ? draftQuery : value || '';
  const trimmedQuery = normalizeOptionText(inputValue);

  const filteredOptions = useMemo(() => {
    if (showAllOnOpen || !trimmedQuery) return options;
    const needle = trimmedQuery.toLowerCase();
    return options.filter((opt) =>
      normalizeOptionText(opt).toLowerCase().includes(needle),
    );
  }, [options, showAllOnOpen, trimmedQuery]);

  const exactMatchExists = useMemo(
    () => hasDuplicateOption(trimmedQuery, options),
    [trimmedQuery, options],
  );

  const handleChoose = (option) => {
    onSelect(option);
    setIsEditing(false);
    setDraftQuery('');
    setOpen(false);
    setShowAllOnOpen(true);
  };

  const handleClear = () => {
    onSelect('');
    setIsEditing(true);
    setDraftQuery('');
    setShowAllOnOpen(true);
    setOpen(true);
  };

  return (
    <FormField
      id={id}
      label={label}
      required={required}
      error={error}
      className={className}
    >
      <div className="position-relative" ref={containerRef}>
        <input
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listboxId}
          className={`form-control gcdms-control ${
            error ? 'is-invalid' : ''
          }`}
          style={{ paddingRight: '4.25rem' }}
          placeholder={placeholder}
          value={inputValue}
          onFocus={() => {
            setOpen(true);
            setIsEditing(true);
            setDraftQuery(value || '');
            setShowAllOnOpen(true);
          }}
          onChange={(e) => {
            const nextText = e.target.value;
            setIsEditing(true);
            setDraftQuery(nextText);
            setShowAllOnOpen(false);
            setOpen(true);
            const matched = options.find(
              (opt) =>
                normalizeOptionText(opt).toLowerCase() ===
                normalizeOptionText(nextText).toLowerCase(),
            );
            onSelect(matched || '');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              setIsEditing(false);
              setShowAllOnOpen(true);
            } else if (e.key === 'Enter' && open) {
              if (filteredOptions.length === 1 && !showAllOnOpen) {
                e.preventDefault();
                handleChoose(filteredOptions[0]);
              }
            }
          }}
        />

        <div
          className="position-absolute top-50 translate-middle-y d-inline-flex align-items-center gap-1"
          style={{ right: '0.5rem' }}
        >
          {inputValue && (
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-secondary"
              aria-label={`Clear ${label}`}
              onClick={handleClear}
              style={{ width: 22, height: 22, lineHeight: 1 }}
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className="btn btn-link btn-sm p-0 text-secondary"
            aria-label={`Toggle ${label} options`}
            onClick={() => {
              const nextOpen = !open;
              setOpen(nextOpen);
              setIsEditing(nextOpen);
              if (nextOpen) {
                setDraftQuery(value || '');
              }
              setShowAllOnOpen(true);
            }}
            style={{ width: 22, height: 22, lineHeight: 1 }}
          >
            <ChevronDown size={15} aria-hidden="true" />
          </button>
        </div>

        {open && (
          <div
            id={listboxId}
            role="listbox"
            className="gcdms-topbar__search-results"
            style={{ maxHeight: 210, overflowY: 'auto' }}
          >
            {filteredOptions.map((option) => {
              const isSelected = option === value;
              return (
                <button
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`dropdown-item rounded-2 py-2 px-2 small text-start d-flex align-items-center justify-content-between ${
                    isSelected ? 'fw-bold' : ''
                  }`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--gcdms-primary-soft)',
                          color: 'var(--gcdms-primary)',
                        }
                      : undefined
                  }
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleChoose(option)}
                >
                  <span className="text-truncate">{option}</span>
                  {isSelected && (
                    <span
                      className="gcdms-badge gcdms-badge--primary ms-2"
                      style={{ fontSize: '0.68rem' }}
                    >
                      Selected
                    </span>
                  )}
                </button>
              );
            })}

            {trimmedQuery && !exactMatchExists && (
              <button
                type="button"
                className="dropdown-item rounded-2 py-2 px-2 small text-start fw-semibold d-flex align-items-center gap-2 mt-1 border-top"
                style={{ color: 'var(--gcdms-primary)' }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setOpen(false);
                  setIsEditing(false);
                  onRequestAddNew(trimmedQuery);
                }}
              >
                <Plus size={14} aria-hidden="true" />
                <span>
                  {addNewLabel}: &ldquo;{trimmedQuery}&rdquo;
                </span>
              </button>
            )}

            {filteredOptions.length === 0 && (!trimmedQuery || exactMatchExists) && (
              <div className="px-2 py-2 small text-secondary">
                No matching {label.toLowerCase()} found.
              </div>
            )}
          </div>
        )}
      </div>
    </FormField>
  );
}

export default function DailyAllocationPage() {
  const { showToast } = useToast();
  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const [now, setNow] = useState(() => new Date());
  const [godowns, setGodowns] = useState(INITIAL_GODOWNS);
  const [cylinderTypes, setCylinderTypes] = useState(INITIAL_CYLINDER_TYPES);
  const [stockByPair, setStockByPair] = useState(INITIAL_STOCK_BY_PAIR);

  const [allocations, setAllocations] = useState(() =>
    INITIAL_ALLOCATIONS.slice(0, 4).map((item, idx) => ({
      id: item.id,
      deliveryBoyId: item.deliveryBoyId,
      deliveryBoy: item.deliveryBoy,
      vehicleNo: item.vehicleNo,
      godown: INITIAL_GODOWNS[idx % INITIAL_GODOWNS.length],
      cylinderType: item.sku,
      quantity: item.issuedFull,
      allocationDate: todayIso,
      status: 'allocated',
    })),
  );

  // Active delivery boys only with name & vehicle number
  const activeDeliveryBoys = useMemo(
    () => INITIAL_DELIVERY_BOYS.filter((d) => d.status === 'on_duty'),
    [],
  );

  const [allocateModalOpen, setAllocateModalOpen] = useState(false);
  const [allocationDate, setAllocationDate] = useState(todayIso);
  const [selectedBoyId, setSelectedBoyId] = useState(
    activeDeliveryBoys[0]?.id || '',
  );
  const [selectedGodown, setSelectedGodown] = useState(INITIAL_GODOWNS[0]);
  const [selectedCylinderType, setSelectedCylinderType] = useState(
    INITIAL_CYLINDER_TYPES[0] || '',
  );
  const [quantityInput, setQuantityInput] = useState('20');
  const [errors, setErrors] = useState({});

  // Quick-add modal states (Godown & Cylinder Type)
  const [addGodownOpen, setAddGodownOpen] = useState(false);
  const [newGodownName, setNewGodownName] = useState('');
  const [newGodownError, setNewGodownError] = useState('');

  const [addTypeOpen, setAddTypeOpen] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeError, setNewTypeError] = useState('');

  // In-form Godown Stock Add / Update Modal
  const [addStockOpen, setAddStockOpen] = useState(false);
  const [addStockQty, setAddStockQty] = useState('');
  const [addStockError, setAddStockError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const selectedBoy = useMemo(
    () => activeDeliveryBoys.find((d) => d.id === selectedBoyId) || null,
    [activeDeliveryBoys, selectedBoyId],
  );

  const vehicleNumber = selectedBoy?.vehicleNo || '';

  const hasValidGodown = Boolean(
    selectedGodown && godowns.includes(selectedGodown),
  );
  const hasValidType = Boolean(
    selectedCylinderType && cylinderTypes.includes(selectedCylinderType),
  );
  const hasSelectedPair = hasValidGodown && hasValidType;

  const currentPairStock = useMemo(() => {
    if (!hasSelectedPair) return 0;
    return stockByPair[getStockKey(selectedGodown, selectedCylinderType)] ?? 0;
  }, [hasSelectedPair, stockByPair, selectedGodown, selectedCylinderType]);

  const parsedQty = useMemo(() => {
    if (!/^\d+$/.test(quantityInput)) return 0;
    return Number(quantityInput);
  }, [quantityInput]);

  const isZeroStock = hasSelectedPair && currentPairStock <= 0;
  const exceedsStock = hasSelectedPair && parsedQty > currentPairStock;
  const remainingAfterAllocation = hasSelectedPair
    ? Math.max(0, currentPairStock - parsedQty)
    : 0;

  const totalAllocatedToday = useMemo(
    () => allocations.reduce((sum, item) => sum + item.quantity, 0),
    [allocations],
  );

  const hasChildModalOpen = addGodownOpen || addTypeOpen || addStockOpen;

  const handleOpenAllocateModal = () => {
    setAllocationDate(todayIso);
    setSelectedBoyId(activeDeliveryBoys[0]?.id || '');
    setSelectedGodown(godowns[0] || '');
    setSelectedCylinderType(cylinderTypes[0] || '');
    setQuantityInput('20');
    setErrors({});
    setAllocateModalOpen(true);
  };

  const handleCloseAllocateModal = () => {
    if (hasChildModalOpen) return;
    setAllocateModalOpen(false);
    setErrors({});
  };

  const handleResetForm = () => {
    setAllocationDate(todayIso);
    setSelectedBoyId('');
    setSelectedGodown('');
    setSelectedCylinderType('');
    setQuantityInput('');
    setErrors({});
  };

  const handleStepQuantity = (delta) => {
    const next = Math.max(1, parsedQty + delta);
    setQuantityInput(String(next));
    if (hasSelectedPair && currentPairStock <= 0) {
      setErrors((prev) => ({
        ...prev,
        quantity: `Available stock is 0 for ${selectedGodown} (${selectedCylinderType}). Click Add / Update Stock first.`,
      }));
    } else if (hasSelectedPair && next > currentPairStock) {
      setErrors((prev) => ({
        ...prev,
        quantity: `Requested quantity (${next}) exceeds available stock (${currentPairStock}) for ${selectedGodown}.`,
      }));
    } else {
      setErrors((prev) => ({ ...prev, quantity: '' }));
    }
  };

  const handleQuantityChange = (rawValue) => {
    if (rawValue === '') {
      setQuantityInput('');
      setErrors((prev) => ({
        ...prev,
        quantity: 'Allocation Quantity must be a positive whole number.',
      }));
      return;
    }

    const digitsOnly = rawValue.replace(/\D/g, '');
    if (!digitsOnly) {
      setQuantityInput('');
      setErrors((prev) => ({
        ...prev,
        quantity: 'Allocation Quantity must be a positive whole number.',
      }));
      return;
    }

    const cleanInt = parseInt(digitsOnly, 10);
    if (!Number.isInteger(cleanInt) || cleanInt <= 0) {
      setQuantityInput('');
      setErrors((prev) => ({
        ...prev,
        quantity:
          'Allocation Quantity must be a positive whole number greater than 0.',
      }));
      return;
    }

    setQuantityInput(String(cleanInt));
    if (hasSelectedPair && currentPairStock <= 0) {
      setErrors((prev) => ({
        ...prev,
        quantity: `Available stock is 0 for ${selectedGodown} (${selectedCylinderType}). Click Add / Update Stock first.`,
      }));
    } else if (hasSelectedPair && cleanInt > currentPairStock) {
      setErrors((prev) => ({
        ...prev,
        quantity: `Requested quantity (${cleanInt}) exceeds available stock (${currentPairStock}) for ${selectedGodown}.`,
      }));
    } else {
      setErrors((prev) => ({ ...prev, quantity: '' }));
    }
  };

  const handleOpenAddGodown = (initialText = '') => {
    setNewGodownName(normalizeOptionText(initialText));
    setNewGodownError('');
    setAddGodownOpen(true);
  };

  const handleSaveNewGodown = (event) => {
    event.preventDefault();
    const cleaned = normalizeOptionText(newGodownName);
    if (!cleaned) {
      setNewGodownError('Godown Name is required.');
      return;
    }
    if (hasDuplicateOption(cleaned, godowns)) {
      setNewGodownError(
        'A godown with this name already exists (duplicates are not allowed).',
      );
      return;
    }

    setGodowns((prev) => [...prev, cleaned]);
    setSelectedGodown(cleaned);
    setErrors((prev) => ({ ...prev, godown: '', quantity: '' }));
    setAddGodownOpen(false);
    showToast({
      type: 'success',
      title: 'Godown Added',
      message: `"${cleaned}" added to godown options and selected.`,
    });
  };

  const handleOpenAddType = (initialText = '') => {
    setNewTypeName(normalizeOptionText(initialText));
    setNewTypeError('');
    setAddTypeOpen(true);
  };

  const handleSaveNewType = (event) => {
    event.preventDefault();
    const cleaned = normalizeOptionText(newTypeName);
    if (!cleaned) {
      setNewTypeError('Cylinder Type Name is required.');
      return;
    }
    if (hasDuplicateOption(cleaned, cylinderTypes)) {
      setNewTypeError(
        'A cylinder type with this name already exists (duplicates are not allowed).',
      );
      return;
    }

    setCylinderTypes((prev) => [...prev, cleaned]);
    setSelectedCylinderType(cleaned);
    setErrors((prev) => ({ ...prev, cylinderType: '', quantity: '' }));
    setAddTypeOpen(false);
    showToast({
      type: 'success',
      title: 'Cylinder Type Added',
      message: `"${cleaned}" added to cylinder type options and selected.`,
    });
  };

  const handleOpenAddStock = () => {
    if (!hasSelectedPair) return;
    setAddStockQty('');
    setAddStockError('');
    setAddStockOpen(true);
  };

  const handleSaveAddStock = (event) => {
    event.preventDefault();
    if (!hasSelectedPair) return;

    const raw = String(addStockQty || '').trim();
    if (!/^\d+$/.test(raw)) {
      setAddStockError(
        'Add Stock Quantity must be a positive whole number greater than 0.',
      );
      return;
    }

    const addAmount = parseInt(raw, 10);
    if (!Number.isInteger(addAmount) || addAmount <= 0) {
      setAddStockError(
        'Add Stock Quantity must be a positive whole number greater than 0.',
      );
      return;
    }

    const key = getStockKey(selectedGodown, selectedCylinderType);
    const updatedStock = (stockByPair[key] ?? 0) + addAmount;
    setStockByPair((prev) => ({
      ...prev,
      [key]: updatedStock,
    }));

    if (parsedQty > 0 && parsedQty <= updatedStock) {
      setErrors((prev) => ({ ...prev, quantity: '' }));
    }

    setAddStockOpen(false);
    showToast({
      type: 'success',
      title: 'Stock Updated',
      message: `Added ${addAmount} × ${selectedCylinderType} to ${selectedGodown}. Available stock is now ${updatedStock}.`,
    });
  };

  const handleAllocate = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!allocationDate) {
      nextErrors.allocationDate = 'Allocation Date is required.';
    }
    if (!selectedBoy) {
      nextErrors.deliveryBoyId = 'Please select an active delivery boy.';
    }
    if (!hasValidGodown) {
      nextErrors.godown = 'Please select or add a valid Godown.';
    }
    if (!hasValidType) {
      nextErrors.cylinderType =
        'Please select or add a valid Cylinder Type.';
    }
    if (!/^\d+$/.test(quantityInput) || parsedQty <= 0) {
      nextErrors.quantity =
        'Allocation Quantity must be a positive whole number greater than 0.';
    } else if (hasSelectedPair && currentPairStock <= 0) {
      nextErrors.quantity = `Cannot allocate when available stock is 0 for ${selectedGodown} (${selectedCylinderType}).`;
    } else if (hasSelectedPair && parsedQty > currentPairStock) {
      nextErrors.quantity = `Cannot allocate ${parsedQty} cylinders. Only ${currentPairStock} available in ${selectedGodown} for ${selectedCylinderType}.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !selectedBoy) {
      showToast({
        type: 'error',
        title: 'Allocation Validation Error',
        message:
          nextErrors.quantity ||
          'Please complete all mandatory allocation fields cleanly.',
      });
      return;
    }

    const pairKey = getStockKey(selectedGodown, selectedCylinderType);
    const updatedPairStock = Math.max(0, currentPairStock - parsedQty);

    const newAllocation = {
      id: `AL-${2050 + allocations.length}`,
      deliveryBoyId: selectedBoy.id,
      deliveryBoy: selectedBoy.name,
      vehicleNo: selectedBoy.vehicleNo,
      godown: selectedGodown,
      cylinderType: selectedCylinderType,
      quantity: parsedQty,
      allocationDate,
      status: 'allocated',
    };

    setAllocations((prev) => [newAllocation, ...prev]);
    setStockByPair((prev) => ({
      ...prev,
      [pairKey]: updatedPairStock,
    }));
    setErrors({});
    setAllocateModalOpen(false);

    showToast({
      type: 'success',
      title: 'Allocation Confirmed',
      message: `Allocated ${parsedQty} × ${selectedCylinderType} from ${selectedGodown} to ${selectedBoy.name} (${selectedBoy.vehicleNo}).`,
    });
  };

  // Today's Allocations grid columns
  const allocationColumns = useMemo(
    () => [
      {
        key: 'deliveryBoy',
        label: 'Delivery Boy',
        sortable: true,
        minWidth: '165px',
        render: (val) => (
          <span className="fw-semibold" style={{ color: 'var(--gcdms-ink)' }}>
            {val}
          </span>
        ),
      },
      {
        key: 'vehicleNo',
        label: 'Vehicle Number',
        sortable: true,
        minWidth: '145px',
        render: (val) => (
          <span className="font-mono-code fw-semibold">{val}</span>
        ),
      },
      {
        key: 'godown',
        label: 'Godown',
        sortable: true,
        ellipsis: true,
        maxWidth: '230px',
        minWidth: '190px',
      },
      {
        key: 'cylinderType',
        label: 'Cylinder Type',
        sortable: true,
        minWidth: '155px',
      },
      {
        key: 'quantity',
        label: 'Quantity',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '100px',
        render: (val) => <span className="fw-bold">{val}</span>,
      },
      {
        key: 'allocationDate',
        label: 'Allocation Date',
        sortable: true,
        minWidth: '135px',
        render: (val) => (
          <span className="tabular-nums text-secondary">
            {formatIsoDisplayDate(val)}
          </span>
        ),
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        minWidth: '120px',
        render: (val) => <StatusBadge status={val} />,
      },
    ],
    [],
  );

  const resolvedQuantityError =
    errors.quantity ||
    (isZeroStock
      ? `No stock available for ${selectedGodown} (${selectedCylinderType}). Click Add / Update Stock.`
      : exceedsStock
        ? `Allocation Quantity (${parsedQty}) exceeds available stock (${currentPairStock}) for ${selectedGodown} (${selectedCylinderType}).`
        : '');

  return (
    <>
      <ModernPageHeader
        title="Today Cylinder Allocation"
        subtitle="Allocate full cylinders from godown stock to active delivery boys for today's route."
      />

      {/* Current Date & Time LIVE Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6">
          <div className="gcdms-card p-3 h-100 d-flex align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3 min-w-0">
              <span
                className="gcdms-kpi-card__icon"
                style={{
                  backgroundColor: 'var(--gcdms-primary-soft)',
                  color: 'var(--gcdms-primary)',
                }}
                aria-hidden="true"
              >
                <Calendar size={17} />
              </span>
              <div className="min-w-0">
                <div className="gcdms-kpi-card__label">Current Date</div>
                <div className="fw-bold fs-6 text-truncate mt-1">
                  {formatCurrentDate(now)}
                </div>
              </div>
            </div>
            <span className="gcdms-badge gcdms-badge--lime">
              <span className="gcdms-badge__dot" aria-hidden="true" />
              <span>LIVE</span>
            </span>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="gcdms-card p-3 h-100 d-flex align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3 min-w-0">
              <span
                className="gcdms-kpi-card__icon"
                style={{
                  backgroundColor: 'var(--gcdms-info-soft)',
                  color: 'var(--gcdms-info-ink)',
                }}
                aria-hidden="true"
              >
                <Clock size={17} />
              </span>
              <div className="min-w-0">
                <div className="gcdms-kpi-card__label">Current Time</div>
                <div className="fw-bold fs-6 tabular-nums mt-1">
                  {formatCurrentTime(now)}
                </div>
              </div>
            </div>
            <span className="gcdms-badge gcdms-badge--success">
              <span className="gcdms-badge__dot" aria-hidden="true" />
              <span>LIVE</span>
            </span>
          </div>
        </div>
      </div>

      {/* Prominent "+ Allocate Cylinders" Action above Full-Width Grid */}
      <div className="d-flex justify-content-end mb-3">
        <button
          type="button"
          className="btn btn-primary gcdms-btn"
          onClick={handleOpenAllocateModal}
        >
          <Plus size={15} aria-hidden="true" />
          <span>Allocate Cylinders</span>
        </button>
      </div>

      {/* Full-Width Today's Allocations Grid */}
      <InteractiveDataTable
        title="Today's Allocations"
        subtitle="Allocated cylinders per delivery boy, godown, cylinder type, and date."
        columns={allocationColumns}
        data={allocations}
        searchable
        searchPlaceholder="Search delivery boy, vehicle, godown, or type..."
        searchKeys={[
          'deliveryBoy',
          'vehicleNo',
          'godown',
          'cylinderType',
          'allocationDate',
        ]}
        pageSize={8}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: "Today's Allocations Synced",
            message: `${allocations.length} allocations loaded.`,
          })
        }
        footer={
          <div className="d-flex flex-wrap align-items-center gap-3">
            <span className="gcdms-badge gcdms-badge--primary tabular-nums">
              Allocations: {allocations.length}
            </span>
            <span className="gcdms-badge gcdms-badge--lime tabular-nums">
              Total Quantity: {totalAllocatedToday.toLocaleString()} cylinders
            </span>
          </div>
        }
      />

      {/* Allocate Cylinders Popup Modal */}
      <AnimatedModal
        open={allocateModalOpen}
        onClose={handleCloseAllocateModal}
        title="Allocate Cylinders"
        subtitle="Select allocation date, delivery boy, godown, cylinder type, and quantity."
        size="lg"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm me-auto"
              onClick={handleResetForm}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setAllocateModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="allocate-cylinders-modal-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
              disabled={isZeroStock || exceedsStock}
            >
              <Send size={14} aria-hidden="true" />
              <span>Allocate</span>
            </button>
          </>
        }
      >
        <form
          id="allocate-cylinders-modal-form"
          onSubmit={handleAllocate}
          noValidate
        >
          <div className="row g-3">
            {/* 1. Allocation Date */}
            <div className="col-12 col-md-6">
              <FormField
                id="alloc-date"
                label="Allocation Date"
                required
                error={errors.allocationDate}
                className="mb-0"
              >
                <input
                  id="alloc-date"
                  type="date"
                  className={`form-control gcdms-control ${
                    errors.allocationDate ? 'is-invalid' : ''
                  }`}
                  value={allocationDate}
                  onChange={(e) => {
                    setAllocationDate(e.target.value);
                    if (errors.allocationDate) {
                      setErrors((prev) => ({ ...prev, allocationDate: '' }));
                    }
                  }}
                />
              </FormField>
            </div>

            {/* 2. Delivery Boy */}
            <div className="col-12 col-md-6">
              <FormField
                id="alloc-delivery-boy"
                label="Delivery Boy"
                required
                error={errors.deliveryBoyId}
                className="mb-0"
              >
                <select
                  id="alloc-delivery-boy"
                  className={`form-select gcdms-control ${
                    errors.deliveryBoyId ? 'is-invalid' : ''
                  }`}
                  value={selectedBoyId}
                  onChange={(e) => {
                    setSelectedBoyId(e.target.value);
                    if (errors.deliveryBoyId) {
                      setErrors((prev) => ({
                        ...prev,
                        deliveryBoyId: '',
                      }));
                    }
                  }}
                >
                  <option value="">-- Select Delivery Boy --</option>
                  {activeDeliveryBoys.map((boy) => (
                    <option key={boy.id} value={boy.id}>
                      {boy.name} ({boy.vehicleNo})
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            {/* 3. Vehicle Number */}
            <div className="col-12 col-md-6">
              <FormField
                id="alloc-vehicle-no"
                label="Vehicle Number"
                className="mb-0"
              >
                <div className="input-group">
                  <span className="input-group-text">
                    <Truck size={15} aria-hidden="true" />
                  </span>
                  <input
                    id="alloc-vehicle-no"
                    type="text"
                    readOnly
                    className="form-control gcdms-control font-mono-code"
                    placeholder="Auto-filled from Delivery Boy"
                    value={vehicleNumber}
                  />
                </div>
              </FormField>
            </div>

            {/* 4. Godown */}
            <div className="col-12 col-md-6">
              <SearchableOptionSelect
                id="alloc-godown"
                label="Godown"
                required
                placeholder="Type to search or add godown..."
                options={godowns}
                value={selectedGodown}
                onSelect={(val) => {
                  setSelectedGodown(val);
                  if (errors.godown || errors.quantity) {
                    setErrors((prev) => ({
                      ...prev,
                      godown: '',
                      quantity: '',
                    }));
                  }
                }}
                addNewLabel="Add New Godown"
                onRequestAddNew={handleOpenAddGodown}
                error={errors.godown}
              />
            </div>

            {/* 5. Cylinder Type */}
            <div className="col-12 col-md-6">
              <SearchableOptionSelect
                id="alloc-cylinder-type"
                label="Cylinder Type"
                required
                placeholder="Type to search or add cylinder type..."
                options={cylinderTypes}
                value={selectedCylinderType}
                onSelect={(val) => {
                  setSelectedCylinderType(val);
                  if (errors.cylinderType || errors.quantity) {
                    setErrors((prev) => ({
                      ...prev,
                      cylinderType: '',
                      quantity: '',
                    }));
                  }
                }}
                addNewLabel="Add New Cylinder Type"
                onRequestAddNew={handleOpenAddType}
                error={errors.cylinderType}
              />
            </div>

            {/* 6. Available Godown Stock & 7. Add / Update Stock */}
            <div className="col-12 col-md-6">
              <div
                className="p-2 rounded-3 h-100 d-flex flex-column justify-content-center"
                style={{
                  backgroundColor: isZeroStock
                    ? 'var(--gcdms-warning-soft)'
                    : 'var(--gcdms-surface-subtle)',
                  border: `1px solid ${
                    isZeroStock
                      ? 'var(--gcdms-warning)'
                      : 'var(--gcdms-border)'
                  }`,
                }}
              >
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <div className="min-w-0">
                    <div className="gcdms-form-label mb-1">
                      Available Godown Stock
                    </div>
                    {hasSelectedPair ? (
                      <>
                        <div className="fw-bold small tabular-nums d-flex align-items-center gap-1">
                          <Package
                            size={14}
                            style={{ color: 'var(--gcdms-primary)' }}
                            aria-hidden="true"
                          />
                          <span>
                            {currentPairStock.toLocaleString()} cylinders
                          </span>
                        </div>
                        <div
                          className="text-truncate"
                          style={{
                            fontSize: 'var(--gcdms-text-xs)',
                            color: 'var(--gcdms-ink-secondary)',
                          }}
                        >
                          {selectedGodown} · {selectedCylinderType}
                        </div>
                      </>
                    ) : (
                      <div
                        className="small"
                        style={{ color: 'var(--gcdms-ink-secondary)' }}
                      >
                        Select Godown &amp; Cylinder Type.
                      </div>
                    )}
                  </div>

                  {hasSelectedPair && (
                    <button
                      type="button"
                      className="btn btn-accent-lime gcdms-btn gcdms-btn--sm flex-shrink-0"
                      onClick={handleOpenAddStock}
                    >
                      <Plus size={13} aria-hidden="true" />
                      <span>Add / Update Stock</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 8. Allocation Quantity */}
            <div className="col-12 col-md-6">
              <FormField
                id="alloc-cylinders-qty"
                label="Allocation Quantity"
                required
                error={resolvedQuantityError}
                className="mb-0"
              >
                <div className="d-flex align-items-center gap-2 mb-2">
                  <Tooltip content="Decrease by 1 cylinder">
                    <button
                      type="button"
                      className="btn btn-outline-secondary gcdms-btn gcdms-btn--icon"
                      style={{ width: 34, height: 34 }}
                      aria-label="Decrease cylinder quantity"
                      disabled={parsedQty <= 1}
                      onClick={() => handleStepQuantity(-1)}
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                  </Tooltip>

                  <input
                    id="alloc-cylinders-qty"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className={`form-control gcdms-control text-center fw-bold tabular-nums ${
                      resolvedQuantityError ? 'is-invalid' : ''
                    }`}
                    placeholder="Positive whole number"
                    value={quantityInput}
                    onKeyDown={(e) => {
                      if (['.', '-', '+', 'e', 'E'].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                  />

                  <Tooltip content="Increase by 1 cylinder">
                    <button
                      type="button"
                      className="btn btn-outline-secondary gcdms-btn gcdms-btn--icon"
                      style={{ width: 34, height: 34 }}
                      aria-label="Increase cylinder quantity"
                      disabled={
                        hasSelectedPair && parsedQty >= currentPairStock
                      }
                      onClick={() => handleStepQuantity(1)}
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </Tooltip>
                </div>

                {/* Quick Selection Chips: +10, +20, +40, +50, +100 */}
                <div
                  className="d-flex flex-wrap align-items-center gap-1"
                  role="group"
                  aria-label="Quick quantity chips"
                >
                  {QUICK_QTY_CHIPS.map((step) => (
                    <Tooltip
                      key={step}
                      content={`Add ${step} cylinders to quantity`}
                    >
                      <button
                        type="button"
                        className="btn btn-outline-primary gcdms-btn gcdms-btn--sm tabular-nums"
                        onClick={() => handleStepQuantity(step)}
                      >
                        +{step}
                      </button>
                    </Tooltip>
                  ))}
                </div>
              </FormField>
            </div>

            {/* 9. Remaining Stock After Allocation */}
            <div className="col-12 col-md-6">
              <div
                className="p-3 rounded-3 h-100 d-flex flex-column justify-content-center"
                style={{
                  backgroundColor: exceedsStock
                    ? 'var(--gcdms-danger-soft)'
                    : 'var(--gcdms-surface-subtle)',
                  border: `1px solid ${
                    exceedsStock
                      ? 'var(--gcdms-danger)'
                      : 'var(--gcdms-border)'
                  }`,
                }}
              >
                <div className="d-flex justify-content-between align-items-center small mb-1">
                  <span style={{ color: 'var(--gcdms-ink-secondary)' }}>
                    Available Godown Stock:
                  </span>
                  <span className="fw-bold tabular-nums">
                    {hasSelectedPair
                      ? `${currentPairStock.toLocaleString()} cylinders`
                      : '—'}
                  </span>
                </div>
                <div className="d-flex justify-content-between align-items-center small mb-1">
                  <span style={{ color: 'var(--gcdms-ink-secondary)' }}>
                    Allocation Quantity:
                  </span>
                  <span className="fw-bold tabular-nums">
                    {parsedQty.toLocaleString()} cylinders
                  </span>
                </div>
                <div className="d-flex justify-content-between align-items-center small pt-1 border-top">
                  <span style={{ color: 'var(--gcdms-ink-secondary)' }}>
                    Remaining Stock After Allocation:
                  </span>
                  <span
                    className="fw-bold tabular-nums"
                    style={{
                      color: exceedsStock
                        ? 'var(--gcdms-danger-ink)'
                        : 'var(--gcdms-success-ink)',
                    }}
                  >
                    {!hasSelectedPair
                      ? '—'
                      : exceedsStock
                        ? `Exceeds by ${(parsedQty - currentPairStock).toLocaleString()}`
                        : `${remainingAfterAllocation.toLocaleString()} cylinders`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </AnimatedModal>

      {/* Add / Update Stock Modal */}
      <AnimatedModal
        open={addStockOpen}
        onClose={() => setAddStockOpen(false)}
        title="Add / Update Stock"
        subtitle="Add incoming cylinders to the selected Godown and Cylinder Type."
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setAddStockOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-pair-stock-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
            >
              Save
            </button>
          </>
        }
      >
        <form id="add-pair-stock-form" onSubmit={handleSaveAddStock} noValidate>
          <div className="row g-3">
            <div className="col-12">
              <FormField
                id="stk-modal-godown"
                label="Godown Name"
                className="mb-0"
              >
                <input
                  id="stk-modal-godown"
                  type="text"
                  readOnly
                  className="form-control gcdms-control"
                  value={selectedGodown}
                />
              </FormField>
            </div>
            <div className="col-12">
              <FormField
                id="stk-modal-type"
                label="Cylinder Type"
                className="mb-0"
              >
                <input
                  id="stk-modal-type"
                  type="text"
                  readOnly
                  className="form-control gcdms-control"
                  value={selectedCylinderType}
                />
              </FormField>
            </div>
            <div className="col-12">
              <FormField
                id="stk-modal-current"
                label="Current Available Stock"
                className="mb-0"
              >
                <input
                  id="stk-modal-current"
                  type="text"
                  readOnly
                  className="form-control gcdms-control fw-bold tabular-nums"
                  value={`${currentPairStock.toLocaleString()} cylinders`}
                />
              </FormField>
            </div>
            <div className="col-12">
              <FormField
                id="stk-modal-add-qty"
                label="Add Stock Quantity"
                required
                error={addStockError}
                className="mb-0"
              >
                <input
                  id="stk-modal-add-qty"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoFocus
                  className={`form-control gcdms-control fw-bold tabular-nums ${
                    addStockError ? 'is-invalid' : ''
                  }`}
                  placeholder="Enter positive whole number"
                  value={addStockQty}
                  onKeyDown={(e) => {
                    if (['.', '-', '+', 'e', 'E'].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    setAddStockQty(digits);
                    if (addStockError) setAddStockError('');
                  }}
                />
              </FormField>
            </div>
          </div>
        </form>
      </AnimatedModal>

      {/* Add New Godown Modal */}
      <AnimatedModal
        open={addGodownOpen}
        onClose={() => setAddGodownOpen(false)}
        title="Add New Godown"
        subtitle="Create a new godown entry for local allocation selection."
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setAddGodownOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-godown-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
            >
              Save
            </button>
          </>
        }
      >
        <form id="add-godown-form" onSubmit={handleSaveNewGodown} noValidate>
          <FormField
            id="new-godown-name"
            label="Godown Name"
            required
            error={newGodownError}
            className="mb-0"
          >
            <input
              id="new-godown-name"
              type="text"
              autoFocus
              className={`form-control gcdms-control ${
                newGodownError ? 'is-invalid' : ''
              }`}
              placeholder="e.g. East Sector Depot"
              value={newGodownName}
              onChange={(e) => {
                setNewGodownName(e.target.value);
                if (newGodownError) setNewGodownError('');
              }}
            />
          </FormField>
        </form>
      </AnimatedModal>

      {/* Add New Cylinder Type Modal */}
      <AnimatedModal
        open={addTypeOpen}
        onClose={() => setAddTypeOpen(false)}
        title="Add New Cylinder Type"
        subtitle="Create a new cylinder type entry for local allocation selection."
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setAddTypeOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-cylinder-type-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
            >
              Save
            </button>
          </>
        }
      >
        <form
          id="add-cylinder-type-form"
          onSubmit={handleSaveNewType}
          noValidate
        >
          <FormField
            id="new-cylinder-type-name"
            label="Cylinder Type Name"
            required
            error={newTypeError}
            className="mb-0"
          >
            <input
              id="new-cylinder-type-name"
              type="text"
              autoFocus
              className={`form-control gcdms-control ${
                newTypeError ? 'is-invalid' : ''
              }`}
              placeholder="e.g. Composite Domestic"
              value={newTypeName}
              onChange={(e) => {
                setNewTypeName(e.target.value);
                if (newTypeError) setNewTypeError('');
              }}
            />
          </FormField>
        </form>
      </AnimatedModal>
    </>
  );
}
