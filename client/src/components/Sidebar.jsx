import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  History,
  User,
  Building2,
  Users,
  ShieldAlert,
  Clock,
  Settings,
  X
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  if (!user) return null;

  const isStudent = user.role === 'student';

  const navClass = ({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`;

  return (
    <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingLeft: '0.5rem' }}>
        <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: 700 }}>
          {isStudent ? 'Student Workspace' : 'Administrator Portal'}
        </span>
        {onClose && (
          <button className="mobile-close-btn" onClick={onClose} aria-label="Close Menu">
            <X size={20} />
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {isStudent ? (
          <>
            <NavLink to="/student/dashboard" className={navClass} onClick={onClose}>
              <LayoutDashboard size={18} /> Dashboard
            </NavLink>
            <NavLink to="/student/complaints/new" className={navClass} onClick={onClose}>
              <PlusCircle size={18} /> Submit Complaint
            </NavLink>
            <NavLink to="/student/complaints" className={navClass} onClick={onClose}>
              <FileText size={18} /> My Complaints
            </NavLink>
            <NavLink to="/student/history" className={navClass} onClick={onClose}>
              <History size={18} /> Complaint History
            </NavLink>
            <NavLink to="/student/profile" className={navClass} onClick={onClose}>
              <User size={18} /> My Profile
            </NavLink>
            <NavLink to="/settings" className={navClass} onClick={onClose}>
              <Settings size={18} /> Settings & Theme
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/admin/dashboard" className={navClass} onClick={onClose}>
              <LayoutDashboard size={18} /> Overview
            </NavLink>
            <NavLink to="/admin/complaints" className={navClass} onClick={onClose}>
              <FileText size={18} /> Manage Complaints
            </NavLink>
            <NavLink to="/admin/departments" className={navClass} onClick={onClose}>
              <Building2 size={18} /> Departments
            </NavLink>
            <NavLink to="/admin/staff" className={navClass} onClick={onClose}>
              <Users size={18} /> Staff Directory
            </NavLink>
            <NavLink to="/admin/login-history" className={navClass} onClick={onClose}>
              <Clock size={18} /> Login Audit Logs
            </NavLink>
            <NavLink to="/admin/profile" className={navClass} onClick={onClose}>
              <User size={18} /> Admin Profile
            </NavLink>
            <NavLink to="/settings" className={navClass} onClick={onClose}>
              <Settings size={18} /> Settings & Theme
            </NavLink>
          </>
        )}
      </div>

      <div className={`sidebar-role-card ${isStudent ? '' : 'admin'}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          {isStudent ? <User size={16} color="var(--primary-500)" /> : <ShieldAlert size={16} color="#ef4444" />}
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: isStudent ? 'var(--primary-500)' : '#ef4444' }}>
            {isStudent ? 'Need Assistance?' : 'Admin Privileges'}
          </span>
        </div>
        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: 0 }}>
          {isStudent ? 'Track your ticket updates and proof photos in real-time.' : 'Full campus moderation and resolution control.'}
        </p>
      </div>
    </aside>
  );
}
