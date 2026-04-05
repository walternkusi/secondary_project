#!/bin/bash
# Start UMUSARE Application

cd "$(dirname "$0")"

echo "🚀 Starting UMUSARE Application"
echo "================================"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
  echo "✅ Dependencies installed"
else
  echo "✅ Dependencies already installed"
fi

echo ""
echo "🔄 Starting backend and frontend..."
echo ""

# Run concurrently
npm run dev:all
