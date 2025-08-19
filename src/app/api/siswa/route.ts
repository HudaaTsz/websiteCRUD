import { NextRequest, NextResponse } from "next/server"
import { Pool } from 'pg'

// Database configuration
const DATABASE_URL = "postgres://neondb_owner:npg_fZt2LCoPBHJ6@ep-round-hall-advw5le0-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require"

let pool: Pool | null = null

// Singleton pattern for database connection
function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: DATABASE_URL,
      ssl: {
        rejectUnauthorized: false,
      },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    })
  }
  return pool
}

// Validasi kelas
const validateKelas = (kelas: string) => {
  const validKelas = ["10", "11", "12", "13"]
  return validKelas.includes(kelas)
}

// Validasi jurusan
const validateJurusan = (jurusan: string) => {
  const validJurusan = ["SIJA", "DPIB", "GP", "KA", "KI", "TFLM", "TP", "TITL", "TOI", "TEK", "KGSP", "TKR", "TBKR"]
  return validJurusan.includes(jurusan)
}

// Validasi rombel
const validateRombel = (rombel: string) => {
  const validRombel = ["A", "B"]
  return validRombel.includes(rombel)
}

// GET: ambil semua siswa
export async function GET() {
  const pool = getPool()
  
  try {
    console.log("🔍 GET /api/siswa - fetching students...")
    
    // Test database connection first
    const testResult = await pool.query('SELECT NOW()')
    console.log("Database connection test:", testResult.rows[0])
    
    const result = await pool.query(`
      SELECT id, nama, kelas, jurusan, rombel, created_at AS "createdAt"
      FROM siswa
      ORDER BY created_at DESC
    `)
    
    console.log("✅ Found", result.rows.length, "students")
    
    // Ensure response is JSON
    return NextResponse.json(result.rows, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
  } catch (err: any) {
    console.error("❌ GET error:", err)
    
    // Return proper JSON error response
    return NextResponse.json({ 
      error: "Failed to fetch students",
      details: err.message,
      timestamp: new Date().toISOString()
    }, { 
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
}

// POST: tambah siswa
export async function POST(req: NextRequest) {
  const pool = getPool()
  
  try {
    console.log("📝 POST /api/siswa - adding student...")
    
    const body = await req.json()
    const { nama, kelas, jurusan, rombel } = body
    
    console.log("Data received:", { nama, kelas, jurusan, rombel })
    
    // Validasi input
    if (!nama || !kelas || !jurusan || !rombel) {
      return NextResponse.json({ 
        error: "Semua field harus diisi (nama, kelas, jurusan, rombel)" 
      }, { status: 400 })
    }

    if (!validateKelas(kelas)) {
      return NextResponse.json({ 
        error: "Kelas tidak valid! Hanya boleh 10, 11, 12, atau 13" 
      }, { status: 400 })
    }

    if (!validateJurusan(jurusan)) {
      return NextResponse.json({ 
        error: "Jurusan tidak valid!" 
      }, { status: 400 })
    }

    if (!validateRombel(rombel)) {
      return NextResponse.json({ 
        error: "Rombel tidak valid! Hanya boleh A atau B" 
      }, { status: 400 })
    }

    const result = await pool.query(
      `INSERT INTO siswa (nama, kelas, jurusan, rombel)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nama, kelas, jurusan, rombel, created_at AS "createdAt"`,
      [nama.trim(), kelas.trim(), jurusan.trim(), rombel.trim()]
    )

    console.log("✅ Student added:", result.rows[0])
    
    return NextResponse.json(result.rows[0], { 
      status: 201,
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
  } catch (err: any) {
    console.error("❌ POST error:", err)
    
    return NextResponse.json({ 
      error: "Failed to add student",
      details: err.message,
      timestamp: new Date().toISOString()
    }, { 
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
}

// PUT: edit siswa
export async function PUT(req: NextRequest) {
  const pool = getPool()
  
  try {
    console.log("✏️ PUT /api/siswa - editing student...")
    
    const body = await req.json()
    const { id, nama, kelas, jurusan, rombel } = body
    
    console.log("Edit data received:", { id, nama, kelas, jurusan, rombel })
    
    if (!id || !nama || !kelas || !jurusan || !rombel) {
      return NextResponse.json({ 
        error: "Semua field harus diisi (id, nama, kelas, jurusan, rombel)" 
      }, { status: 400 })
    }

    if (!validateKelas(kelas)) {
      return NextResponse.json({ 
        error: "Kelas tidak valid! Hanya boleh 10, 11, 12, atau 13" 
      }, { status: 400 })
    }

    if (!validateJurusan(jurusan)) {
      return NextResponse.json({ 
        error: "Jurusan tidak valid!" 
      }, { status: 400 })
    }

    if (!validateRombel(rombel)) {
      return NextResponse.json({ 
        error: "Rombel tidak valid! Hanya boleh A atau B" 
      }, { status: 400 })
    }

    const result = await pool.query(
      `UPDATE siswa 
       SET nama = $1, kelas = $2, jurusan = $3, rombel = $4
       WHERE id = $5
       RETURNING id, nama, kelas, jurusan, rombel, created_at AS "createdAt"`,
      [nama.trim(), kelas.trim(), jurusan.trim(), rombel.trim(), id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ 
        error: "Student not found" 
      }, { status: 404 })
    }

    console.log("✅ Student updated:", result.rows[0])
    
    return NextResponse.json(result.rows[0], {
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
  } catch (err: any) {
    console.error("❌ PUT error:", err)
    
    return NextResponse.json({ 
      error: "Failed to update student",
      details: err.message,
      timestamp: new Date().toISOString()
    }, { 
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
}

// DELETE: hapus siswa
export async function DELETE(req: NextRequest) {
  const pool = getPool()
  
  try {
    console.log("🗑️ DELETE /api/siswa - deleting student...")
    
    const body = await req.json()
    const { id } = body
    
    console.log("Deleting student ID:", id)
    
    if (!id) {
      return NextResponse.json({ 
        error: "ID siswa diperlukan" 
      }, { status: 400 })
    }

    const result = await pool.query(
      "DELETE FROM siswa WHERE id = $1", 
      [id]
    )
    
    if (result.rowCount === 0) {
      return NextResponse.json({ 
        error: "Student not found" 
      }, { status: 404 })
    }
    
    console.log("✅ Student deleted, rows affected:", result.rowCount)
    
    return NextResponse.json({ 
      success: true, 
      message: "Student deleted successfully",
      timestamp: new Date().toISOString()
    }, {
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
  } catch (err: any) {
    console.error("❌ DELETE error:", err)
    
    return NextResponse.json({ 
      error: "Failed to delete student",
      details: err.message,
      timestamp: new Date().toISOString()
    }, { 
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
}