import { useContext } from 'react';
import { AuthContext } from './AuthContextValue';

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth requires an AuthProvider');
  return context;
}
