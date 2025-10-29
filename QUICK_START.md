# 🚀 Guia Rápido - 5 Minutos para Deploy

## ⚡ O que você precisa

1. ✅ Conta no [Firebase](https://console.firebase.google.com/)
2. ✅ Conta no [Render](https://render.com)
3. ✅ Conta no GitHub (para fazer fork)

**Tempo estimado**: 5-10 minutos

---

## 📋 Passo 1: Firebase (2 minutos)

### 1.1 Criar Projeto
1. Acesse https://console.firebase.google.com/
2. Clique em "Adicionar projeto"
3. Nome: `repositionflow-simple`
4. Desmarque Google Analytics
5. Clique em "Criar projeto"

### 1.2 Criar Firestore
1. Menu lateral → "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Modo de produção"
4. Localização: `southamerica-east1` (Brasil)
5. Clique em "Ativar"

### 1.3 Regras de Segurança
1. Vá na aba "Regras"
2. Cole este código:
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
3. Clique em "Publicar"

### 1.4 Obter Credenciais
1. Ícone de engrenagem → "Configurações do projeto"
2. Aba "Contas de serviço"
3. Clique em "Gerar nova chave privada"
4. Salve o arquivo JSON

### 1.5 Converter JSON para uma linha
**Linux/Mac:**
```bash
cat sua-credencial.json | tr -d '\n'
```

**Windows (PowerShell):**
```powershell
Get-Content sua-credencial.json -Raw | ForEach-Object { $_ -replace '`r`n|`n|`r', '' }
```

**Online (mais fácil):**
1. Abra https://www.text-utils.com/json-formatter/
2. Cole o conteúdo do JSON
3. Clique em "Minify"
4. Copie o resultado

Guarde este texto! Você vai usar no Render.

---

## 🔀 Passo 2: GitHub (1 minuto)

1. Acesse https://github.com/seu-usuario/repositionflow-simple
2. Clique em "Fork" (canto superior direito)
3. Aguarde a cópia terminar

---

## 🎨 Passo 3: Render Deploy (2 minutos)

### 3.1 Criar Web Service
1. Acesse https://dashboard.render.com/
2. Clique em "New +" → "Web Service"
3. Clique em "Connect" no seu repositório `repositionflow-simple`

### 3.2 Configurações
Preencha os campos:

```
Name: repositionflow-simple
Region: Oregon (US West)
Branch: main
Runtime: Node
Build Command: npm install
Start Command: node server.js
Instance Type: Free
```

### 3.3 Variáveis de Ambiente
1. Clique em "Advanced"
2. Clique em "Add Environment Variable"
3. Adicione:

```
Key: GOOGLE_APPLICATION_CREDENTIALS_JSON
Value: [Cole aqui o JSON em uma linha que você converteu no Passo 1.5]
```

### 3.4 Deploy
1. Clique em "Create Web Service"
2. Aguarde 5-10 minutos
3. ✅ Quando ver "Live", está pronto!
4. Copie a URL (ex: `https://repositionflow-simple.onrender.com`)

---

## 🎉 Passo 4: Testar (1 minuto)

1. Abra a URL do seu app no navegador
2. Escolha "Atendente"
3. Digite seu nome
4. Clique em "Continuar"

**Funcionou? Parabéns! 🎊**

---

## 📱 Como Usar

### Atendente (quem envia planilhas)
1. Acesse o app
2. Escolha "Atendente"
3. Preencha nome da loja
4. Selecione planilha Excel
5. Clique em "Enviar Requisição"

### Separador (quem baixa planilhas)
1. Acesse o app
2. Escolha "Separador"
3. Veja as requisições pendentes
4. Clique em "Baixar Planilha"
5. Processe offline

---

## 🔧 Problemas Comuns

### App demora para carregar
- **Normal**: No plano gratuito, o app dorme após 15 min sem uso
- **Solução**: Aguarde 30 segundos na primeira requisição

### Erro "Firebase não configurado"
- **Causa**: JSON mal formatado ou não copiado completamente
- **Solução**: 
  1. Verifique se copiou TODO o JSON
  2. Confirme que está em UMA linha
  3. Teste com https://jsonlint.com/

### Planilha não sobe
- **Causa**: Falta colunas obrigatórias
- **Solução**: Sua planilha deve ter:
  - `Cod Material` ou `SKU`
  - `Desc Material` ou `Descrição`
  - `pegar` ou `Quantidade` (opcional)

### WebSocket não conecta
- **Causa**: Deploy ainda em andamento
- **Solução**: Aguarde o deploy completar (veja "Live" no Render)

---

## 💡 Dicas

✅ **Primeira vez?** Teste localmente antes:
```bash
npm install
npm start
```

✅ **Quer mudar?** Todo push no GitHub atualiza automaticamente

✅ **Quer domínio próprio?** Configure no Render (plano pago)

✅ **Precisa 24/7?** Faça upgrade no Render ($7/mês)

---

## 📞 Precisa de Ajuda?

- 📚 Leia o [README.md](README.md) completo
- 🐛 Abra uma issue no GitHub
- 💬 Entre em contato com o suporte do Render

---

**Pronto! Seu sistema está no ar! 🚀**
