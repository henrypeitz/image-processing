# Image Processing

Aplicação web simples para upload, edição e download de imagens. O projeto foi pensado como um app pessoal/demo: provavelmente uma única conta de teste será usada por várias pessoas para experimentar a ferramenta.

## Visão Geral

O projeto é dividido em duas partes:

- `frontend/`: app React + Vite + TypeScript.
- `backend/`: API Node.js + Express + TypeScript.

Serviços externos:

- MongoDB: guarda usuários e histórico das edições.
- Supabase Storage: guarda os arquivos de imagem original e processada.

O frontend nunca recebe a chave secreta do Supabase. Ele recebe apenas signed URLs temporárias geradas pelo backend.

## Funcionalidades

- Login e cadastro com cookie HTTP-only.
- Upload ou paste de imagem.
- Operações de imagem com Sharp:
  - resize
  - rotate
  - blur
  - grayscale
  - flip/flop
  - tint
  - compress
  - change format
- Botão Apply para enviar a edição ao backend.
- Botão Save para baixar a imagem atual.
- Aba Recent com histórico das últimas edições.
- Rate limit para proteger rotas sensíveis.
- Limpeza manual e automática do histórico + arquivos no Supabase.

## Fluxo De Imagem

1. O usuário seleciona ou cola uma imagem no frontend.
2. O frontend mostra a imagem adicionada.
3. O usuário escolhe as operações no Header.
4. Ao clicar em Apply, o frontend envia a imagem e as operações para `POST /api/image/edit`.
5. O backend:
   - salva a imagem original no Supabase Storage;
   - processa a imagem com Sharp;
   - salva a imagem processada no Supabase Storage;
   - salva um documento de histórico no MongoDB com `bucket`, `path`, `mimetype`, `fileName` e `operations`;
   - retorna signed URLs temporárias para o frontend.
6. O frontend mostra a imagem processada e atualiza a aba Recent.

## Por Que Salvar Paths Em Vez De Signed URLs

Signed URLs do Supabase expiram. Se o app salvasse essas URLs no banco ou no `localStorage`, o histórico quebraria depois de um tempo.

Por isso, o MongoDB salva apenas dados estáveis:

- `originalImage.bucket`
- `originalImage.path`
- `originalImage.mimetype`
- `outputImage.bucket`
- `outputImage.path`
- `outputImage.mimetype`

Quando o usuário abre a aba Recent, o frontend chama `GET /api/image/history`. O backend busca os paths no MongoDB e gera signed URLs novas na hora.

## Limpeza Do Histórico E Das Imagens

Existem dois tipos de limpeza.

`DELETE /api/image/history`:

- apaga os documentos de histórico do usuário autenticado;
- apaga do Supabase Storage as imagens originais e processadas referenciadas por esses documentos.

Limpeza automática:

- roda 30 segundos depois que o backend sobe;
- depois roda no intervalo definido por `IMAGE_HISTORY_CLEANUP_INTERVAL_MS`;
- apaga documentos de histórico mais antigos que `IMAGE_HISTORY_RETENTION_HOURS`;
- apaga também as imagens originais e processadas referenciadas por esses documentos.

Importante:

- isso não apaga usuários do MongoDB;
- isso não apaga arquivos órfãos que não estejam referenciados por algum documento de histórico;
- isso não limpa o bucket inteiro do Supabase;
- isso apaga apenas imagens que o app consegue rastrear pelo histórico.

Para um app demo com usuário compartilhado, essa decisão evita que a conta acumule imagens para sempre e estoure limite de storage.

## Usuário De Teste

A ideia atual é criar uma conta de teste, por exemplo:

```txt
email: test@gmail.com
password: 12345678
```

O backend exige senha com pelo menos 8 caracteres, por isso o exemplo usa `12345678`.

Variáveis relacionadas:

```env
VITE_SHOW_DEMO_LOGIN=true
VITE_DEMO_EMAIL=test@gmail.com
VITE_DEMO_PASSWORD=12345678
```

Em desenvolvimento, o helper aparece automaticamente. Em produção, ele só aparece se `VITE_SHOW_DEMO_LOGIN=true`.

## Invite Code

O invite code serve para manter o cadastro privado.

Se o backend tiver:

```env
REGISTER_INVITE_CODE=algum-codigo
```

então qualquer cadastro precisa enviar esse mesmo código. Se o código estiver ausente ou errado, o backend responde `403`.

No frontend, o campo aparece quando:

```env
VITE_REQUIRE_INVITE_CODE=true
```

A proteção real fica no backend. O frontend apenas mostra o campo.

Para uma demo pública com apenas um usuário de teste, você pode:

