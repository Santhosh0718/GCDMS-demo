import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  MapPin,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import Tooltip from '../components/common/Tooltip';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import AnimatedKpiCard from '../components/common/AnimatedKpiCard';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import DetailDrawer from '../components/common/DetailDrawer';
import AnimatedModal from '../components/common/AnimatedModal';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import FormField from '../components/common/FormField';
import { useToast } from '../context/toastStore';
import { INITIAL_DELIVERY_BOYS } from '../data/mockGcdmsData';

const STATUS_TABS = [
  { key: 'all', label: 'All Staff' },
  { key: 'on_duty', label: 'On Duty' },
  { key: 'off_duty', label: 'Off Duty' },
];

const EMPTY_FORM = {
  name: '',
  phone: '',
  zone: '',
  vehicleNo: '',
  vehicleType: 'Light Pickup',
  status: 'on_duty',
};

export default function DeliveryBoysPage() {
  const { showToast } = useToast();
  const [drivers, setDrivers] = useState(INITIAL_DELIVERY_BOYS);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const counts = useMemo(() => {
    const onDuty = drivers.filter((d) => d.status === 'on_duty').length;
    const offDuty = drivers.filter((d) => d.status === 'off_duty').length;
    const todayDelivered = drivers.reduce((s, d) => s + d.todayDelivered, 0);
    return {
      all: drivers.length,
      on_duty: onDuty,
      off_duty: offDuty,
      todayDelivered,
    };
  }, [drivers]);

  const filteredDrivers = useMemo(() => {
    if (statusFilter === 'all') return drivers;
    return drivers.filter((d) => d.status === statusFilter);
  }, [drivers, statusFilter]);

  const openCreateModal = () => {
    setEditingDriver(null);
    setFormValues(EMPTY_FORM);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (driver) => {
    setEditingDriver(driver);
    setFormValues({
      name: driver.name,
      phone: driver.phone,
      zone: driver.zone,
      vehicleNo: driver.vehicleNo,
      vehicleType: driver.vehicleType,
      status: driver.status,
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!formValues.name.trim()) {
      nextErrors.name = 'Full name is required.';
    }
    if (!/^[+\d\s-]{8,18}$/.test(formValues.phone.trim())) {
      nextErrors.phone = 'Enter a valid contact phone number.';
    }
    if (!formValues.zone.trim()) {
      nextErrors.zone = 'Assigned delivery zone is required.';
    }
    if (!formValues.vehicleNo.trim()) {
      nextErrors.vehicleNo = 'Vehicle registration number is required.';
    }
    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveDriver = (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    if (editingDriver) {
      setDrivers((prev) =>
        prev.map((d) =>
          d.id === editingDriver.id ? { ...d, ...formValues } : d,
        ),
      );
      if (selectedDriver?.id === editingDriver.id) {
        setSelectedDriver((prev) => (prev ? { ...prev, ...formValues } : prev));
      }
      showToast({
        type: 'success',
        title: 'Delivery Boy Updated',
        message: `${formValues.name} details have been saved.`,
      });
    } else {
      const nextId = `DB-${100 + drivers.length + 1}`;
      const created = {
        id: nextId,
        ...formValues,
        todayDelivered: 0,
        rating: '4.8',
        joinedDate: '2026-12-02',
      };
      setDrivers((prev) => [created, ...prev]);
      showToast({
        type: 'success',
        title: 'Delivery Boy Added',
        message: `${formValues.name} (${nextId}) assigned to ${formValues.zone}.`,
      });
    }
    setFormOpen(false);
  };

  const handleToggleDuty = (driver) => {
    const nextStatus = driver.status === 'on_duty' ? 'off_duty' : 'on_duty';
    setDrivers((prev) =>
      prev.map((d) => (d.id === driver.id ? { ...d, status: nextStatus } : d)),
    );
    if (selectedDriver?.id === driver.id) {
      setSelectedDriver((prev) =>
        prev ? { ...prev, status: nextStatus } : prev,
      );
    }
    showToast({
      type: 'info',
      title: 'Duty Status Updated',
      message: `${driver.name} is now marked ${
        nextStatus === 'on_duty' ? 'On Duty' : 'Off Duty'
      }.`,
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setDrivers((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    if (selectedDriver?.id === deleteTarget.id) {
      setSelectedDriver(null);
    }
    showToast({
      type: 'warning',
      title: 'Personnel Removed',
      message: `${deleteTarget.name} (${deleteTarget.id}) was removed from active roster.`,
    });
    setDeleteTarget(null);
  };

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Staff ID',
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
        key: 'name',
        label: 'Delivery Boy',
        sortable: true,
        minWidth: '185px',
        render: (val, row) => (
          <div>
            <div className="fw-semibold" style={{ color: 'var(--gcdms-ink)' }}>
              {val}
            </div>
            <div
              style={{
                fontSize: 'var(--gcdms-text-xs)',
                color: 'var(--gcdms-ink-secondary)',
              }}
            >
              {row.phone}
            </div>
          </div>
        ),
      },
      { key: 'zone', label: 'Assigned Route', sortable: true, minWidth: '140px' },
      {
        key: 'vehicleNo',
        label: 'Vehicle',
        sortable: true,
        minWidth: '150px',
        render: (val, row) => (
          <div>
            <div className="font-mono-code fw-semibold">{val}</div>
            <div
              style={{
                fontSize: 'var(--gcdms-text-xs)',
                color: 'var(--gcdms-ink-secondary)',
              }}
            >
              {row.vehicleType}
            </div>
          </div>
        ),
      },
      {
        key: 'todayDelivered',
        label: 'Today Delivered',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '130px',
      },
      {
        key: 'status',
        label: 'Duty Status',
        sortable: true,
        minWidth: '125px',
        render: (val) => <StatusBadge status={val} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        width: '140px',
        render: (_, row) => (
          <div className="d-inline-flex align-items-center justify-content-end gap-1">
            <Tooltip content={`View ${row.name} details`}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label={`Inspect ${row.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDriver(row);
                }}
              >
                <Eye size={15} />
              </button>
            </Tooltip>
            <Tooltip content={`Edit ${row.name}`}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label={`Edit ${row.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  openEditModal(row);
                }}
              >
                <Edit3 size={15} />
              </button>
            </Tooltip>
            <Tooltip
              content={
                row.status === 'on_duty'
                  ? 'Mark off duty before removing active driver'
                  : `Remove ${row.name}`
              }
            >
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon text-danger"
                disabled={row.status === 'on_duty' && row.todayDelivered > 0}
                aria-label={`Remove ${row.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteTarget(row);
                }}
              >
                <Trash2 size={15} />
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
        eyebrow="Fleet & Personnel"
        title="Delivery Boy Management"
        subtitle="Manage field delivery personnel, vehicle assignments, route territories, and active duty status."
        actions={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <Tooltip content="Refresh delivery boy roster">
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label="Refresh roster"
                onClick={() =>
                  showToast({
                    type: 'info',
                    title: 'Roster Synced',
                    message: 'Delivery boy duty status is up to date.',
                  })
                }
              >
                <RefreshCw size={15} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip content="Register a new delivery boy & vehicle">
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={openCreateModal}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Add Delivery Boy</span>
              </button>
            </Tooltip>
          </div>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={0}
            label="Total Delivery Personnel"
            value={counts.all}
            delta={`${counts.on_duty} active today`}
            deltaTone="lime"
            hint="Verified depot roster"
            icon={Users}
            tone="lime"
            surface="blue"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={1}
            label="Active Vehicles On Route"
            value={counts.on_duty}
            delta="100% GPS synced"
            deltaTone="info"
            hint="Morning & afternoon"
            icon={Truck}
            tone="info"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={2}
            label="Delivered Today"
            value={counts.todayDelivered}
            delta="4.8 avg rating"
            deltaTone="warning"
            hint="Across 6 zones"
            icon={ShieldCheck}
            tone="tint"
            surface="tint"
          />
        </div>
      </div>

      <InteractiveDataTable
        title="Delivery Personnel Roster"
        subtitle="Click any driver row to inspect route metrics or toggle active shift status."
        columns={columns}
        data={filteredDrivers}
        selectedRowKey={selectedDriver?.id}
        searchable
        searchPlaceholder="Search driver name, ID, zone, or vehicle..."
        searchKeys={['id', 'name', 'phone', 'zone', 'vehicleNo']}
        pageSize={6}
        hasActiveFilters={statusFilter !== 'all'}
        onResetFilters={() => setStatusFilter('all')}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Roster Refreshed',
            message: 'Delivery boy duty status and route metrics updated.',
          })
        }
        onRowClick={(row) => setSelectedDriver(row)}
        filterSection={
          <div className="gcdms-tabs" role="tablist" aria-label="Duty status">
            {STATUS_TABS.map((tab) => (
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
                  {counts[tab.key] || 0}
                </span>
              </button>
            ))}
          </div>
        }
      />

      <DetailDrawer
        open={Boolean(selectedDriver)}
        onClose={() => setSelectedDriver(null)}
        title={selectedDriver ? selectedDriver.name : 'Driver Details'}
        subtitle={
          selectedDriver
            ? `${selectedDriver.id} · ${selectedDriver.zone}`
            : undefined
        }
        headerExtra={
          selectedDriver ? <StatusBadge status={selectedDriver.status} /> : null
        }
        footer={
          selectedDriver && (
            <>
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={() => handleToggleDuty(selectedDriver)}
              >
                <CheckCircle2 size={15} />
                <span>
                  {selectedDriver.status === 'on_duty'
                    ? 'Mark Off Duty'
                    : 'Mark On Duty'}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={() => {
                  const target = selectedDriver;
                  setSelectedDriver(null);
                  openEditModal(target);
                }}
              >
                <Edit3 size={15} />
                <span>Edit Profile</span>
              </button>
            </>
          )
        }
      >
        {selectedDriver && (
          <>
            <div className="gcdms-drawer__section">
              <div className="gcdms-kv-list">
                <div>
                  <div className="gcdms-kv-item__label">Phone</div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1">
                    <Phone size={13} className="text-secondary" />
                    <span>{selectedDriver.phone}</span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Assigned Zone</div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1">
                    <MapPin size={13} className="text-secondary" />
                    <span>{selectedDriver.zone}</span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Vehicle Number</div>
                  <div className="gcdms-kv-item__value font-mono-code">
                    {selectedDriver.vehicleNo}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Vehicle Class</div>
                  <div className="gcdms-kv-item__value">
                    {selectedDriver.vehicleType}
                  </div>
                </div>
              </div>
            </div>

            <div className="gcdms-drawer__section">
              <div className="gcdms-kv-list">
                <div>
                  <div className="gcdms-kv-item__label">Today Delivered</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedDriver.todayDelivered} cylinders
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Customer Rating</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedDriver.rating} / 5.0
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Joined Date</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedDriver.joinedDate}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </DetailDrawer>

      <AnimatedModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingDriver ? 'Edit Delivery Boy' : 'Add New Delivery Boy'}
        subtitle="Assign vehicle credentials, route zone, and shift availability."
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="delivery-boy-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
            >
              {editingDriver ? 'Save Changes' : 'Create Profile'}
            </button>
          </>
        }
      >
        <form id="delivery-boy-form" onSubmit={handleSaveDriver} noValidate>
          <div className="row g-3">
            <div className="col-12 col-sm-6">
              <FormField
                id="db-name"
                label="Full Name"
                required
                error={formErrors.name}
                className="mb-0"
              >
                <input
                  id="db-name"
                  type="text"
                  className={`form-control gcdms-control ${
                    formErrors.name ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. Ramesh Sharma"
                  value={formValues.name}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, name: e.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="db-phone"
                label="Contact Phone"
                required
                error={formErrors.phone}
                className="mb-0"
              >
                <input
                  id="db-phone"
                  type="tel"
                  className={`form-control gcdms-control ${
                    formErrors.phone ? 'is-invalid' : ''
                  }`}
                  placeholder="+91 98230 44120"
                  value={formValues.phone}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, phone: e.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="db-zone"
                label="Route / Zone"
                required
                error={formErrors.zone}
                className="mb-0"
              >
                <input
                  id="db-zone"
                  type="text"
                  className={`form-control gcdms-control ${
                    formErrors.zone ? 'is-invalid' : ''
                  }`}
                  placeholder="North Sector A"
                  value={formValues.zone}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, zone: e.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="db-vehicle"
                label="Vehicle Number"
                required
                error={formErrors.vehicleNo}
                className="mb-0"
              >
                <input
                  id="db-vehicle"
                  type="text"
                  className={`form-control gcdms-control ${
                    formErrors.vehicleNo ? 'is-invalid' : ''
                  }`}
                  placeholder="MH-12-TR-4410"
                  value={formValues.vehicleNo}
                  onChange={(e) =>
                    setFormValues((v) => ({
                      ...v,
                      vehicleNo: e.target.value.toUpperCase(),
                    }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="db-vtype"
                label="Vehicle Type"
                className="mb-0"
              >
                <select
                  id="db-vtype"
                  className="form-select gcdms-control"
                  value={formValues.vehicleType}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, vehicleType: e.target.value }))
                  }
                >
                  <option value="Light Pickup">Light Pickup</option>
                  <option value="Heavy Van">Heavy Van</option>
                  <option value="Three-Wheeler">Three-Wheeler</option>
                </select>
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField id="db-status" label="Duty Status" className="mb-0">
                <select
                  id="db-status"
                  className="form-select gcdms-control"
                  value={formValues.status}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, status: e.target.value }))
                  }
                >
                  <option value="on_duty">On Duty</option>
                  <option value="off_duty">Off Duty</option>
                </select>
              </FormField>
            </div>
          </div>
        </form>
      </AnimatedModal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Remove Delivery Boy"
        message={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.name} (${deleteTarget.id}) from the active depot roster?`
            : ''
        }
        confirmLabel="Remove"
        tone="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
