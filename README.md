# Instagram Scraper API

Um scraper Puppeteer com crawler que possui 2 endpoints para pesquisar reels e carrosséis do Instagram.

## 🚀 Características

- **API RESTful** com endpoints para reels e carrosséis
- **Crawler Puppeteer** para scraping de dados do Instagram
- **Dados de demonstração** quando o scraping real não é possível
- **Middleware de segurança** com Helmet e CORS
- **Logs detalhados** com Morgan
- **Tratamento de erros** robusto

## 📋 Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Chrome/Chromium (para Puppeteer)

## 🛠️ Instalação

1. Clone o repositório:
```bash
git clone <url-do-repositorio>
cd instagram-scraper
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
# Edite o arquivo .env conforme necessário
```

4. Inicie o servidor:
```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

## 🔗 Endpoints da API

### Health Check
```
GET /health
```
Verifica se a API está funcionando.

**Resposta:**
```json
{
  "status": "OK",
  "message": "Instagram Scraper API is running",
  "timestamp": "2025-08-02T13:44:39.927Z"
}
```

### Buscar Reels
```
POST /api/reels
```

**Body:**
```json
{
  "query": "travel",
  "limit": 10
}
```

**Resposta:**
```json
{
  "success": true,
  "query": "travel",
  "limit": 10,
  "count": 3,
  "data": [
    {
      "id": "reel_travel_1",
      "url": "https://www.instagram.com/reel/demo_travel_1/",
      "type": "reel",
      "thumbnail": "https://picsum.photos/400/600?random=1",
      "alt": "Demo reel about travel #1",
      "timestamp": "2025-08-02T13:44:39.926Z",
      "details": {
        "caption": "Amazing travel content! 🎬 #travel #reels #demo",
        "likes": "3582",
        "comments": "260",
        "author": "travel_creator_1",
        "location": "Travel Location",
        "hashtags": ["travel", "reels", "demo", "content"],
        "mentions": ["travel_brand", "instagram"]
      }
    }
  ],
  "timestamp": "2025-08-02T13:44:39.927Z"
}
```

### Buscar Carrosséis
```
POST /api/carousel
```

**Body:**
```json
{
  "query": "food",
  "limit": 5
}
```

**Resposta:**
```json
{
  "success": true,
  "query": "food",
  "limit": 5,
  "count": 2,
  "data": [
    {
      "id": "carousel_food_1",
      "url": "https://www.instagram.com/p/demo_food_1/",
      "type": "carousel",
      "thumbnail": "https://picsum.photos/400/400?random=101",
      "alt": "Demo carousel about food #1",
      "timestamp": "2025-08-02T13:44:46.729Z",
      "details": {
        "caption": "Beautiful food carousel post! 📸 #food #carousel #demo",
        "likes": "3126",
        "comments": "104",
        "author": "food_photographer_1",
        "location": "Food Studio",
        "hashtags": ["food", "carousel", "demo", "photography", "content"],
        "mentions": ["food_magazine", "photography_hub"]
      }
    }
  ],
  "timestamp": "2025-08-02T13:44:46.729Z"
}
```

### Busca Geral (GET)
```
GET /api/search?q=nature&type=reels&limit=5
```

**Parâmetros:**
- `q`: Termo de busca (obrigatório)
- `type`: Tipo de conteúdo (`reels` ou `carousel`, padrão: `reels`)
- `limit`: Número máximo de resultados (padrão: 10)

## 🏗️ Estrutura do Projeto

```
instagram-scraper/
├── index.js                 # Arquivo principal da aplicação
├── routes/
│   └── scraper.js           # Rotas da API
├── services/
│   ├── scraperService.js    # Serviço principal de scraping
│   ├── simpleScraperService.js # Serviço simplificado
│   └── demoService.js       # Gerador de dados de demonstração
├── package.json
├── .env                     # Variáveis de ambiente
├── .gitignore
└── README.md
```

## 🔧 Configuração

### Variáveis de Ambiente (.env)

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Scraper Configuration
DEFAULT_LIMIT=10
MAX_LIMIT=50
REQUEST_TIMEOUT=30000

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

## 🚀 Deploy

### Deploy Local

1. Instale as dependências:
```bash
npm install
```

2. Inicie o servidor:
```bash
npm start
```

### Deploy em VPS

1. Clone o repositório no servidor:
```bash
git clone <url-do-repositorio>
cd instagram-scraper
```

2. Instale as dependências:
```bash
npm install --production
```

3. Configure o PM2 (recomendado):
```bash
npm install -g pm2
pm2 start index.js --name "instagram-scraper"
pm2 startup
pm2 save
```

4. Configure o Nginx (opcional):
```nginx
server {
    listen 80;
    server_name seu-dominio.com;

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

### Deploy com Docker

1. Crie um Dockerfile:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

2. Build e execute:
```bash
docker build -t instagram-scraper .
docker run -p 3000:3000 instagram-scraper
```

## 🧪 Testes

### Teste Manual com cURL

```bash
# Health check
curl -X GET http://localhost:3000/health

# Buscar reels
curl -X POST http://localhost:3000/api/reels \
  -H "Content-Type: application/json" \
  -d '{"query": "travel", "limit": 3}'

# Buscar carrosséis
curl -X POST http://localhost:3000/api/carousel \
  -H "Content-Type: application/json" \
  -d '{"query": "food", "limit": 2}'

# Busca geral
curl -X GET "http://localhost:3000/api/search?q=nature&type=reels&limit=2"
```

## ⚠️ Limitações e Considerações

1. **Proteções do Instagram**: O Instagram possui proteções contra scraping. Esta API usa dados de demonstração quando o scraping real não é possível.

2. **Rate Limiting**: Implemente rate limiting em produção para evitar sobrecarga.

3. **Autenticação**: Para uso em produção, considere implementar autenticação e autorização.

4. **Compliance**: Certifique-se de estar em conformidade com os termos de serviço do Instagram.

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença ISC. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

Para suporte, abra uma issue no GitHub ou entre em contato através do email.

---

**Nota**: Esta é uma versão de demonstração que usa dados simulados. Para uso em produção, implemente as medidas de segurança e compliance apropriadas.

