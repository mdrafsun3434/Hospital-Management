
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CalendarDays,
  ArrowLeft,
  RefreshCw,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { apiRequest } from '@/lib/api';

type Doctor = {
  _id: string;
  specialization: string;
  consultationFee: number;
  userId?: { name: string; email: string };
  departmentId?: { name: string };
};

type Patient = {
  _id: string;
  name: string;
  email: string;
};

type Appointment = {
  _id: string;
  appointmentNumber: string;
  appointmentDate: string;
  startTime: string;
  status: string;
  reason?: string;
  patientId?: { name: string; email: string };
  doctorId?: {
    userId?: { name: string };
    specialization: string;
  };
};

export default function AppointmentsPage() {
  const router = useRouter();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    patientId: '',
    doctorId: '',
    appointmentDate: '',
    startTime: '',
    reason: ''
  });

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      const user = JSON.parse(
        localStorage.getItem('smartcare_user') || '{}'
      );

      setRole(user.role || '');

      const [doctorResult, appointmentResult] = await Promise.all([
        apiRequest('/doctors'),
        apiRequest('/appointments')
      ]);

      setDoctors(doctorResult.data || []);
      setAppointments(appointmentResult.data || []);

      if (user.role === 'admin' || user.role === 'receptionist') {
        const patientResult = await apiRequest('/patients');
        setPatients(patientResult.data || []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!localStorage.getItem('smartcare_token')) {
      router.push('/login');
      return;
    }

    loadData();
  }, []);

  async function bookAppointment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify(form)
      });

      setSuccess('Appointment booked successfully!');

      setForm({
        patientId: '',
        doctorId: '',
        appointmentDate: '',
        startTime: '',
        reason: ''
      });

      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Booking failed');
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    setError('');
    setSuccess('');

    try {
      await apiRequest(`/appointments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      setSuccess(`Appointment ${status} successfully!`);
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Status update failed');
    } finally {
      setUpdatingId('');
    }
  }

  function statusColor(status: string) {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  }

  const canManage = role === 'admin' || role === 'receptionist';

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

      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-teal-700">HOSPITAL MANAGEMENT</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#102b46]">
              Appointment Management
            </h1>
            <p className="mt-2 text-slate-500">
              Manage hospital appointments and booking status.
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold shadow-sm"
          >
            <RefreshCw size={17} /> Refresh
          </button>
        </div>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {success && (
          <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {success}
          </p>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={bookAppointment}
            className="rounded-2xl bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex items-center gap-3">
              <CalendarDays className="text-teal-600" size={26} />
              <h2 className="text-xl font-bold text-[#102b46]">
                Book New Appointment
              </h2>
            </div>

            {canManage && (
              <label className="block text-sm font-semibold">
                Select Patient
                <select
                  required
                  value={form.patientId}
                  onChange={e => setForm({...form, patientId: e.target.value})}
                  className="mt-2 w-full rounded-xl border p-3"
                >
                  <option value="">Choose a patient</option>
                  {patients.map(p => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.email})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="mt-5 block text-sm font-semibold">
              Select Doctor
              <select
                required
                value={form.doctorId}
                onChange={e => setForm({...form, doctorId:e.target.value})}
                className="mt-2 w-full rounded-xl border p-3"
              >
                <option value="">Choose a doctor</option>
                {doctors.map(d => (
                  <option key={d._id} value={d._id}>
                    {d.userId?.name || 'Doctor'} - {d.specialization}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-5 block text-sm font-semibold">
              Appointment Date
              <input
                required
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={form.appointmentDate}
                onChange={e => setForm({...form, appointmentDate:e.target.value})}
                className="mt-2 w-full rounded-xl border p-3"
              />
            </label>

            <label className="mt-5 block text-sm font-semibold">
              Appointment Time
              <input
                required
                type="time"
                value={form.startTime}
                onChange={e => setForm({...form, startTime:e.target.value})}
                className="mt-2 w-full rounded-xl border p-3"
              />
            </label>

            <label className="mt-5 block text-sm font-semibold">
              Reason for Visit
              <textarea
                rows={3}
                value={form.reason}
                onChange={e => setForm({...form, reason:e.target.value})}
                className="mt-2 w-full rounded-xl border p-3"
                placeholder="Describe your problem..."
              />
            </label>

            <button
              disabled={
                saving ||
                doctors.length === 0 ||
                (canManage && patients.length === 0)
              }
              className="mt-6 w-full rounded-xl bg-teal-600 p-3 font-bold text-white disabled:opacity-50"
            >
              {saving ? 'Booking...' : 'Book Appointment'}
            </button>
          </form>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-[#102b46]">
              Appointment List
            </h2>

            {loading ? (
              <p className="py-10 text-center text-slate-500">Loading...</p>
            ) : appointments.length === 0 ? (
              <p className="py-10 text-center text-slate-500">
                No appointments found.
              </p>
            ) : (
              <div className="space-y-4">
                {appointments.map(a => (
                  <div
                    key={a._id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    {canManage && (
                      <p className="font-bold text-[#102b46]">
                        Patient: {a.patientId?.name || 'Unknown'}
                      </p>
                    )}

                    <p className="mt-1 font-semibold text-[#102b46]">
                      Doctor: {a.doctorId?.userId?.name || 'Doctor'}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {a.doctorId?.specialization}
                    </p>

                    <p className="mt-2 text-sm">
                      Date: {new Date(a.appointmentDate).toLocaleDateString()}
                    </p>

                    <p className="text-sm">Time: {a.startTime}</p>

                    {a.reason && (
                      <p className="mt-1 text-sm text-slate-600">
                        Reason: {a.reason}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusColor(a.status)}`}>
                        {a.status}
                      </span>

                      <span className="text-xs text-slate-400">
                        {a.appointmentNumber}
                      </span>
                    </div>

                    {canManage && a.status !== 'cancelled' && a.status !== 'completed' && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {a.status === 'pending' && (
                          <button
                            disabled={updatingId === a._id}
                            onClick={() => updateStatus(a._id, 'confirmed')}
                            className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                          >
                            <CheckCircle size={15} />
                            Confirm
                          </button>
                        )}

                        {a.status === 'confirmed' && (
                          <button
                            disabled={updatingId === a._id}
                            onClick={() => updateStatus(a._id, 'completed')}
                            className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                          >
                            <CheckCircle size={15} />
                            Complete
                          </button>
                        )}

                        <button
                          disabled={updatingId === a._id}
                          onClick={() => {
                            if (window.confirm('এই Appointment Cancel করতে চাও?')) {
                              updateStatus(a._id, 'cancelled');
                            }
                          }}
                          className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          <XCircle size={15} />
                          Cancel
                        </button>
                      </div>
                    )}

                    {updatingId === a._id && (
                      <p className="mt-2 text-xs text-slate-500">
                        Updating status...
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
