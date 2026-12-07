
'use client';

import { useState } from 'react';

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (newPassword !== confirmPassword) {
      setMessage('নতুন Password এবং Confirm Password মিলছে না');
      return;
    }

    if (newPassword.length < 8) {
      setMessage('নতুন Password কমপক্ষে ৮ অক্ষরের হতে হবে');
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem('smartcare_token');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      if (!token) {
        throw new Error('প্রথমে Login করুন');
      }

      const response = await fetch(`${apiUrl}/auth/change-password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Password পরিবর্তন করা যায়নি');
      }

      setMessage('Password সফলভাবে পরিবর্তন হয়েছে!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'কিছু একটা সমস্যা হয়েছে'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full border rounded-lg p-3 pr-12 outline-none focus:ring-2 focus:ring-teal-500';

  const EyeButton = ({
    visible,
    toggle
  }: {
    visible: boolean;
    toggle: () => void;
  }) => (
    <button
      type="button"
      onClick={toggle}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-teal-600 text-xl"
      aria-label={visible ? 'Hide password' : 'Show password'}
    >
      {visible ? '🙈' : '👁️'}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#f3f8fb] flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-[#102b46] mb-2">
          Change Password
        </h1>

        <p className="text-gray-500 mb-6">
          আপনার Account-এর Password পরিবর্তন করুন।
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className={inputClass}
                placeholder="বর্তমান Password"
              />
              <EyeButton
                visible={showCurrent}
                toggle={() => setShowCurrent(!showCurrent)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                className={inputClass}
                placeholder="নতুন Password"
              />
              <EyeButton
                visible={showNew}
                toggle={() => setShowNew(!showNew)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className={inputClass}
                placeholder="আবার নতুন Password লিখুন"
              />
              <EyeButton
                visible={showConfirm}
                toggle={() => setShowConfirm(!showConfirm)}
              />
            </div>
          </div>

          {message && (
            <p className="text-sm text-center text-blue-700 bg-blue-50 p-3 rounded-lg">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0e9f91] hover:bg-teal-700 text-white font-semibold py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? 'পরিবর্তন হচ্ছে...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
