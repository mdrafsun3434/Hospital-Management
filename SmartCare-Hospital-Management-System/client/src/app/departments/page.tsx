
'use client';

import { useEffect, useState } from 'react';
import {
  Building2,
  RefreshCw,
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  X
} from 'lucide-react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';

type Department = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  status: 'active' | 'inactive';
};

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState('');

  const [form, setForm] = useState({
    name: '',
    description: ''
  });

  async function loadDepartments() {
    try {
      setLoading(true);
      setError('');

      const result = await apiRequest('/departments/manage');
      setDepartments(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDepartments();
  }, []);

  function resetForm() {
    setForm({ name: '', description: '' });
    setEditingId('');
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.name.trim()) {
      setError('Department name is required');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      if (editingId) {
        await apiRequest(`/departments/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(form)
        });

        setSuccess('Department updated successfully');
      } else {
        await apiRequest('/departments', {
          method: 'POST',
          body: JSON.stringify(form)
        });

        setSuccess('Department added successfully');
      }

      resetForm();
      await loadDepartments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(department: Department) {
    setEditingId(department._id);
    setForm({
      name: department.name,
      description: department.description || ''
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function changeStatus(department: Department) {
    const newStatus = department.status === 'active' ? 'inactive' : 'active';

    try {
      setError('');
      setSuccess('');

      await apiRequest(`/departments/${department._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });

      setSuccess(`Department ${newStatus} successfully`);
      await loadDepartments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed');
    }
  }

  async function deleteDepartment(department: Department) {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${department.name}?`
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await apiRequest(`/departments/${department._id}`, {
        method: 'DELETE'
      });

      setSuccess('Department deactivated successfully');
      await loadDepartments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  const activeCount = departments.filter(d => d.status === 'active').length;
  const inactiveCount = departments.filter(d => d.status === 'inactive').length;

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
              Department Management
            </h1>
            <p className="mt-2 text-slate-500">
              Manage hospital departments from one place.
            </p>
          </div>

          <button
            onClick={loadDepartments}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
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

        {/* Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <Building2 size={25} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Departments</p>
                <h2 className="text-2xl font-bold text-slate-800">
                  {departments.length}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Active Departments</p>
            <h2 className="mt-2 text-2xl font-bold text-green-600">
              {activeCount}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Inactive Departments</p>
            <h2 className="mt-2 text-2xl font-bold text-red-600">
              {inactiveCount}
            </h2>
          </div>

        </div>

        {/* Add / Edit Form */}
        <div className="mb-8 rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            {editingId ? <Pencil size={21} /> : <Plus size={21} />}
            <h2 className="text-lg font-semibold text-slate-800">
              {editingId ? 'Edit Department' : 'Add New Department'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Department Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Example: Cardiology"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Write department description..."
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                  ? 'Update Department'
                  : 'Add Department'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex items-center gap-2 rounded-lg border px-5 py-3 text-slate-600 hover:bg-slate-100"
                >
                  <X size={17} />
                  Cancel
                </button>
              )}
            </div>

          </form>
        </div>

        {/* Department List */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

          <div className="border-b p-5">
            <h2 className="text-lg font-semibold text-slate-800">
              All Departments
            </h2>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-500">
              Loading departments...
            </p>
          ) : departments.length === 0 ? (
            <p className="p-8 text-center text-slate-500">
              No departments found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="p-4">#</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {departments.map((department, index) => (
                    <tr key={department._id} className="hover:bg-slate-50">

                      <td className="p-4">{index + 1}</td>

                      <td className="p-4 font-semibold text-slate-800">
                        {department.name}
                      </td>

                      <td className="p-4 text-slate-600">
                        {department.description || 'No description'}
                      </td>

                      <td className="p-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                          department.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {department.status}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">

                          <button
                            onClick={() => handleEdit(department)}
                            className="flex items-center gap-1 rounded-md bg-blue-100 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-200"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            onClick={() => changeStatus(department)}
                            className={`rounded-md px-3 py-2 text-xs font-medium ${
                              department.status === 'active'
                                ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                            }`}
                          >
                            {department.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>

                          {department.status === 'active' && (
                            <button
                              onClick={() => deleteDepartment(department)}
                              className="flex items-center gap-1 rounded-md bg-red-100 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-200"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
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
