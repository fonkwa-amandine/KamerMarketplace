'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ConfirmationResult } from 'firebase/auth';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import Link from 'next/link';
import styles from './login.module.css';

type Step = 'phone' | 'otp';

export default function LoginPage() {
  const router = useRouter();
  const { sendOtp, verifyOtp } = useAuth();

  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<HTMLDivElement>(null);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return;

    // Normalise to E.164 (+237XXXXXXXXX)
    const normalised = phone.startsWith('+') ? phone : `+237${phone.replace(/^0/, '')}`;

    setLoading(true);
    try {
      const result = await sendOtp(normalised, 'recaptcha-container');
      setConfirmation(result);
      setStep('otp');
      toast.success('Code envoyé par SMS !');
    } catch (err: any) {
      toast.error(err.message ?? 'Erreur lors de l\'envoi du SMS.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmation || otp.length < 6) return;

    setLoading(true);
    try {
      await verifyOtp(confirmation, otp);
      toast.success('Connexion réussie !');
      router.replace('/');
    } catch {
      toast.error('Code incorrect ou expiré. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <Link href="/" className={styles.logo}>
          <span>Kamer</span><span className={styles.logoLight}>Market</span>
        </Link>

        <h1 className={styles.title}>
          {step === 'phone' ? 'Connexion' : 'Vérification'}
        </h1>
        <p className={styles.subtitle}>
          {step === 'phone'
            ? 'Entrez votre numéro de téléphone pour recevoir un code'
            : `Code envoyé au ${phone}. Entrez-le ci-dessous.`}
        </p>

        {step === 'phone' && (
          <form onSubmit={handleSendOtp} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="phone">Numéro de téléphone</label>
              <div className={styles.phoneInput}>
                <span className={styles.prefix}>🇨🇲 +237</span>
                <input
                  id="phone"
                  type="tel"
                  placeholder="6XX XXX XXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={9}
                  inputMode="numeric"
                  autoFocus
                  required
                />
              </div>
            </div>

            {/* Invisible reCAPTCHA — Firebase requires this for phone auth */}
            <div id="recaptcha-container" ref={recaptchaRef} />

            <button type="submit" className={styles.submit} disabled={loading}>
              {loading ? 'Envoi en cours…' : 'Recevoir le code SMS →'}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="otp">Code à 6 chiffres</label>
              <input
                id="otp"
                type="text"
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                inputMode="numeric"
                autoFocus
                className={styles.otpInput}
                required
              />
            </div>

            <button type="submit" className={styles.submit} disabled={loading || otp.length < 6}>
              {loading ? 'Vérification…' : 'Confirmer →'}
            </button>

            <button
              type="button"
              className={styles.resend}
              onClick={() => setStep('phone')}
            >
              ← Changer de numéro
            </button>
          </form>
        )}

        <p className={styles.register}>
          Première fois ?{' '}
          <Link href="/auth/register">Créer un compte</Link>
        </p>
      </div>
    </main>
  );
}
