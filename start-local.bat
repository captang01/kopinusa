@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js belum terpasang. Install Node.js versi LTS terlebih dahulu.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm tidak ditemukan. Install ulang Node.js LTS.
  pause
  exit /b 1
)

if not exist .env (
  if exist .env.example (
    copy .env.example .env >nul
    echo [INFO] File .env dibuat dari .env.example
  )
)

if not exist node_modules\vite\bin\vite.js (
  echo [INFO] Menginstall dependency frontend...
  call npm install
  if errorlevel 1 goto install_error
)

if not exist server\node_modules\better-sqlite3 (
  echo [INFO] Menginstall dependency backend...
  call npm install --prefix server
  if errorlevel 1 goto install_error
)

echo.
echo ============================================
echo  KOPINUSA - LOCAL DEVELOPMENT
echo ============================================
echo Frontend : http://localhost:5173
echo Backend  : http://localhost:3001/api/v1/health
echo Login    : owner / owner123
echo ============================================
echo.
start "KopiNusa Backend API" /D "%~dp0" cmd /k "npm run server"
timeout /t 2 /nobreak >nul
start "KopiNusa Frontend" /D "%~dp0" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul
start "" http://localhost:5173
exit /b 0

:install_error
echo.
echo [ERROR] Instalasi dependency gagal. Periksa koneksi internet dan versi Node.js.
pause
exit /b 1
