import React from "react";
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { FormField, PasswordField } from '../components/FormField.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Enter your name.';
    if (!form.email.trim()) nextErrors.email = 'Enter your email address.';
    else if (!emailPattern.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!form.password) nextErrors.password = 'Create a password.';
    else if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    if (!form.confirmPassword) nextErrors.confirmPassword = 'Confirm your password.';
    else if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';

    setErrors(nextErrors);
    setNotice('');
    if (Object.keys(nextErrors).length) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed. Please try again.');
      }

      setNotice(data.message || 'Registration successful.');
      window.setTimeout(() => navigate('/login'), 1200);
    } catch (error) {
      setNotice(error instanceof TypeError
        ? 'Unable to connect to the server. Please try again.'
        : error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="MAKE ROOM FOR WHAT MATTERS"
      headline={<>A fresh page<br />starts here.</>}
      description="Bring your work and thinking into one calm, well-organised place. Start with the essentials."
      footer={<>Already have an account? <Link to="/login">Sign in <span aria-hidden="true">↗</span></Link></>}
    >
      <div className="form-heading">
        <p className="eyebrow">GET STARTED</p>
        <h2>Create your account</h2>
        <p>It only takes a moment to set up your space.</p>
      </div>

      <form className="auth-form register-form" onSubmit={handleSubmit} noValidate>
        <FormField
          id="name"
          label="Full name"
          value={form.name}
          onChange={updateField('name')}
          placeholder="Alex Morgan"
          autoComplete="name"
          error={errors.name}
        />
        <FormField
          id="email"
          label="Email address"
          type="email"
          value={form.email}
          onChange={updateField('email')}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />
        <PasswordField
          id="password"
          label="Create password"
          value={form.password}
          onChange={updateField('password')}
          autoComplete="new-password"
          error={errors.password}
        />
        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          value={form.confirmPassword}
          onChange={updateField('confirmPassword')}
          autoComplete="new-password"
          error={errors.confirmPassword}
        />
        {notice && <p className="form-notice" role="status">{notice}</p>}
        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'} <span aria-hidden="true">→</span>
        </button>
      </form>
    </AuthLayout>
  );
}
