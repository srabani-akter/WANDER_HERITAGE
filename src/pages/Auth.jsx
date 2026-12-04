// =========================================================
// Login / Register — validated forms. Demo auth only:
// any email signs in; emails containing "admin" get the admin role.
// =========================================================
import React, { useState } from 'react';
import { Link, navigate } from '../router.jsx';
import { login, register } from '../services/userService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Field, Tabs } from '../components/ui/Bits.jsx';

export default function Auth({ query }) {
  const { setUser } = useAuth();
  const [mode, setMode] = useState(query.mode === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', agree: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const validate = () => {
    const e = {};
    if (mode === 'register' && form.name.trim().length < 2) e.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (mode === 'register') {
      if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
      if (!form.agree) e.agree = 'Please accept the Terms and Community Guidelines';
    }
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e); setServerError('');
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const res = mode === 'login' ? await login(form) : await register(form);
      setUser(res.data);
      navigate(query.next || (res.data.role === 'admin' ? '/admin' : '/dashboard'));
    } catch (err) { setServerError(err.message); }
    setBusy(false);
  };

  return (
    <div className="container section" style={{ maxWidth: 520 }}>
      <div className="card card-pad stack">
        <div style={{ textAlign: 'center' }}>
          <span className="logo-mark" style={{ margin: '0 auto 12px' }} aria-hidden="true">W</span>
          <h1 style={{ fontSize: 28 }}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="muted" style={{ margin: 0 }}>{mode === 'login' ? 'Sign in to save places and track requests.' : 'Save favourite sites, trips and booking requests.'}</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Tabs tabs={[{ id: 'login', label: 'Sign In' }, { id: 'register', label: 'Register' }]} value={mode} onChange={(m) => { setMode(m); setErrors({}); setServerError(''); }} />
        </div>
        <form className="stack" onSubmit={submit} noValidate>
          {mode === 'register' && <Field id="au-name" label="Name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />}
          <Field id="au-email" label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
          <Field id="au-pass" label="Password" type="password" value={form.password} onChange={set('password')} error={errors.password}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'} hint={mode === 'register' ? 'At least 8 characters' : undefined} />
          {mode === 'register' && <Field id="au-confirm" label="Confirm password" type="password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />}
          {mode === 'register' && (
            <div className="field">
              <label className="toggle" style={{ fontWeight: 400 }}>
                <input type="checkbox" checked={form.agree} onChange={set('agree')} />
                <span>I agree to the <Link to="/legal/terms">Terms</Link> and <Link to="/legal/guidelines">Community Guidelines</Link></span>
              </label>
              {errors.agree && <span className="field-error">{errors.agree}</span>}
            </div>
          )}
          {serverError && <div className="alert danger" role="alert">{serverError}</div>}
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create account'}</button>
        </form>
        <div className="alert info small">Demo sign-in: any email and 8+ character password works. Use an email containing "admin" to see the Admin Dashboard.</div>
      </div>
    </div>
  );
}
