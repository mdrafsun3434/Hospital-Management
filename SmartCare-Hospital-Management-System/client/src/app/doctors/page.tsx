
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Stethoscope, Search, ArrowLeft, RefreshCw, Users, Plus, X
} from 'lucide-react';
import { apiRequest } from '@/lib/api';

type Doctor = {
  _id: string;
  specialization: string;
  consultationFee: number;
  userId?: { name: string; email: string };
  departmentId?: { name: string };
};

type Department = {
  _id: string;
  name: string;
};

export default function DoctorsPage() {
  const router = useRouter();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    specialization: '',
    departmentId: '',
    consultationFee: ''
  });

  async function loadDoctors() {
    setLoading(true);
    setError('');

    try {
      const result = await apiRequest('/doctors');
      setDoctors(Array.isArray(result.data) ? result.data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load doctors');
    } finally {
      setLoading(false);
    }
  }

  async function loadDepartments() {
    try {
      const result = await apiRequest('/departments');
      setDepartments(Array.isArray(result.data) ? result.data : []);
    } catch {
      setError('Could not load departments');
    }
  }

  useEffect(() => {
    if (!localStorage.getItem('smartcare_token')) {
      router.push('/login');
      return;
    }

    loadDoctors();
    loadDepartments();
  }, []);

  async function addDoctor(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await apiRequest('/doctors', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          consultationFee: Number(form.consultationFee || 0)
        })
      });

      setSuccess('Doctor added successfully!');
      setForm({
        name: '',
        email: '',
        password: '',
        specialization: '',
        departmentId: '',
        consultationFee: ''
      });
      setShowForm(false);
      await loadDoctors();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add doctor');
    } finally {
      setSaving(false);
    }
  }

  const filteredDoctors = doctors.filter((doctor) => {
    const text = [
      doctor.userId?.name,
      doctor.userId?.email,
      doctor.specialization,
      doctor.departmentId?.name
    ].join(' ').toLowerCase();

    return text.includes(search.toLowerCase());
  });

  return (
    <main className="min-h-screen bg-[#f3f8fb]">
      <header className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-12">
        <Link href="/dashboard" className="text-xl font-extrabold text-[#102b46]">
          ✚ Smart<span className="text-teal-600">Care</span>
        </Link>
        <Link href="/dashboard" className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold">
          <ArrowLeft size={17} /> Dashboard
        </Link>
      </header>

      <section className="px-5 py-10 md:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-teal-700">HOSPITAL MANAGEMENT</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#102b46]">Doctor Management</h1>
            <p className="mt-2 text-slate-500">View and manage hospital doctors.</p>
          </div>

          <div className="flex gap-2">
            <button onClick={loadDoctors} disabled={loading} className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold shadow-sm">
              <RefreshCw size={17} /> Refresh
            </button>
            <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white">
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? 'Close Form' : 'Add New Doctor'}
            </button>
          </div>
        </div>

        {error && <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">{error}</p>}
        {success && <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">{success}</p>}

        {showForm && (
          <form onSubmit={addDoctor} className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-[#102b46]">Add New Doctor</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Doctor Name
                <input required minLength={2} value={form.name} onChange={e => setForm({...form, name:e.target.value})} className="mt-2 w-full rounded-xl border p-3" placeholder="Enter doctor name" />
              </label>

              <label className="text-sm font-semibold">
                Email
                <input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} className="mt-2 w-full rounded-xl border p-3" placeholder="doctor@example.com" />
              </label>

              <label className="text-sm font-semibold">
                Password
                <input required minLength={8} type="password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} className="mt-2 w-full rounded-xl border p-3" placeholder="Minimum 8 characters" />
              </label>

              <label className="text-sm font-semibold">
                Specialization
                <input required value={form.specialization} onChange={e => setForm({...form, specialization:e.target.value})} className="mt-2 w-full rounded-xl border p-3" placeholder="e.g. Cardiologist" />
              </label>

              <label className="text-sm font-semibold">
                Department
                <select value={form.departmentId} onChange={e => setForm({...form, departmentId:e.target.value})} className="mt-2 w-full rounded-xl border p-3">
                  <option value="">Select Department (Optional)</option>
                  {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Consultation Fee (৳)
                <input type="number" min="0" value={form.consultationFee} onChange={e => setForm({...form, consultationFee:e.target.value})} className="mt-2 w-full rounded-xl border p-3" placeholder="500" />
              </label>
            </div>

            <button disabled={saving} className="mt-6 rounded-xl bg-teal-600 px-6 py-3 font-bold text-white disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Doctor'}
            </button>
          </form>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="font-semibold text-slate-500">Total Doctors</p>
            <p className="mt-4 text-4xl font-extrabold text-[#102b46]">{loading ? '...' : doctors.length}</p>
            <Stethoscope className="mt-3 text-teal-600" size={24} />
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="font-semibold text-slate-500">Search Results</p>
            <p className="mt-4 text-4xl font-extrabold text-[#102b46]">{loading ? '...' : filteredDoctors.length}</p>
            <Users className="mt-3 text-blue-600" size={24} />
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-[#102b46]">All Doctors</h2>
            <div className="relative w-full sm:w-80">
              <Search size={18} className="absolute left-3 top-3 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctor..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 outline-none focus:border-teal-500" />
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-slate-500">Loading doctors...</p>
          ) : filteredDoctors.length === 0 ? (
            <p className="py-12 text-center text-slate-500">No doctors found.</p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 text-slate-500">
                    <th className="p-4">Doctor</th>
                    <th className="p-4">Specialization</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Consultation Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDoctors.map(doctor => (
                    <tr key={doctor._id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="p-4">
                        <p className="font-bold text-[#102b46]">{doctor.userId?.name || 'Unknown'}</p>
                        <p className="mt-1 text-xs text-slate-500">{doctor.userId?.email || 'No email'}</p>
                      </td>
                      <td className="p-4">{doctor.specialization}</td>
                      <td className="p-4">{doctor.departmentId?.name || 'Not assigned'}</td>
                      <td className="p-4 font-semibold text-teal-700">৳{doctor.consultationFee ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
