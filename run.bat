@echo off
setlocal EnableDelayedExpansion

title Property Rental and Lease Administration System - Launcher

echo ============================================================================
echo   Property Rental and Lease Administration System
echo ============================================================================
echo.

:: Resolve project root directory
set "PROJECT_DIR=%~dp0"
if "%PROJECT_DIR:~-1%"=="\" set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"

:: Ensure JAVA_HOME is set (auto-detect Eclipse Adoptium JDK 21 if missing)
if "%JAVA_HOME%"=="" (
    for /d %%D in ("C:\Program Files\Eclipse Adoptium\jdk-21*") do (
        set "JAVA_HOME=%%~fD"
    )
)
if not "%JAVA_HOME%"=="" (
    set "PATH=%JAVA_HOME%\bin;%PATH%"
)

:: Ensure Maven is on PATH
if exist "%USERPROFILE%\tools\apache-maven-3.9.9\bin\mvn.cmd" (
    set "PATH=%USERPROFILE%\tools\apache-maven-3.9.9\bin;%PATH%"
)

:: Prompt for MySQL credentials if not already set in environment
if "%DB_USERNAME%"=="" (
    set /p "DB_USERNAME=Enter MySQL username [root]: "
    if "!DB_USERNAME!"=="" set "DB_USERNAME=root"
)

if "%DB_PASSWORD%"=="" (
    set /p "DB_PASSWORD=Enter MySQL password for %DB_USERNAME%: "
)

:: Initialize database if property_rental_db does not exist yet
set "MYSQL_EXE=C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
if exist "%MYSQL_EXE%" (
    echo.
    echo Checking MySQL database 'property_rental_db'...
    set "MYSQL_PWD=%DB_PASSWORD%"
    "%MYSQL_EXE%" -u %DB_USERNAME% -e "USE property_rental_db;" >nul 2>&1
    if errorlevel 1 (
        echo Database not found. Initializing schema and sample data...
        "%MYSQL_EXE%" -u %DB_USERNAME% < "%PROJECT_DIR%\database\schema.sql"
        if errorlevel 1 (
            echo [ERROR] Failed to execute schema.sql. Please check your MySQL credentials.
            pause
            exit /b 1
        )
        "%MYSQL_EXE%" -u %DB_USERNAME% < "%PROJECT_DIR%\database\sample-data.sql"
        if errorlevel 1 (
            echo [ERROR] Failed to execute sample-data.sql.
            pause
            exit /b 1
        )
        echo Database 'property_rental_db' initialized successfully.
    ) else (
        echo Database 'property_rental_db' is ready.
    )
    set "MYSQL_PWD="
) else (
    echo [INFO] mysql.exe not found at default path. Ensure 'property_rental_db' is initialized.
)

echo.
echo Starting Spring Boot Backend on http://localhost:8080 ...
start "Property Rental Backend (Spring Boot)" cmd /k "cd /d "%PROJECT_DIR%\backend" && mvn spring-boot:run"

echo Starting Angular Frontend on http://localhost:4200 ...
start "Property Rental Frontend (Angular)" cmd /k "cd /d "%PROJECT_DIR%\frontend" && npx ng serve --open"

echo.
echo ============================================================================
echo   Both servers are starting in separate windows:
echo     Backend API : http://localhost:8080/api
echo     Frontend UI : http://localhost:4200
echo ============================================================================
echo.
pause
