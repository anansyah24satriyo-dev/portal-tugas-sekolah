import { Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Tugas from './pages/Tugas'
import Admin from './pages/Admin' // <-- Tambahkan import ini

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/tugas" element={<Tugas />} />
      <Route path="/admin" element={<Admin />} /> {/* <-- Tambahkan rute ini */}
    </Routes>
  )
}

export default App