import { useAuth } from '../context/auth-context';
import { acquireBrokerToken } from './broker-token';

const BROKER_URL = import.meta.env.VITE_BROKER_URL || '';
const BROKER_TENANT = import.meta.env.VITE_BROKER_TENANT || '';

export function useGoogleLogin() {
  const { googleLogin } = useAuth();

  return async function startGoogleLogin(): Promise<void> {
    if (!BROKER_URL || !BROKER_TENANT) {
      throw new Error('Google login is not configured');
    }
    const token = await acquireBrokerToken({
      brokerUrl: BROKER_URL,
      tenant: BROKER_TENANT,
    });
    await googleLogin(token);
  };
}
