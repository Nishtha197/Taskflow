import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/userService';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { formatDate } from '../utils/dateUtils';
import {
  User as UserIcon,
  Mail,
  Lock,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LogOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ProfilePage: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  // Profile Name Form State
  const [name, setName] = useState(user?.name || '');
  const [isUpdatingName, setIsUpdatingName] = useState(false);
  const [nameMessage, setNameMessage] = useState<{ text: string; isError?: boolean } | null>(
    null
  );

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameMessage(null);

    if (!name.trim()) {
      setNameMessage({ text: 'Name cannot be empty', isError: true });
      return;
    }

    setIsUpdatingName(true);
    try {
      const updated = await userService.updateProfile(name.trim());
      updateUser(updated);
      setNameMessage({ text: 'Profile name updated successfully!' });
    } catch (err: any) {
      setNameMessage({
        text: err.response?.data?.message || 'Failed to update name',
        isError: true,
      });
    } finally {
      setIsUpdatingName(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (!currentPassword) {
      setPasswordMessage({ text: 'Current password is required', isError: true });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage({
        text: 'New password must be at least 6 characters long',
        isError: true,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ text: 'Passwords do not match', isError: true });
      return;
    }

    setIsChangingPassword(true);
    try {
      const msg = await userService.changePassword(currentPassword, newPassword);
      setPasswordMessage({ text: msg || 'Password changed successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordMessage({
        text: err.response?.data?.message || 'Failed to change password',
        isError: true,
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Profile & Account Settings
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Manage your personal details, credentials, and security preferences.
        </p>
      </div>

      {/* Account Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-100 text-brand-700 font-bold text-xl flex items-center justify-center ring-4 ring-brand-50 shadow-sm flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{user?.name}</h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Member since {formatDate(user?.createdAt)}</span>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          leftIcon={<LogOut className="w-4 h-4 text-rose-500" />}
          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 self-start sm:self-auto"
        >
          Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Details Form */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <UserIcon className="w-4 h-4 text-brand-600" />
            <h3 className="text-sm font-semibold text-slate-900">Personal Information</h3>
          </div>

          {nameMessage && (
            <div
              className={`p-3 rounded-lg mb-4 text-xs flex items-center gap-2 ${
                nameMessage.isError
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {nameMessage.isError ? (
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              )}
              <span>{nameMessage.text}</span>
            </div>
          )}

          <form onSubmit={handleUpdateName} className="space-y-4 flex-1 flex flex-col">
            <Input
              label="Full Name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 cursor-not-allowed"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Email addresses are uniquely bound to your user record and cannot be altered.
              </p>
            </div>

            <div className="mt-auto pt-4 border-t border-slate-100">
              <Button type="submit" size="sm" isLoading={isUpdatingName}>
                Update Profile
              </Button>
            </div>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <Lock className="w-4 h-4 text-brand-600" />
            <h3 className="text-sm font-semibold text-slate-900">Security & Password</h3>
          </div>

          {passwordMessage && (
            <div
              className={`p-3 rounded-lg mb-4 text-xs flex items-center gap-2 ${
                passwordMessage.isError
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {passwordMessage.isError ? (
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              )}
              <span>{passwordMessage.text}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 flex-1 flex flex-col">
            <Input
              label="Current Password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
            />

            <Input
              label="New Password"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
            />

            <Input
              label="Confirm New Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
            />

            <div className="mt-auto pt-4 border-t border-slate-100">
              <Button type="submit" size="sm" isLoading={isChangingPassword}>
                Change Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
