@echo off
REM Root-level execution script - Runs both projects and generates comparison

echo ================================================================================
echo ORDER DETAIL PAGE UI/UX OPTIMIZATION - FULL EVALUATION
echo ================================================================================
echo.
echo This script will:
echo   1. Execute baseline project tests
echo   2. Execute improved project tests  
echo   3. Aggregate results
echo   4. Generate comparison report
echo.
echo ================================================================================
echo.

REM Create aggregated results directory
if not exist "aggregated_results" mkdir aggregated_results

echo [1/4] Running Baseline Project Tests...
echo ================================================================================
cd project_baseline
call run.bat
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Baseline tests encountered issues
)
cd ..

echo.
echo.
echo [2/4] Running Improved Project Tests...
echo ================================================================================
cd project_improved
call run.bat
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Improved tests encountered issues
)
cd ..

echo.
echo.
echo [3/4] Aggregating Results...
echo ================================================================================

REM Copy results to aggregated directory
echo Copying baseline results...
if exist "project_baseline\results" (
    xcopy /Y /Q "project_baseline\results\*.json" "aggregated_results\" >nul
    ren "aggregated_results\test_results.json" "baseline_test_results.json" 2>nul
    ren "aggregated_results\metrics.json" "baseline_metrics.json" 2>nul
)

echo Copying improved results...
if exist "project_improved\results" (
    xcopy /Y /Q "project_improved\results\*.json" "aggregated_results\" >nul
    ren "aggregated_results\test_results.json" "improved_test_results.json" 2>nul
    ren "aggregated_results\metrics.json" "improved_metrics.json" 2>nul
)

echo.
echo [4/4] Generating Comparison Report...
echo ================================================================================
python generate_comparison_report.py

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ================================================================================
    echo EXECUTION COMPLETE
    echo ================================================================================
    echo.
    echo All results available in: aggregated_results\
    echo   - baseline_test_results.json
    echo   - baseline_metrics.json
    echo   - improved_test_results.json
    echo   - improved_metrics.json
    echo   - performance_report.json
    echo   - comparison_report.json
    echo   - comparison_report.html
    echo.
    echo Open comparison_report.html in a browser to view detailed comparison
    echo.
) else (
    echo ERROR: Failed to generate comparison report
    exit /b 1
)

pause
