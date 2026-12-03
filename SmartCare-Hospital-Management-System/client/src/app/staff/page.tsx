
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, ArrowLeft, RefreshCw, UserPlus } from 'lucide-react';
import { apiRequest } from '@/lib/api';

type Staff = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  status: string;
  createdAt: string;
};

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  async function loadStaff() {
    try {
      setLoading(true);
      setError('');
      const result = await apiRequest('/staff');
      setStaff(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load staff');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStaff();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setBusy(true);
      setError('');
      setMessage('');

      const result = await apiRequest('/staff', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, password })
      });

      setMessage(result.message || 'Receptionist created successfully');
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');

      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create receptionist');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              SmartCare Administration
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Receptionist Management
            </h1>
            <p className="mt-1 text-slate-500">
              Create and manage hospital receptionist accounts.
            </p>
          </div>

          <button
            onClick={loadStaff}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw size={17} /> Refresh
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UserPlus size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">Add Receptionist</h2>
                <p className="text-xs text-slate-500">Create a new account</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Full Name
                </label>
                <input
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Phone Number
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <UserPlus size={18} />
                {busy ? 'Creating...' : 'Create Receptionist'}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Receptionist List
                </h2>
                <p className="text-sm text-slate-500">
                  All registered receptionists
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 px-4 py-2 text-blue-700">
                <Users size={18} className="inline" />
                <span className="ml-2 font-bold">{staff.length}</span>
              </div>
            </div>

            {loading ? (
              <p className="py-10 text-center text-slate-500">Loading...</p>
            ) : staff.length === 0 ? (
              <div className="py-12 text-center">
                <Users size={40} className="mx-auto mb-3 text-slate-300" />
                <p className="font-semibold text-slate-700">No receptionist found</p>
                <p className="mt-1 text-sm text-slate-500">
                  Create your first receptionist account.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="px-3 py-3">Name</th>
                      <th className="px-3 py-3">Email</th>
                      <th className="px-3 py-3">Phone</th>
                      <th className="px-3 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map((person) => (
                      <tr key={person._id} className="border-b border-slate-100">
                        <td className="px-3 py-4 font-semibold text-slate-800">
                          {person.name}
                        </td>
                        <td className="px-3 py-4 text-slate-600">
                          {person.email}
                        </td>
                        <td className="px-3 py-4 text-slate-600">
                          {person.phone || '—'}
                        </td>
                        <td className="px-3 py-4">
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                            {person.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

