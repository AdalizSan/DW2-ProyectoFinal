@echo off
echo 🎮 Iniciando Arcade Store...
echo.

REM Iniciar backend
echo 📡 Iniciando Backend...
start cmd /k "cd backend && npm run dev"

REM Esperar 5 segundos para que el backend se inicie
echo ⏳ Esperando que el backend se inicie...
timeout /t 5 /nobreak > nul

REM Iniciar frontend
echo 🚀 Iniciando Frontend...
cd frontend && npm start

echo ✅ Proyecto iniciado correctamente!
echo 📱 El frontend estará disponible en: http://localhost:3000
echo 🔧 El backend estará disponible en: http://localhost:5000
echo.
echo 🎮 ¡Disfruta tu Arcade Store!
pause