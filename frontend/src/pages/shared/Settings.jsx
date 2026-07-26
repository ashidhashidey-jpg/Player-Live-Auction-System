import { useState } from 'react';
import { Lock } from 'lucide-react';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useThemeContext } from '../../context/ThemeContext';
import authService from '../../services/authService';
import { validateForm, isRequired, minLength } from '../../utils/validators';
import { notifySuccess, notifyApiError } from '../../utils/toast';
import { Sun, Moon } from 'lucide-react';

const Settings = () => {
  const { theme, toggleTheme } = useThemeContext();
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(values, {
      currentPassword: [[isRequired, 'Current password is required']],
      newPassword: [[isRequired, 'New password is required'], [(v) => minLength(v, 6), 'Minimum 6 characters']],
      confirmPassword: [[(v) => v === values.newPassword, 'Passwords do not match']],
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setLoading(true);
    try {
      await authService.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      notifySuccess('Password changed. Please log in again next time with your new password.');
      setValues({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      notifyApiError(error, 'Could not change your password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-lg">
      <Card>
        <h3 className="font-display font-semibold text-ink">Appearance</h3>
        <p className="mt-1 text-sm text-ink-soft">Choose how Auction11 looks on this device.</p>
        <button
          onClick={toggleTheme}
          className="mt-4 flex items-center gap-2 rounded-xl border border-primary-100 px-4 py-2.5 text-sm font-medium text-ink hover:bg-primary-50"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          Switch to {theme === 'light' ? 'dark' : 'light'} mode
        </button>
      </Card>

      <Card>
        <h3 className="font-display font-semibold text-ink">Change password</h3>
        <p className="mt-1 text-sm text-ink-soft">Use a strong password you don't use elsewhere.</p>

        <form onSubmit={handleSubmit} className="mt-5">
          <Input label="Current password" name="currentPassword" type="password" icon={Lock} value={values.currentPassword} onChange={handleChange} error={errors.currentPassword} />
          <Input label="New password" name="newPassword" type="password" icon={Lock} value={values.newPassword} onChange={handleChange} error={errors.newPassword} />
          <Input label="Confirm new password" name="confirmPassword" type="password" icon={Lock} value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
          <Button type="submit" variant="primary" loading={loading}>
            Update password
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default Settings;
