import { createContext, useCallback, useContext, useMemo } from 'react';
import { demoUser, findUserByEmail } from '../data/users.js';
import { KEYS } from '../lib/storage.js';
import { tierForPoints } from '../lib/loyalty.js';
import { usePersistentState } from './usePersistentState.js';

const AuthContext = createContext(null);
const stripPw = ({ password, ...rest }) => rest;
const emailKey = (e) => String(e).trim().toLowerCase();

export function AuthProvider({ children }) {
  const [registered, setRegistered] = usePersistentState(KEYS.users, []); // [{id,name,email,password,phone,memberSince,...}]
  const [profiles, setProfiles] = usePersistentState(KEYS.profiles, {}); // email -> overrides for any user (addresses, points...)
  const [session, setSession] = usePersistentState(KEYS.session, null); // email or null

  const base = useMemo(() => {
    if (!session) return null;
    return findUserByEmail(session) || registered.find((u) => emailKey(u.email) === emailKey(session)) || null;
  }, [session, registered]);

  const user = useMemo(() => {
    if (!base) return null;
    const merged = { ...stripPw(base), ...(profiles[emailKey(base.email)] || {}) };
    merged.tier = tierForPoints(merged.points).name;
    return merged;
  }, [base, profiles]);

  const patchProfile = useCallback((patch) => {
    if (!session) return;
    setProfiles((p) => {
      const k = emailKey(session);
      const cur = p[k] || {};
      return { ...p, [k]: { ...cur, ...(typeof patch === 'function' ? patch({ ...stripPw(base || {}), ...cur }) : patch) } };
    });
  }, [session, setProfiles, base]);

  const login = useCallback((email, password) => {
    const e = emailKey(email);
    if (!e || !password) return { ok: false, error: 'Enter your email and password.' };
    const found = findUserByEmail(e) || registered.find((u) => emailKey(u.email) === e);
    if (!found || found.password !== password) return { ok: false, error: 'Incorrect email or password.' };
    setSession(found.email);
    return { ok: true };
  }, [registered, setSession]);

  const register = useCallback(({ name, email, password, phone = '' }) => {
    const e = emailKey(email);
    if (!name?.trim()) return { ok: false, error: 'Please enter your name.' };
    if (!/^\S+@\S+\.\S+$/.test(e)) return { ok: false, error: 'Enter a valid email address.' };
    if (!password || password.length < 8) return { ok: false, error: 'Password must be at least 8 characters.' };
    if (findUserByEmail(e) || registered.some((u) => emailKey(u.email) === e)) return { ok: false, error: 'An account with this email already exists. Try logging in.' };
    const u = {
      id: `u-${Date.now()}`, name: name.trim(), email: e, password, phone, memberSince: new Date().toISOString().slice(0, 10),
      points: 0, walletBalance: 0, addresses: [], preferences: { newsletter: false, sms: false, dietary: [], substitutions: 'ask' }, orderIds: [],
    };
    setRegistered((r) => [...r, u]);
    setSession(e);
    return { ok: true };
  }, [registered, setRegistered, setSession]);

  const logout = useCallback(() => setSession(null), [setSession]);
  const updateProfile = useCallback((fields) => patchProfile(fields), [patchProfile]);
  const addAddress = useCallback((addr) => patchProfile((u) => ({ addresses: [...(u.addresses || []), { ...addr, id: `a${Date.now()}`, isDefault: !(u.addresses || []).length }] })), [patchProfile]);
  const removeAddress = useCallback((id) => patchProfile((u) => ({ addresses: (u.addresses || []).filter((a) => a.id !== id) })), [patchProfile]);
  const setDefaultAddress = useCallback((id) => patchProfile((u) => ({ addresses: (u.addresses || []).map((a) => ({ ...a, isDefault: a.id === id })) })), [patchProfile]);
  const updatePreferences = useCallback((prefs) => patchProfile((u) => ({ preferences: { ...(u.preferences || {}), ...prefs } })), [patchProfile]);
  const addPoints = useCallback((n) => patchProfile((u) => ({ points: Math.max(0, (u.points || 0) + n) })), [patchProfile]);
  const adjustWallet = useCallback((delta) => patchProfile((u) => ({ walletBalance: Math.max(0, (u.walletBalance || 0) + delta) })), [patchProfile]);
  const redeemPoints = useCallback((points) => patchProfile((u) => {
    const use = Math.min(points, u.points || 0) - (Math.min(points, u.points || 0) % 100);
    return { points: (u.points || 0) - use, walletBalance: (u.walletBalance || 0) + use / 10 };
  }), [patchProfile]);

  const value = useMemo(() => ({
    user, isLoggedIn: !!user, login, register, logout, updateProfile, addAddress, removeAddress, setDefaultAddress,
    updatePreferences, addPoints, adjustWallet, redeemPoints, demoCredentials: { email: demoUser.email, password: demoUser.password },
  }), [user, login, register, logout, updateProfile, addAddress, removeAddress, setDefaultAddress, updatePreferences, addPoints, adjustWallet, redeemPoints]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
