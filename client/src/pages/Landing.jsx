import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { LogIn, UserPlus, Sparkles, ShieldCheck, Bell, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />;
  }

  return (
    <div style={{ padding: '0.75rem 0 3rem 0', maxWidth: '960px', margin: '0 auto' }}>
      {/* Hero Section */}
      <section className="landing-hero">
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(255,255,255,0.12)',
          border: '1px solid rgba(255,255,255,0.2)',
          padding: '0.42rem 1.15rem',
          borderRadius: '50px',
          fontSize: '0.82rem',
          fontWeight: 700,
          marginBottom: '1.35rem',
          backdropFilter: 'blur(8px)'
        }}>
          <Sparkles size={15} color="#93c5fd" />
          <span>Official Campus Support & Resolution Platform</span>
        </div>

        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '0.9rem', color: 'white' }}>
          College Complaint Box
        </h1>

        <p style={{ fontSize: '1.02rem', color: '#dbeafe', maxWidth: '620px', margin: '0 auto 2.1rem auto', lineHeight: 1.65 }}>
          Report campus, classroom, hostel, lab, or network issues digitally — track live progress, receive instant updates, and verify fixes with photo proof.
        </p>

        {/* Action Cards: Login & Register */}
        <div className="form-grid-2" style={{ maxWidth: '650px', margin: '0 auto' }}>
          <Link to="/login" className="landing-action-card">
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
              boxShadow: '0 8px 20px rgba(37, 99, 235, 0.45)'
            }}>
              <LogIn size={25} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.3rem', color: 'white' }}>
              Sign In
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#dbeafe', margin: 0 }}>
              Student or Administrator login
            </p>
          </Link>

          <Link to="/register" className="landing-action-card">
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #10b981, #047857)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
              boxShadow: '0 8px 20px rgba(16, 185, 129, 0.4)'
            }}>
              <UserPlus size={25} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.3rem', color: 'white' }}>
              Create Account
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#dbeafe', margin: 0 }}>
              Register as a new student
            </p>
          </Link>
        </div>
      </section>

      {/* Feature Highlights Strip */}
      <div className="landing-feature-grid">
        <div className="card card-hover" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.45rem' }}>
            <div className="notif-item-icon notif-icon-info" style={{ marginTop: 0 }}>
              <Bell size={18} />
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Live Alerts & Tracking</h3>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
            Every ticket receives a unique <code style={{ fontWeight: 700 }}>CMP-YYYY-XXXX</code> ID with timeline updates and bell notifications.
          </p>
        </div>

        <div className="card card-hover" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.45rem' }}>
            <div className="notif-item-icon notif-icon-success" style={{ marginTop: 0 }}>
              <Camera size={18} />
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Photo Previews & Proof</h3>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
            Attach issue photos or PDFs and review verified after-fix proof photos before closing your ticket.
          </p>
        </div>

        <div className="card card-hover" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.45rem' }}>
            <div className="notif-item-icon notif-icon-warning" style={{ marginTop: 0 }}>
              <ShieldCheck size={18} />
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Transparent Closure</h3>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
            Students confirm fixes or reopen tickets if issues persist, and rate completed service quality.
          </p>
        </div>
      </div>
    </div>
  );
}
