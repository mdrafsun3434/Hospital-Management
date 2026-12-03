'use client';
import Link from 'next/link';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {apiRequest} from '@/lib/api';
export default function Register(){
 const [form,setForm]=useState({name:'',email:'',phone:'',password:''}),[error,setError]=useState(''),[busy,setBusy]=useState(false);const router=useRouter();
 function change(e:React.ChangeEvent<HTMLInputElement>){setForm({...form,[e.target.name]:e.target.value});}
 async function submit(e:React.FormEvent){e.preventDefault();setError('');setBusy(true);try{await apiRequest('/auth/register',{method:'POST',body:JSON.stringify(form)});router.push('/login');}catch(err){setError(err instanceof Error?err.message:'Registration failed');}finally{setBusy(false);}}
 return <main className="flex min-h-screen items-center justify-center px-5 py-10"><form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg"><Link href="/" className="text-xl font-extrabold text-teal-700">✚ SmartCare</Link><h1 className="mt-7 text-3xl font-extrabold text-[#102b46]">Create patient account</h1>{(['name','email','phone','password'] as const).map(k=><label key={k} className="mt-4 block text-sm font-semibold capitalize">{k}<input className="mt-2 w-full rounded-xl border p-3 font-normal" name={k} type={k==='password'?'password':k==='email'?'email':'text'} value={form[k]} onChange={change} required={k!=='phone'} minLength={k==='password'?8:undefined}/></label>)}{error&&<p className="mt-3 text-sm text-red-600">{error}</p>}<button disabled={busy} className="mt-6 w-full rounded-xl bg-teal-600 p-3 font-bold text-white">{busy?'Please wait...':'Register'}</button><p className="mt-5 text-sm text-slate-500">Already registered? <Link href="/login" className="font-bold text-teal-700">Login</Link></p></form></main>
}
