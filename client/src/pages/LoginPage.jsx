import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const redirectPath = location.state?.from?.pathname || '/tasks';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!EMAIL_REGEX.test(email.trim())) {
            setError('Please enter a valid email address');
            return;
        }

        if (!password) {
            setError('Invalid email or password');
            return;
        }

        try {
            setSubmitting(true);
            await login({ email: email.trim(), password });
            navigate(redirectPath, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <h1 className="auth-brand">PulseWorks AI</h1>
            <p className="auth-subtitle">Sign in to your workspace</p>

            {error && <div className="alert-banner">{error}</div>}

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                    <label className="form-label" htmlFor="login-email">Email</label>
                    <input
                        id="login-email"
                        className="form-input"
                        type="email"
                        placeholder="name@college.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="form-field">
                    <label className="form-label" htmlFor="login-password">Password</label>
                    <input
                        id="login-password"
                        className="form-input"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                    {submitting ? 'Logging in...' : 'Log in'}
                </button>
            </form>

            <p className="auth-footer">
                <Link to="/signup" className="auth-link">
                    New here? Create a workspace
                </Link>
            </p>
        </>
    );
};

export default LoginPage;
