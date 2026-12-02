import { useCallback, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Mail,
  Phone,
  Plus,
  Power,
  Shield,
  UserCog,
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
  { key: 'all', label: 'All Users' },
  { key: 'active', label: 'Active' },
  { key: 'inactive', label: 'Inactive' },
];

const USER_ROLES = [
  'Agency Admin',
  'Depot Manager',
  'Dispatch Supervisor',
  'Delivery Coordinator',
  'Billing Operator',
];

const EMPTY_FORM = {
  agencyId: '',
  fullName: '',
  username: '',
  email: '',
  mobile: '',
  password: '',
  confirmPassword: '',
  role: 'Dispatch Supervisor',
  status: 'active',
};

export default function UsersPage() {
  const { showToast } = useToast();
  const { agencies, users, addUser, updateUser, toggleUserStatus } =
    useDemoOrg();

  const [statusFilter, setStatusFilter] = useState('all');
  const [agencyFilter, setAgencyFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [toggleTarget, setToggleTarget] = useState(null);

  const agencyMap = useMemo(() => {
    const map = {};
    for (const agency of agencies) {
      map[agency.id] = agency;
    }
    return map;
  }, [agencies]);

  const enrichedUsers = useMemo(
    () =>
      users.map((usr) => {
        const agency = agencyMap[usr.agencyId];
        return {
          ...usr,
          agencyName: agency ? agency.name : 'Unassigned Agency',
          agencyCode: agency ? agency.code : '—',
          agencyCity: agency ? agency.city : '',
        };
      }),
    [users, agencyMap],
  );

  const counts = useMemo(() => {
    const active = users.filter((u) => u.status === 'active').length;
    const coveredAgencies = new Set(users.map((u) => u.agencyId)).size;
    return {
      all: users.length,
      active,
      inactive: users.length - active,
      coveredAgencies,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return enrichedUsers.filter((usr) => {
      const matchesStatus =
        statusFilter === 'all' ? true : usr.status === statusFilter;
      const matchesAgency =
        agencyFilter === 'all' ? true : usr.agencyId === agencyFilter;
      return matchesStatus && matchesAgency;
    });
  }, [enrichedUsers, statusFilter, agencyFilter]);

  const selectedFormAgency = useMemo(
    () => agencyMap[formValues.agencyId] || null,
    [agencyMap, formValues.agencyId],
  );

  const openCreateModal = () => {
    setEditingUser(null);
    setFormValues(EMPTY_FORM);
    setFormErrors({});
    setShowPwd(false);
    setShowConfirmPwd(false);
    setFormOpen(true);
  };

  const openEditModal = useCallback((user) => {
    setEditingUser(user);
    setFormValues({
      agencyId: user.agencyId,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      mobile: user.mobile,
      password: '',
      confirmPassword: '',
      role: user.role,
      status: user.status,
    });
    setFormErrors({});
    setShowPwd(false);
    setShowConfirmPwd(false);
    setFormOpen(true);
  }, []);

  const validateForm = () => {
    const errors = {};
    const validAgency = agencyMap[formValues.agencyId];

    if (!formValues.agencyId || !validAgency) {
      errors.agencyId = 'Please select a valid associated Agency.';
    } else if (!editingUser && validAgency.status !== 'active') {
      errors.agencyId =
        'Selected agency is inactive. Choose an active agency for new user creation.';
    }

    if (!formValues.fullName.trim()) {
      errors.fullName = 'User full name is required.';
    }

    const uname = formValues.username.trim().toLowerCase();
    if (!uname) {
      errors.username = 'Username is required.';
    } else if (!/^[a-z0-9._-]{3,30}$/.test(uname)) {
      errors.username =
        'Username must be 3–30 characters (letters, numbers, dot, underscore, hyphen).';
    } else if (
      users.some(
        (u) =>
          u.username.toLowerCase() === uname &&
          (!editingUser || u.id !== editingUser.id),
      )
    ) {
      errors.username = 'This username is already taken.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!/^[+\d\s-]{8,18}$/.test(formValues.mobile.trim())) {
      errors.mobile = 'Enter a valid mobile number.';
    }

    const needsPassword = !editingUser || formValues.password.length > 0;
    if (needsPassword) {
      if (formValues.password.length < 6) {
        errors.password = 'Password must be at least 6 characters.';
      }
      if (formValues.confirmPassword !== formValues.password) {
        errors.confirmPassword = 'Passwords do not match.';
      }
    }

    if (!formValues.role) {
      errors.role = 'Role is required.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveUser = (event) => {
    event.preventDefault();
    if (!validateForm()) {
      showToast({
        type: 'error',
        title: 'Check User Details',
        message: 'Please resolve the highlighted validation errors.',
      });
      return;
    }

    const payload = {
      agencyId: formValues.agencyId,
      fullName: formValues.fullName.trim(),
      username: formValues.username.trim().toLowerCase(),
      email: formValues.email.trim(),
      mobile: formValues.mobile.trim(),
      role: formValues.role,
      status: formValues.status,
    };

    const linkedAgency = agencyMap[payload.agencyId];

    if (editingUser) {
      updateUser(editingUser.id, payload);
      if (selectedUser?.id === editingUser.id) {
        setSelectedUser((prev) =>
          prev
            ? {
                ...prev,
                ...payload,
                agencyName: linkedAgency?.name || prev.agencyName,
                agencyCode: linkedAgency?.code || prev.agencyCode,
                agencyCity: linkedAgency?.city || prev.agencyCity,
              }
            : prev,
        );
      }
      showToast({
        type: 'success',
        title: 'User Updated',
        message: `${payload.fullName} updated under ${linkedAgency?.name || 'Agency'}.`,
      });
    } else {
      const created = addUser(payload);
      showToast({
        type: 'success',
        title: 'User Created',
        message: `${created.fullName} (@${created.username}) linked to ${linkedAgency?.name}.`,
      });
    }

    setFormOpen(false);
  };

  const handleConfirmToggle = () => {
    if (!toggleTarget) return;
    const nextStatus =
      toggleTarget.status === 'active' ? 'inactive' : 'active';
    toggleUserStatus(toggleTarget.id);
    if (selectedUser?.id === toggleTarget.id) {
      setSelectedUser((prev) =>
        prev ? { ...prev, status: nextStatus } : prev,
      );
    }
    showToast({
      type: nextStatus === 'active' ? 'success' : 'warning',
      title: `Account ${nextStatus === 'active' ? 'Activated' : 'Deactivated'}`,
      message: `${toggleTarget.fullName}'s account is now ${nextStatus}.`,
    });
    setToggleTarget(null);
  };

  const columns = useMemo(
    () => [
      {
        key: 'id',
        label: 'User ID',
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
        key: 'fullName',
        label: 'User',
        sortable: true,
        minWidth: '185px',
        render: (val, row) => (
          <div>
            <div className="fw-semibold">{val}</div>
            <div className="gcdms-grid-cell-sub">@{row.username}</div>
          </div>
        ),
      },
      {
        key: 'agencyName',
        label: 'Associated Agency',
        sortable: true,
        minWidth: '215px',
        render: (val, row) => (
          <div>
            <div className="fw-medium">{val}</div>
            <div className="gcdms-grid-cell-sub">
              <span className="font-mono-code">{row.agencyCode}</span>
              {row.agencyCity ? ` · ${row.agencyCity}` : ''}
            </div>
          </div>
        ),
      },
      {
        key: 'role',
        label: 'Role',
        sortable: true,
        minWidth: '155px',
        render: (val) => (
          <span className="gcdms-badge gcdms-badge--primary">{val}</span>
        ),
      },
      {
        key: 'email',
        label: 'Contact',
        sortable: true,
        minWidth: '205px',
        render: (val, row) => (
          <div>
            <div className="text-break">{val}</div>
            <div className="gcdms-grid-cell-sub">{row.mobile}</div>
          </div>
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
            <Tooltip content={`View ${row.fullName} profile`}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label={`View ${row.fullName}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedUser(row);
                }}
              >
                <Eye size={15} />
              </button>
            </Tooltip>
            <Tooltip content={`Edit ${row.fullName}`}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label={`Edit ${row.fullName}`}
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
                  ? `Deactivate ${row.fullName}`
                  : `Activate ${row.fullName}`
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
                } ${row.fullName}`}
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
    [openEditModal],
  );

  const selectedDrawerAgency = selectedUser
    ? agencyMap[selectedUser.agencyId]
    : null;

  return (
    <>
      <ModernPageHeader
        eyebrow="Agency Access Control"
        title="User Management"
        subtitle="Create and manage user accounts associated with registered gas agencies."
        actions={
          <Tooltip content="Create a new user linked to an agency">
            <button
              type="button"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
              onClick={openCreateModal}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Create User</span>
            </button>
          </Tooltip>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={0}
            label="Total Agency Users"
            value={counts.all}
            delta={`${counts.active} active`}
            deltaTone="lime"
            hint="Agency-linked accounts"
            icon={Users}
            tone="lime"
            surface="blue"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={1}
            label="Active User Accounts"
            value={counts.active}
            delta={`${counts.inactive} inactive`}
            deltaTone="success"
            hint="Enabled for sign-in"
            icon={CheckCircle2}
            tone="success"
          />
        </div>
        <div className="col-12 col-md-4">
          <AnimatedKpiCard
            index={2}
            label="Agencies Covered"
            value={counts.coveredAgencies}
            delta={`of ${agencies.length} total`}
            deltaTone="info"
            hint="With active users"
            icon={Building2}
            tone="tint"
            surface="tint"
          />
        </div>
      </div>

      <InteractiveDataTable
        title="Agency User Directory"
        subtitle="Filter users by associated agency or status and click any row to inspect profile details."
        columns={columns}
        data={filteredUsers}
        selectedRowKey={selectedUser?.id}
        searchable
        searchPlaceholder="Search name, username, email, role, or agency..."
        searchKeys={[
          'id',
          'fullName',
          'username',
          'email',
          'mobile',
          'role',
          'agencyName',
          'agencyCode',
        ]}
        pageSize={5}
        hasActiveFilters={statusFilter !== 'all' || agencyFilter !== 'all'}
        onResetFilters={() => {
          setStatusFilter('all');
          setAgencyFilter('all');
        }}
        onRefresh={() =>
          showToast({
            type: 'info',
            title: 'User Directory Synced',
            message: 'Frontend user & agency associations refreshed.',
          })
        }
        onRowClick={(row) => setSelectedUser(row)}
        filterSection={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="gcdms-tabs" role="tablist" aria-label="Account status">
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
              aria-label="Filter users by agency"
              className="form-select gcdms-control gcdms-control--sm"
              style={{ width: 'auto', minWidth: 210 }}
              value={agencyFilter}
              onChange={(e) => setAgencyFilter(e.target.value)}
            >
              <option value="all">All Agencies</option>
              {agencies.map((agency) => (
                <option key={agency.id} value={agency.id}>
                  {agency.name} ({agency.code})
                </option>
              ))}
            </select>
          </div>
        }
      />

      {/* View User Details Drawer */}
      <DetailDrawer
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser ? selectedUser.fullName : 'User Details'}
        subtitle={
          selectedUser
            ? `@${selectedUser.username} · ${selectedUser.role}`
            : undefined
        }
        headerExtra={
          selectedUser ? <StatusBadge status={selectedUser.status} /> : null
        }
        footer={
          selectedUser && (
            <>
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
                onClick={() => setToggleTarget(selectedUser)}
              >
                <Power size={15} />
                <span>
                  {selectedUser.status === 'active'
                    ? 'Deactivate'
                    : 'Activate'}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={() => {
                  const target = selectedUser;
                  setSelectedUser(null);
                  openEditModal(target);
                }}
              >
                <Edit3 size={15} />
                <span>Edit User</span>
              </button>
            </>
          )
        }
      >
        {selectedUser && (
          <>
            <div className="gcdms-drawer__section">
              <div className="gcdms-kv-list">
                <div>
                  <div className="gcdms-kv-item__label">User ID</div>
                  <div className="gcdms-kv-item__value font-mono-code">
                    {selectedUser.id}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Assigned Role</div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1">
                    <Shield size={13} className="text-secondary" />
                    <span>{selectedUser.role}</span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Email</div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1 text-break">
                    <Mail size={13} className="text-secondary flex-shrink-0" />
                    <span>{selectedUser.email}</span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Mobile Number</div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1">
                    <Phone size={13} className="text-secondary" />
                    <span>{selectedUser.mobile}</span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Last Sign-In</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedUser.lastLogin}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Created On</div>
                  <div className="gcdms-kv-item__value tabular-nums">
                    {selectedUser.createdAt}
                  </div>
                </div>
              </div>
            </div>

            <div className="gcdms-drawer__section">
              <div className="fw-semibold small mb-2 d-flex align-items-center gap-2">
                <Building2 size={15} style={{ color: 'var(--gcdms-primary)' }} />
                <span>Associated Agency</span>
              </div>
              {selectedDrawerAgency ? (
                <div className="gcdms-agency-preview">
                  <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                    <div className="fw-bold small">
                      {selectedDrawerAgency.name}
                    </div>
                    <StatusBadge status={selectedDrawerAgency.status} />
                  </div>
                  <div
                    className="mb-2"
                    style={{
                      fontSize: 'var(--gcdms-text-xs)',
                      color: 'var(--gcdms-ink-secondary)',
                    }}
                  >
                    <span className="font-mono-code fw-semibold">
                      {selectedDrawerAgency.code}
                    </span>{' '}
                    · {selectedDrawerAgency.type} · {selectedDrawerAgency.city}
                  </div>
                  <div
                    style={{
                      fontSize: 'var(--gcdms-text-xs)',
                      color: 'var(--gcdms-ink-secondary)',
                    }}
                  >
                    Contact: {selectedDrawerAgency.contactPerson} (
                    {selectedDrawerAgency.phone})
                  </div>
                </div>
              ) : (
                <p className="small text-secondary mb-0">
                  Agency details unavailable.
                </p>
              )}
            </div>
          </>
        )}
      </DetailDrawer>

      {/* Create / Edit User Modal */}
      <AnimatedModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingUser ? 'Edit Agency User' : 'Create Agency User'}
        subtitle="Associate the user account with a registered agency and configure access credentials."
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
              form="agency-user-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
            >
              <UserCog size={15} aria-hidden="true" />
              <span>{editingUser ? 'Save User' : 'Create User'}</span>
            </button>
          </>
        }
      >
        <form id="agency-user-form" onSubmit={handleSaveUser} noValidate>
          <div className="row g-3">
            {/* Agency Association */}
            <div className="col-12">
              <FormField
                id="usr-agency"
                label="Associated Agency"
                required
                error={formErrors.agencyId}
                hint={
                  editingUser
                    ? 'Current agency association is preserved unless changed here.'
                    : 'Every user account must belong to an active registered agency.'
                }
                className="mb-0"
              >
                <select
                  id="usr-agency"
                  className={`form-select gcdms-control ${
                    formErrors.agencyId ? 'is-invalid' : ''
                  }`}
                  value={formValues.agencyId}
                  onChange={(e) => {
                    setFormValues((v) => ({ ...v, agencyId: e.target.value }));
                    if (formErrors.agencyId) {
                      setFormErrors((err) => ({ ...err, agencyId: '' }));
                    }
                  }}
                >
                  <option value="">-- Select an Agency --</option>
                  {agencies.map((agency) => (
                    <option key={agency.id} value={agency.id}>
                      {agency.name} ({agency.code}) — {agency.city} [
                      {agency.status === 'active' ? 'Active' : 'Inactive'}]
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            {selectedFormAgency && (
              <div className="col-12">
                <div className="gcdms-agency-preview">
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                    <div className="d-flex align-items-center gap-2">
                      <Building2
                        size={16}
                        style={{ color: 'var(--gcdms-primary)' }}
                      />
                      <span className="fw-bold small">
                        {selectedFormAgency.name}
                      </span>
                      <span className="font-mono-code small text-secondary">
                        ({selectedFormAgency.code})
                      </span>
                    </div>
                    <StatusBadge status={selectedFormAgency.status} />
                  </div>
                  <div
                    className="d-flex flex-wrap gap-3"
                    style={{
                      fontSize: 'var(--gcdms-text-xs)',
                      color: 'var(--gcdms-ink-secondary)',
                    }}
                  >
                    <span>
                      <strong>Type:</strong> {selectedFormAgency.type}
                    </span>
                    <span>
                      <strong>Location:</strong> {selectedFormAgency.city},{' '}
                      {selectedFormAgency.region}
                    </span>
                    <span>
                      <strong>Primary Contact:</strong>{' '}
                      {selectedFormAgency.contactPerson} (
                      {selectedFormAgency.phone})
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* User Identity */}
            <div className="col-12 col-sm-6">
              <FormField
                id="usr-fullname"
                label="User Name"
                required
                error={formErrors.fullName}
                className="mb-0"
              >
                <input
                  id="usr-fullname"
                  type="text"
                  className={`form-control gcdms-control ${
                    formErrors.fullName ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. Rajesh Kumar"
                  value={formValues.fullName}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, fullName: e.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="usr-username"
                label="Username"
                required
                error={formErrors.username}
                className="mb-0"
              >
                <input
                  id="usr-username"
                  type="text"
                  className={`form-control gcdms-control font-mono-code ${
                    formErrors.username ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. rajesh.kumar"
                  value={formValues.username}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, username: e.target.value }))
                  }
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="usr-email"
                label="Email Address"
                required
                error={formErrors.email}
                className="mb-0"
              >
                <input
                  id="usr-email"
                  type="email"
                  className={`form-control gcdms-control ${
                    formErrors.email ? 'is-invalid' : ''
                  }`}
                  placeholder="name@agency.demo"
                  value={formValues.email}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, email: e.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="usr-mobile"
                label="Mobile Number"
                required
                error={formErrors.mobile}
                className="mb-0"
              >
                <input
                  id="usr-mobile"
                  type="tel"
                  className={`form-control gcdms-control ${
                    formErrors.mobile ? 'is-invalid' : ''
                  }`}
                  placeholder="+91 98220 33110"
                  value={formValues.mobile}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, mobile: e.target.value }))
                  }
                />
              </FormField>
            </div>

            {/* Credentials */}
            <div className="col-12 col-sm-6">
              <FormField
                id="usr-password"
                label={editingUser ? 'New Password (Optional)' : 'Password'}
                required={!editingUser}
                error={formErrors.password}
                className="mb-0"
              >
                <div className="gcdms-password-wrap">
                  <input
                    id="usr-password"
                    type={showPwd ? 'text' : 'password'}
                    className={`form-control gcdms-control ${
                      formErrors.password ? 'is-invalid' : ''
                    }`}
                    placeholder={
                      editingUser ? 'Leave blank to keep unchanged' : 'Min 6 characters'
                    }
                    value={formValues.password}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, password: e.target.value }))
                    }
                  />
                  <Tooltip content={showPwd ? 'Hide password' : 'Show password'}>
                    <button
                      type="button"
                      className="gcdms-password-toggle"
                      aria-label={showPwd ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPwd((p) => !p)}
                    >
                      {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </Tooltip>
                </div>
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="usr-confirm-password"
                label="Confirm Password"
                required={!editingUser || formValues.password.length > 0}
                error={formErrors.confirmPassword}
                className="mb-0"
              >
                <div className="gcdms-password-wrap">
                  <input
                    id="usr-confirm-password"
                    type={showConfirmPwd ? 'text' : 'password'}
                    className={`form-control gcdms-control ${
                      formErrors.confirmPassword ? 'is-invalid' : ''
                    }`}
                    placeholder="Re-enter password"
                    value={formValues.confirmPassword}
                    onChange={(e) =>
                      setFormValues((v) => ({
                        ...v,
                        confirmPassword: e.target.value,
                      }))
                    }
                  />
                  <Tooltip
                    content={
                      showConfirmPwd ? 'Hide confirm password' : 'Show confirm password'
                    }
                  >
                    <button
                      type="button"
                      className="gcdms-password-toggle"
                      aria-label={
                        showConfirmPwd
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                      onClick={() => setShowConfirmPwd((p) => !p)}
                    >
                      {showConfirmPwd ? (
                        <EyeOff size={15} />
                      ) : (
                        <Eye size={15} />
                      )}
                    </button>
                  </Tooltip>
                </div>
              </FormField>
            </div>

            {/* Role & Status */}
            <div className="col-12 col-sm-6">
              <FormField
                id="usr-role"
                label="Role"
                required
                error={formErrors.role}
                className="mb-0"
              >
                <select
                  id="usr-role"
                  className={`form-select gcdms-control ${
                    formErrors.role ? 'is-invalid' : ''
                  }`}
                  value={formValues.role}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, role: e.target.value }))
                  }
                >
                  {USER_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="col-12 col-sm-6">
              <FormField
                id="usr-status"
                label="Account Status"
                required
                className="mb-0"
              >
                <select
                  id="usr-status"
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
          </div>
        </form>
      </AnimatedModal>

      <ConfirmationDialog
        open={Boolean(toggleTarget)}
        title={
          toggleTarget?.status === 'active'
            ? 'Deactivate User Account'
            : 'Activate User Account'
        }
        message={
          toggleTarget
            ? toggleTarget.status === 'active'
              ? `Deactivate ${toggleTarget.fullName} (@${toggleTarget.username})? They will be prevented from signing in.`
              : `Activate ${toggleTarget.fullName} (@${toggleTarget.username}) under ${toggleTarget.agencyName}?`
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
