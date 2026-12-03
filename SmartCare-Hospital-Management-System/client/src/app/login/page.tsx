'use client';
import Link from 'next/link';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {apiRequest} from '@/lib/api';
export default function Login(){
 const [email,setEmail]=useState('admin@smartcare.local'),[password,setPassword]=useState('Admin12345!'),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const router=useRouter();
 async function submit(e:React.FormEvent){e.preventDefault();setError('');setBusy(true);try{const r=await apiRequest('/auth/login',{method:'POST',body:JSON.stringify({email,password})});localStorage.setItem('smartcare_token',r.data.token);localStorage.setItem('smartcare_user',JSON.stringify(r.data.user));router.push('/dashboard');}catch(err){setError(err instanceof Error?err.message:'Login failed');}finally{setBusy(false);}}
 return <main className="flex min-h-screen items-center justify-center px-5"><form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg"><Link href="/" className="text-xl font-extrabold text-teal-700">✚ SmartCare</Link><h1 className="mt-7 text-3xl font-extrabold text-[#102b46]">Welcome back</h1><p className="mt-2 text-slate-500">Sign in to your account</p><label className="mt-7 block text-sm font-semibold">Email</label><input className="mt-2 w-full rounded-xl border p-3" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><label className="mt-4 block text-sm font-semibold">Password</label><input className="mt-2 w-full rounded-xl border p-3" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/>{error&&<p className="mt-3 text-sm text-red-600">{error}</p>}<button disabled={busy} className="mt-6 w-full rounded-xl bg-teal-600 p-3 font-bold text-white disabled:opacity-50">{busy?'Please wait...':'Login'}</button><p className="mt-5 text-sm text-slate-500">New patient? <Link className="font-bold text-teal-700" href="/register">Create account</Link></p></form></main>
}
