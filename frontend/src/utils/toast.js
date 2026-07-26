import toast from 'react-hot-toast';

const base = {
  style: {
    borderRadius: '14px',
    background: '#2D2A45',
    color: '#FFFFFF',
    fontSize: '14px',
    padding: '12px 16px',
  },
};

export const notifySuccess = (message) =>
  toast.success(message, { ...base, iconTheme: { primary: '#34D399', secondary: '#2D2A45' } });

export const notifyError = (message) =>
  toast.error(message, { ...base, iconTheme: { primary: '#F472B6', secondary: '#2D2A45' } });

export const notifyInfo = (message) => toast(message, base);

/** Extracts a human-readable message from an Axios error thrown by the API. */
export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  // Validation failures come back as { message: 'Validation failed', errors: ['password: ...', ...] }
  if (data?.errors?.length) {
    return data.errors.join(' • ');
  }
  return data?.message || error?.message || fallback;
};

export const notifyApiError = (error, fallback) => notifyError(extractErrorMessage(error, fallback));
