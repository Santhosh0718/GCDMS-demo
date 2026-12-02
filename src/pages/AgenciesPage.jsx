import { useCallback, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Edit3,
  Eye,
  Mail,
  MapPin,
  Phone,
  Plus,
  Power,
  Users,
} from 'lucide-react';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import AnimatedKpiCard from '../components/common/AnimatedKpiCard';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import DetailDrawer from '../components/common/DetailDrawer';
import AnimatedModal from '../components/common/AnimatedModal';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import FormField from '../components/common/FormField';
import Tooltip from '../components/common/Tooltip';
import { useToast } from '../context/toastStore';
import { useDemoOrg } from '../context/demoOrgStore';

const STATUS_TABS = [
  { key: 'all', label: 'All Agencies' },
  { key: 'active', label: 'Active' },
  { key: 'inactive', label: 'Inactive' },
];

const AGENCY_TYPES = [
  'Distributor',
  'Commercial Hub',
  'Sub-Depot',
  'Industrial Partner',
];

const EMPTY_FORM = {
  code: '',
  name: '',
  type: 'Distributor',
  contactPerson: '',
  phone: '',
  email: '',
  city: '',
  region: '',
  address: '',
  gstNumber: '',
  status: 'active',
};

export default function AgenciesPage() {
  const { showToast } = useToast();
  const { agencies, users, addAgency, updateAgency, toggleAgencyStatus } =
    useDemoOrg();

  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedAgency, setSelectedAgency] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingAgency, setEditingAgency] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [toggleTarget, setToggleTarget] = useState(null);

  const userCountByAgency = useMemo(() => {
    const map = {};
    for (const u of users) {
      map[u.agencyId] = (map[u.agencyId] || 0) + 1;
    }
    return map;
  }, [users]);

  const counts = useMemo(() => {
    const active = agencies.filter((a) => a.status === 'active').length;
    return {
      all: agencies.length,
      active,
      inactive: agencies.length - active,
      linkedUsers: users.length,
    };
  }, [agencies, users]);

  const filteredAgencies = useMemo(() => {
    return agencies.filter((item) => {
      const matchesStatus =
        statusFilter === 'all' ? true : item.status === statusFilter;
      const matchesType =
        typeFilter === 'all' ? true : item.type === typeFilter;
      return matchesStatus && matchesType;
    });
  }, [agencies, statusFilter, typeFilter]);

  const openCreateModal = () => {
    setEditingAgency(null);
    setFormValues(EMPTY_FORM);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = useCallback((agency) => {
    setEditingAgency(agency);
    setFormValues({
      code: agency.code,
      name: agency.name,
      type: agency.type,
      contactPerson: agency.contactPerson,
      phone: agency.phone,
      email: agency.email,
      city: agency.city,
      region: agency.region,
      address: agency.address,
      gstNumber: agency.gstNumber,
      status: agency.status,
    });
    setFormErrors({});
    setFormOpen(true);
  }, []);

  const validateForm = () => {
    const errors = {};
    const code = formValues.code.trim().toUpperCase();
    if (!code) {
      errors.code = 'Agency code is required.';
    } else if (
      agencies.some(
        (a) =>
          a.code.toUpperCase() === code &&
          (!editingAgency || a.id !== editingAgency.id),
      )
    ) {
      errors.code = 'This agency code is already registered.';
    }

    if (!formValues.name.trim()) {
      errors.name = 'Agency name is required.';
    }
    if (!formValues.contactPerson.trim()) {
      errors.contactPerson = 'Primary contact person is required.';
    }
    if (!/^[+\d\s-]{8,18}$/.test(formValues.phone.trim())) {
      errors.phone = 'Enter a valid phone number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!formValues.city.trim()) {
      errors.city = 'City is required.';
    }
    if (!formValues.region.trim()) {
      errors.region = 'Region / zone is required.';
    }
    if (!formValues.address.trim()) {
      errors.address = 'Agency address is required.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveAgency = (event) => {
    event.preventDefault();
    if (!validateForm()) {
      showToast({
        type: 'error',
        title: 'Validation Failed',
        message: 'Please correct the highlighted agency fields.',
      });
      return;
    }

    const payload = {
      ...formValues,
      code: formValues.code.trim().toUpperCase(),
      name: formValues.name.trim(),
      contactPerson: formValues.contactPerson.trim(),
      phone: formValues.phone.trim(),
      email: formValues.email.trim(),
      city: formValues.city.trim(),
      region: formValues.region.trim(),
      address: formValues.address.trim(),
      gstNumber: formValues.gstNumber.trim().toUpperCase(),
    };

    if (editingAgency) {
      updateAgency(editingAgency.id, payload);
      if (selectedAgency?.id === editingAgency.id) {
        setSelectedAgency((prev) => (prev ? { ...prev, ...payload } : prev));
      }
      showToast({
        type: 'success',
        title: 'Agency Updated',
        message: `${payload.name} (${payload.code}) details saved.`,
      });
    } else {
      const created = addAgency(payload);
      showToast({
        type: 'success',
        title: 'Agency Created',
        message: `${created.name} (${created.code}) is now available for user assignment.`,
      });
    }
    setFormOpen(false);
  };

  const handleConfirmToggle = () => {
    if (!toggleTarget) return;
    const nextStatus =
      toggleTarget.status === 'active' ? 'inactive' : 'active';
    toggleAgencyStatus(toggleTarget.id);
    if (selectedAgency?.id === toggleTarget.id) {
      setSelectedAgency((prev) =>
        prev ? { ...prev, status: nextStatus } : prev,
      );
    }
    showToast({
      type: nextStatus === 'active' ? 'success' : 'warning',
      title: `Agency ${nextStatus === 'active' ? 'Activated' : 'Deactivated'}`,
      message: `${toggleTarget.name} is now marked ${nextStatus}.`,
    });
    setToggleTarget(null);
  };

  const selectedAgencyUsers = useMemo(() => {
    if (!selectedAgency) return [];
    return users.filter((u) => u.agencyId === selectedAgency.id);
  }, [selectedAgency, users]);

  const columns = useMemo(
    () => [
      {
        key: 'code',
        label: 'Agency Code',
        sortable: true,
        minWidth: '130px',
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
        label: 'Agency Name',
        sortable: true,
        minWidth: '220px',
        render: (val, row) => (
          <div>
            <div className="fw-semibold">{val}</div>
            <div className="gcdms-grid-cell-sub">
              {row.type} · GST: {row.gstNumber || 'N/A'}
            </div>
          </div>
        ),
      },
      {
        key: 'contactPerson',
        label: 'Primary Contact',
        sortable: true,
        minWidth: '175px',
        render: (val, row) => (
          <div>
            <div className="fw-medium">{val}</div>
            <div className="gcdms-grid-cell-sub">{row.phone}</div>
          </div>
        ),
      },
      {
        key: 'city',
        label: 'Location',
        sortable: true,
        minWidth: '150px',
        render: (val, row) => (
          <div>
            <div className="fw-medium">{val}</div>
            <div className="gcdms-grid-cell-sub">{row.region}</div>
          </div>
        ),
      },
      {
        key: 'linkedUsers',
        label: 'Users',
        align: 'right',
        numeric: true,
        sortable: true,
        minWidth: '90px',
        sortValue: (row) => userCountByAgency[row.id] || 0,
        render: (_, row) => (
          <span className="fw-semibold">
            {userCountByAgency[row.id] || 0}
          </span>
        ),
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        minWidth: '115px',
        render: (val) => <StatusBadge status={val} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        width: '145px',
        render: (_, row) => (
          <div className="d-inline-flex align-items-center justify-content-end gap-1">
            <Tooltip content={`View ${row.name} details`}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label={`View ${row.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedAgency(row);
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
                row.status === 'active'
                  ? `Deactivate ${row.name}`
                  : `Activate ${row.name}`
              }
            >
              <button
                type="button"
                className={`btn btn-sm gcdms-btn gcdms-btn--sm gcdms-btn--icon ${
                  row.status === 'active'
                    ? 'btn-outline-secondary text-danger'
                    : 'btn-accent-lime'
                }`}
                aria-label={`${
                  row.status === 'active' ? 'Deactivate' : 'Activate'
                } ${row.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setToggleTarget(row);
                }}
              >
                <Power size={15} />
              </button>
            </Tooltip>
          </div>
        ),
      },
    ],
    [openEditModal, userCountByAgency],
  );

  return (
    <>
      <ModernPageHeader
        eyebrow="Partner Network"
        title="Agency Management"
        subtitle="Create, configure, and monitor registered gas distribution agencies across regions."
        actions={
          <Tooltip content="Register a new gas agency">
            <button
              type="button"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
              onClick={openCreateModal}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Create Agency</span>
            </button>
          </Tooltip>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={0}
            label="Total Registered Agencies"
            value={counts.all}
            delta={`${counts.active} active`}
            deltaTone="lime"
            hint="Multi-zone partners"
            icon={Building2}
            tone="lime"
            surface="blue"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={1}
            label="Active Agencies"
            value={counts.active}
            delta={`${counts.inactive} inactive`}
            deltaTone="success"
            hint="Eligible for user creation"
            icon={CheckCircle2}
            tone="success"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={2}
            label="Agency-Linked Users"
            value={counts.linkedUsers}
            delta="Live association"
            deltaTone="info"
            hint="Across all agencies"
            icon={Users}
            tone="tint"
            surface="tint"
          />
        </div>
      </div>

      <InteractiveDataTable
        title="Registered Gas Agencies"
        subtitle="Click any agency row to inspect contact metadata and associated user accounts."
        columns={columns}
        data={filteredAgencies}
        selectedRowKey={selectedAgency?.id}
        searchable
        searchPlaceholder="Search code, agency name, city, or contact..."
        searchKeys={['code', 'name', 'city', 'region', 'contactPerson', 'gstNumber']}
        pageSize={5}
        hasActiveFilters={statusFilter !== 'all' || typeFilter !== 'all'}
        onResetFilters={() => {
          setStatusFilter('all');
          setTypeFilter('all');
        }}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'Agencies Synced',
            message: 'Frontend agency list is up to date.',
          })
        }
        onRowClick={(row) => setSelectedAgency(row)}
        filterSection={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="gcdms-tabs" role="tablist" aria-label="Agency status">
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

            <select
              aria-label="Filter by agency type"
              className="form-select gcdms-control gcdms-control--sm"
              style={{ width: 'auto', minWidth: 165 }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Agency Types</option>
              {AGENCY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {/* View Agency Details Drawer */}
      <DetailDrawer
        open={Boolean(selectedAgency)}
        onClose={() => setSelectedAgency(null)}
        title={selectedAgency ? selectedAgency.name : 'Agency Details'}
        subtitle={
          selectedAgency
            ? `${selectedAgency.code} · ${selectedAgency.type}`
            : undefined
        }
        headerExtra={
          selectedAgency ? <StatusBadge status={selectedAgency.status} /> : null
        }
        footer={
          selectedAgency && (
            <>
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={() => setToggleTarget(selectedAgency)}
              >
                <Power size={15} />
                <span>
                  {selectedAgency.status === 'active'
                    ? 'Deactivate'
                    : 'Activate'}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={() => {
                  const target = selectedAgency;
                  setSelectedAgency(null);
                  openEditModal(target);
                }}
              >
                <Edit3 size={15} />
                <span>Edit Agency</span>
              </button>
            </>
          )
        }
      >
        {selectedAgency && (
          <>
            <div className="gcdms-drawer__section">
              <div className="gcdms-kv-list">
                <div>
                  <div className="gcdms-kv-item__label">Contact Person</div>
                  <div className="gcdms-kv-item__value">
                    {selectedAgency.contactPerson}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Phone</div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1">
                    <Phone size={13} className="text-secondary" />
                    <span>{selectedAgency.phone}</span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Email</div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1 text-break">
                    <Mail size={13} className="text-secondary flex-shrink-0" />
                    <span>{selectedAgency.email}</span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">City &amp; Region</div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1">
                    <MapPin size={13} className="text-secondary" />
                    <span>
                      {selectedAgency.city} ({selectedAgency.region})
                    </span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">GST / License</div>
                  <div className="gcdms-kv-item__value font-mono-code">
                    {selectedAgency.gstNumber || 'Not Provided'}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Registered On</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedAgency.createdAt}
                  </div>
                </div>
              </div>

              <div
                className="mt-3 p-3 rounded-3 small"
                style={{
                  backgroundColor: 'var(--gcdms-surface-subtle)',
                  border: '1px solid var(--gcdms-border)',
                }}
              >
                <strong>Address:</strong> {selectedAgency.address}
              </div>
            </div>

            <div className="gcdms-drawer__section">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-semibold small">
                  Linked Users ({selectedAgencyUsers.length})
                </span>
              </div>
              {selectedAgencyUsers.length === 0 ? (
                <p className="small text-secondary mb-0">
                  No users are currently linked to this agency.
                </p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {selectedAgencyUsers.map((usr) => (
                    <div key={usr.id} className="gcdms-alert-row">
                      <div>
                        <div className="fw-semibold small">{usr.fullName}</div>
                        <div
                          style={{
                            fontSize: 'var(--gcdms-text-xs)',
                            color: 'var(--gcdms-ink-secondary)',
                          }}
                        >
                          @{usr.username} · {usr.role}
                        </div>
                      </div>
                      <StatusBadge status={usr.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </DetailDrawer>

      {/* Create / Edit Agency Modal */}
      <AnimatedModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingAgency ? 'Edit Agency' : 'Create New Agency'}
        subtitle="Enter agency registration, primary contact, and regional details."
        size="lg"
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
              form="agency-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
            >
              {editingAgency ? 'Save Agency' : 'Create Agency'}
            </button>
          </>
        }
      >
        <form id="agency-form" onSubmit={handleSaveAgency} noValidate>
          <div className="row g-3">
            <div className="col-12 col-sm-4">
              <FormField
                id="ag-code"
                label="Agency Code"
                required
                error={formErrors.code}
                className="mb-0"
              >
                <input
                  id="ag-code"
                  type="text"
                  className={`form-control gcdms-control font-mono-code ${
                    formErrors.code ? 'is-invalid' : ''
                  }`}
                  placeholder="AGC-PUN-06"
                  value={formValues.code}
                  onChange={(e) =>
                    setFormValues((v) => ({
                      ...v,
                      code: e.target.value.toUpperCase(),
                    }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-8">
              <FormField
                id="ag-name"
                label="Agency Name"
                required
                error={formErrors.name}
                className="mb-0"
              >
                <input
                  id="ag-name"
                  type="text"
                  className={`form-control gcdms-control ${
                    formErrors.name ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. Sahyadri Indane Gas Agency"
                  value={formValues.name}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, name: e.target.value }))
                  }
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-4">
              <FormField id="ag-type" label="Agency Type" className="mb-0">
                <select
                  id="ag-type"
                  className="form-select gcdms-control"
                  value={formValues.type}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, type: e.target.value }))
                  }
                >
                  {AGENCY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="col-12 col-sm-4">
              <FormField
                id="ag-gst"
                label="GST / License No."
                className="mb-0"
              >
                <input
                  id="ag-gst"
                  type="text"
                  className="form-control gcdms-control font-mono-code"
                  placeholder="27AABCS1429B1Z5"
                  value={formValues.gstNumber}
                  onChange={(e) =>
                    setFormValues((v) => ({
                      ...v,
                      gstNumber: e.target.value.toUpperCase(),
                    }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-4">
              <FormField id="ag-status" label="Status" className="mb-0">
                <select
                  id="ag-status"
                  className="form-select gcdms-control"
                  value={formValues.status}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, status: e.target.value }))
                  }
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </FormField>
            </div>

            <div className="col-12 col-sm-4">
              <FormField
                id="ag-contact"
                label="Contact Person"
                required
                error={formErrors.contactPerson}
                className="mb-0"
              >
                <input
                  id="ag-contact"
                  type="text"
                  className={`form-control gcdms-control ${
                    formErrors.contactPerson ? 'is-invalid' : ''
                  }`}
                  placeholder="Full name"
                  value={formValues.contactPerson}
                  onChange={(e) =>
                    setFormValues((v) => ({
                      ...v,
                      contactPerson: e.target.value,
                    }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-4">
              <FormField
                id="ag-phone"
                label="Phone Number"
                required
                error={formErrors.phone}
                className="mb-0"
              >
                <input
                  id="ag-phone"
                  type="tel"
                  className={`form-control gcdms-control ${
                    formErrors.phone ? 'is-invalid' : ''
                  }`}
                  placeholder="+91 98220 11400"
                  value={formValues.phone}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, phone: e.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-4">
              <FormField
                id="ag-email"
                label="Email Address"
                required
                error={formErrors.email}
                className="mb-0"
              >
                <input
                  id="ag-email"
                  type="email"
                  className={`form-control gcdms-control ${
                    formErrors.email ? 'is-invalid' : ''
                  }`}
                  placeholder="ops@agency.demo"
                  value={formValues.email}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, email: e.target.value }))
                  }
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="ag-city"
                label="City"
                required
                error={formErrors.city}
                className="mb-0"
              >
                <input
                  id="ag-city"
                  type="text"
                  className={`form-control gcdms-control ${
                    formErrors.city ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. Pune"
                  value={formValues.city}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, city: e.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="ag-region"
                label="Region / Zone"
                required
                error={formErrors.region}
                className="mb-0"
              >
                <input
                  id="ag-region"
                  type="text"
                  className={`form-control gcdms-control ${
                    formErrors.region ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. West Zone"
                  value={formValues.region}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, region: e.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12">
              <FormField
                id="ag-address"
                label="Full Office / Depot Address"
                required
                error={formErrors.address}
                className="mb-0"
              >
                <textarea
                  id="ag-address"
                  rows={2}
                  className={`form-control gcdms-control ${
                    formErrors.address ? 'is-invalid' : ''
                  }`}
                  placeholder="Street, industrial block, landmark, and PIN code"
                  value={formValues.address}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, address: e.target.value }))
                  }
                />
              </FormField>
            </div>
          </div>
        </form>
      </AnimatedModal>

      <ConfirmationDialog
        open={Boolean(toggleTarget)}
        title={
          toggleTarget?.status === 'active'
            ? 'Deactivate Agency'
            : 'Activate Agency'
        }
        message={
          toggleTarget
            ? toggleTarget.status === 'active'
              ? `Deactivating ${toggleTarget.name} (${toggleTarget.code}) will mark it inactive for new user onboarding. Continue?`
              : `Activate ${toggleTarget.name} (${toggleTarget.code}) for active operations and user assignments?`
            : ''
        }
        confirmLabel={
          toggleTarget?.status === 'active' ? 'Deactivate' : 'Activate'
        }
        tone={toggleTarget?.status === 'active' ? 'warning' : 'primary'}
        onCancel={() => setToggleTarget(null)}
        onConfirm={handleConfirmToggle}
      />
    </>
  );
}
