import { Pool } from 'pg'

// Langsung gunakan DATABASE_URL dari .env.local Anda
const DATABASE_URL = "postgres://neondb_owner:npg_fZt2LCoPBHJ6@ep-round-hall-advw5le0-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require"

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
})

async function setup() {
  try {
    console.log('🔄 Connecting to database...')
    
    // Drop existing tables
    await pool.query('DROP TABLE IF EXISTS siswa')
    console.log('🗑️  Dropped existing table')
    
    // Create new table with updated schema
    await pool.query(`
      CREATE TABLE siswa (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nama TEXT NOT NULL,
        kelas TEXT NOT NULL CHECK (kelas IN ('10', '11', '12', '13')),
        jurusan TEXT NOT NULL CHECK (jurusan IN ('SIJA', 'DPIB', 'GP', 'KA', 'KI', 'TFLM', 'TP', 'TITL', 'TOI', 'TEK', 'KGSP', 'TKR', 'TBKR')),
        rombel TEXT NOT NULL CHECK (rombel IN ('A', 'B')),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `)

    console.log("✅ Tabel 'siswa' berhasil dibuat di Neon!")
    
    // Test insert
    await pool.query(`
      INSERT INTO siswa (nama, kelas, jurusan, rombel) 
      VALUES ('Test Student', '10', 'SIJA', 'A')
    `)
    console.log("✅ Test data berhasil dimasukkan!")
    
  } catch (err) {
    console.error("❌ Error:", err)
  } finally {
    await pool.end()
    console.log('🔌 Database connection closed')
  }
}

setup()