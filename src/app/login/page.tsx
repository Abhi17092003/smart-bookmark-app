'use client';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
  
  const handleLogin = async (e:React.MouseEvent) => {
    e.preventDefault()
    console.log("Google Login Button Clicked - No Refresh!");
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { 
        // Login ke baad callback URL par bhejega
        redirectTo: `${window.location.origin}/auth/callback` 
      }
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
      <div className="p-10 bg-white rounded-2xl shadow-xl text-center">
        <h1 className="text-3xl font-bold mb-6">Smart Bookmark App</h1>
        <button
        type='button' 
          onClick={handleLogin}
          className="flex items-center gap-3 border px-6 py-2 rounded-lg hover:bg-gray-50 transition shadow-sm"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="G" />
          Continue with Google
        </button>
      </div>
    </div>
  );
}