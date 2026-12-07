
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  Building2,
  UserCog,
  LogOut,
  Menu,
  HeartPulse,
  RefreshCw,
  Clock
} from 'lucide-react';

import { apiRequest } from '@/lib/api';
import NotificationBell from './NotificationBell';

type User = {
  name: string;
  email: string;
  role: string;
};

type Stats = {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  totalDepartments: number;
};

type Appointment = {
  _id: string;
  appointmentNumber: string;
  patientId?: { name: string };
  doctorId?: { userId?: { name: string } };
  appointmentDate: string;
  startTime: string;
  status: string;
};

export default function Dashboard() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function loadDashboard() {
    try {
      setError('');

      const userResult = await apiRequest('/auth/me');
      setUser(userResult.data);

      if (['admin', 'receptionist'].includes(userResult.data.role)) {
        const [statsResult, appointmentResult] = await Promise.all([
          apiRequest('/dashboard/stats'),
          apiRequest('/appointments')
        ]);

        setStats(statsResult.data);
        setAppointments(appointmentResult.data.slice(0, 5));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function logout() {
    localStorage.removeItem('smartcare_token');
    localStorage.removeItem('smartcare_user');
    router.push('/login');
  }

  const menus = [
    { title: 'Dashboard', link: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'receptionist'] },
    { title: 'Appointments', link: '/appointments', icon: CalendarDays, roles: ['admin', 'receptionist'] },
    { title: 'Patients', link: '/patients', icon: Users, roles: ['admin', 'receptionist'] },
    { title: 'Doctors', link: '/doctors', icon: Stethoscope, roles: ['admin', 'receptionist'] },
    { title: 'Departments', link: '/departments', icon: Building2, roles: ['admin'] },
    { title: 'Staff Management', link: '/staff', icon: UserCog, roles: ['admin'] }
  ];

  const visibleMenus = menus.filter(item =>
    item.roles.includes(user?.role || '')
  );

  const overview = [
    { title: 'Total Doctors', value: stats?.totalDoctors ?? 0, icon: Stethoscope, color: 'bg-blue-100 text-blue-700' },
    { title: 'Total Patients', value: stats?.totalPatients ?? 0, icon: Users, color: 'bg-green-100 text-green-700' },
    { title: 'Appointments', value: stats?.totalAppointments ?? 0, icon: CalendarDays, color: 'bg-purple-100 text-purple-700' },
    { title: 'Departments', value: stats?.totalDepartments ?? 0, icon: Building2, color: 'bg-orange-100 text-orange-700' }
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="font-semibold text-blue-700">Loading SmartCare...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-red-600">{error}</p>
        <button onClick={loadDashboard} className="mt-4 rounded-lg bg-blue-700 px-5 py-2 text-white">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">

      {sidebarOpen && (
        <button
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
          <div className="rounded-xl bg-blue-600 p-2">
            <HeartPulse size={26} />
          </div>
          <div>
            <h1 className="text-xl font-bold">SmartCare</h1>
            <p className="text-xs text-slate-400">Hospital Management</p>
          </div>
        </div>

        <div className="px-5 py-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Main Menu</p>
          <nav className="space-y-2">
            {visibleMenus.map(item => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.link}
                  href={item.link}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${item.link === '/dashboard' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                >
                  <Icon size={19} />
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-5">
          <p className="truncate font-semibold">{user?.name}</p>
          <p className="mb-4 truncate text-xs text-slate-400">{user?.role}</p>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 transition hover:bg-slate-800">
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-64">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden">
              <Menu size={24} />
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Dashboard</h2>
              <p className="text-xs text-slate-500">SmartCare Administration</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
              <p className="text-xs capitalize text-slate-500">{user?.role}</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="p-5 sm:p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Welcome, {user?.name}!
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your hospital activities from one place.
            </p>
          </div>

          {stats && (
            <>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Hospital Overview</h2>
                  <p className="mt-1 text-sm text-slate-500">Updated information from database</p>
                </div>
                <button onClick={loadDashboard} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm hover:bg-slate-50">
                  <RefreshCw size={16} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {overview.map(item => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-500">{item.title}</p>
                        <div className={`rounded-xl p-3 ${item.color}`}>
                          <Icon size={23} />
                        </div>
                      </div>
                      <h3 className="mt-5 text-3xl font-bold text-slate-900">{item.value}</h3>
                      <p className="mt-2 text-xs text-slate-400">Updated from database</p>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="mb-5 mt-10">
            <h2 className="text-xl font-bold text-slate-800">Quick Access</h2>
            <p className="mt-1 text-sm text-slate-500">Quickly access your daily tasks.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visibleMenus.filter(item => item.link !== '/dashboard').map(item => {
              const Icon = item.icon;
              return (
                <Link key={item.link} href={item.link} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
                  <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon size={25} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">Manage {item.title.toLowerCase()}</p>
                  <p className="mt-4 text-sm font-semibold text-blue-700">Open Section →</p>
                </Link>
              );
            })}
          </div>

          {['admin', 'receptionist'].includes(user?.role || '') && (
            <section className="mt-10">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Recent Appointments</h2>
                  <p className="mt-1 text-sm text-slate-500">Latest five appointment records</p>
                </div>
                <Link href="/appointments" className="text-sm font-semibold text-blue-700 hover:underline">
                  View All
                </Link>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {appointments.length === 0 ? (
                  <p className="p-8 text-center text-sm text-slate-500">
                    No appointments found.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="px-5 py-4">Appointment</th>
                          <th className="px-5 py-4">Patient</th>
                          <th className="px-5 py-4">Doctor</th>
                          <th className="px-5 py-4">Date & Time</th>
                          <th className="px-5 py-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {appointments.map(appointment => (
                          <tr key={appointment._id} className="hover:bg-slate-50">
                            <td className="px-5 py-4 font-medium text-slate-700">
                              {appointment.appointmentNumber || 'N/A'}
                            </td>
                            <td className="px-5 py-4 text-slate-600">
                              {appointment.patientId?.name || 'Unknown'}
                            </td>
                            <td className="px-5 py-4 text-slate-600">
                              {appointment.doctorId?.userId?.name || 'Unknown'}
                            </td>
                            <td className="px-5 py-4 text-slate-600">
                              <div>{new Date(appointment.appointmentDate).toLocaleDateString()}</div>
                              <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                                <Clock size={12} />
                                {appointment.startTime}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                appointment.status === 'completed'
                                  ? 'bg-green-100 text-green-700'
                                  : appointment.status === 'cancelled'
                                  ? 'bg-red-100 text-red-700'
                                  : appointment.status === 'confirmed'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {appointment.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            © 2026 SmartCare Hospital Management System
          </footer>
        </div>
      </main>
    </div>
  );
}
