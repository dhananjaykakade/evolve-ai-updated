#!/bin/bash

# Kill all ports used by the application
echo "🔴 Killing all backend service ports..."

ports=(9000 9001 9002 9003 9004)

for port in "${ports[@]}"; do
    echo "Checking port $port..."

    # Find PIDs using the port
    pids=$(netstat -ano | findstr ":$port" | awk '{print $5}' | sort -u)

    if [ -n "$pids" ]; then
        for pid in $pids; do
            echo "  Killing PID $pid on port $port"
            taskkill //F //PID $pid 2>/dev/null
            if [ $? -eq 0 ]; then
                echo "  ✅ Killed PID $pid"
            else
                echo "  ⚠️ Could not kill PID $pid"
            fi
        done
    else
        echo "  Port $port is free"
    fi
done

echo ""
echo "✅ All ports cleared!"
echo "You can now run: pnpm dev"
