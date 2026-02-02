#!/bin/bash

# Build script for Spleeter Vocal Separator API
# Usage: ./build.sh [image_name]

set -e

IMAGE_NAME=${1:-spleeter-vocal-api}
IMAGE_TAG=${2:-latest}

echo "🐳 Building Docker image: ${IMAGE_NAME}:${IMAGE_TAG}"
echo "================================================"

# Build the image
docker build -t ${IMAGE_NAME}:${IMAGE_TAG} .

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Build successful!"
    echo "Image: ${IMAGE_NAME}:${IMAGE_TAG}"
    echo ""
    echo "To run the container:"
    echo "  docker run -p 5555:5555 ${IMAGE_NAME}:${IMAGE_TAG}"
    echo ""
    echo "Or use docker compose:"
    echo "  docker compose up"
else
    echo ""
    echo "❌ Build failed!"
    exit 1
fi
