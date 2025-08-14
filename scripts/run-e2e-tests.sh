#!/bin/bash

# E2E Test Execution Script with Parallel Processing
# Usage: ./scripts/run-e2e-tests.sh [options]

set -e

# Default values
BROWSER="chromium"
PARALLEL_JOBS=4
TEST_SUITE="all"
ENVIRONMENT="test"
HEADLESS=true
RETRY_COUNT=2
OUTPUT_DIR="tests/e2e/reports"
TIMEOUT=60000

# Parse command line arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --browser)
      BROWSER="$2"
      shift 2
      ;;
    --parallel)
      PARALLEL_JOBS="$2"
      shift 2
      ;;
    --suite)
      TEST_SUITE="$2"
      shift 2
      ;;
    --environment)
      ENVIRONMENT="$2"
      shift 2
      ;;
    --headed)
      HEADLESS=false
      shift
      ;;
    --retry)
      RETRY_COUNT="$2"
      shift 2
      ;;
    --timeout)
      TIMEOUT="$2"
      shift 2
      ;;
    --help)
      echo "E2E Test Runner"
      echo ""
      echo "Usage: $0 [options]"
      echo ""
      echo "Options:"
      echo "  --browser BROWSER     Browser to use (chromium, firefox, webkit, all)"
      echo "  --parallel JOBS       Number of parallel jobs (default: 4)"
      echo "  --suite SUITE         Test suite (all, consultation, auth, collaboration, contracts, performance)"
      echo "  --environment ENV     Environment (test, staging)"
      echo "  --headed              Run tests in headed mode (default: headless)"
      echo "  --retry COUNT         Number of retries for failed tests (default: 2)"
      echo "  --timeout MS          Test timeout in milliseconds (default: 60000)"
      echo "  --help               Show this help message"
      exit 0
      ;;
    *)
      echo "Unknown option: $1"
      exit 1
      ;;
  esac
done

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if Node.js is installed
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed"
        exit 1
    fi
    
    # Check if pnpm is installed
    if ! command -v pnpm &> /dev/null; then
        log_error "pnpm is not installed"
        exit 1
    fi
    
    # Check if Playwright is installed
    if ! npx playwright --version &> /dev/null; then
        log_error "Playwright is not installed"
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Setup test environment
setup_environment() {
    log_info "Setting up test environment..."
    
    # Create output directory
    mkdir -p "$OUTPUT_DIR"
    
    # Set environment variables
    export NODE_ENV=test
    export TEST_ENVIRONMENT="$ENVIRONMENT"
    export PLAYWRIGHT_TIMEOUT="$TIMEOUT"
    
    if [ "$HEADLESS" = true ]; then
        export PLAYWRIGHT_HEADLESS=1
    else
        export PLAYWRIGHT_HEADLESS=0
    fi
    
    # Check if backend is running
    if ! curl -f http://localhost:3001/health &> /dev/null; then
        log_warning "Backend server is not running. Starting backend..."
        cd asd-backend
        pnpm dev &
        BACKEND_PID=$!
        cd ..
        
        # Wait for backend to start
        for i in {1..30}; do
            if curl -f http://localhost:3001/health &> /dev/null; then
                log_success "Backend server started"
                break
            fi
            sleep 2
        done
        
        if ! curl -f http://localhost:3001/health &> /dev/null; then
            log_error "Failed to start backend server"
            exit 1
        fi
    fi
    
    # Check if frontend is running
    if ! curl -f http://localhost:5173 &> /dev/null; then
        log_warning "Frontend server is not running. Starting frontend..."
        cd asd-frontend
        pnpm dev &
        FRONTEND_PID=$!
        cd ..
        
        # Wait for frontend to start
        for i in {1..30}; do
            if curl -f http://localhost:5173 &> /dev/null; then
                log_success "Frontend server started"
                break
            fi
            sleep 2
        done
        
        if ! curl -f http://localhost:5173 &> /dev/null; then
            log_error "Failed to start frontend server"
            exit 1
        fi
    fi
    
    log_success "Test environment setup completed"
}

# Install browser dependencies
install_browsers() {
    log_info "Installing browser dependencies..."
    
    if [ "$BROWSER" = "all" ]; then
        npx playwright install
    else
        npx playwright install "$BROWSER"
    fi
    
    log_success "Browser dependencies installed"
}

