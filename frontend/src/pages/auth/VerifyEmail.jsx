import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import useAuth from '../../hooks/useAuth';
import { validateForm, isRequired, isValidEmail } from '../../utils/validators';
import { notifyApiError } from '../../utils/toast';
import { dashboardPathForRole } from '../../utils/roleUtils';

const RESEND_COOLDOWN_SECONDS = 60;

const VerifyEmail = () => {
  const { verifyEmail, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(location.state?.email ? RESEND_COOLDOWN_SECONDS : 0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    timerRef.current = setInterval(() => setCooldown((c) => Math.max(c - 1, 0)), 1000);
    return () => clearInterval(timerRef.current);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(
      { email, otp },
      {
        email: [[isRequired, 'Email is required'], [isValidEmail, 'Enter a valid email address']],
        otp: [
          [isRequired, 'Enter the 6-digit code'],
          [(v) => /^\d{6}$/.test(v), 'Code must be exactly 6 digits'],
        ],
      }
    );
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setLoading(true);
    try {
      const user = await verifyEmail({ email, otp });
      navigate(dashboardPathForRole(user.role), { replace: true });
    } catch (error) {
      notifyApiError(error, 'Verification failed. Check the code and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const validationErrors = validateForm(
      { email },
      { email: [[isRequired, 'Email is required'], [isValidEmail, 'Enter a valid email address']] }
    );
    setErrors((prev) => ({ ...prev, email: validationErrors.email }));
    if (validationErrors.email) return;

    setResending(true);
    try {
      await resendOtp({ email });
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      notifyApiError(error, 'Could not resend the code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
        <ShieldCheck className="h-7 w-7" />
      </div>
      <h1 className="mt-5 font-display text-2xl font-bold text-ink text-center">Verify your email</h1>
      <p className="mt-2 text-sm text-ink-soft text-center">
        Enter the 6-digit code we sent to your email address. It expires in a few minutes.
      </p>

      <form onSubmit={handleVerify} className="mt-8">
        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          autoComplete="email"
        />
        <Input
          label="Verification code"
          name="otp"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          error={errors.otp}
        />

        <Button type="submit" variant="primary" className="w-full" loading={loading}>
          Verify &amp; continue
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-ink-soft">
        Didn't get a code?{' '}
        {cooldown > 0 ? (
          <span className="text-ink-faint">Resend available in {cooldown}s</span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="font-semibold text-primary-600 hover:underline disabled:opacity-50"
          >
            {resending ? 'Sending…' : 'Resend code'}
          </button>
        )}
      </div>

      <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to login
      </Link>
    </div>
  );
};

export default VerifyEmail;