- criar o usuário de teste uma vez;
- deixar `VITE_SHOW_DEMO_LOGIN=true`;
- bloquear novos cadastros com `REGISTER_INVITE_CODE`;
- ou simplesmente não divulgar o invite code.

## Rate Limit

O app tem rate limit em memória, por IP.

Defaults:

```env
IMAGE_EDIT_RATE_LIMIT_WINDOW_MS=60000
IMAGE_EDIT_RATE_LIMIT_MAX_REQUESTS=6
AUTH_RATE_LIMIT_WINDOW_MS=60000
AUTH_RATE_LIMIT_MAX_REQUESTS=20
```

Isso ajuda a proteger:

- processamento pesado com Sharp;
- uso de Supabase Storage;
- tentativas repetidas de login/cadastro.

Como o rate limit é em memória, ele é adequado para deploy simples com uma instância de backend. Se o app crescer para múltiplas instâncias, o ideal é mover isso para Redis ou para regras do provedor de hospedagem.

## Segurança Do Supabase

Decisões importantes:

- `SUPABASE_SERVICE_ROLE_KEY` fica apenas no backend.
- Nenhuma variável `VITE_` deve conter secrets.
- O frontend não acessa Supabase diretamente.
- O bucket deve ficar privado.
- O backend gera signed URLs temporárias para exibição/download.
- O histórico salva paths estáveis, não URLs temporárias.

Essa estrutura reduz o risco de alguém abrir o DevTools do navegador e encontrar uma chave sensível.

## Rotas Principais

Auth:

- `GET /api/auth/me`
- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/logout`

Imagem:

- `POST /api/image/edit`
- `GET /api/image/history`
- `DELETE /api/image/history`

Infra:

- `GET /health`

## Variáveis De Ambiente

Backend:

```env
PORT=3000
NODE_ENV=development

JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
COOKIE_SAME_SITE=lax
REGISTER_INVITE_CODE=

CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175

IMAGE_EDIT_RATE_LIMIT_WINDOW_MS=60000
IMAGE_EDIT_RATE_LIMIT_MAX_REQUESTS=6
AUTH_RATE_LIMIT_WINDOW_MS=60000
AUTH_RATE_LIMIT_MAX_REQUESTS=20
IMAGE_HISTORY_RETENTION_HOURS=24
IMAGE_HISTORY_CLEANUP_INTERVAL_MS=3600000

MONGODB_URI=mongodb://user:password@localhost:27017/imageprocessing?authSource=admin
MONGO_SERVER_SELECTION_TIMEOUT_MS=10000

SUPABASE_BUCKET=image-processing
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=replace-with-supabase-service-role-key
```

Frontend:

```env
VITE_API_URL=http://localhost:3000/api
VITE_SHOW_DEMO_LOGIN=false
VITE_DEMO_EMAIL=test@gmail.com
VITE_DEMO_PASSWORD=12345678
VITE_REQUIRE_INVITE_CODE=false
```

Exemplos completos:

- `backend/.env.example`
- `frontend/.env.example`

## Rodando Localmente

Backend:

```sh
cd backend
npm install
npm run dev
```

Frontend:

```sh
cd frontend
npm install
npm run dev
```

Build:

```sh
cd backend
npm run build

cd ../frontend
npm run build
npm run lint
```

## Deploy


- backend em Render ou Railway;
- frontend em Vercel ou Netlify;
- MongoDB em MongoDB Atlas;
- imagens em Supabase Storage.

No Render, configure o backend como Web Service:

- Root Directory: `backend`
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Health Check Path: `/health`

O backend escuta no `PORT` fornecido pelo Render e faz bind em `0.0.0.0`. Se aparecer `No open ports detected`, confira se a pasta raiz do serviço está como `backend` e se a conexão com MongoDB Atlas está liberada.

Ordem:

1. Criar MongoDB de produção.
2. Configurar Supabase Storage com bucket privado.
3. Deployar backend.
4. Testar `GET /health`.
5. Deployar frontend com `VITE_API_URL` apontando para o backend.
6. Criar o usuário de teste.
7. Fazer testes: login, upload, apply, Recent, save, logout/login.

Em produção, se frontend e backend estiverem em domínios diferentes:

```env
NODE_ENV=production
COOKIE_SAME_SITE=none
CORS_ORIGINS=https://seu-frontend.com
VITE_API_URL=https://seu-backend.com/api
```

Cookies `Secure` exigem HTTPS.

## O Que Ainda Falta

Melhorias futuras:

- testes unitários para services/controllers;
- testes de integração para `POST /api/image/edit`;
- limpeza de arquivos órfãos no Supabase, caso algum upload falhe antes de salvar histórico;
- rate limit com Redis se houver múltiplas instâncias;
- logs estruturados no backend.
