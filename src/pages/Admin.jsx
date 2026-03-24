import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function Admin() {
  // State Form
  const [judul, setJudul] = useState('')
  const [linkSoal, setLinkSoal] = useState('')
  const [linkPengumpulan, setLinkPengumpulan] = useState('')
  const [kelas, setKelas] = useState('')
  const [kodeToken, setKodeToken] = useState('')
  const [waktuMulai, setWaktuMulai] = useState('')
  const [waktuSelesai, setWaktuSelesai] = useState('')
  const [pinAdmin, setPinAdmin] = useState('') // <-- State baru untuk Password

  // State UI & Data Tabel
  const [status, setStatus] = useState('idle')
  const [pesan, setPesan] = useState('')
  const [daftarToken, setDaftarToken] = useState([])
  const [loadingData, setLoadingData] = useState(true)

  // Mengambil PIN dari .env (Fallback ke '123456' jika lupa ditaruh)
  const KUNCI_RAHASIA = import.meta.env.VITE_ADMIN_PIN || '123456'

  useEffect(() => {
    fetchDaftarToken()
  }, [])

  const fetchDaftarToken = async () => {
    setLoadingData(true)
    const { data, error } = await supabase
      .from('token_akses')
      .select('*, tugas(id, judul_tugas)')
      .order('created_at', { ascending: false })

    if (!error && data) setDaftarToken(data)
    setLoadingData(false)
  }

  const handleBuatUjian = async (e) => {
    e.preventDefault()
    
    // 1. Validasi Keamanan (Password Check)
    if (pinAdmin !== KUNCI_RAHASIA) {
      setStatus('error')
      setPesan('Akses Ditolak: PIN Admin tidak valid.')
      return
    }

    setStatus('loading')
    setPesan('Memproses data...')

    try {
      // 2. Simpan Tugas
      const { data: dataTugas, error: errorTugas } = await supabase
        .from('tugas')
        .insert([{ judul_tugas: judul, link_soal: linkSoal, link_pengumpulan: linkPengumpulan }])
        .select('id')
        .single()

      if (errorTugas) throw errorTugas

      // 3. Simpan Token
      const { error: errorToken } = await supabase
        .from('token_akses')
        .insert([{
            tugas_id: dataTugas.id,
            nama_kelas: kelas,
            kode_token: kodeToken.toUpperCase(),
            waktu_mulai: new Date(waktuMulai).toISOString(),
            waktu_selesai: new Date(waktuSelesai).toISOString(),
            status_aktif: true
        }])

      if (errorToken) throw errorToken

      setStatus('success')
      setPesan('Sesi ujian dan token berhasil dibuat.')
      
      // Kosongkan form (kecuali PIN agar guru tidak capek ngetik ulang terus)
      setJudul(''); setLinkSoal(''); setLinkPengumpulan('');
      setKelas(''); setKodeToken(''); setWaktuMulai(''); setWaktuSelesai('');
      
      fetchDaftarToken()
      setTimeout(() => setStatus('idle'), 3000)

    } catch (err) {
      setStatus('error')
      setPesan('Gagal sistem: ' + err.message)
    }
  }

  // FITUR BARU: Hapus Ujian
  const handleHapusUjian = async (tugasId) => {
    // 1. Pop-up konfirmasi dan minta PIN keamanan
    const inputPin = window.prompt('TINDAKAN BERBAHAYA:\nMasukkan PIN Admin untuk menghapus sesi ini:')
    
    // 2. Jika batal atau PIN salah
    if (inputPin === null) return; 
    if (inputPin !== KUNCI_RAHASIA) {
      alert('Akses Ditolak: PIN Admin salah!')
      return;
    }

    // 3. Proses Hapus (Karena ON DELETE CASCADE, hapus tugas otomatis menghapus tokennya)
    const konfirmasi = window.confirm('Yakin ingin menghapus secara permanen? Data siswa yang terhubung tidak akan bisa mengakses link lagi.')
    if (konfirmasi) {
      try {
        const { error } = await supabase
          .from('tugas')
          .delete()
          .eq('id', tugasId)

        if (error) throw error
        
        alert('Data berhasil dihapus dari sistem.')
        fetchDaftarToken() // Refresh tabel
      } catch (err) {
        alert('Gagal menghapus: ' + err.message)
      }
    }
  }

  const formatTanggal = (isoString) => {
    const date = new Date(isoString)
    const formatWIB = date.toLocaleString('id-ID', { 
      timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: false
    })
    return formatWIB.replace('.', ':') + ' WIB'
  }

  return (
    <div className="min-h-screen bg-slate-100 font-sans pb-12">
      {/* Header Navbar */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">System<span className="text-blue-600">Admin</span></h1>
            <p className="text-sm text-slate-500 font-medium">Control Panel Ujian Praktik</p>
          </div>
          <a href="/" className="text-sm font-semibold text-slate-500 hover:text-blue-600 transition-colors bg-slate-50 border border-slate-200 hover:border-blue-300 px-4 py-2 rounded-lg">
            Portal Siswa
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-8 space-y-8">
        
        {/* FORM SECTION */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-8 py-4 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-800">Manajemen Sesi Baru</h2>
          </div>

          <form onSubmit={handleBuatUjian} className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              
              {/* Kolom Kiri: Soal */}
              <div className="space-y-5">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Informasi Materi</h3>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Judul Praktik</label>
                  <input type="text" required value={judul} onChange={(e) => setJudul(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">URL Google Drive (Soal)</label>
                  <input type="url" required value={linkSoal} onChange={(e) => setLinkSoal(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">URL Google Form (Upload)</label>
                  <input type="url" required value={linkPengumpulan} onChange={(e) => setLinkPengumpulan(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
              </div>

              {/* Kolom Kanan: Waktu, Token, & PIN */}
              <div className="space-y-5">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Konfigurasi Akses</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nama Kelas</label>
                    <input type="text" required value={kelas} onChange={(e) => setKelas(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:blue-500 focus:border-blue-500 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Kode Token</label>
                    <input type="text" required value={kodeToken} onChange={(e) => setKodeToken(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:blue-500 focus:border-blue-500 outline-none transition-all uppercase font-mono text-blue-700 font-bold" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Waktu Buka</label>
                    <input type="datetime-local" required value={waktuMulai} onChange={(e) => setWaktuMulai(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:blue-500 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Waktu Tutup</label>
                    <input type="datetime-local" required value={waktuSelesai} onChange={(e) => setWaktuSelesai(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:blue-500 outline-none transition-all" />
                  </div>
                </div>

                {/* FORM PIN ADMIN */}
                <div className="pt-4 border-t border-slate-200 mt-2">
                  <label className="block text-sm font-semibold text-rose-600 mb-1.5">Otorisasi PIN Admin</label>
                  <input type="password" required value={pinAdmin} onChange={(e) => setPinAdmin(e.target.value)}
                    placeholder="••••••"
                    className="w-full bg-rose-50 border border-rose-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all text-rose-800 font-mono tracking-widest" />
                  <p className="text-xs text-slate-500 mt-1">Wajib diisi untuk menyimpan data ke server.</p>
                </div>
              </div>

            </div>

            {/* Tombol Action */}
            <div className="mt-8 flex items-center gap-4">
              <button 
                type="submit" 
                disabled={status === 'loading'}
                className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-2.5 rounded-lg font-bold transition-all disabled:bg-slate-400 disabled:cursor-not-allowed"
              >
                {status === 'loading' ? 'Memproses...' : 'Simpan Konfigurasi'}
              </button>
              
              {status !== 'idle' && (
                <span className={`font-semibold ${status === 'error' ? 'text-red-600' : 'text-blue-600'}`}>
                  {pesan}
                </span>
              )}
            </div>
          </form>
        </section>

        {/* TABLE SECTION */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Direktori Ujian Aktif</h2>
            <button onClick={fetchDaftarToken} className="text-sm text-slate-500 hover:text-slate-800 font-semibold border border-slate-300 rounded px-3 py-1 bg-white">
              Refresh Data
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold border-b border-slate-200">Kelas & Token</th>
                  <th className="px-6 py-4 font-semibold border-b border-slate-200">Informasi Tugas</th>
                  <th className="px-6 py-4 font-semibold border-b border-slate-200">Jadwal Akses (WIB)</th>
                  <th className="px-6 py-4 font-semibold border-b border-slate-200 text-center">Status</th>
                  <th className="px-6 py-4 font-semibold border-b border-slate-200 text-center text-rose-600">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingData ? (
                  <tr><td colSpan="5" className="text-center py-8 text-slate-400">Menyinkronkan data...</td></tr>
                ) : daftarToken.length === 0 ? (
                  <tr><td colSpan="5" className="text-center py-8 text-slate-400">Tidak ada sesi ujian yang terdaftar.</td></tr>
                ) : (
                  daftarToken.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">{item.nama_kelas}</div>
                        <div className="font-mono text-xs text-blue-700 bg-blue-50 inline-block px-2 py-1 rounded mt-1 border border-blue-200 font-bold">
                          {item.kode_token}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-700">
                        {item.tugas?.judul_tugas}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        <div><span className="font-semibold text-slate-800">Buka:</span> {formatTanggal(item.waktu_mulai)}</div>
                        <div className="mt-1"><span className="font-semibold text-slate-800">Tutup:</span> {formatTanggal(item.waktu_selesai)}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {item.status_aktif ? (
                          <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded">Aktif</span>
                        ) : (
                          <span className="bg-slate-200 text-slate-600 text-xs font-bold px-3 py-1 rounded">Ditutup</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {/* TOMBOL HAPUS */}
                        <button 
                          onClick={() => handleHapusUjian(item.tugas_id)}
                          className="text-rose-600 hover:text-rose-800 font-semibold text-sm transition-colors border border-transparent hover:border-rose-200 hover:bg-rose-50 px-3 py-1 rounded"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  )
}