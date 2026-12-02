import { useCallback, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
  Edit3,
  Eye,
  EyeOff,
  FileCheck2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Power,
  RefreshCw,
  RotateCcw,
  Shield,
  Upload,
  UserCog,
  Users,
} from 'lucide-react';
import Tooltip from '../components/common/Tooltip';
import ModernPageHeader from '../components/layout/ModernPageHeader';
import InteractiveDataTable from '../components/common/InteractiveDataTable';
import StatusBadge from '../components/common/StatusBadge';
import DetailDrawer from '../components/common/DetailDrawer';
import AnimatedModal from '../components/common/AnimatedModal';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import FormField from '../components/common/FormField';
import { useToast } from '../context/toastStore';
import { useDemoOrg } from '../context/demoOrgStore';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'pdf'];
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/pdf',
];

const INITIAL_REGISTERED_DELIVERY_BOYS = [
  {
    id: 'DB-101',
    name: 'Ramesh Sharma',
    mobile: '9823044120',
    emergencyMobile: '9823044199',
    address: 'Flat 12, Shanti Nagar, Chinchwad, Pune 411019',
    username: 'ramesh.sharma',
    aadhaarFileName: 'ramesh_aadhaar.pdf',
    aadhaarLast4: '4812',
    dlFileName: 'ramesh_dl.jpg',
    dlVerified: true,
    status: 'active',
  },
  {
    id: 'DB-102',
    name: 'Suresh Verma',
    mobile: '9823155210',
    emergencyMobile: '9823155200',
    address: 'House 44, Sector 19, Vashi, Navi Mumbai 400705',
    username: 'suresh.verma',
    aadhaarFileName: 'suresh_aadhaar.png',
    aadhaarLast4: '9304',
    dlFileName: 'suresh_dl.pdf',
    dlVerified: true,
    status: 'active',
  },
  {
    id: 'DB-103',
    name: 'Vikram Patel',
    mobile: '9823288240',
    emergencyMobile: '9765011223',
    address: 'Plot 8, Hingna Road, Nagpur 440016',
    username: 'vikram.patel',
    aadhaarFileName: 'vikram_aadhaar.jpg',
    aadhaarLast4: '7156',
    dlFileName: 'vikram_dl.jpg',
    dlVerified: true,
    status: 'active',
  },
  {
    id: 'DB-104',
    name: 'Anil Nair',
    mobile: '9823410470',
    emergencyMobile: '9823410401',
    address: 'Lane 3, South Colony, Nashik 422010',
    username: 'anil.nair',
    aadhaarFileName: 'anil_aadhaar.pdf',
    aadhaarLast4: '2689',
    dlFileName: 'anil_dl.png',
    dlVerified: true,
    status: 'active',
  },
  {
    id: 'DB-105',
    name: 'Mahesh Yadav',
    mobile: '9823555611',
    emergencyMobile: '9823555699',
    address: '21, Shiroli MIDC Quarters, Kolhapur 416122',
    username: 'mahesh.yadav',
    aadhaarFileName: 'mahesh_aadhaar.jpg',
    aadhaarLast4: '6041',
    dlFileName: 'mahesh_dl.pdf',
    dlVerified: true,
    status: 'active',
  },
  {
    id: 'DB-106',
    name: 'Karthik Reddy',
    mobile: '9823921804',
    emergencyMobile: '9823921855',
    address: '104, Airport Road, Lohegaon, Pune 411047',
    username: 'karthik.reddy',
    aadhaarFileName: 'karthik_aadhaar.pdf',
    aadhaarLast4: '8420',
    dlFileName: 'karthik_dl.jpg',
    dlVerified: true,
    status: 'inactive',
  },
];

