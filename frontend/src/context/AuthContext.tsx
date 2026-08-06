'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  onAuthStateChanged,
  User,
  signOut,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import Cookies from 'js-cookie';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  sendOtp: (phone: string, recaptchaContainerId: string) => Promise<ConfirmationResult>;
  verifyOtp: (confirmation: ConfirmationResult, otp: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Refresh token and store in cookie for the API interceptor
        const token = await firebaseUser.getIdToken();
        // httpOnly would be ideal but we store in js-cookie for SPA simplicity;
        // the gateway validates the token server-side on every request.
        Cookies.set('firebase_token', token, { secure: true, sameSite: 'strict', expires: 1 / 24 });
      } else {
        Cookies.remove('firebase_token');
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  async function sendOtp(phone: string, recaptchaContainerId: string): Promise<ConfirmationResult> {
    // reCAPTCHA is required by Firebase phone auth — we use invisible mode
    const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, { size: 'invisible' });
    return signInWithPhoneNumber(auth, phone, verifier);
  }

  async function verifyOtp(confirmation: ConfirmationResult, otp: string): Promise<void> {
    const result = await confirmation.confirm(otp);
    const token = await result.user.getIdToken();
    Cookies.set('firebase_token', token, { secure: true, sameSite: 'strict', expires: 1 / 24 });
  }

  async function logout(): Promise<void> {
    await signOut(auth);
    Cookies.remove('firebase_token');
  }

  return (
    <AuthContext.Provider value={{ user, loading, sendOtp, verifyOtp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
