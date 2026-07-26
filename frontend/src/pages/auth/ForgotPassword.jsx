import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, MailCheck } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import authService from '../../services/authService';
import { validateForm, isRequired, isValidEmail } from '../../utils/validators';
import { notifyApiError } from '../../utils/toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm({ email }, { email: [[isRequired, 'Email is required'], [isValidEmail, 'Enter a valid email']] });
    setError(errs.email || '');
    if (errs.email) return;

    setLoading(true);
    try {
      await authService.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      notifyApiError(err, 'Could not send the reset link. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint-50 text-mint-500">
          <MailCheck className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-ink">Check your inbox</h1>
        <p className="mt-2 text-sm text-ink-soft">
          If an account exists for <span className="font-semibold text-ink">{email}</span>, we've sent a link to
          reset your password.
        </p>
        <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Forgot your password?</h1>
      <p className="mt-1.5 text-sm text-ink-soft">Enter your email and we'll send you a link to reset it.</p>

      <form onSubmit={handleSubmit} className="mt-8">
        <Input
          label="Email address"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
        />
        <Button type="submit" variant="primary" className="w-full" loading={loading}>
          Send reset link
        </Button>
      </form>

      <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to login
      </Link>
    </div>
  );
};

export default ForgotPassword;
