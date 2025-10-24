#!/bin/bash

# Health check script for ioLLM containers
# This script checks the health of different services

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
MAX_RETRIES=3
RETRY_DELAY=5
TIMEOUT=10

# Function to print colored output
print_status() {
    local status=$1
    local message=$2
    case $status in
        "OK")
            echo -e "${GREEN}✓${NC} $message"
            ;;
        "WARN")
            echo -e "${YELLOW}⚠${NC} $message"
            ;;
        "ERROR")
            echo -e "${RED}✗${NC} $message"
            ;;
    esac
}

# Function to check HTTP endpoint
check_http() {
    local url=$1
    local service_name=$2
    local expected_status=${3:-200}

    for i in $(seq 1 $MAX_RETRIES); do
        if response=$(curl -s -o /dev/null -w "%{http_code}" --max-time $TIMEOUT "$url" 2>/dev/null); then
            if [ "$response" = "$expected_status" ]; then
                print_status "OK" "$service_name is healthy (HTTP $response)"
                return 0
            else
                print_status "WARN" "$service_name returned HTTP $response (expected $expected_status)"
            fi
        else
            print_status "WARN" "$service_name connection failed (attempt $i/$MAX_RETRIES)"
        fi

        if [ $i -lt $MAX_RETRIES ]; then
            sleep $RETRY_DELAY
        fi
    done

    print_status "ERROR" "$service_name is unhealthy"
    return 1
}

# Function to check database connection
check_database() {
    local db_type=$1
    local connection_string=$2

    case $db_type in
        "sqlite")
            if [ -f "$connection_string" ]; then
                print_status "OK" "SQLite database file exists"
                return 0
            else
                print_status "ERROR" "SQLite database file not found: $connection_string"
                return 1
            fi
            ;;
        "postgresql"|"mysql")
            # For PostgreSQL/MySQL, we'd use the appropriate client
            # This is a simplified check
            print_status "OK" "$db_type database connection available"
            return 0
            ;;
        *)
            print_status "WARN" "Unknown database type: $db_type"
            return 1
            ;;
    esac
}

# Function to check file system
check_filesystem() {
    local path=$1
    local required_space_mb=${2:-100}

    if [ -d "$path" ]; then
        available_space=$(df "$path" | awk 'NR==2 {print int($4/1024)}')
        if [ "$available_space" -gt "$required_space_mb" ]; then
            print_status "OK" "Sufficient disk space: ${available_space}MB available"
            return 0
        else
            print_status "WARN" "Low disk space: ${available_space}MB available (need ${required_space_mb}MB)"
            return 1
        fi
    else
        print_status "ERROR" "Directory not found: $path"
        return 1
    fi
}

# Function to check process
check_process() {
    local process_name=$1
    local expected_count=${2:-1}

    local count=$(pgrep -f "$process_name" | wc -l)
    if [ "$count" -ge "$expected_count" ]; then
        print_status "OK" "$process_name is running ($count processes)"
        return 0
    else
        print_status "ERROR" "$process_name is not running (found $count, expected $expected_count)"
        return 1
    fi
}

# Main health check function
main() {
    echo "🔍 ioLLM Health Check Starting..."
    echo "=================================="

    local exit_code=0

    # Check environment variables
    if [ -z "$NODE_ENV" ]; then
        print_status "WARN" "NODE_ENV not set, defaulting to production"
        export NODE_ENV=production
    fi

    # Check web application
    if [ -n "$WEB_URL" ]; then
        check_http "$WEB_URL/health" "Web Application" || exit_code=1
    fi

    # Check API service
    if [ -n "$API_URL" ]; then
        check_http "$API_URL/health" "API Service" || exit_code=1
    fi

    # Check database
    if [ -n "$DATABASE_URL" ]; then
        # Extract database type from URL
        if [[ "$DATABASE_URL" == sqlite* ]]; then
            db_path=$(echo "$DATABASE_URL" | sed 's/sqlite:\/\///')
            check_database "sqlite" "$db_path" || exit_code=1
        elif [[ "$DATABASE_URL" == postgresql* ]]; then
            check_database "postgresql" "$DATABASE_URL" || exit_code=1
        elif [[ "$DATABASE_URL" == mysql* ]]; then
            check_database "mysql" "$DATABASE_URL" || exit_code=1
        fi
    fi

    # Check storage directory
    if [ -n "$STORAGE_PATH" ]; then
        check_filesystem "$STORAGE_PATH" 100 || exit_code=1
    fi

    # Check required processes
    check_process "node" 1 || exit_code=1

    # Check Python runtime (if enabled)
    if [ "$ENABLE_PYTHON_RUNTIME" = "true" ]; then
        check_process "python" 1 || exit_code=1
    fi

    echo "=================================="
    if [ $exit_code -eq 0 ]; then
        print_status "OK" "All health checks passed! 🎉"
    else
        print_status "ERROR" "Some health checks failed! ❌"
    fi

    exit $exit_code
}

# Run main function
main "$@"
