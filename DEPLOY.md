# 🚀 Guia de Deploy - Instagram Scraper API

Este guia contém instruções detalhadas para fazer deploy da aplicação no GitHub e em uma VPS.

## 📋 Pré-requisitos

- Conta no GitHub
- VPS com Ubuntu 20.04+ ou CentOS 7+
- Acesso SSH à VPS
- Domínio (opcional, mas recomendado)

## 🐙 Deploy no GitHub

### 1. Criar Repositório no GitHub

1. Acesse [GitHub](https://github.com) e faça login
2. Clique em "New repository"
3. Nome do repositório: `instagram-scraper`
4. Descrição: `Scraper Puppeteer com crawler para pesquisar reels e carrosséis do Instagram`
5. Marque como "Public" ou "Private" conforme preferir
6. **NÃO** marque "Initialize with README" (já temos um)
7. Clique em "Create repository"

### 2. Conectar Repositório Local ao GitHub

```bash
# Adicionar remote origin
git remote add origin https://github.com/SEU_USUARIO/instagram-scraper.git

# Push inicial
git push -u origin main
```

### 3. Configurar GitHub Actions (Opcional)

Crie o arquivo `.github/workflows/deploy.yml` para CI/CD automático:

```yaml
name: Deploy to VPS

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - name: Deploy to VPS
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.VPS_HOST }}
        username: ${{ secrets.VPS_USER }}
        key: ${{ secrets.VPS_SSH_KEY }}
        script: |
          cd /var/www/instagram-scraper
          git pull origin main
          npm install --production
          pm2 restart instagram-scraper
```

## 🖥️ Deploy na VPS

### Método 1: Deploy Automático (Recomendado)

1. **Copie o projeto para a VPS:**
```bash
scp -r instagram-scraper/ usuario@IP_DA_VPS:/home/usuario/
```

2. **Conecte-se à VPS:**
```bash
ssh usuario@IP_DA_VPS
```

3. **Execute o script de deploy:**
```bash
cd instagram-scraper
./scripts/deploy.sh production
```

O script irá:
- Instalar todas as dependências do sistema
- Configurar PM2 para gerenciar a aplicação
- Configurar Nginx como proxy reverso
- Realizar health check da aplicação

### Método 2: Deploy Manual

#### 1. Preparar VPS

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PM2
sudo npm install -g pm2

# Instalar Nginx
sudo apt install -y nginx

# Instalar Git
sudo apt install -y git
```

#### 2. Clonar Repositório

```bash
# Criar diretório da aplicação
sudo mkdir -p /var/www/instagram-scraper
sudo chown $USER:$USER /var/www/instagram-scraper

# Clonar repositório
git clone https://github.com/SEU_USUARIO/instagram-scraper.git /var/www/instagram-scraper
cd /var/www/instagram-scraper

# Instalar dependências
npm install --production
```

#### 3. Configurar Variáveis de Ambiente

```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar variáveis (opcional)
nano .env
```

#### 4. Configurar PM2

```bash
# Iniciar aplicação
pm2 start index.js --name instagram-scraper --env production

# Configurar para iniciar automaticamente
pm2 startup
pm2 save
```

#### 5. Configurar Nginx

```bash
# Criar configuração do site
sudo nano /etc/nginx/sites-available/instagram-scraper
```

Adicione o conteúdo:
```nginx
server {
    listen 80;
    server_name SEU_DOMINIO.com;  # ou IP da VPS

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Habilitar site
sudo ln -s /etc/nginx/sites-available/instagram-scraper /etc/nginx/sites-enabled/

# Remover configuração padrão
sudo rm /etc/nginx/sites-enabled/default

# Testar configuração
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

#### 6. Configurar Firewall

```bash
# Permitir HTTP e HTTPS
sudo ufw allow 'Nginx Full'
sudo ufw allow ssh
sudo ufw --force enable
```

### Método 3: Deploy com Docker

1. **Na VPS, instalar Docker:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

2. **Clonar e executar:**
```bash
git clone https://github.com/SEU_USUARIO/instagram-scraper.git
cd instagram-scraper
docker-compose up -d
```

## 🔧 Configurações Adicionais

### SSL/HTTPS com Let's Encrypt

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx

# Obter certificado SSL
sudo certbot --nginx -d SEU_DOMINIO.com

# Renovação automática
sudo crontab -e
# Adicionar: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Monitoramento e Logs

```bash
# Ver status da aplicação
pm2 status

# Ver logs
pm2 logs instagram-scraper

# Monitorar recursos
pm2 monit

# Ver logs do Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Backup Automático

Crie um script de backup em `/home/usuario/backup.sh`:

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/usuario/backups"
APP_DIR="/var/www/instagram-scraper"

mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/instagram-scraper_$DATE.tar.gz -C $APP_DIR .

# Manter apenas os últimos 7 backups
find $BACKUP_DIR -name "instagram-scraper_*.tar.gz" -mtime +7 -delete
```

Adicione ao crontab:
```bash
crontab -e
# Adicionar: 0 2 * * * /home/usuario/backup.sh
```

## 🧪 Testes Pós-Deploy

Após o deploy, teste a aplicação:

```bash
# Health check
curl http://SEU_DOMINIO.com/health

# Teste endpoint de reels
curl -X POST http://SEU_DOMINIO.com/api/reels \
  -H "Content-Type: application/json" \
  -d '{"query": "travel", "limit": 3}'

# Teste endpoint de carousel
curl -X POST http://SEU_DOMINIO.com/api/carousel \
  -H "Content-Type: application/json" \
  -d '{"query": "food", "limit": 2}'
```

## 🔄 Atualizações

Para atualizar a aplicação:

```bash
cd /var/www/instagram-scraper
git pull origin main
npm install --production
pm2 restart instagram-scraper
```

## 🆘 Troubleshooting

### Aplicação não inicia
```bash
# Verificar logs
pm2 logs instagram-scraper

# Verificar porta
sudo netstat -tlnp | grep :3000

# Reiniciar aplicação
pm2 restart instagram-scraper
```

### Nginx não funciona
```bash
# Verificar status
sudo systemctl status nginx

# Verificar configuração
sudo nginx -t

# Verificar logs
sudo tail -f /var/log/nginx/error.log
```

### Problemas de permissão
```bash
# Corrigir permissões
sudo chown -R $USER:$USER /var/www/instagram-scraper
chmod +x scripts/*.sh
```

## 📞 Suporte

Para problemas específicos:
1. Verifique os logs da aplicação e do Nginx
2. Consulte a documentação no README.md
3. Abra uma issue no GitHub

---

**Nota**: Lembre-se de substituir `SEU_USUARIO` e `SEU_DOMINIO.com` pelos valores reais durante o deploy.

