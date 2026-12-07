import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SignupPage = () => {
    const { signup } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('Name is required');
            return;
        }

        if (!EMAIL_REGEX.test(email.trim())) {
            setError('Please enter a valid email address');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        try {
            setSubmitting(true);
            await signup({
                name: name.trim(),
                email: email.trim(),
                password
            });
            navigate('/tasks', { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to create workspace');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <h1 className="auth-brand">PulseWorks AI</h1>
            <p className="auth-subtitle">Create your workspace account</p>

            {error && <div className="alert-banner">{error}</div>}

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                    <label className="form-label" htmlFor="signup-name">Full name</label>
                    <input
                        id="signup-name"
                        className="form-input"
                        type="text"
                        placeholder="Alex Johnson"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                <div className="form-field">
                    <label className="form-label" htmlFor="signup-email">Email</label>
                    <input
                        id="signup-email"
                        className="form-input"
                        type="email"
                        placeholder="name@college.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="form-field">
                    <label className="form-label" htmlFor="signup-password">Password</label>
                    <input
                        id="signup-password"
                        className="form-input"
                        type="password"
                        placeholder="At least 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                    {submitting ? 'Creating workspace...' : 'Create workspace'}
                </button>
            </form>

            <p className="auth-footer">
                <Link to="/login" className="auth-link">
                    Already have a workspace? Log in
                </Link>
            </p>
        </>
    );
};

export default SignupPage;
