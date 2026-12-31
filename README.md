# Task Management App

Aplikasi sederhana untuk mengelola task: login, melihat, menambah, mengedit, menghapus, mengubah status, memilih assignee, dan bertanya soal data task lewat chatbot AI.

## Teknologi

- **Frontend:** Next.js (React), TypeScript, Tailwind CSS
- **Backend:** FastAPI (Python), SQLAlchemy, JWT
- **Database:** PostgreSQL 17 melalui Docker Compose
- **Chatbot:** Google Gemini melalui library `google-genai`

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
| `backend/.env` | `GEMINI_API_KEY` | Opsional, API key untuk chatbot |
| `backend/.env` | `GEMINI_MODEL` | Opsional, nama model (bawaan `gemini-helium`) |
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
| POST | `/chat` | Bertanya ke chatbot |

## Chatbot AI

### Cara menjalankan

1. Buat API key di https://aistudio.google.com/apikey.
2. Isi `GEMINI_API_KEY` di `backend/.env`, lalu jalankan ulang backend.
3. Login ke aplikasi dan pakai kotak **Tanya soal task** di bawah daftar task.

Tanpa API key, `/chat` membalas 503 dan fitur lain tetap berjalan.

### Cara kerja

Chatbot memakai *function calling*, sehingga LLM tidak menulis SQL dan tidak terhubung langsung ke database.

1. Frontend mengirim pertanyaan ke `POST /chat`.
2. Backend mengirim pertanyaan, tanggal hari ini (WIB), dan deskripsi fungsi `find_tasks` ke Gemini.
3. Gemini memilih filter, misalnya `find_tasks(status="done")`.
4. Backend memvalidasi filter dan menjalankan query ke PostgreSQL.
5. Gemini menyusun jawaban dari hasil query.

Library `google-genai` menangani langkah 3 sampai 5 secara otomatis. Kodenya ada di `backend/app/services/chat.py`.

| Contoh pertanyaan | Filter |
| --- | --- |
| Tampilkan semua task yang statusnya belum selesai | `unfinished_only=true` |
| Berapa jumlah task yang sudah selesai? | `status="done"` |
| Tugas apa saja yang deadlinenya hari ini? | `deadline=<tanggal hari ini>` |
| Siapa assignee dari task Siapkan database? | `title="Siapkan database"` |

Batasan: setiap pertanyaan berdiri sendiri (riwayat chat tidak dikirim), detail yang dikirim ke Gemini maksimal 50 task, dan isi task yang cocok diproses oleh layanan Google.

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
- Tidak ada fitur register, karena soal memperbolehkan user yang disiapkan dari awal. User dibuat oleh `seed.py`.