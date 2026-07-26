import { useAuthContext } from '../context/AuthContext';

/** Convenience re-export so pages can `import { useAuth } from '@/hooks/useAuth'` */
const useAuth = useAuthContext;

export default useAuth;
