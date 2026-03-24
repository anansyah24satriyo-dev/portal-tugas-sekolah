import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function Login() {
  const [token, setToken] = useState('')
  const [pesan, setPesan] = useState('')
  const [status, setStatus] = useState('idle')
  const navigate = useNavigate()

  const cekToken = async (e) => {
    e.preventDefault()
    setStatus('loading')
    setPesan('')

    try {
      const { data, error } = await supabase
        .from('token_akses')
        .select('*, tugas (judul_tugas, link_soal, link_pengumpulan)')
        .eq('kode_token', token.toUpperCase())
        .single()

      if (error || !data) throw new Error('Token tidak valid atau tidak ditemukan.')

      const sekarang = new Date()
      const waktuMulai = new Date(data.waktu_mulai)
      const waktuSelesai = new Date(data.waktu_selesai)

      if (!data.status_aktif) throw new Error('Akses ditutup sementara oleh Guru.')
      if (sekarang < waktuMulai) throw new Error('Sesi ujian belum dimulai!')
      if (sekarang > waktuSelesai) throw new Error('Waktu ujian telah berakhir.')

      // Sukses, pindah halaman
      navigate('/tugas', { 
        state: { 
          dataTugas: data.tugas,
          kode_token: data.kode_token // Bawa kode token untuk kunci memori timer
        } 
      })

    } catch (err) {
      setStatus('error')
      setPesan(err.message)
    }
  }

  return (
    // Background gradient yang lembut dan modern
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-100 flex items-center justify-center p-6 font-sans">
      
      <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl border border-white/50 w-full max-w-md transform transition-all">
        
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200 mb-6">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Portal Praktik</h1>
          <p className="text-slate-500 mt-2 font-medium text-sm">Masukkan token kelas untuk memulai sesi.</p>
        </div>

        <form onSubmit={cekToken} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
              Token Akses
            </label>
            <input 
              type="text" 
              placeholder="Contoh: CSS-X1-2026"
              className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-0 focus:border-blue-500 outline-none transition-colors uppercase font-mono text-center text-lg font-bold text-slate-800 placeholder-slate-300"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
              autoComplete="off"
            />
          </div>

          <button 
            type="submit" 
            disabled={status === 'loading'}
            className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-blue-200 disabled:shadow-none flex justify-center items-center gap-2"
          >
            {status === 'loading' ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Memverifikasi...
              </>
            ) : 'Masuk ke Ruang Ujian'}
          </button>
          
          {/* Area Pesan Error yang rapi */}
          <div className="h-6 mt-2 text-center">
            {pesan && status === 'error' && (
              <p className="text-sm font-bold text-rose-500 animate-pulse">{pesan}</p>
            )}
          </div>
        </form>

      </div>
    </div>
  )
}