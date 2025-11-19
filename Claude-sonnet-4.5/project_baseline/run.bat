@echo off
REM One-command execution script for Baseline project

echo ========================================
echo Baseline Order Detail Page - Setup
echo ========================================
echo.

REM Install dependencies
echo Installing Python dependencies...
pip install -r requirements.txt
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to install dependencies
    exit /b 1
)

echo.
echo ========================================
echo Running Tests
echo ========================================
echo.
echo Note: Tests generate simulated results
echo For full Selenium tests, start app.py in another terminal first
echo.

python run_tests.py
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Some tests failed
)

echo.
echo ========================================
echo Execution Complete
echo ========================================
echo Results available in: results\
echo - test_results.json
echo - metrics.json
echo - test_log.txt
echo.
