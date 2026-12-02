import { createContext, useContext } from 'react';

export const DemoOrgContext = createContext(null);

export function useDemoOrg() {
  const ctx = useContext(DemoOrgContext);
  if (!ctx) {
    throw new Error('useDemoOrg must be used within a DemoOrgProvider');
  }
  return ctx;
}
