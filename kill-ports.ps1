# Kill all ports used by the application
Write-Host "Killing all backend service ports..." -ForegroundColor Red

$ports = @(9000, 9001, 9002, 9003, 9004)

foreach ($port in $ports) {
    Write-Host "Checking port $port..." -ForegroundColor Yellow
    $processes = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

    if ($processes) {
        foreach ($processId in $processes) {
            try {
                $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
                if ($process) {
                    Write-Host "  Killing process $($process.Name) (PID: $processId) on port $port" -ForegroundColor Cyan
                    Stop-Process -Id $processId -Force
                    Write-Host "  Killed PID $processId" -ForegroundColor Green
                }
            }
            catch {
                Write-Host "  Could not kill PID $processId" -ForegroundColor Yellow
            }
        }
    }
    else {
        Write-Host "  Port $port is free" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "All ports cleared!" -ForegroundColor Green
Write-Host "You can now run: pnpm dev" -ForegroundColor Cyan
