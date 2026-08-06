'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import Cookies from 'js-cookie';
import api from '@/lib/api';

interface AdminAuthCtx {
  user: User | null;
  loading: boolean;
  sendOtp: (phone: string) => Promise<ConfirmationResult>;
  verifyOtp: (confirmation: ConfirmationResult, otp: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AdminAuthCtx | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const token = await u.getIdToken();
        Cookies.set('admin_token', token, { secure: true, sameSite: 'strict', expires: 1 / 24 });
      } else {
        Cookies.remove('admin_token');
        Cookies.remove('is_admin');
      }
      setLoading(false);
    });
  }, []);

  async function sendOtp(phone: string): Promise<ConfirmationResult> {
    const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
    return signInWithPhoneNumber(auth, phone, verifier);
  }

  async function verifyOtp(confirmation: ConfirmationResult, otp: string): Promise<void> {
    const result = await confirmation.confirm(otp);
    const token = await result.user.getIdToken();
    Cookies.set('admin_token', token, { secure: true, sameSite: 'strict', expires: 1 / 24 });

    // Ask the gateway if this user has admin role
    const { data } = await api.get('/admin/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!data.isAdmin) {
      await signOut(auth);
      Cookies.remove('admin_token');
      throw new Error('Accès refusé — vous n\'êtes pas administrateur.');
    }
    Cookies.set('is_admin', 'true', { secure: true, sameSite: 'strict', expires: 1 / 24 });
  }

  async function logout(): Promise<void> {
    await signOut(auth);
    Cookies.remove('admin_token');
    Cookies.remove('is_admin');
  }

  return <Ctx.Provider value={{ user, loading, sendOtp, verifyOtp, logout }}>{children}</Ctx.Provider>;
}

export function useAdminAuth(): AdminAuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAdminAuth must be inside AdminAuthProvider');
  return ctx;
}
