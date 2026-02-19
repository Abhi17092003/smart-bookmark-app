'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const router = useRouter();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
        fetchBookmarks();
      }
    };
    fetchData();

    // Real-time Update Logic (Requirement #4)
    const channel = supabase
      .channel('realtime-bookmarks')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookmarks' }, () => {
        fetchBookmarks();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [router]);

  const startEditing = (bm: any) => {
    setEditingId(bm.id);
    setEditTitle(bm.title)
    setEditUrl(bm.url)
  }


  // This is code to save edited data in supabase table

  const updateBookmark = async (id:string) =>{
    console.log("Updating bookmark with ID:", id);
    const{error} = await supabase.from('bookmarks').update({title:editTitle, url:editUrl}).eq('id', id);
    if(error){
      alert(error.message)
    }

    else{
      setEditingId(null)
    }
  };


  const fetchBookmarks = async () => {
    const { data } = await supabase
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: false });
    setBookmarks(data || []);
  };

  

  const addBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !url) return alert('Dono fields bharna zaroori hai!');

    const { error } = await supabase.from('bookmarks').insert([
      { title, url, user_id: user.id }
    ]);

    if (error) alert(error.message);
    else { setTitle(''); setUrl(''); }
  };

  const deleteBookmark = async (id: string) => {
    const { error } = await supabase.from('bookmarks').delete().eq('id', id);
    if (error) alert(error.message);
  };

  if (!user) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <main className="max-w-4xl mx-auto p-6 min-h-screen">
      <header className="flex justify-between items-center mb-12 border-b pb-4">
        <h1 className="text-3xl font-extrabold text-blue-600">Smart Bookmarks</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-600 text-sm hidden md:block">{user.email}</span>
          <button
            onClick={() => supabase.auth.signOut().then(() => router.push('/login'))}
            className="text-red-500 cursor-pointer hover:border-2 border-red-500 text-xl px-4 py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Input Form (Requirement #2) */}
      <section className="bg-white border p-6 rounded-2xl shadow-sm mb-12">
        <h2 className="text-lg font-bold mb-4">Add a new link</h2>
        <form onSubmit={addBookmark} className="flex flex-col md:flex-row gap-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. Google)"
            className="flex-1 p-3 border rounded-xl focus:ring-2 focus:ring-blue-400 outline-none"
          />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="URL (https://...)"
            className="flex-1 p-3 border rounded-xl focus:ring-2 focus:ring-blue-400 outline-none"
          />
          <button type="submit" className="bg-blue-600 cursor-pointer text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700  transition">
            Add
          </button>
        </form>
      </section>

      {/* Bookmarks List (Requirement #3 & #5) */}
      <section className="grid gap-4">
        {bookmarks.length === 0 ? (
          <p className="text-center text-gray-400 italic py-10">Nothing in the bookmark .. need to add link!</p>
        )

          :

          (
            bookmarks.map((bm) => (
              <div key={bm.id} className="bg-white p-5 border rounded-2xl flex justify-between items-center group hover:shadow-md transition-all">

                {editingId === bm.id ?

                  (
                    // EDIT MODE: Jab user 'Edit' button dabata hai, tab ye dikhega
                    <div className="flex-1 flex flex-col gap-2 mr-4">
                      <input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="border p-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                        placeholder="New title"
                      />
                      <input
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        className="border p-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                        placeholder="New URL"
                      />
                      <div className="flex gap-2 mt-1">
                        {/* Save Button: Abhi function banana baaki hai */}
                        <button onClick={() => updateBookmark(bm.id)} className="text-xs bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600">Save</button>
                        {/* Cancel Button: Edit mode ko band karne ke liye id null kar do */}
                        <button onClick={() => setEditingId(null)} className="text-xs bg-gray-200 px-3 py-1 rounded-md hover:bg-gray-300">Cancel</button>
                      </div>
                    </div>
                  )

                  :

                  (
                    <>
                      <div className="overflow-hidden">
                        <h3 className="font-bold text-lg truncate">{bm.title}</h3>
                        <a href={bm.url} target="_blank" className="text-blue-500 text-sm hover:underline truncate block">
                          {bm.url}
                        </a>
                      </div>

                      <div className='flex items-center gap-2'>
                        {/*Delete button */}
                        <button
                          onClick={() => deleteBookmark(bm.id)}
                          className="text-gray-400 hover:text-red-500 p-2 transition"
                          title="Delete Bookmark"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 cursor-pointer hover:h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                        {/* Edit Button */}
                        <button
                          onClick={() => startEditing(bm)}
                          className="text-gray-400 hover:text-blue-500 p-2 transition"
                          title="Edit Bookmark"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 hover:w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                      </div>

                    </>
                  )
                }
              </div>
            ))
          )}
      </section>
    </main>
  );
}