"use client"

import { useState, useEffect } from "react"

type Siswa = {
  id: string
  nama: string
  kelas: string
  jurusan: string
  rombel: string
  createdAt: string
}

export default function Page() {
  const [siswa, setSiswa] = useState<Siswa[]>([])
  const [nama, setNama] = useState("")
  const [kelas, setKelas] = useState("")
  const [jurusan, setJurusan] = useState("")
  const [rombel, setRombel] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [editMode, setEditMode] = useState(false)
  const [editId, setEditId] = useState("")

  // Dropdown options
  const jurusanOptions = [
    "SIJA", "DPIB", "GP", "KA", "KI", "TFLM", 
    "TP", "TITL", "TOI", "TEK", "KGSP", "TKR", "TBKR"
  ]
  const rombelOptions = ["A", "B"]

  // Validasi kelas
  const validateKelas = (kelasValue: string) => {
    const validKelas = ["10", "11", "12", "13"]
    return validKelas.includes(kelasValue)
  }

  // Ambil data siswa dengan better error handling
  const fetchSiswa = async () => {
    try {
      setLoading(true)
      console.log("Fetching data from /api/siswa...")
      
      const res = await fetch("/api/siswa", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: 'no-store' // Prevent caching issues
      })
      
      console.log("Response status:", res.status)
      console.log("Response ok:", res.ok)
      
      if (!res.ok) {
        const errorText = await res.text()
        console.error("Error response:", errorText)
        throw new Error(`HTTP error! status: ${res.status} - ${errorText}`)
      }
      
      const contentType = res.headers.get('content-type')
      console.log("Content-Type:", contentType)
      
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text()
        console.error("Non-JSON response:", text)
        throw new Error("Response is not JSON")
      }
      
      const data = await res.json()
      console.log("Fetched data:", data)
      
      setSiswa(Array.isArray(data) ? data : [])
      setError("")
    } catch (err: any) {
      console.error("Fetch error details:", err)
      setError(`Gagal mengambil data siswa: ${err.message}`)
      setSiswa([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSiswa()
  }, [])

  // Tambah siswa dengan better error handling
  const handleAdd = async () => {
    if (!nama || !kelas || !jurusan || !rombel) {
      setError("Semua field harus diisi")
      return
    }

    if (!validateKelas(kelas)) {
      setError("Kelas tidak valid! Hanya boleh 10, 11, 12, atau 13")
      return
    }
    
    try {
      setLoading(true)
      console.log("Adding student:", { nama, kelas, jurusan, rombel })
      
      const res = await fetch("/api/siswa", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json" 
        },
        body: JSON.stringify({ nama, kelas, jurusan, rombel }),
      })
      
      console.log("Add response status:", res.status)
      
      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text()
        console.error("Non-JSON add response:", text)
        throw new Error("Response is not JSON")
      }
      
      const responseData = await res.json()
      
      if (!res.ok) {
        throw new Error(responseData.error || "Gagal menambah siswa")
      }
      
      console.log("Student added successfully:", responseData)
      
      // Reset form
      setNama("")
      setKelas("")
      setJurusan("")
      setRombel("")
      setError("")
      
      // Refresh data
      await fetchSiswa()
    } catch (err: any) {
      console.error("Add error:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Edit siswa
  const handleEdit = async () => {
    if (!nama || !kelas || !jurusan || !rombel || !editId) {
      setError("Semua field harus diisi")
      return
    }

    if (!validateKelas(kelas)) {
      setError("Kelas tidak valid! Hanya boleh 10, 11, 12, atau 13")
      return
    }
    
    try {
      setLoading(true)
      const res = await fetch("/api/siswa", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editId, nama, kelas, jurusan, rombel }),
      })
      
      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text()
        throw new Error("Response is not JSON")
      }
      
      const responseData = await res.json()
      
      if (!res.ok) {
        throw new Error(responseData.error || "Gagal mengupdate siswa")
      }
      
      // Reset form
      setNama("")
      setKelas("")
      setJurusan("")
      setRombel("")
      setEditMode(false)
      setEditId("")
      setError("")
      
      await fetchSiswa()
    } catch (err: any) {
      console.error("Edit error:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Mulai edit siswa
  const startEdit = (student: Siswa) => {
    setNama(student.nama)
    setKelas(student.kelas)
    setJurusan(student.jurusan)
    setRombel(student.rombel)
    setEditId(student.id)
    setEditMode(true)
    setError("")
  }

  // Cancel edit
  const cancelEdit = () => {
    setNama("")
    setKelas("")
    setJurusan("")
    setRombel("")
    setEditId("")
    setEditMode(false)
    setError("")
  }

  // Check if form is valid
  const isFormValid = () => {
    return nama.trim() && kelas && jurusan && rombel && validateKelas(kelas)
  }

  // Submit form (add atau edit)
  const handleSubmit = () => {
    if (editMode) {
      handleEdit()
    } else {
      handleAdd()
    }
  }

  // Hapus siswa
  const handleDelete = async (id: string) => {
    if (!confirm("Yakin ingin menghapus siswa ini?")) {
      return
    }
    
    try {
      setLoading(true)
      const res = await fetch("/api/siswa", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      
      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text()
        throw new Error("Response is not JSON")
      }
      
      const responseData = await res.json()
      
      if (!res.ok) {
        throw new Error(responseData.error || "Gagal menghapus siswa")
      }
      
      setError("")
      await fetchSiswa()
    } catch (err: any) {
      console.error("Delete error:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-indigo-700 p-8 text-white">
      <div className="max-w-4xl mx-auto bg-white text-gray-800 rounded-2xl shadow-lg p-6">
        <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">
          Data Siswa Stembayo
        </h1>

        {/* Status indicator */}
        {editMode && (
          <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
            <span className="font-semibold">Mode Edit:</span> Sedang mengedit data siswa
            <button
              onClick={cancelEdit}
              className="ml-4 text-blue-800 hover:text-blue-900 underline"
            >
              Batal Edit
            </button>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Form tambah/edit siswa */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <input
            type="text"
            placeholder="Nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={loading}
          />
          <div className="relative">
            <input
              type="text"
              placeholder="Kelas (10, 11, 12, 13)"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className={`p-2 border rounded focus:outline-none focus:ring-2 w-full ${
                kelas && !validateKelas(kelas) 
                  ? "border-red-500 focus:ring-red-500" 
                  : "focus:ring-indigo-500"
              }`}
              disabled={loading}
            />
            {kelas && !validateKelas(kelas) && (
              <div className="absolute -bottom-6 left-0 text-red-500 text-xs">
                Kelas tidak valid!
              </div>
            )}
          </div>
          <select
            value={jurusan}
            onChange={(e) => setJurusan(e.target.value)}
            className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={loading}
          >
            <option value="">Pilih Jurusan</option>
            {jurusanOptions.map((j) => (
              <option key={j} value={j}>{j}</option>
            ))}
          </select>
          <select
            value={rombel}
            onChange={(e) => setRombel(e.target.value)}
            className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={loading}
          >
            <option value="">Pilih Rombel</option>
            {rombelOptions.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <button
            onClick={handleSubmit}
            disabled={loading || !isFormValid()}
            className={`${
              editMode 
                ? "bg-green-600 hover:bg-green-700" 
                : "bg-indigo-600 hover:bg-indigo-700"
            } text-white rounded p-2 disabled:opacity-50 transition-colors`}
          >
            {loading ? "Loading..." : editMode ? "Update" : "Tambah"}
          </button>
        </div>

        {/* Tabel data siswa */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-indigo-600 text-white">
              <tr>
                <th className="border border-gray-300 px-4 py-3">Nama</th>
                <th className="border border-gray-300 px-4 py-3">Kelas</th>
                <th className="border border-gray-300 px-4 py-3">Jurusan</th>
                <th className="border border-gray-300 px-4 py-3">Rombel</th>
                <th className="border border-gray-300 px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {siswa.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="border border-gray-300 px-4 py-3">{s.nama}</td>
                  <td className="border border-gray-300 px-4 py-3">{s.kelas}</td>
                  <td className="border border-gray-300 px-4 py-3">
                    <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full text-sm font-medium">
                      {s.jurusan}
                    </span>
                  </td>
                  <td className="border border-gray-300 px-4 py-3 text-center">
                    <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                      {s.rombel}
                    </span>
                  </td>
                  <td className="border border-gray-300 px-4 py-3 text-center">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => startEdit(s)}
                        disabled={loading}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        disabled={loading}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50 transition-colors"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {siswa.length === 0 && !loading && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center text-gray-500 py-8 italic"
                  >
                    Belum ada data siswa
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center text-gray-500 py-8 italic"
                  >
                    Loading...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}