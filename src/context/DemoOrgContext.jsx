import { useCallback, useMemo, useState } from 'react';
import { INITIAL_AGENCIES, INITIAL_USERS } from '../data/mockGcdmsData';
import { DemoOrgContext } from './demoOrgStore';

export function DemoOrgProvider({ children }) {
  const [agencies, setAgencies] = useState(INITIAL_AGENCIES);
  const [users, setUsers] = useState(INITIAL_USERS);

  const addAgency = useCallback((agencyInput) => {
    const nextAgency = {
      ...agencyInput,
      id: `AG-${101 + Math.floor(100 + Math.random() * 899)}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setAgencies((prev) => [nextAgency, ...prev]);
    return nextAgency;
  }, []);

  const updateAgency = useCallback((id, updates) => {
    setAgencies((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    );
  }, []);

  const toggleAgencyStatus = useCallback((id) => {
    setAgencies((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'active' ? 'inactive' : 'active',
            }
          : item,
      ),
    );
  }, []);

  const addUser = useCallback((userInput) => {
    const { password: _pwd, confirmPassword: _cpwd, ...safeFields } = userInput;
    const nextUser = {
      ...safeFields,
      id: `USR-${201 + Math.floor(100 + Math.random() * 899)}`,
      lastLogin: 'Never (Pending first sign-in)',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setUsers((prev) => [nextUser, ...prev]);
    return nextUser;
  }, []);

  const updateUser = useCallback((id, updates) => {
    const { password: _pwd, confirmPassword: _cpwd, ...safeFields } = updates;
    setUsers((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...safeFields } : item,
      ),
    );
  }, []);

  const toggleUserStatus = useCallback((id) => {
    setUsers((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'active' ? 'inactive' : 'active',
            }
          : item,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({
      agencies,
      users,
      addAgency,
      updateAgency,
      toggleAgencyStatus,
      addUser,
      updateUser,
      toggleUserStatus,
    }),
    [
      agencies,
      users,
      addAgency,
      updateAgency,
      toggleAgencyStatus,
      addUser,
      updateUser,
      toggleUserStatus,
    ],
  );

  return (
    <DemoOrgContext.Provider value={value}>
      {children}
    </DemoOrgContext.Provider>
  );
}
