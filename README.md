# RepositionFlow Simple

Sistema simplificado de separação de estoque com upload e download de planilhas em tempo real.

## 📋 Descrição

Versão simplificada do RepositionFlow focada apenas no essencial:
- **Atendente**: Envia planilhas Excel com lista de reposição
- **Separador**: Recebe e baixa as planilhas para separação

**Diferenças da versão completa:**
- ❌ Sem cronômetro
- ❌ Sem usuário administrador
- ❌ Sem métricas complexas
- ✅ Deploy simples no Render (gratuito)
- ✅ Não precisa rodar 24/7
- ✅ Interface limpa e direta

## 🚀 Tecnologias

- **Backend**: Node.js + Express + WebSocket
- **Frontend**: HTML + CSS + JavaScript (Vanilla)
- **Banco de Dados**: Firebase Firestore
- **Deploy**: Render (plano gratuito)

## 📦 Instalação Local

### Pré-requisitos
- Node.js 18 ou superior
- Conta no Firebase (para produção)

### Passos

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/repositionflow-simple.git
cd repositionflow-simple
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
# Edite o .env com suas credenciais do Firebase
```

4. Inicie o servidor:
```bash
npm start
```

5. Acesse no navegador:
```
http://localhost:3000
```

## 🔥 Configurar Firebase

### 1. Criar Projeto no Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto"
3. Escolha um nome (ex: `repositionflow-simple`)
4. Desabilite Google Analytics (opcional)
5. Clique em "Criar projeto"

### 2. Criar Firestore Database

1. No menu lateral, clique em "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Modo de produção"
4. Selecione a localização (ex: `southamerica-east1`)
5. Clique em "Ativar"

### 3. Configurar Regras de Segurança

No Firestore, vá em "Regras" e adicione:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **Atenção**: Estas regras permitem acesso total. Para produção, implemente autenticação adequada.

### 4. Obter Credenciais

1. Vá em "Configurações do Projeto" (ícone de engrenagem)
2. Clique na aba "Contas de serviço"
3. Clique em "Gerar nova chave privada"
4. Salve o arquivo JSON baixado

### 5. Configurar no Render

Você precisa converter o JSON em uma única linha:

**Opção 1: Manualmente**
```bash
# Abra o arquivo JSON e copie todo o conteúdo
# Remova todas as quebras de linha
# Cole no Render como GOOGLE_APPLICATION_CREDENTIALS_JSON
```

**Opção 2: Usando script**
```bash
cat sua-credencial.json | tr -d '\n'
```

Copie o resultado e use como valor da variável de ambiente no Render.

## 🚀 Deploy no Render

### Passo a Passo

1. **Fork este repositório** no GitHub

2. **Criar conta no Render**
   - Acesse [render.com](https://render.com)
   - Crie uma conta (pode usar GitHub)

3. **Criar novo Web Service**
   - No dashboard, clique em "New +"
   - Selecione "Web Service"
   - Conecte seu repositório GitHub
   - Selecione o repositório `repositionflow-simple`

4. **Configurações do Deploy**
   - Name: `repositionflow-simple` (ou escolha outro)
   - Region: `Oregon (US West)` (ou mais próximo)
   - Branch: `main`
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Plan: **Free** ✅

5. **Adicionar Variáveis de Ambiente**
   - Clique em "Environment"
   - Adicione:
     ```
     GOOGLE_APPLICATION_CREDENTIALS_JSON = {cole o JSON aqui em uma linha}
     ```

6. **Deploy**
   - Clique em "Create Web Service"
   - Aguarde 5-10 minutos para o primeiro deploy
   - Após concluído, copie a URL (ex: `https://repositionflow-simple.onrender.com`)

### ⚠️ Limitações do Plano Gratuito Render

- Serviço **dorme após 15 minutos de inatividade**
- Primeira requisição após acordar pode demorar **~30 segundos**
- 750 horas grátis por mês
- Deploy automático a cada push no GitHub

**Solução**: Esta aplicação foi projetada para isso! Como não precisa rodar 24/7 (não tem cronômetro), funciona perfeitamente no plano gratuito.

## 📱 Como Usar

### 1. Login

Ao acessar, escolha sua função:
- **Atendente**: Para enviar planilhas
- **Separador**: Para baixar planilhas

Digite seu nome e clique em "Continuar"

### 2. Atendente - Enviar Planilha

1. Preencha:
   - Nome da Loja
   - Prioridade (Baixa/Média/Alta)
2. Selecione a planilha Excel
3. Clique em "Enviar Requisição"
4. Aguarde confirmação ✅

### 3. Separador - Baixar Planilha

1. Visualize as requisições pendentes
2. Clique em "Baixar Planilha"
3. O arquivo será baixado automaticamente
4. Processe offline conforme necessário

## 📊 Formato da Planilha

A planilha Excel deve conter as colunas:

| Coluna Obrigatória | Variações Aceitas | Exemplo |
|-------------------|-------------------|---------|
| SKU/Código | `Cod Material`, `SKU`, `Código Material` | 12345 |
| Descrição | `Desc Material`, `Descrição`, `Material` | Produto A |
| Quantidade | `pegar`, `Quantidade`, `Qtd` | 10 |

**Colunas opcionais** (se existirem, serão processadas):
- `Coluna`, `Estacao`, `Rack` → Localização
- `Total Físico`, `Total Alocado`, `Total Disponível` → Estoque

### Exemplo de Planilha

```
| Cod Material | Desc Material | pegar | Coluna | Rack |
|--------------|---------------|-------|--------|------|
| 12345        | Produto A     | 10    | A-01   | R2   |
| 67890        | Produto B     | 5     | B-03   | R1   |
```

## 🔌 API Endpoints

```
POST   /api/tasks              - Criar nova requisição
GET    /api/tasks              - Listar todas as requisições
GET    /api/tasks/:id          - Obter detalhes de uma requisição
GET    /api/tasks/:id/download - Baixar planilha
DELETE /api/tasks/:id          - Deletar requisição
GET    /health                 - Health check
```

## 🔧 Desenvolvimento

### Modo desenvolvimento com auto-reload:
```bash
npm run dev
```

### Estrutura do projeto:
```
repositionflow-simple/
├── server.js           # Backend principal
├── database.js         # Conexão Firebase
├── public/
│   ├── index.html     # Interface
│   ├── app.js         # JavaScript frontend
│   └── styles.css     # Estilos
├── uploads/           # Arquivos temporários (gerado automaticamente)
├── package.json       # Dependências
├── render.yaml        # Config do Render
└── README.md          # Este arquivo
```

## 🐛 Troubleshooting

### Erro: "Firebase não configurado"
- Verifique se `GOOGLE_APPLICATION_CREDENTIALS_JSON` está configurado
- Confirme que o JSON está em uma única linha (sem quebras)
- Teste localmente primeiro com `.env`

### Servidor dorme no Render
- Normal no plano gratuito após 15 minutos sem uso
- Primeira requisição após acordar demora ~30s
- Considere upgrade se precisar 24/7

### WebSocket não conecta
- Verifique se a URL está correta
- Render suporta WebSocket automaticamente
- Aguarde alguns segundos após deploy

### Planilha não processa
- Verifique se as colunas obrigatórias existem
- Use variações aceitas (veja documentação)
- Limite de 10MB por arquivo

## 📝 Licença

MIT License - Livre para uso comercial e pessoal

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 📧 Suporte

Para bugs ou dúvidas, abra uma issue no GitHub.

---

**Desenvolvido com ❤️ para simplificar a separação de estoque**
