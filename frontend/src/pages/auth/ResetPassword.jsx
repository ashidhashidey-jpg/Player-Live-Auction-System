import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import authService from '../../services/authService';
import { validateForm, isRequired, isStrongPassword, passwordStrengthHint } from '../../utils/validators';
import { notifySuccess, notifyApiError } from '../../utils/toast';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [values, setValues] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(values, {
      password: [[isRequired, 'Password is required'], [isStrongPassword, passwordStrengthHint]],
      confirmPassword: [[(v) => v === values.password, 'Passwords do not match']],
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setLoading(true);
    try {
      await authService.resetPassword(token, { password: values.password });
      notifySuccess('Password reset successfully. Please log in.');
      navigate('/login');
    } catch (err) {
      notifyApiError(err, 'This reset link is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Set a new password</h1>
      <p className="mt-1.5 text-sm text-ink-soft">Choose a strong password for your account.</p>

      <form onSubmit={handleSubmit} className="mt-8">
        <Input label="New password" name="password" type="password" icon={Lock} value={values.password} onChange={handleChange} error={errors.password} hint={passwordStrengthHint} />
        <Input label="Confirm new password" name="confirmPassword" type="password" icon={Lock} value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
        <Button type="submit" variant="primary" className="w-full" loading={loading}>
          Reset password
        </Button>
      </form>

      <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to login
      </Link>
    </div>
  );
};

export default ResetPassword;
