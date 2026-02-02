#!/bin/bash

# Spleeter Vocal Separator Script
# Usage: ./separate-vocals.sh <input_file> [output_file]

set -e

# Configuration
API_URL="${API_URL:-http://localhost:5555}"
ENDPOINT="/separate-vocals"
API_FULL_URL="${API_URL}${ENDPOINT}"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print usage
usage() {
    echo "Usage: $0 <input_file> [output_file]"
    echo ""
    echo "Arguments:"
    echo "  input_file   Path to the input MP3 file"
    echo "  output_file  (Optional) Path for the output vocals file"
    echo ""
    echo "Example:"
    echo "  $0 song.mp3"
    echo "  $0 song.mp3 vocals_only.mp3"
    exit 1
}

# Check if API is running
check_api() {
    if ! curl -s -f "${API_URL}/health" > /dev/null 2>&1; then
        echo -e "${RED}Error: API is not running at ${API_URL}${NC}"
        echo "Please start the API with: docker compose up -d"
        exit 1
    fi
}

# Main script
if [ $# -lt 1 ]; then
    usage
fi

INPUT_FILE="$1"

# Check if input file exists
if [ ! -f "$INPUT_FILE" ]; then
    echo -e "${RED}Error: Input file '$INPUT_FILE' not found${NC}"
    exit 1
fi

# Check if input file is MP3
if [[ ! "$INPUT_FILE" =~ \.mp3$ ]]; then
    echo -e "${RED}Error: Input file must be an MP3 file${NC}"
    exit 1
fi

# Generate output filename if not provided
if [ $# -lt 2 ]; then
    # Get filename without extension
    BASENAME=$(basename "$INPUT_FILE" .mp3)
    # Get directory
    DIRNAME=$(dirname "$INPUT_FILE")
    OUTPUT_FILE="${DIRNAME}/${BASENAME}_vocals.mp3"
else
    OUTPUT_FILE="$2"
fi

echo -e "${BLUE}🎵 Spleeter Vocal Separator${NC}"
echo "================================"
echo -e "Input file:     ${GREEN}${INPUT_FILE}${NC}"
echo -e "Output file:    ${GREEN}${OUTPUT_FILE}${NC}"
echo "API endpoint:     ${API_FULL_URL}"
echo ""

# Check if API is running
echo -n "Checking API status... "
check_api
echo -e "${GREEN}✓ Running${NC}"

# Get file size for progress
FILE_SIZE=$(du -h "$INPUT_FILE" | cut -f1)
echo -e "File size:       ${FILE_SIZE}"
echo ""
echo -e "${BLUE}Processing... (this may take a while)${NC}"
echo ""

# Process the file
curl -X POST "$API_FULL_URL" \
    -F "file=@${INPUT_FILE}" \
    -o "$OUTPUT_FILE" \
    --progress-bar

# Check if output file was created
if [ -f "$OUTPUT_FILE" ]; then
    OUTPUT_SIZE=$(du -h "$OUTPUT_FILE" | cut -f1)
    echo ""
    echo -e "${GREEN}✓ Vocal extraction completed!${NC}"
    echo "================================"
    echo -e "Output saved to: ${GREEN}${OUTPUT_FILE}${NC}"
    echo -e "Output size:     ${OUTPUT_SIZE}"
    echo ""
    echo "Play your vocals-only track!"
else
    echo -e "${RED}✗ Error: Output file was not created${NC}"
    exit 1
fi