const STATUS_TABS = [
  { key: 'all', label: 'All' },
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

const EMPTY_DRIVER_FORM = {
  name: '',
  mobile: '',
  address: '',
  emergencyMobile: '',
  aadhaarFile: null,
  dlFile: null,
  username: '',
  password: '',
  confirmPassword: '',
  termsAccepted: false,
};

const EMPTY_USER_FORM = {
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

function validateDocumentFile(file, label) {
  if (!file) return `${label} upload is required.`;
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const validExt = ALLOWED_EXTENSIONS.includes(ext);
  const validMime = !file.type || ALLOWED_MIME_TYPES.includes(file.type);
  if (!validExt || !validMime) {
    return `${label} must be a JPG, JPEG, PNG, or PDF file.`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `${label} exceeds the 5 MB maximum file size limit.`;
  }
  return '';
}

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function normalizeIndianMobile(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

export default function DeliveryBoysPage() {
  const { showToast } = useToast();
  const { agencies, users, addUser, updateUser, toggleUserStatus } =
    useDemoOrg();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeSection =
    searchParams.get('tab') === 'users' ? 'users' : 'delivery_boys';

  const switchSection = (tabKey) => {
    if (tabKey === 'users') {
      setSearchParams({ tab: 'users' });
    } else {
      setSearchParams({});
    }
  };

  /* ---------- Delivery Boy Registration State (FR-W-20 to FR-W-25) ---------- */
  const [drivers, setDrivers] = useState(INITIAL_REGISTERED_DELIVERY_BOYS);
  const [driverStatusFilter, setDriverStatusFilter] = useState('all');
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [driverFormOpen, setDriverFormOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [driverFormValues, setDriverFormValues] = useState(EMPTY_DRIVER_FORM);
  const [driverFormErrors, setDriverFormErrors] = useState({});
  const [showDriverPwd, setShowDriverPwd] = useState(false);
  const [showDriverConfirmPwd, setShowDriverConfirmPwd] = useState(false);

  const aadhaarInputRef = useRef(null);
  const dlInputRef = useRef(null);

  /* ---------- Agency Portal Users State (Merged User Management) ---------- */
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [agencyFilter, setAgencyFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userFormOpen, setUserFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userFormValues, setUserFormValues] = useState(EMPTY_USER_FORM);
  const [userFormErrors, setUserFormErrors] = useState({});
  const [showUserPwd, setShowUserPwd] = useState(false);
  const [showUserConfirmPwd, setShowUserConfirmPwd] = useState(false);
  const [toggleUserTarget, setToggleUserTarget] = useState(null);

  const driverCounts = useMemo(() => {
    const active = drivers.filter((d) => d.status === 'active').length;
    const inactive = drivers.filter((d) => d.status === 'inactive').length;
    const kycVerified = drivers.filter(
      (d) => d.aadhaarLast4 && d.dlFileName,
    ).length;
    return {
      all: drivers.length,
      active,
      inactive,
      kycVerified,
    };
  }, [drivers]);

  const filteredDrivers = useMemo(() => {
    if (driverStatusFilter === 'all') return drivers;
    return drivers.filter((d) => d.status === driverStatusFilter);
  }, [drivers, driverStatusFilter]);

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

  const userCounts = useMemo(() => {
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
        userStatusFilter === 'all' ? true : usr.status === userStatusFilter;
      const matchesAgency =
        agencyFilter === 'all' ? true : usr.agencyId === agencyFilter;
      return matchesStatus && matchesAgency;
    });
  }, [enrichedUsers, userStatusFilter, agencyFilter]);

  const selectedFormAgency = useMemo(
    () => agencyMap[userFormValues.agencyId] || null,
    [agencyMap, userFormValues.agencyId],
  );

  const selectedDrawerAgency = selectedUser
    ? agencyMap[selectedUser.agencyId]
    : null;

  /* ---------- Delivery Boy Form Handlers ---------- */
  const clearFileInputs = () => {
    if (aadhaarInputRef.current) aadhaarInputRef.current.value = '';
    if (dlInputRef.current) dlInputRef.current.value = '';
  };

  const resetDriverFormState = () => {
    setDriverFormValues(EMPTY_DRIVER_FORM);
    setDriverFormErrors({});
    setShowDriverPwd(false);
    setShowDriverConfirmPwd(false);
    clearFileInputs();
  };

  const openCreateDriverModal = () => {
    setEditingDriver(null);
    resetDriverFormState();
    setDriverFormOpen(true);
  };

  const openEditDriverModal = useCallback((driver) => {
    setEditingDriver(driver);
    setDriverFormValues({
      name: driver.name,
      mobile: driver.mobile,
      address: driver.address,
      emergencyMobile: driver.emergencyMobile,
      aadhaarFile: null,
      dlFile: null,
      username: driver.username,
      password: '',
      confirmPassword: '',
      termsAccepted: true,
    });
    setDriverFormErrors({});
    setShowDriverPwd(false);
    setShowDriverConfirmPwd(false);
    clearFileInputs();
    setDriverFormOpen(true);
  }, []);

  const handleDriverFileChange = (fieldKey, label, file) => {
    setDriverFormValues((prev) => ({ ...prev, [fieldKey]: file || null }));
    if (!file) {
      setDriverFormErrors((prev) => ({ ...prev, [fieldKey]: '' }));
      return;
    }
    const err = validateDocumentFile(file, label);
    setDriverFormErrors((prev) => ({ ...prev, [fieldKey]: err }));
  };

  const validateDriverForm = () => {
    const nextErrors = {};
    const nameTrimmed = driverFormValues.name.trim();
    const mobileTrimmed = driverFormValues.mobile.trim();
    const emergencyTrimmed = driverFormValues.emergencyMobile.trim();
    const addressTrimmed = driverFormValues.address.trim();
    const usernameTrimmed = driverFormValues.username.trim();

    if (!nameTrimmed) {
      nextErrors.name = 'Name is required.';
    }

    if (!/^[6-9]\d{9}$/.test(mobileTrimmed)) {
      nextErrors.mobile =
        'Mobile Number must be 10 digits starting with 6, 7, 8, or 9.';
    } else if (
      drivers.some(
        (d) =>
          d.mobile === mobileTrimmed &&
          (!editingDriver || d.id !== editingDriver.id),
      )
    ) {
      nextErrors.mobile = 'This Mobile Number is already registered.';
    }

    if (!addressTrimmed) {
      nextErrors.address = 'Address is required.';
    }

    if (!/^\d{10}$/.test(emergencyTrimmed)) {
      nextErrors.emergencyMobile =
        'Emergency Mobile Number must contain exactly 10 digits.';
    } else if (emergencyTrimmed === mobileTrimmed) {
      nextErrors.emergencyMobile =
        'Emergency Mobile Number must be different from the primary Mobile Number.';
    }

    if (!editingDriver || driverFormValues.aadhaarFile) {
      const aadhaarErr = validateDocumentFile(
        driverFormValues.aadhaarFile,
        'Aadhaar Card',
      );
      if (aadhaarErr) nextErrors.aadhaarFile = aadhaarErr;
    }

    if (!editingDriver || driverFormValues.dlFile) {
      const dlErr = validateDocumentFile(
        driverFormValues.dlFile,
        'Driving Licence (DL)',
      );
      if (dlErr) nextErrors.dlFile = dlErr;
    }

    if (!usernameTrimmed) {
      nextErrors.username = 'Username is required.';
    } else if (
      drivers.some(
        (d) =>
          d.username.toLowerCase() === usernameTrimmed.toLowerCase() &&
          (!editingDriver || d.id !== editingDriver.id),
      )
    ) {
      nextErrors.username = 'This Username is already in use.';
    }

    const passwordRequired =
      !editingDriver ||
      driverFormValues.password.length > 0 ||
      driverFormValues.confirmPassword.length > 0;
    if (passwordRequired) {
      const strongPassword =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
      if (!strongPassword.test(driverFormValues.password)) {
        nextErrors.password =
          'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.';
      }
      if (driverFormValues.confirmPassword !== driverFormValues.password) {
        nextErrors.confirmPassword = 'Confirm Password must match Password.';
      }
    }

    if (!driverFormValues.termsAccepted) {
      nextErrors.termsAccepted =
        'You must accept the Terms & Conditions / Privacy Policy before submitting.';
    }

    setDriverFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveDriver = (event) => {
    event.preventDefault();
    if (!validateDriverForm()) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fix the highlighted registration fields.',
      });
      return;
    }

    if (editingDriver) {
      const updatedFields = {
        name: driverFormValues.name.trim(),
        mobile: driverFormValues.mobile.trim(),
        address: driverFormValues.address.trim(),
        emergencyMobile: driverFormValues.emergencyMobile.trim(),
        username: driverFormValues.username.trim(),
        aadhaarFileName:
          driverFormValues.aadhaarFile?.name || editingDriver.aadhaarFileName,
        dlFileName: driverFormValues.dlFile?.name || editingDriver.dlFileName,
      };

      setDrivers((prev) =>
        prev.map((d) =>
          d.id === editingDriver.id ? { ...d, ...updatedFields } : d,
        ),
      );
      if (selectedDriver?.id === editingDriver.id) {
        setSelectedDriver((prev) =>
          prev ? { ...prev, ...updatedFields } : prev,
        );
      }
      showToast({
        type: 'success',
        title: 'Delivery Boy Updated',
        message: `${updatedFields.name} details updated successfully.`,
      });
      resetDriverFormState();
      setDriverFormOpen(false);
      return;
    }

    const nextId = `DB-${101 + drivers.length}`;
    const maskedDigits = String(1000 + ((drivers.length * 731) % 9000));
    const created = {
      id: nextId,
      name: driverFormValues.name.trim(),
      mobile: driverFormValues.mobile.trim(),
      emergencyMobile: driverFormValues.emergencyMobile.trim(),
      address: driverFormValues.address.trim(),
      username: driverFormValues.username.trim(),
      aadhaarFileName: driverFormValues.aadhaarFile.name,
      aadhaarLast4: maskedDigits,
      dlFileName: driverFormValues.dlFile.name,
      dlVerified: true,
      status: 'active',
    };

    setDrivers((prev) => [created, ...prev]);
    showToast({
      type: 'success',
      title: 'Delivery Boy Registered',
      message: `${created.name} (@${created.username}) added to the delivery roster.`,
    });
    resetDriverFormState();
    setDriverFormOpen(false);
  };

  const handleToggleDriverStatus = useCallback(
    (driver) => {
      const nextStatus = driver.status === 'active' ? 'inactive' : 'active';
      setDrivers((prev) =>
        prev.map((d) => (d.id === driver.id ? { ...d, status: nextStatus } : d)),
      );
      if (selectedDriver?.id === driver.id) {
        setSelectedDriver((prev) =>
          prev ? { ...prev, status: nextStatus } : prev,
        );
      }
      showToast({
        type: nextStatus === 'active' ? 'success' : 'warning',
        title: 'Account Status Updated',
        message: `${driver.name} is now marked ${
          nextStatus === 'active' ? 'Active' : 'Inactive'
        }.`,
      });
    },
    [selectedDriver, showToast],
  );

  /* ---------- Agency Portal User Handlers ---------- */
  const openCreateUserModal = () => {
    setEditingUser(null);
    setUserFormValues(EMPTY_USER_FORM);
    setUserFormErrors({});
    setShowUserPwd(false);
    setShowUserConfirmPwd(false);
    setUserFormOpen(true);
  };

  const openEditUserModal = useCallback((user) => {
    setEditingUser(user);
    setUserFormValues({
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
    setUserFormErrors({});
    setShowUserPwd(false);
    setShowUserConfirmPwd(false);
    setUserFormOpen(true);
  }, []);

  const validateUserForm = () => {
    const errors = {};
    const validAgency = agencyMap[userFormValues.agencyId];

    if (!userFormValues.agencyId || !validAgency) {
      errors.agencyId = 'Please select a valid associated Agency.';
    } else if (!editingUser && validAgency.status !== 'active') {
      errors.agencyId =
        'Selected agency is inactive. Choose an active agency for new user creation.';
    }

    if (!userFormValues.fullName.trim()) {
      errors.fullName = 'User full name is required.';
    }

    const uname = userFormValues.username.trim().toLowerCase();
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

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userFormValues.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }

    const normalizedMobile = normalizeIndianMobile(userFormValues.mobile);
    if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
      errors.mobile =
        'Mobile Number must be 10 digits starting with 6, 7, 8, or 9.';
    } else if (
      users.some(
        (u) =>
          normalizeIndianMobile(u.mobile) === normalizedMobile &&
          (!editingUser || u.id !== editingUser.id),
      )
    ) {
      errors.mobile = 'This Mobile Number is already registered to another user.';
    }

    const needsPassword =
      !editingUser ||
      userFormValues.password.length > 0 ||
      userFormValues.confirmPassword.length > 0;
    if (needsPassword) {
      const strongPassword =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
      if (!strongPassword.test(userFormValues.password)) {
        errors.password =
          'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.';
      }
      if (userFormValues.confirmPassword !== userFormValues.password) {
        errors.confirmPassword = 'Passwords do not match.';
      }
    }

    if (!userFormValues.role) {
      errors.role = 'Role is required.';
    }

    setUserFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveUser = (event) => {
    event.preventDefault();
    if (!validateUserForm()) {
      showToast({
        type: 'error',
        title: 'Check User Details',
        message: 'Please resolve the highlighted validation errors.',
      });
      return;
    }

    const payload = {
      agencyId: userFormValues.agencyId,
      fullName: userFormValues.fullName.trim(),
      username: userFormValues.username.trim().toLowerCase(),
      email: userFormValues.email.trim(),
      mobile: userFormValues.mobile.trim(),
      role: userFormValues.role,
      status: userFormValues.status,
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

    setUserFormOpen(false);
  };

  const handleConfirmUserToggle = () => {
    if (!toggleUserTarget) return;
    const nextStatus =
      toggleUserTarget.status === 'active' ? 'inactive' : 'active';
    toggleUserStatus(toggleUserTarget.id);
    if (selectedUser?.id === toggleUserTarget.id) {
      setSelectedUser((prev) =>
        prev ? { ...prev, status: nextStatus } : prev,
      );
    }
    showToast({
      type: nextStatus === 'active' ? 'success' : 'warning',
      title: `Account ${nextStatus === 'active' ? 'Activated' : 'Deactivated'}`,
      message: `${toggleUserTarget.fullName}'s account is now ${nextStatus}.`,
    });
    setToggleUserTarget(null);
  };

  /* ---------- Table Columns ---------- */
  const driverColumns = useMemo(
    () => [
      {
        key: 'name',
        label: 'Name',
        sortable: true,
        minWidth: '175px',
        render: (val, row) => (
          <div>
            <div className="fw-semibold" style={{ color: 'var(--gcdms-ink)' }}>
              {val}
            </div>
            <div className="gcdms-grid-cell-sub">@{row.username}</div>
          </div>
        ),
      },
      {
        key: 'mobile',
        label: 'Mobile Number',
        sortable: true,
        minWidth: '145px',
        render: (val) => (
          <span className="font-mono-code fw-semibold tabular-nums">{val}</span>
        ),
      },
      {
        key: 'emergencyMobile',
        label: 'Emergency Mobile',
        sortable: true,
        minWidth: '150px',
        render: (val) => (
          <span className="font-mono-code tabular-nums">{val}</span>
        ),
      },
      {
        key: 'address',
        label: 'Address',
        sortable: true,
        ellipsis: true,
        maxWidth: '220px',
        minWidth: '180px',
      },
      {
        key: 'aadhaarLast4',
        label: 'Aadhaar (Masked)',
        sortable: true,
        minWidth: '145px',
        render: (val) => (
          <span className="font-mono-code">XXXX-XXXX-{val}</span>
        ),
      },
      {
        key: 'dlFileName',
        label: 'Driving Licence',
        sortable: true,
        minWidth: '150px',
        render: (val) => (
          <span className="gcdms-badge gcdms-badge--primary">
            <FileCheck2 size={13} aria-hidden="true" />
            <span className="text-truncate" style={{ maxWidth: 110 }}>
              {val}
            </span>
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
                  openEditDriverModal(row);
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
                  handleToggleDriverStatus(row);
                }}
              >
                <Power size={15} />
              </button>
            </Tooltip>
          </div>
        ),
      },
    ],
    [openEditDriverModal, handleToggleDriverStatus],
  );

  const userColumns = useMemo(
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
                  openEditUserModal(row);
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
                  setToggleUserTarget(row);
                }}
              >
                <Power size={15} />
              </button>
            </Tooltip>
          </div>
        ),
      },
    ],
    [openEditUserModal],
  );

  return (
    <>
      <ModernPageHeader
        eyebrow="Staff Onboarding & Portal Access"
        title="Delivery Boys & User Management"
        subtitle="Register delivery personnel with KYC documents and manage agency-linked portal user accounts."
        actions={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <Tooltip content="Refresh directory data">
              <button
                type="button"
                className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm gcdms-btn--icon"
                aria-label="Refresh directory"
                onClick={() =>
                  showToast({
                    type: 'info',
                    title: 'Directory Synced',
                    message:
                      activeSection === 'delivery_boys'
                        ? 'Registered delivery boys list refreshed.'
                        : 'Agency user directory refreshed.',
                  })
                }
              >
                <RefreshCw size={15} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip
              content={
                activeSection === 'delivery_boys'
                  ? 'Open delivery boy registration form'
                  : 'Create a new user linked to an agency'
              }
            >
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={
                  activeSection === 'delivery_boys'
                    ? openCreateDriverModal
                    : openCreateUserModal
                }
              >
                <Plus size={15} aria-hidden="true" />
                <span>
                  {activeSection === 'delivery_boys'
                    ? 'Register Delivery Boy'
                    : 'Create Agency User'}
                </span>
              </button>
            </Tooltip>
          </div>
        }
      />

      {/* Section Switcher: Delivery Boys vs Agency Portal Users */}
      <div className="gcdms-card mb-3">
        <div className="gcdms-card__body py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div
            className="gcdms-tabs"
            role="tablist"
            aria-label="User & Delivery Boy Directories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'delivery_boys'}
              className={`gcdms-tab-btn ${
                activeSection === 'delivery_boys' ? 'is-active' : ''
              }`}
              onClick={() => switchSection('delivery_boys')}
            >
              <span>Delivery Boys (KYC)</span>
              <span className="gcdms-tab-count tabular-nums">
                {driverCounts.all}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'users'}
              className={`gcdms-tab-btn ${
                activeSection === 'users' ? 'is-active' : ''
              }`}
              onClick={() => switchSection('users')}
            >
              <span>Agency Portal Users</span>
              <span className="gcdms-tab-count tabular-nums">
                {userCounts.all}
              </span>
            </button>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {activeSection === 'delivery_boys' ? (
              <button
                type="button"
                className="btn btn-outline-primary gcdms-btn gcdms-btn--sm"
                onClick={openCreateUserModal}
              >
                <UserCog size={14} aria-hidden="true" />
                <span>Create Agency User</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-outline-primary gcdms-btn gcdms-btn--sm"
                onClick={openCreateDriverModal}
              >
                <Users size={14} aria-hidden="true" />
                <span>Register Delivery Boy</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {activeSection === 'delivery_boys' ? (
        <InteractiveDataTable
          title="Registered Delivery Boys"
          subtitle="Click any row to inspect masked KYC details, contact information, and status."
          columns={driverColumns}
          data={filteredDrivers}
          selectedRowKey={selectedDriver?.id}
          searchable
          searchPlaceholder="Search name, username, mobile, or address..."
          searchKeys={['name', 'username', 'mobile', 'emergencyMobile', 'address']}
          pageSize={6}
          hasActiveFilters={driverStatusFilter !== 'all'}
          onResetFilters={() => setDriverStatusFilter('all')}
          onRefresh={() =>
            showToast({
              type: 'info',
              title: 'Roster Synced',
              message: 'Registered delivery boys list refreshed.',
            })
          }
          onRowClick={(row) => setSelectedDriver(row)}
          filterSection={
            <div className="gcdms-tabs" role="tablist" aria-label="Driver status">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={driverStatusFilter === tab.key}
                  className={`gcdms-tab-btn ${
                    driverStatusFilter === tab.key ? 'is-active' : ''
                  }`}
                  onClick={() => setDriverStatusFilter(tab.key)}
                >
                  <span>{tab.label}</span>
                  <span className="gcdms-tab-count tabular-nums">
                    {driverCounts[tab.key] || 0}
                  </span>
                </button>
              ))}
            </div>
          }
        />
      ) : (
        <InteractiveDataTable
          title="Agency Portal Users"
          subtitle="Filter portal users by associated agency or status and click any row to inspect details."
          columns={userColumns}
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
          pageSize={6}
          hasActiveFilters={
            userStatusFilter !== 'all' || agencyFilter !== 'all'
          }
          onResetFilters={() => {
            setUserStatusFilter('all');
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
              <div
                className="gcdms-tabs"
                role="tablist"
                aria-label="User account status"
              >
                {STATUS_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={userStatusFilter === tab.key}
                    className={`gcdms-tab-btn ${
                      userStatusFilter === tab.key ? 'is-active' : ''
                    }`}
                    onClick={() => setUserStatusFilter(tab.key)}
                  >
                    <span>{tab.label}</span>
                    <span className="gcdms-tab-count tabular-nums">
                      {userCounts[tab.key] || 0}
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
      )}

      {/* View Delivery Boy Details Drawer */}
      <DetailDrawer
        open={Boolean(selectedDriver)}
        onClose={() => setSelectedDriver(null)}
        title={selectedDriver ? selectedDriver.name : 'Delivery Boy Details'}
        subtitle={
          selectedDriver
            ? `${selectedDriver.id} · @${selectedDriver.username}`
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
                onClick={() => handleToggleDriverStatus(selectedDriver)}
              >
                <Power size={15} />
                <span>
                  {selectedDriver.status === 'active'
                    ? 'Deactivate'
                    : 'Activate'}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-primary gcdms-btn gcdms-btn--sm"
                onClick={() => {
                  const target = selectedDriver;
                  setSelectedDriver(null);
                  openEditDriverModal(target);
                }}
              >
                <Edit3 size={15} />
                <span>Edit Details</span>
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
                  <div className="gcdms-kv-item__label">Mobile Number</div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1 tabular-nums">
                    <Phone size={13} className="text-secondary" />
                    <span>{selectedDriver.mobile}</span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">
                    Emergency Mobile Number
                  </div>
                  <div className="gcdms-kv-item__value d-flex align-items-center gap-1 tabular-nums">
                    <Phone size={13} className="text-secondary" />
                    <span>{selectedDriver.emergencyMobile}</span>
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">Username</div>
                  <div className="gcdms-kv-item__value font-mono-code">
                    @{selectedDriver.username}
                  </div>
                </div>
                <div>
                  <div className="gcdms-kv-item__label">
                    Aadhaar Number (Masked)
                  </div>
                  <div className="gcdms-kv-item__value font-mono-code">
                    XXXX-XXXX-{selectedDriver.aadhaarLast4}
                  </div>
                </div>
              </div>

              <div
                className="mt-3 p-3 rounded-3 small d-flex align-items-start gap-2"
                style={{
                  backgroundColor: 'var(--gcdms-surface-subtle)',
                  border: '1px solid var(--gcdms-border)',
                }}
              >
                <MapPin
                  size={15}
                  className="text-secondary flex-shrink-0 mt-1"
                />
                <div>
                  <strong>Address:</strong> {selectedDriver.address}
                </div>
              </div>
            </div>

            <div className="gcdms-drawer__section">
              <div className="fw-semibold small mb-2">KYC Documents</div>
              <div className="d-flex flex-column gap-2">
                <div className="gcdms-alert-row">
                  <span className="small fw-medium">Aadhaar Card</span>
                  <span className="font-mono-code small">
                    {selectedDriver.aadhaarFileName}
                  </span>
                </div>
                <div className="gcdms-alert-row">
                  <span className="small fw-medium">Driving Licence (DL)</span>
                  <span className="font-mono-code small">
                    {selectedDriver.dlFileName}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </DetailDrawer>

      {/* View Agency User Details Drawer */}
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
                onClick={() => setToggleUserTarget(selectedUser)}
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
                  openEditUserModal(target);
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

      {/* Delivery Boy Registration / Edit Modal (FR-W-20 to FR-W-25) */}
      <AnimatedModal
        open={driverFormOpen}
        onClose={() => setDriverFormOpen(false)}
        title={
          editingDriver ? 'Edit Delivery Boy' : 'Delivery Boy Registration'
        }
        subtitle="Enter personal details, upload Aadhaar & Driving Licence (max 5 MB), and set login credentials."
        size="lg"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm me-auto"
              onClick={resetDriverFormState}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset / Clear</span>
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setDriverFormOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="delivery-boy-registration-form"
              className="btn btn-primary gcdms-btn gcdms-btn--sm"
            >
              {editingDriver ? 'Save Changes' : 'Save / Register'}
            </button>
          </>
        }
      >
        <form
          id="delivery-boy-registration-form"
          onSubmit={handleSaveDriver}
          noValidate
        >
          <div className="fw-bold small text-uppercase text-secondary mb-2">
            Personal Details
          </div>
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6">
              <FormField
                id="db-name"
                label="Name"
                required
                error={driverFormErrors.name}
                className="mb-0"
              >
                <input
                  id="db-name"
                  type="text"
                  className={`form-control gcdms-control ${
                    driverFormErrors.name ? 'is-invalid' : ''
                  }`}
                  placeholder="Enter full name"
                  value={driverFormValues.name}
                  onChange={(e) => {
                    setDriverFormValues((v) => ({ ...v, name: e.target.value }));
                    if (driverFormErrors.name) {
                      setDriverFormErrors((err) => ({ ...err, name: '' }));
                    }
                  }}
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="db-mobile"
                label="Mobile Number"
                required
                error={driverFormErrors.mobile}
                hint="10 digits starting with 6, 7, 8, or 9"
                className="mb-0"
              >
                <input
                  id="db-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className={`form-control gcdms-control tabular-nums ${
                    driverFormErrors.mobile ? 'is-invalid' : ''
                  }`}
                  placeholder="9823044120"
                  value={driverFormValues.mobile}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setDriverFormValues((v) => ({ ...v, mobile: digits }));
                    if (driverFormErrors.mobile) {
                      setDriverFormErrors((err) => ({ ...err, mobile: '' }));
                    }
                  }}
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="db-emergency-mobile"
                label="Emergency Mobile Number"
                required
                error={driverFormErrors.emergencyMobile}
                hint="10 digits, different from primary mobile"
                className="mb-0"
              >
                <input
                  id="db-emergency-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className={`form-control gcdms-control tabular-nums ${
                    driverFormErrors.emergencyMobile ? 'is-invalid' : ''
                  }`}
                  placeholder="9823044199"
                  value={driverFormValues.emergencyMobile}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setDriverFormValues((v) => ({
                      ...v,
                      emergencyMobile: digits,
                    }));
                    if (driverFormErrors.emergencyMobile) {
                      setDriverFormErrors((err) => ({
                        ...err,
                        emergencyMobile: '',
                      }));
                    }
                  }}
                />
              </FormField>
            </div>

            <div className="col-12">
              <FormField
                id="db-address"
                label="Address"
                required
                error={driverFormErrors.address}
                className="mb-0"
              >
                <textarea
                  id="db-address"
                  rows={2}
                  className={`form-control gcdms-control ${
                    driverFormErrors.address ? 'is-invalid' : ''
                  }`}
                  placeholder="Enter complete residential address"
                  value={driverFormValues.address}
                  onChange={(e) => {
                    setDriverFormValues((v) => ({
                      ...v,
                      address: e.target.value,
                    }));
                    if (driverFormErrors.address) {
                      setDriverFormErrors((err) => ({ ...err, address: '' }));
                    }
                  }}
                />
              </FormField>
            </div>
          </div>

          <div className="fw-bold small text-uppercase text-secondary mb-2 pt-2 border-top">
            KYC Documents (JPG, JPEG, PNG, PDF · Max 5 MB)
          </div>
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6">
              <FormField
                id="db-aadhaar"
                label="Aadhaar Card"
                required={!editingDriver}
                error={driverFormErrors.aadhaarFile}
                hint={
                  driverFormValues.aadhaarFile
                    ? `Selected: ${driverFormValues.aadhaarFile.name} (${formatFileSize(
                        driverFormValues.aadhaarFile.size,
                      )})`
                    : editingDriver?.aadhaarFileName
                      ? `Current: ${editingDriver.aadhaarFileName} (XXXX-XXXX-${editingDriver.aadhaarLast4})`
                      : 'Accepted: JPG, JPEG, PNG, PDF (max 5 MB)'
                }
                className="mb-0"
              >
                <div className="input-group">
                  <span className="input-group-text">
                    <Upload size={15} aria-hidden="true" />
                  </span>
                  <input
                    ref={aadhaarInputRef}
                    id="db-aadhaar"
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                    className={`form-control gcdms-control ${
                      driverFormErrors.aadhaarFile ? 'is-invalid' : ''
                    }`}
                    onChange={(e) =>
                      handleDriverFileChange(
                        'aadhaarFile',
                        'Aadhaar Card',
                        e.target.files?.[0],
                      )
                    }
                  />
                </div>
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="db-dl"
                label="Driving Licence (DL)"
                required={!editingDriver}
                error={driverFormErrors.dlFile}
                hint={
                  driverFormValues.dlFile
                    ? `Selected: ${driverFormValues.dlFile.name} (${formatFileSize(
                        driverFormValues.dlFile.size,
                      )})`
                    : editingDriver?.dlFileName
                      ? `Current: ${editingDriver.dlFileName}`
                      : 'Accepted: JPG, JPEG, PNG, PDF (max 5 MB)'
                }
                className="mb-0"
              >
                <div className="input-group">
                  <span className="input-group-text">
                    <Upload size={15} aria-hidden="true" />
                  </span>
                  <input
                    ref={dlInputRef}
                    id="db-dl"
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                    className={`form-control gcdms-control ${
                      driverFormErrors.dlFile ? 'is-invalid' : ''
                    }`}
                    onChange={(e) =>
                      handleDriverFileChange(
                        'dlFile',
                        'Driving Licence (DL)',
                        e.target.files?.[0],
                      )
                    }
                  />
                </div>
              </FormField>
            </div>
          </div>

          <div className="fw-bold small text-uppercase text-secondary mb-2 pt-2 border-top">
            Login Details
          </div>
          <div className="row g-3 mb-3">
            <div className="col-12 col-sm-4">
              <FormField
                id="db-username"
                label="Username"
                required
                error={driverFormErrors.username}
                className="mb-0"
              >
                <input
                  id="db-username"
                  type="text"
                  className={`form-control gcdms-control font-mono-code ${
                    driverFormErrors.username ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. ramesh.sharma"
                  value={driverFormValues.username}
                  onChange={(e) => {
                    setDriverFormValues((v) => ({
                      ...v,
                      username: e.target.value,
                    }));
                    if (driverFormErrors.username) {
                      setDriverFormErrors((err) => ({ ...err, username: '' }));
                    }
                  }}
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-4">
              <FormField
                id="db-password"
                label={editingDriver ? 'New Password (Optional)' : 'Password'}
                required={!editingDriver}
                error={driverFormErrors.password}
                hint="Min 8 chars, upper, lower, number, special"
                className="mb-0"
              >
                <div className="gcdms-password-wrap">
                  <input
                    id="db-password"
                    type={showDriverPwd ? 'text' : 'password'}
                    className={`form-control gcdms-control ${
                      driverFormErrors.password ? 'is-invalid' : ''
                    }`}
                    placeholder={
                      editingDriver ? 'Leave blank to keep' : 'Enter password'
                    }
                    value={driverFormValues.password}
                    onChange={(e) => {
                      setDriverFormValues((v) => ({
                        ...v,
                        password: e.target.value,
                      }));
                      if (driverFormErrors.password) {
                        setDriverFormErrors((err) => ({
                          ...err,
                          password: '',
                        }));
                      }
                    }}
                  />
                  <Tooltip
                    content={showDriverPwd ? 'Hide password' : 'Show password'}
                  >
                    <button
                      type="button"
                      className="gcdms-password-toggle"
                      aria-label={
                        showDriverPwd ? 'Hide password' : 'Show password'
                      }
                      onClick={() => setShowDriverPwd((p) => !p)}
                    >
                      {showDriverPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </Tooltip>
                </div>
              </FormField>
            </div>

            <div className="col-12 col-sm-4">
              <FormField
                id="db-confirm-password"
                label="Confirm Password"
                required={
                  !editingDriver || driverFormValues.password.length > 0
                }
                error={driverFormErrors.confirmPassword}
                className="mb-0"
              >
                <div className="gcdms-password-wrap">
                  <input
                    id="db-confirm-password"
                    type={showDriverConfirmPwd ? 'text' : 'password'}
                    className={`form-control gcdms-control ${
                      driverFormErrors.confirmPassword ? 'is-invalid' : ''
                    }`}
                    placeholder="Confirm password"
                    value={driverFormValues.confirmPassword}
                    onChange={(e) => {
                      setDriverFormValues((v) => ({
                        ...v,
                        confirmPassword: e.target.value,
                      }));
                      if (driverFormErrors.confirmPassword) {
                        setDriverFormErrors((err) => ({
                          ...err,
                          confirmPassword: '',
                        }));
                      }
                    }}
                  />
                  <Tooltip
                    content={
                      showDriverConfirmPwd
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    <button
                      type="button"
                      className="gcdms-password-toggle"
                      aria-label={
                        showDriverConfirmPwd
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                      onClick={() => setShowDriverConfirmPwd((p) => !p)}
                    >
                      {showDriverConfirmPwd ? (
                        <EyeOff size={15} />
                      ) : (
                        <Eye size={15} />
                      )}
                    </button>
                  </Tooltip>
                </div>
              </FormField>
            </div>
          </div>

          <div className="pt-2 border-top">
            <div className="form-check">
              <input
                id="db-terms"
                type="checkbox"
                className={`form-check-input ${
                  driverFormErrors.termsAccepted ? 'is-invalid' : ''
                }`}
                checked={driverFormValues.termsAccepted}
                onChange={(e) => {
                  setDriverFormValues((v) => ({
                    ...v,
                    termsAccepted: e.target.checked,
                  }));
                  if (driverFormErrors.termsAccepted) {
                    setDriverFormErrors((err) => ({
                      ...err,
                      termsAccepted: '',
                    }));
                  }
                }}
              />
              <label htmlFor="db-terms" className="form-check-label small">
                I accept the{' '}
                <strong>Terms &amp; Conditions / Privacy Policy</strong> and
                confirm that the uploaded KYC documents belong to the delivery
                boy.{' '}
                <span className="gcdms-form-required" aria-hidden="true">
                  *
                </span>
              </label>
            </div>
            {driverFormErrors.termsAccepted && (
              <div className="invalid-feedback d-block fw-medium">
                {driverFormErrors.termsAccepted}
              </div>
            )}
          </div>
        </form>
      </AnimatedModal>

      {/* Create / Edit Agency Portal User Modal */}
      <AnimatedModal
        open={userFormOpen}
        onClose={() => setUserFormOpen(false)}
        title={editingUser ? 'Edit Agency User' : 'Create Agency User'}
        subtitle="Associate the user account with a registered agency and configure access credentials."
        size="lg"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary gcdms-btn gcdms-btn--sm"
              onClick={() => setUserFormOpen(false)}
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
            <div className="col-12">
              <FormField
                id="usr-agency"
                label="Associated Agency"
                required
                error={userFormErrors.agencyId}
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
                    userFormErrors.agencyId ? 'is-invalid' : ''
                  }`}
                  value={userFormValues.agencyId}
                  onChange={(e) => {
                    setUserFormValues((v) => ({ ...v, agencyId: e.target.value }));
                    if (userFormErrors.agencyId) {
                      setUserFormErrors((err) => ({ ...err, agencyId: '' }));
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

            <div className="col-12 col-sm-6">
              <FormField
                id="usr-fullname"
                label="User Name"
                required
                error={userFormErrors.fullName}
                className="mb-0"
              >
                <input
                  id="usr-fullname"
                  type="text"
                  className={`form-control gcdms-control ${
                    userFormErrors.fullName ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. Rajesh Kumar"
                  value={userFormValues.fullName}
                  onChange={(e) =>
                    setUserFormValues((v) => ({ ...v, fullName: e.target.value }))
                  }
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="usr-username"
                label="Username"
                required
                error={userFormErrors.username}
                className="mb-0"
              >
                <input
                  id="usr-username"
                  type="text"
                  className={`form-control gcdms-control font-mono-code ${
                    userFormErrors.username ? 'is-invalid' : ''
                  }`}
                  placeholder="e.g. rajesh.kumar"
                  value={userFormValues.username}
                  onChange={(e) =>
                    setUserFormValues((v) => ({ ...v, username: e.target.value }))
                  }
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="usr-email"
                label="Email Address"
                required
                error={userFormErrors.email}
                className="mb-0"
              >
                <input
                  id="usr-email"
                  type="email"
                  className={`form-control gcdms-control ${
                    userFormErrors.email ? 'is-invalid' : ''
                  }`}
                  placeholder="name@agency.demo"
                  value={userFormValues.email}
                  onChange={(e) =>
                    setUserFormValues((v) => ({ ...v, email: e.target.value }))
                  }
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="usr-mobile"
                label="Mobile Number"
                required
                error={userFormErrors.mobile}
                className="mb-0"
              >
                <input
                  id="usr-mobile"
                  type="tel"
                  className={`form-control gcdms-control ${
                    userFormErrors.mobile ? 'is-invalid' : ''
                  }`}
                  placeholder="+91 98220 33110"
                  value={userFormValues.mobile}
                  onChange={(e) =>
                    setUserFormValues((v) => ({ ...v, mobile: e.target.value }))
                  }
                />
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="usr-password"
                label={editingUser ? 'New Password (Optional)' : 'Password'}
                required={!editingUser}
                error={userFormErrors.password}
                hint="Min 8 chars: uppercase, lowercase, number & special character"
                className="mb-0"
              >
                <div className="gcdms-password-wrap">
                  <input
                    id="usr-password"
                    type={showUserPwd ? 'text' : 'password'}
                    className={`form-control gcdms-control ${
                      userFormErrors.password ? 'is-invalid' : ''
                    }`}
                    placeholder={
                      editingUser
                        ? 'Leave blank to keep unchanged'
                        : 'Enter strong password'
                    }
                    value={userFormValues.password}
                    onChange={(e) =>
                      setUserFormValues((v) => ({
                        ...v,
                        password: e.target.value,
                      }))
                    }
                  />
                  <Tooltip
                    content={showUserPwd ? 'Hide password' : 'Show password'}
                  >
                    <button
                      type="button"
                      className="gcdms-password-toggle"
                      aria-label={
                        showUserPwd ? 'Hide password' : 'Show password'
                      }
                      onClick={() => setShowUserPwd((p) => !p)}
                    >
                      {showUserPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </Tooltip>
                </div>
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="usr-confirm-password"
                label="Confirm Password"
                required={!editingUser || userFormValues.password.length > 0}
                error={userFormErrors.confirmPassword}
                className="mb-0"
              >
                <div className="gcdms-password-wrap">
                  <input
                    id="usr-confirm-password"
                    type={showUserConfirmPwd ? 'text' : 'password'}
                    className={`form-control gcdms-control ${
                      userFormErrors.confirmPassword ? 'is-invalid' : ''
                    }`}
                    placeholder="Re-enter password"
                    value={userFormValues.confirmPassword}
                    onChange={(e) =>
                      setUserFormValues((v) => ({
                        ...v,
                        confirmPassword: e.target.value,
                      }))
                    }
                  />
                  <Tooltip
                    content={
                      showUserConfirmPwd
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    <button
                      type="button"
                      className="gcdms-password-toggle"
                      aria-label={
                        showUserConfirmPwd
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                      onClick={() => setShowUserConfirmPwd((p) => !p)}
                    >
                      {showUserConfirmPwd ? (
                        <EyeOff size={15} />
                      ) : (
                        <Eye size={15} />
                      )}
                    </button>
                  </Tooltip>
                </div>
              </FormField>
            </div>

            <div className="col-12 col-sm-6">
              <FormField
                id="usr-role"
                label="Role"
                required
                error={userFormErrors.role}
                className="mb-0"
              >
                <select
                  id="usr-role"
                  className={`form-select gcdms-control ${
                    userFormErrors.role ? 'is-invalid' : ''
                  }`}
                  value={userFormValues.role}
                  onChange={(e) =>
                    setUserFormValues((v) => ({ ...v, role: e.target.value }))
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
                  value={userFormValues.status}
                  onChange={(e) =>
                    setUserFormValues((v) => ({ ...v, status: e.target.value }))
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
        open={Boolean(toggleUserTarget)}
        title={
          toggleUserTarget?.status === 'active'
            ? 'Deactivate User Account'
            : 'Activate User Account'
        }
        message={
          toggleUserTarget
            ? toggleUserTarget.status === 'active'
              ? `Deactivate ${toggleUserTarget.fullName} (@${toggleUserTarget.username})? They will be prevented from signing in.`
              : `Activate ${toggleUserTarget.fullName} (@${toggleUserTarget.username}) under ${toggleUserTarget.agencyName}?`
            : ''
        }
        confirmLabel={
          toggleUserTarget?.status === 'active' ? 'Deactivate' : 'Activate'
        }
        tone={toggleUserTarget?.status === 'active' ? 'warning' : 'primary'}
        onCancel={() => setToggleUserTarget(null)}
        onConfirm={handleConfirmUserToggle}
      />
    </>
  );
}
