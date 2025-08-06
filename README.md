# 🦠 File Scan Queue – Malware Scanner (BullMQ + Redis + SQLite)

A production-style backend system that accepts uploaded files, scans them asynchronously for malware-like content using a queue architecture (BullMQ + Redis), and stores results in SQLite. Includes retry, exponential backoff, and dead-letter queue.

---

## ⚙️ Tech Stack

- **Node.js** – backend logic, file handling
- **BullMQ + Redis** – job queue (retry, backoff, dead-letter queue)
- **SQLite** (via `better-sqlite3`) – persistent scan results
- **Multer** – file upload middleware
- **UUID** – for unique file IDs
- **Custom Scanner** – simulates malware detection (matches keywords like `"malware"`, `"virus"`, `"hack"`)

---

## ✅ Features

| Feature              | Description                                                                 |
|----------------------|-----------------------------------------------------------------------------|
| 🚀 Async queue        | Files scanned in background using BullMQ                                   |
| 🔁 Retry & Backoff    | Auto retry failed scans with exponential delay                             |
| ⏳ Delay queue        | (Planned) Support scheduled scans                                           |
| ☠️ Dead-letter queue  | After 3 failures, job is moved to `dead-letter` for review                 |
| 💾 SQLite storage     | Persistent status for each uploaded file                                   |
| 📦 Clean logging      | Includes request logs, scan flow, DB writes                                |

---

## 🧪 API

### Upload File
```bash
curl -F "file=@test.txt" http://localhost:3000/upload
```
**Response:**
```json
{ "id": "63088e85-15b7-4e71-8fd7-b9516c94f73c" }
```

### Check Scan Status
```bash
curl http://localhost:3000/status/<id>
```
**Possible Response:**
```json
{ "id": "<uuid>", "status": "ok" | "infected" | "failed" | null }
```

---

## 🧪 Fake Scan Logic

The scanner parses file content. If the file contains any of these keywords:
- `malware`
- `virus` 
- `hack`
- `exploit`

→ status is set to `"infected"`. Otherwise → `"ok"`.

---

## 🗃 Example Logs

```
[LOG] Server started on http://localhost:3000
[LOG] File received and enqueued: 32dfa1c7-b5c0-4893-ba10-106014c2f7fd
[LOG] 🚀 [WORKER] Scanning 32dfa1c7-b5c0-4893-ba10-106014c2f7fd...
[DB] Saving result: 32dfa1c7-b5c0-4893-ba10-106014c2f7fd → ok
[LOG] ✅ [RESULT] 32dfa1c7-b5c0-4893-ba10-106014c2f7fd → ok
```

---

## 🔁 Retry & Dead-letter

If scan fails (e.g. scanner throws error):

```
[ERR] ❌ [FAILED] Attempt 1/3 for <id>: Simulated scan failure
...
[ERR] ☠️  [DEAD] Job moved to dead-letter queue
```

---

## 📂 Project Structure

```
queue_scanner/
│
├── server.js                # HTTP server + upload handler
├── scanner/scanFile.js     # Fake scan logic
├── db/index.js             # SQLite logic
├── queue/index.js          # enqueue function
├── queue/worker.js         # BullMQ worker
├── utils/logger.js         # Logging helper
└── uploads/                # Folder with uploaded files
```

---

## 🛠 Local Setup

### 1. Install dependencies:
```bash
npm install
```

### 2. Run Redis:
```bash
brew services start redis   # macOS
# or use Docker:
docker run -d -p 6379:6379 redis:alpine
```

### 3. Start Worker:
```bash
node queue/worker.js
```

### 4. Start Server:
```bash
node server.js
```

---

## 💡 Next Steps (Optional)

| Feature | Purpose |
|---------|---------|
| 🖼 **React UI** | File uploader + scan progress + result viewer |
| 📊 **Admin panel** | Manage dead-letter queue, retry/inspect failed scans |
| 🐳 **Docker** | Add Dockerfile + docker-compose for portability |
| 🔐 **Auth** | JWT or API key for protected routes |
| 🌍 **Deploy** | Use Railway / Render / Vercel backend + frontend separation |

---

## 🚀 Quick Test

1. Create a test file with malware content:
```bash
echo "This file contains malware" > infected.txt
```

2. Upload it:
```bash
curl -F "file=@infected.txt" http://localhost:3000/upload
# Response: {"id":"some-uuid"}
```

3. Check status:
```bash
curl http://localhost:3000/status/some-uuid
# Response: {"id":"some-uuid","status":"infected"}
```

4. Create a clean file:
```bash
echo "This is a clean file" > clean.txt
curl -F "file=@clean.txt" http://localhost:3000/upload
# Status will be "ok"
```

---

## 🐛 Testing Failures

To test retry and dead-letter queue functionality, you can modify the scanner to randomly fail:

```javascript
// In scanner/scanFile.js, add:
if (Math.random() < 0.7) {
    throw new Error('Simulated scan failure');
}
```

This will cause ~70% of scans to fail and trigger the retry mechanism.

---

## 📊 Monitoring

### Check Queue Status
```bash
# Install BullMQ Board (optional dashboard)
npm install -g @bull-board/cli
bull-board
```

### SQLite Queries
```bash
sqlite3 scan_results.db
.tables
SELECT * FROM scan_results ORDER BY created_at DESC LIMIT 10;
```

### Redis Queue Inspection
```bash
redis-cli
KEYS bull:*
```

---

## 🔧 Configuration

Key configuration options in your code:

```javascript
// Queue settings
const queueConfig = {
  attempts: 3,           // Max retry attempts
  backoff: {
    type: 'exponential',
    delay: 2000,         // Start with 2s delay
  },
  removeOnComplete: 100, // Keep last 100 completed jobs
  removeOnFail: 50,      // Keep last 50 failed jobs
};

// Server settings
const PORT = process.env.PORT || 3000;
const UPLOAD_DIR = './uploads';
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
```

---

## ⚠️ Security Note

This is a **demo project** with a fake scanner. In production:

- Use real antivirus engines (ClamAV, VirusTotal API)
- Add input validation and sanitization
- Implement rate limiting
- Use proper authentication
- Scan files in isolated containers
- Add file type restrictions

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

## 📄 License

MIT License - feel free to use this project for learning and commercial purposes.

---

## ✍️ Author

**Made by Valerii** – Full-Stack Engineer, Builder of Intelligent Systems

🔗 [Portfolio](https://valerii.dev) | 💼 [LinkedIn](https://linkedin.com/in/valerii) | 🐦 [Twitter](https://twitter.com/valerii_dev)