import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import useAuth from '../../hooks/useAuth';
import { validateForm, isRequired, isValidEmail, isStrongPassword, passwordStrengthHint } from '../../utils/validators';
import { notifyApiError } from '../../utils/toast';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(values, {
      name: [[isRequired, 'Name is required']],
      email: [[isRequired, 'Email is required'], [isValidEmail, 'Enter a valid email address']],
      password: [[isRequired, 'Password is required'], [isStrongPassword, passwordStrengthHint]],
      confirmPassword: [
        [isRequired, 'Please confirm your password'],
        [(v) => v === values.password, 'Passwords do not match'],
      ],
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setLoading(true);
    try {
      await register({ name: values.name, email: values.email, phone: values.phone, password: values.password });
      // Registration now sends an OTP instead of logging the user in directly.
      navigate('/verify-email', { state: { email: values.email }, replace: true });
    } catch (error) {
      notifyApiError(error, 'Could not create your account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Create your player account</h1>
      <p className="mt-1.5 text-sm text-ink-soft">
        Register to build your profile and join live tournament auctions.
      </p>

      <form onSubmit={handleSubmit} className="mt-8">
        <Input label="Full name" name="name" icon={User} placeholder="Ravi Shastri" value={values.name} onChange={handleChange} error={errors.name} />
        <Input label="Email address" name="email" type="email" icon={Mail} placeholder="you@example.com" value={values.email} onChange={handleChange} error={errors.email} autoComplete="email" />
        <Input label="Phone number (optional)" name="phone" icon={Phone} placeholder="98765 43210" value={values.phone} onChange={handleChange} />
        <Input label="Password" name="password" type="password" icon={Lock} placeholder="••••••••" value={values.password} onChange={handleChange} error={errors.password} hint={passwordStrengthHint} autoComplete="new-password" />
        <Input label="Confirm password" name="confirmPassword" type="password" icon={Lock} placeholder="••••••••" value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />

        <Button type="submit" variant="primary" className="w-full" loading={loading}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary-600 hover:underline">
          Log in
        </Link>
      </p>

      <p className="mt-3 text-center text-xs text-ink-faint">
        Administrator and Auction Manager accounts are created internally and can't self-register here.
      </p>
    </div>
  );
};

export default Register;
