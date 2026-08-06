'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConfirmationResult } from 'firebase/auth';
import { useAdminAuth } from '@/context/AdminAuthContext';
import toast from 'react-hot-toast';
import styles from './login.module.css';

export default function AdminLogin() {
  const router = useRouter();
  const { sendOtp, verifyOtp } = useAdminAuth();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const normalised = phone.startsWith('+') ? phone : `+237${phone.replace(/^0/, '')}`;
      const result = await sendOtp(normalised);
      setConfirmation(result);
      setStep('otp');
      toast.success('Code envoyé !');
    } catch (err: any) {
      toast.error(err.message ?? 'Erreur lors de l\'envoi du code.');
    } finally { setLoading(false); }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmation) return;
    setLoading(true);
    try {
      await verifyOtp(confirmation, otp);
      toast.success('Connexion admin réussie !');
      router.replace('/');
    } catch (err: any) {
      toast.error(err.message ?? 'Code incorrect ou accès refusé.');
      setStep('phone');
    } finally { setLoading(false); }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <span>Kamer</span><span>Admin</span>
        </div>
        <p className={styles.warning}>🔒 Accès réservé aux administrateurs</p>

        <h1 className={styles.title}>
          {step === 'phone' ? 'Connexion administrateur' : 'Code de vérification'}
        </h1>
        <p className={styles.subtitle}>
          {step === 'phone'
            ? 'Entrez votre numéro de téléphone administrateur'
            : `Code envoyé au +237${phone}. Vérifiez votre SMS.`}
        </p>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className={styles.form}>
            <div id="recaptcha-container" />
            <div className={styles.inputGroup}>
              <span className={styles.prefix}>🇨🇲 +237</span>
              <input
                type="tel" placeholder="6XX XXX XXX"
                value={phone} onChange={e => setPhone(e.target.value)}
                maxLength={9} inputMode="numeric" autoFocus required
              />
            </div>
            <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={loading}>
              {loading ? 'Envoi…' : 'Recevoir le code →'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className={styles.form}>
            <input
              type="text" placeholder="123456"
              value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g,'').slice(0,6))}
              maxLength={6} inputMode="numeric" autoFocus
              className={styles.otpInput} required
            />
            <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={loading || otp.length < 6}>
              {loading ? 'Vérification…' : 'Confirmer →'}
            </button>
            <button type="button" className={styles.back} onClick={() => setStep('phone')}>
              ← Changer de numéro
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
