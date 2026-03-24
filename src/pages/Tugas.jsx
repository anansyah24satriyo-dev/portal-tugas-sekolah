import { useState, useEffect } from 'react'
import { useLocation, Navigate, useNavigate } from 'react-router-dom'

export default function Tugas() {
  const location = useLocation()
  const navigate = useNavigate()
  
  const dataTugas = location.state?.dataTugas
  const kodeToken = location.state?.kode_token

  const [sisaWaktu, setSisaWaktu] = useState('--:--')
  const [waktuHabis, setWaktuHabis] = useState(false)

  useEffect(() => {
    if (!dataTugas || !kodeToken) return;

    // Kunci unik berdasarkan token agar super aman
    const storageKey = `ujian_${kodeToken}`;
    let targetWaktu = localStorage.getItem(storageKey);

    if (!targetWaktu) {
      targetWaktu = new Date().getTime() + (90 * 60 * 1000); // 90 Menit
      localStorage.setItem(storageKey, targetWaktu);
    } else {
      targetWaktu = parseInt(targetWaktu);
    }

    const interval = setInterval(() => {
      const waktuSekarang = new Date().getTime();
      const selisih = targetWaktu - waktuSekarang;

      if (selisih <= 0) {
        clearInterval(interval);
        setSisaWaktu('00:00');
        setWaktuHabis(true);
      } else {
        const menit = Math.floor(selisih / (1000 * 60));
        const detik = Math.floor((selisih % (1000 * 60)) / 1000);
        setSisaWaktu(`${menit.toString().padStart(2, '0')}:${detik.toString().padStart(2, '0')}`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [dataTugas, kodeToken]);

  const handleKeluar = () => {
    const konfirmasi = window.confirm("Yakin ingin keluar? Waktu ujian Anda akan tetap berjalan di latar belakang.");
    if (konfirmasi) navigate('/');
  }

  if (!dataTugas) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      
      {/* Top Navigation Bar & Timer */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 font-bold text-lg">
               P
             </div>
             <div>
               <h1 className="font-bold text-slate-800 leading-tight">Sesi Praktik Aktif</h1>
               <p className="text-xs text-slate-500 font-mono">{kodeToken}</p>
             </div>
          </div>

          {/* Indikator Waktu Modern */}
          <div className={`flex items-center gap-4 px-6 py-2.5 rounded-2xl border-2 transition-colors ${waktuHabis ? 'border-rose-100 bg-rose-50 text-rose-600' : 'border-emerald-100 bg-emerald-50 text-emerald-600'}`}>
            <span className="text-sm font-bold uppercase tracking-wider hidden md:block">
              {waktuHabis ? 'Sesi Berakhir' : 'Sisa Waktu'}
            </span>
            <span className="text-2xl font-black font-mono tracking-widest">
              {sisaWaktu}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12">
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8 md:p-12 text-center relative overflow-hidden">
          
          {/* Background Decoration */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

          <span className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-600 font-bold text-sm tracking-widest uppercase rounded-full mb-6">
            Materi Ujian
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-12 leading-tight">
            {dataTugas.judul_tugas}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto relative z-10">
            
            {/* Tombol Unduh (Secondary) */}
            <a 
              href={dataTugas.link_soal} 
              target="_blank" 
              rel="noreferrer"
              className="group flex flex-col items-center justify-center p-6 bg-white border-2 border-slate-200 hover:border-blue-400 rounded-2xl transition-all hover:shadow-lg hover:-translate-y-1"
            >
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              </div>
              <span className="font-bold text-slate-700">1. Unduh Soal</span>
              <span className="text-xs text-slate-500 mt-1">Buka di Google Drive</span>
            </a>
            
            {/* Tombol Upload (Primary/Call to Action) */}
            {!waktuHabis ? (
              <a 
                href={dataTugas.link_pengumpulan} 
                target="_blank" 
                rel="noreferrer"
                className="group flex flex-col items-center justify-center p-6 bg-indigo-600 hover:bg-indigo-700 border-2 border-indigo-600 rounded-2xl transition-all hover:shadow-xl hover:shadow-indigo-200 hover:-translate-y-1"
              >
                <div className="w-14 h-14 bg-white/20 text-white rounded-full flex items-center justify-center mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                </div>
                <span className="font-bold text-white">2. Kumpulkan Tugas</span>
                <span className="text-xs text-indigo-200 mt-1">Kirim via Google Form</span>
              </a>
            ) : (
               <div className="flex flex-col items-center justify-center p-6 bg-slate-100 border-2 border-slate-200 rounded-2xl opacity-75 cursor-not-allowed">
                 <div className="w-14 h-14 bg-slate-200 text-slate-400 rounded-full flex items-center justify-center mb-4">
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                 </div>
                 <span className="font-bold text-slate-500">Sesi Ditutup</span>
                 <span className="text-xs text-slate-400 mt-1">Waktu pengumpulan habis</span>
               </div>
            )}
          </div>
        </div>
        
        <div className="mt-8 text-center">
          <button 
            onClick={handleKeluar}
            className="text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors"
          >
            ← Keluar dari Ruang Ujian
          </button>
        </div>
      </main>
    </div>
  )
}