# Run tests based on suite selection
run_tests() {
    log_info "Running E2E tests..."
    log_info "Configuration:"
    log_info "  Browser: $BROWSER"
    log_info "  Parallel jobs: $PARALLEL_JOBS"
    log_info "  Test suite: $TEST_SUITE"
    log_info "  Environment: $ENVIRONMENT"
    log_info "  Headless: $HEADLESS"
    log_info "  Retry count: $RETRY_COUNT"
    
    # Build test command
    TEST_CMD="npx playwright test"
    
    # Add browser selection
    if [ "$BROWSER" != "all" ]; then
        TEST_CMD="$TEST_CMD --project=$BROWSER"
    fi
    
    # Add parallel workers
    TEST_CMD="$TEST_CMD --workers=$PARALLEL_JOBS"
    
    # Add retry count
    TEST_CMD="$TEST_CMD --retries=$RETRY_COUNT"
    
    # Add test file selection based on suite
    case $TEST_SUITE in
        "consultation")
            TEST_CMD="$TEST_CMD tests/e2e/workflows/consultation-workflow.e2e.test.ts"
            ;;
        "auth")
            TEST_CMD="$TEST_CMD tests/e2e/workflows/auth-organization.e2e.test.ts"
            ;;
        "collaboration")
            TEST_CMD="$TEST_CMD tests/e2e/workflows/project-collaboration.e2e.test.ts"
            ;;
        "contracts")
            TEST_CMD="$TEST_CMD tests/e2e/workflows/contract-payment.e2e.test.ts"
            ;;
        "performance")
            TEST_CMD="$TEST_CMD tests/e2e/workflows/cross-browser-compatibility.e2e.test.ts"
            ;;
        "all")
            TEST_CMD="$TEST_CMD tests/e2e/workflows/"
            ;;
        *)
            log_error "Unknown test suite: $TEST_SUITE"
            exit 1
            ;;
    esac
    
    # Add output options
    TEST_CMD="$TEST_CMD --reporter=html,junit,json"
    
    log_info "Executing: $TEST_CMD"
    
    # Run tests and capture exit code
    if eval "$TEST_CMD"; then
        log_success "All tests passed!"
        return 0
    else
        log_error "Some tests failed!"
        return 1
    fi
}

# Generate test report
generate_report() {
    log_info "Generating test report..."
    
    # Check if test results exist
    if [ -f "test-results.json" ]; then
        # Parse test results and generate summary
        TOTAL_TESTS=$(jq '.stats.total' test-results.json 2>/dev/null || echo "0")
        PASSED_TESTS=$(jq '.stats.passed' test-results.json 2>/dev/null || echo "0")
        FAILED_TESTS=$(jq '.stats.failed' test-results.json 2>/dev/null || echo "0")
        
        log_info "Test Results Summary:"
        log_info "  Total: $TOTAL_TESTS"
        log_success "  Passed: $PASSED_TESTS"
        if [ "$FAILED_TESTS" -gt 0 ]; then
            log_error "  Failed: $FAILED_TESTS"
        fi
    fi
    
    # Copy reports to output directory
    if [ -d "playwright-report" ]; then
        cp -r playwright-report/* "$OUTPUT_DIR/" 2>/dev/null || true
    fi
    
    log_success "Test report generated in $OUTPUT_DIR"
}

# Cleanup function
cleanup() {
    log_info "Cleaning up..."
    
    # Kill background processes if they were started by this script
    if [ -n "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null || true
        log_info "Stopped backend server"
    fi
    
    if [ -n "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null || true
        log_info "Stopped frontend server"
    fi
    
    log_success "Cleanup completed"
}

# Trap cleanup function on script exit
trap cleanup EXIT

# Main execution
main() {
    log_info "Starting E2E test execution..."
    
    check_prerequisites
    setup_environment
    install_browsers
    
    if run_tests; then
        EXIT_CODE=0
    else
        EXIT_CODE=1
    fi
    
    generate_report
    
    if [ $EXIT_CODE -eq 0 ]; then
        log_success "E2E test execution completed successfully!"
    else
        log_error "E2E test execution completed with failures!"
    fi
    
    exit $EXIT_CODE
}

# Run main function
main