import React from "react";
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { FormField, PasswordField } from '../components/FormField.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!email.trim()) nextErrors.email = 'Enter your email address.';
    else if (!emailPattern.test(email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Enter your password.';

    setErrors(nextErrors);
    setNotice('');
    if (Object.keys(nextErrors).length) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Unable to sign in. Please try again.');
      }

      setNotice(data.message || 'Login successful.');
      window.setTimeout(() => navigate('/dashboard'), 900);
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
      eyebrow="A PLACE TO PICK UP THE THREAD"
      headline={<>Your work,<br />in good company.</>}
      description="A considered space for your projects, notes, and the ideas you want to return to."
      footer={<>New to Commonplace? <Link to="/register">Create an account <span aria-hidden="true">↗</span></Link></>}
    >
      <div className="form-heading">
        <p className="eyebrow">WELCOME BACK</p>
        <h2>Sign in</h2>
        <p>Enter your details to continue to your workspace.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <FormField
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />
        <PasswordField
          id="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />
        {notice && <p className="form-notice" role="status">{notice}</p>}
        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">→</span>
        </button>
      </form>
      <p className="form-caption">Your workspace is just a few details away.</p>
    </AuthLayout>
  );
}
