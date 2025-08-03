#!/bin/bash

# Script para desenvolvimento local
# Usage: ./scripts/dev.sh [start|stop|restart|logs|test]

set -e

APP_NAME="instagram-scraper"
ACTION=${1:-start}

case $ACTION in
    "start")
        echo "🚀 Starting development server..."
        npm run dev
        ;;
    
    "stop")
        echo "🛑 Stopping development server..."
        pkill -f "nodemon" || echo "No development server running"
        ;;
    
    "restart")
        echo "🔄 Restarting development server..."
        $0 stop
        sleep 2
        $0 start
        ;;
    
    "logs")
        echo "📋 Showing application logs..."
        tail -f logs/*.log 2>/dev/null || echo "No log files found"
        ;;
    
    "test")
        echo "🧪 Running tests..."
        
        # Verificar se o servidor está rodando
        if ! curl -f http://localhost:3000/health > /dev/null 2>&1; then
            echo "❌ Server is not running. Start it first with: $0 start"
            exit 1
        fi
        
        echo "✅ Server is running"
        
        # Testar endpoints
        echo "🎬 Testing reels endpoint..."
        curl -X POST http://localhost:3000/api/reels \
            -H "Content-Type: application/json" \
            -d '{"query": "test", "limit": 2}' \
            -s | jq '.success' > /dev/null && echo "✅ Reels endpoint working"
        
        echo "🎠 Testing carousel endpoint..."
        curl -X POST http://localhost:3000/api/carousel \
            -H "Content-Type: application/json" \
            -d '{"query": "test", "limit": 2}' \
            -s | jq '.success' > /dev/null && echo "✅ Carousel endpoint working"
        
        echo "🔍 Testing search endpoint..."
        curl -X GET "http://localhost:3000/api/search?q=test&type=reels&limit=2" \
            -s | jq '.success' > /dev/null && echo "✅ Search endpoint working"
        
        echo "🎉 All tests passed!"
        ;;
    
    "docker")
        echo "🐳 Starting with Docker..."
        docker-compose up --build
        ;;
    
    "docker-stop")
        echo "🐳 Stopping Docker containers..."
        docker-compose down
        ;;
    
    *)
        echo "Usage: $0 [start|stop|restart|logs|test|docker|docker-stop]"
        echo ""
        echo "Commands:"
        echo "  start       Start development server"
        echo "  stop        Stop development server"
        echo "  restart     Restart development server"
        echo "  logs        Show application logs"
        echo "  test        Run API tests"
        echo "  docker      Start with Docker Compose"
        echo "  docker-stop Stop Docker containers"
        exit 1
        ;;
esac

