import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth-context';
import { useGoogleLogin } from '../hooks/use-google-login';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const { login, changePassword } = useAuth();
  const navigate = useNavigate();

  const startGoogleLogin = useGoogleLogin();

  async function handleGoogle() {
    setError('');
    try {
      await startGoogleLogin();
      navigate('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google login failed');
    }
  }

  // @octiq-login-extensions

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err: unknown) {
      const e = err as Error & { code?: string; status?: number };
      if (e.code === 'password_change_required' || e.status === 403) {
        setMustChangePassword(true);
        setError('Set a new password to continue.');
        return;
      }
      setError(e.message);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      await changePassword(email, password, newPassword);
      setPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setMustChangePassword(false);
      await login(email, newPassword);
      navigate('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Password change failed');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form
        onSubmit={mustChangePassword ? handleChangePassword : handleLogin}
        className="bg-white p-8 rounded-lg shadow-md w-full max-w-md space-y-4"
      >
        <h1 className="text-2xl font-bold text-center">
          {mustChangePassword ? 'Set a new password' : 'Login'}
        </h1>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {import.meta.env.VITE_OAUTH_GOOGLE === 'true' && !mustChangePassword && (
          <>
            <button
              type="button"
              onClick={handleGoogle}
              className="w-full border border-input py-2 rounded-md flex items-center justify-center gap-2 hover:bg-accent"
            >
              <span className="font-medium">Continue with Google</span>
            </button>
            <div className="text-center text-xs text-muted-foreground">OR</div>
          </>
        )}
        {/* @octiq-login-providers */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="w-full px-3 py-2 border rounded-md"
          required
        />
        <input
          type="password"
          placeholder={mustChangePassword ? 'Temporary password' : 'Password'}
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full px-3 py-2 border rounded-md"
          required
        />
        {mustChangePassword && (
          <>
            <input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              required
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              required
            />
          </>
        )}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
        >
          {mustChangePassword ? 'Update password and sign in' : 'Login'}
        </button>
        {!mustChangePassword && (
          <p className="text-sm text-center">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 hover:underline">
              Register
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
