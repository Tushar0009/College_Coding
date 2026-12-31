# CodeTrack — College Coding & Problem-Solving Platform

**CodeTrack** is a full-stack academic coding practice and student performance tracking platform inspired by LeetCode and HackerRank. Built with **React.js + Tailwind CSS + Monaco Editor + Recharts** on the frontend, **Java Spring Boot + Spring Security (JWT) + Spring Data JPA** on the backend, **PostgreSQL** as the database, and **Judge0 Community Edition** for sandboxed code compilation and execution.

---

## Architecture Overview

- **Backend (`backend/`)**: Spring Boot 3.4 (Java 21+, Maven), REST API running on port `8081` (configurable via `SERVER_PORT`), JWT authentication, BCrypt password hashing, Judge0 CE client integration.
- **Frontend (`frontend/`)**: React 18 (Vite), Tailwind CSS (Dark Navy + Blue/Purple theme + Dark/Light mode toggle), Axios, React Router, Monaco Editor (`C`, `C++`, `Java`, `Python`), Recharts.
- **Database**: PostgreSQL (`codetrack` database, auto-managed schema via Hibernate `ddl-auto: update` and initial data seeding via `DataInitializer`).
- **Compiler Sandbox**: Judge0 Community Edition (`https://ce.judge0.com` or self-hosted Judge0 CE via Docker).

---

## Prerequisites

- **Java JDK 21+** (verified with Java 23)
- **Maven 3.9+** (or IntelliJ IDEA bundled Maven)
- **Node.js 18+** and **npm**
- **PostgreSQL 14+**
- **Judge0 CE** endpoint (`https://ce.judge0.com` or local Docker)

---

## 1. PostgreSQL Database Setup

Open `psql` or pgAdmin and create the `codetrack` database:

```sql
CREATE DATABASE codetrack;
```

By default, `backend/src/main/resources/application.yml` connects to:
- **URL**: `jdbc:postgresql://localhost:5432/codetrack`
- **Username**: `${DB_USERNAME:postgres}`
- **Password**: `${DB_PASSWORD:postgres}`

Set your database password before running the backend (PowerShell example):

```powershell
$env:DB_PASSWORD="your_postgres_password"
```

---

## 2. Judge0 Community Edition Configuration

CodeTrack executes student code strictly through Judge0 (never on the Spring Boot host):

- **Default Endpoint**: `https://ce.judge0.com` (`JUDGE0_BASE_URL`)
- **Language IDs** (Judge0 CE defaults):
  - `C (GCC 9.2.0)` -> `50` (`JUDGE0_LANG_C`)
  - `C++ (GCC 9.2.0)` -> `54` (`JUDGE0_LANG_CPP`)
  - `Java (OpenJDK 13.0.1)` -> `62` (`JUDGE0_LANG_JAVA`)
  - `Python (3.8.1)` -> `71` (`JUDGE0_LANG_PYTHON`)

### Optional: RapidAPI or Self-Hosted Judge0 CE

If the public `ce.judge0.com` demo host experiences rate limits or 502 errors during a live demonstration, you can configure either:

1. **RapidAPI Judge0 CE**:
   ```powershell
   $env:JUDGE0_BASE_URL="https://judge0-ce.p.rapidapi.com"
   $env:JUDGE0_API_KEY="your-rapidapi-key"
   $env:JUDGE0_API_HOST="judge0-ce.p.rapidapi.com"
   ```
2. **Self-Hosted Judge0 CE (Docker)**:
   Use the official Judge0 CE compose setup (or `docker-compose.judge0.yml` / official release bundle) on port `2358` and point:
   ```powershell
   $env:JUDGE0_BASE_URL="http://localhost:2358"
   ```

---

## 3. Running the Backend (Spring Boot)

```powershell
cd backend
$env:DB_PASSWORD="your_postgres_password"
mvn spring-boot:run
```

> Note: The backend runs on `http://localhost:8081` by default (configurable via `SERVER_PORT`).

### Running Backend Integration Tests (H2 In-Memory)

```powershell
cd backend
mvn test
```

---

## 4. Running the Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://localhost:8081`.

---

## 5. Seeded Accounts & Sample Data

On first startup, `DataInitializer` automatically seeds:

- **Admin Account** (`/admin/login`):
  - **Email**: `admin@codetrack.edu`
  - **Password**: `Admin@123`
- **Sample Student Accounts** (`/login`):
  - `aarav.sharma@codetrack.edu` / `Student@123` (Roll: `CS2024001`, ID: `STU-1001`)
  - `priya.patel@codetrack.edu` / `Student@123` (Roll: `CS2024002`, ID: `STU-1002`)
  - `rohan.verma@codetrack.edu` / `Student@123` (Roll: `IT2024015`, ID: `STU-1003`)
- **12 Sample Coding Problems** spanning all required topics:
  `Basic Programming`, `Arrays`, `Strings`, `Searching`, `Mathematics`, `Number Theory`, `Sorting`, `Stack`, `Queue`, `Recursion`, and `Linked Lists` — each with visible sample test cases and hidden evaluation test cases.
