
'use client';

import { useEffect, useState } from 'react';
import {
  Users,
  RefreshCw,
  ArrowLeft,
  UserPlus,
  X
} from 'lucide-react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';

type Patient = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  status: string;
  createdAt?: string;
};

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });

  async function loadPatients() {
    try {
      setLoading(true);
      setError('');

      const result = await apiRequest('/patients');
      setPatients(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load patients');
    } finally {
      setLoading(false);
    }
  }

  async function addPatient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const result = await apiRequest('/patients', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      setPatients((previous) => [result.data, ...previous]);

      setSuccess(result.message || 'Patient added successfully');

      setFormData({
        name: '',
        email: '',
        phone: '',
        password: ''
      });

      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add patient');
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      setUpdatingId(id);
      setError('');
      setSuccess('');

      const result = await apiRequest(`/patients/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      setPatients((previous) =>
        previous.map((patient) =>
          patient._id === id
            ? { ...patient, status: result.data.status }
            : patient
        )
      );

      setSuccess(result.message || 'Patient status updated successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed');
    } finally {
      setUpdatingId('');
    }
  }

  useEffect(() => {
    loadPatients();
  }, []);

  function statusStyle(status: string) {
    if (status === 'active') return 'bg-green-100 text-green-700';
    if (status === 'inactive') return 'bg-yellow-100 text-yellow-700';
    if (status === 'suspended') return 'bg-red-100 text-red-700';
    return 'bg-slate-100 text-slate-600';
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Patient Management
            </h1>
            <p className="mt-2 text-slate-500">
              View and manage registered patients.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setShowForm(!showForm);
                setError('');
                setSuccess('');
              }}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
            >
              {showForm ? <X size={17} /> : <UserPlus size={17} />}
              {showForm ? 'Close Form' : 'Add Patient'}
            </button>

            <button
              onClick={loadPatients}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {showForm && (
          <div className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-semibold text-slate-800">
              Register New Patient
            </h2>

            <form onSubmit={addPatient} className="grid gap-4 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Patient Name *
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter patient name"
                  className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email *
                </label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="patient@example.com"
                  className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Phone
                </label>
                <input
                  type="tel"
                  maxLength={20}
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="Enter phone number"
                  className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Password *
                </label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Register Patient'}
                </button>
              </div>

            </form>
          </div>
        )}

        <div className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-4 text-blue-600">
              <Users size={28} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Patients</p>
              <h2 className="text-3xl font-bold text-slate-800">
                {patients.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="text-lg font-semibold text-slate-800">
              Registered Patients
            </h2>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-500">
              Loading patients...
            </p>
          ) : patients.length === 0 ? (
            <p className="p-8 text-center text-slate-500">
              No patients found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="p-4">#</th>
                    <th className="p-4">Patient Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Manage Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {patients.map((patient, index) => (
                    <tr key={patient._id} className="hover:bg-slate-50">
                      <td className="p-4">{index + 1}</td>
                      <td className="p-4 font-medium text-slate-800">
                        {patient.name}
                      </td>
                      <td className="p-4 text-slate-600">{patient.email}</td>
                      <td className="p-4 text-slate-600">
                        {patient.phone || 'N/A'}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(patient.status)}`}
                        >
                          {patient.status || 'Unknown'}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">
                          {(['active', 'inactive', 'suspended'] as const).map(
                            (status) => (
                              <button
                                key={status}
                                onClick={() => updateStatus(patient._id, status)}
                                disabled={
                                  updatingId === patient._id ||
                                  patient.status === status
                                }
                                className={`rounded-md px-3 py-2 text-xs font-medium capitalize disabled:cursor-not-allowed disabled:opacity-40 ${
                                  status === 'active'
                                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                    : status === 'inactive'
                                    ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                    : 'bg-red-100 text-red-700 hover:bg-red-200'
                                }`}
                              >
                                {updatingId === patient._id
                                  ? 'Updating...'
                                  : status}
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
