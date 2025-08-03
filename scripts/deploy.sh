#!/bin/bash

# Script de deploy para VPS
# Usage: ./scripts/deploy.sh [production|staging]

set -e

ENVIRONMENT=${1:-production}
APP_NAME="instagram-scraper"
APP_DIR="/var/www/$APP_NAME"
REPO_URL="https://github.com/username/$APP_NAME.git"

echo "🚀 Starting deployment for $ENVIRONMENT environment..."

# Verificar se está executando como root ou com sudo
if [[ $EUID -eq 0 ]]; then
   echo "⚠️  This script should not be run as root for security reasons"
   exit 1
fi

# Função para instalar dependências do sistema
install_system_deps() {
    echo "📦 Installing system dependencies..."
    sudo apt update
    sudo apt install -y curl git nginx nodejs npm
    
    # Instalar PM2 globalmente
    sudo npm install -g pm2
    
    # Instalar Docker (opcional)
    if ! command -v docker &> /dev/null; then
        echo "🐳 Installing Docker..."
        curl -fsSL https://get.docker.com -o get-docker.sh
        sudo sh get-docker.sh
        sudo usermod -aG docker $USER
        rm get-docker.sh
    fi
}

# Função para clonar/atualizar repositório
setup_app() {
    echo "📁 Setting up application..."
    
    if [ -d "$APP_DIR" ]; then
        echo "📂 Updating existing repository..."
        cd $APP_DIR
        git pull origin main
    else
        echo "📂 Cloning repository..."
        sudo mkdir -p $APP_DIR
        sudo chown $USER:$USER $APP_DIR
        git clone $REPO_URL $APP_DIR
        cd $APP_DIR
    fi
    
    # Instalar dependências
    echo "📦 Installing Node.js dependencies..."
    npm install --production
}

# Função para configurar PM2
setup_pm2() {
    echo "⚙️  Configuring PM2..."
    
    # Parar processo existente se estiver rodando
    pm2 delete $APP_NAME 2>/dev/null || true
    
    # Iniciar aplicação com PM2
    pm2 start index.js --name $APP_NAME --env $ENVIRONMENT
    
    # Configurar PM2 para iniciar automaticamente
    pm2 startup
    pm2 save
    
    echo "✅ PM2 configured successfully"
}

# Função para configurar Nginx
setup_nginx() {
    echo "🌐 Configuring Nginx..."
    
    # Backup da configuração existente
    sudo cp /etc/nginx/sites-available/default /etc/nginx/sites-available/default.backup 2>/dev/null || true
    
    # Criar configuração do site
    sudo tee /etc/nginx/sites-available/$APP_NAME > /dev/null <<EOF
server {
    listen 80;
    server_name _;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 60s;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
    }
}
EOF

    # Habilitar site
    sudo ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/
    
    # Remover configuração padrão
    sudo rm -f /etc/nginx/sites-enabled/default
    
    # Testar configuração
    sudo nginx -t
    
    # Reiniciar Nginx
    sudo systemctl restart nginx
    sudo systemctl enable nginx
    
    echo "✅ Nginx configured successfully"
}

# Função para verificar saúde da aplicação
health_check() {
    echo "🏥 Performing health check..."
    
    sleep 5
    
    if curl -f http://localhost:3000/health > /dev/null 2>&1; then
        echo "✅ Application is healthy"
    else
        echo "❌ Health check failed"
        exit 1
    fi
}

# Função principal
main() {
    echo "🎯 Deploying $APP_NAME to $ENVIRONMENT environment"
    
    install_system_deps
    setup_app
    setup_pm2
    setup_nginx
    health_check
    
    echo ""
    echo "🎉 Deployment completed successfully!"
    echo "📱 Application is running at: http://$(curl -s ifconfig.me)"
    echo "🔍 Health check: http://$(curl -s ifconfig.me)/health"
    echo ""
    echo "📊 Useful commands:"
    echo "  pm2 status          # Check PM2 status"
    echo "  pm2 logs $APP_NAME  # View application logs"
    echo "  pm2 restart $APP_NAME # Restart application"
    echo "  sudo systemctl status nginx # Check Nginx status"
}

# Executar função principal
main

