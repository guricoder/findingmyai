#!/bin/bash

echo "Testing OpenAI Integration..."
echo ""

echo "1. Testing /api/stats endpoint:"
curl -s http://localhost:5173/api/stats | jq '.'
echo ""

echo "2. Testing /api/updates endpoint (OpenAI-powered):"
curl -s http://localhost:5173/api/updates | jq '.'
echo ""

echo "3. Testing /api/recommend endpoint (OpenAI-powered):"
curl -s -X POST http://localhost:5173/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"task": "I need to generate images from text descriptions"}' | jq '.'
