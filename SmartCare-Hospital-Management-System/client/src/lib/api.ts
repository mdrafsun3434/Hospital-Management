const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
export async function apiRequest(path:string, options:RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('smartcare_token') : null;
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers:{'Content-Type':'application/json', ...(token ? {Authorization:`Bearer ${token}`} : {}), ...(options.headers || {})},
    cache:'no-store'
  });
  const result = await response.json().catch(()=>({message:'Invalid server response'}));
  if (!response.ok) throw new Error(result.message || 'Request failed');
  return result;
}
