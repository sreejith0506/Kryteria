# Kryteria — AI Resume Screener & ATS Skill-Gap Analyzer

**Kryteria** (*Precision ATS & Skill-Gap Intelligence*) is a full-stack web application that evaluates PDF resumes against target job descriptions using **Spring Boot 3.4 (Java 21)**, **Spring AI 1.1.0 (Google Gemini 2.5 Flash)**, **Apache PDFBox 3.0.3**, and **React 18 + Tailwind CSS**.

---

## Project Structure

```text
.
├── backend/                  # Spring Boot 3.4.5 + Java 21 + Spring AI 1.1.0 + PDFBox 3.0.3
│   ├── src/main/java/com/kryteria/backend/
│   │   ├── controller/AtsController.java
│   │   ├── dto/AnalysisResponse.java
│   │   ├── exception/GlobalExceptionHandler.java
│   │   └── service/
│   │       ├── AtsAnalyzerService.java
│   │       └── PdfExtractorService.java
│   └── pom.xml
├── frontend/                 # React 18 + Vite + Tailwind CSS + Axios + Lucide Icons
│   ├── src/
│   │   ├── components/
│   │   ├── data/sampleData.js
│   │   ├── services/api.js
│   │   └── App.jsx
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Java 21+** (ensure `JAVA_HOME` points to JDK 21 or newer)
- **Node.js 18+** and **npm**
- A **Google Gemini API Key** from Google AI Studio

---

## Running Locally (Windows PowerShell)

### 1. Start the Spring Boot Backend (`/backend`)

Open PowerShell in the `backend` directory, set your `GEMINI_API_KEY` (and `JAVA_HOME` if your default is older than Java 21), and start the server on port `8080`:

```powershell
cd backend
$env:GEMINI_API_KEY = "your-gemini-api-key-here"
./mvnw spring-boot:run
```

> **Note:** If your system `JAVA_HOME` points to JDK 17 or earlier, set it to JDK 21+ in the same PowerShell session before running `./mvnw`:
> ```powershell
> $env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
> ```

Verify the backend is healthy:

```powershell
Invoke-RestMethod http://localhost:8080/api/health
```

### 2. Start the Vite React Frontend (`/frontend`)

Open a second PowerShell terminal in the `frontend` directory:

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

> **Instant Testing Tip:** Click **"Load Sample JD & Demo Mode"** in the workspace to preview the full ATS dashboard immediately without an API key, or upload any text-based `.pdf` resume with Demo Mode off to run live Gemini 2.5 Flash analysis.

---

## Verification Commands

### Backend Compile & Unit Tests

```powershell
cd backend
./mvnw test-compile
./mvnw test
```

### Frontend Production Build

```powershell
cd frontend
npm run build
```
