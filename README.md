# Task Management App

Aplikasi sederhana untuk mengelola task: login, melihat, menambah, mengedit, menghapus, mengubah status, dan memilih assignee.

## Teknologi

- **Frontend:** Next.js (React), TypeScript, Tailwind CSS
- **Backend:** FastAPI (Python), SQLAlchemy, JWT
- **Database:** PostgreSQL 17 melalui Docker Compose

## Prasyarat

Versi yang dipakai saat pengembangan:

- Docker Desktop (Docker 29)
- Python 3.12
- Node.js 24

## Cara menjalankan

Perintah di bawah ditulis untuk Windows PowerShell. Di macOS/Linux, ganti `copy` dengan `cp` dan aktifkan virtual environment dengan `source .venv/bin/activate`.

### 1. Database

Dari folder utama:

```powershell
docker compose up -d
```

### 2. Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python -c "import secrets; print(secrets.token_hex(32))"
```

Isi `JWT_SECRET` di `backend/.env` dengan hasil perintah terakhir, lalu:

```powershell
python seed.py
uvicorn app.main:app --reload
```

`seed.py` membuat tabel dan user demo. Backend berjalan di http://localhost:8000, dengan dokumentasi interaktif di http://localhost:8000/docs.

### 3. Frontend

Di terminal baru, dari folder utama:

```powershell
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

Buka http://localhost:3000. Jika port 3000 terpakai, Next.js memakai port 3001, yang juga sudah diizinkan backend.

## Akun demo

| Username | Password |
| --- | --- |
| budi | password123 |
| siti | password123 |
| andi | password123 |

## Environment variable

| File | Variabel | Keterangan |
| --- | --- | --- |
| `backend/.env` | `DATABASE_URL` | Alamat koneksi PostgreSQL |
| `backend/.env` | `JWT_SECRET` | Kunci rahasia untuk menandatangani token |
| `backend/.env` | `JWT_EXPIRE_MINUTES` | Opsional, masa berlaku token (bawaan 480 menit) |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` | Alamat backend |

## Endpoint API

Semua endpoint selain login memerlukan header `Authorization: Bearer <token>`.

| Method | Path | Fungsi |
| --- | --- | --- |
| POST | `/auth/login` | Login dan mendapatkan token |
| GET | `/users` | Daftar user untuk assignee |
| GET | `/tasks` | Daftar task, filter opsional `status` dan `assignee_id` |
| GET | `/tasks/{id}` | Detail task |
| POST | `/tasks` | Tambah task |
| PUT | `/tasks/{id}` | Edit task |
| PATCH | `/tasks/{id}/status` | Ubah status |
| DELETE | `/tasks/{id}` | Hapus task |

## Dokumentasi

- **Postman:** impor `docs/postman_collection.json`, lalu jalankan request **Login**. Token tersimpan otomatis untuk request lain.
- **ERD:** `docs/erd.png`

## Struktur project

```text
backend/
  app/
    models/      tabel database
    schemas/     bentuk dan validasi request/response
    routers/     endpoint HTTP
    services/    query database
  seed.py        membuat tabel dan user demo
frontend/
  app/           halaman login dan task
  components/    tabel dan form task
  lib/           komunikasi dengan API dan tipe data
docs/            ERD dan Postman collection
```

## Keputusan teknis dan keterbatasan

- Deadline disimpan sebagai tanggal tanpa jam untuk menghindari kesalahan zona waktu.
- User yang masih menjadi assignee tidak bisa dihapus (`ON DELETE RESTRICT`).
- Token disimpan di `localStorage` agar sederhana. Untuk produksi, cookie `httpOnly` lebih aman terhadap XSS.
- Semua user yang login bisa melihat dan mengubah semua task.
- Belum ada pagination dan automated test.
