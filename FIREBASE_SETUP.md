# 🔥 Guia Completo: Configuração do Firebase

## Passo a Passo para Configurar Firebase Firestore

### 1️⃣ Criar Projeto no Firebase

1. **Acesse** [Firebase Console](https://console.firebase.google.com/)
2. **Clique** em "Adicionar projeto"
3. **Digite** o nome do projeto (ex: `repositionflow-simple`)
4. **Desabilite** o Google Analytics (não é necessário)
5. **Clique** em "Criar projeto"
6. **Aguarde** a criação (leva ~30 segundos)

---

### 2️⃣ Criar Banco de Dados Firestore

1. **No menu lateral**, clique em **"Firestore Database"**
2. **Clique** em "Criar banco de dados"
3. **Escolha** o modo:
   - ✅ **Modo de produção** (mais seguro)
   - ⚠️ Você configurará as regras depois
4. **Selecione** a localização mais próxima:
   - Para Brasil: `southamerica-east1` (São Paulo)
   - Ou escolha: `us-central1` (Iowa)
5. **Clique** em "Ativar"

---

### 3️⃣ Configurar Regras de Segurança

1. **Ainda no Firestore**, clique na aba **"Regras"**
2. **Substitua** o conteúdo por:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

3. **Clique** em "Publicar"

**⚠️ ATENÇÃO:** Estas regras permitem acesso total ao banco. Para produção, você deve implementar regras mais restritas baseadas em autenticação.

---

### 4️⃣ Obter Credenciais (Service Account)

1. **Clique** no ícone de engrenagem ⚙️ (próximo a "Visão geral do projeto")
2. **Selecione** "Configurações do projeto"
3. **Vá para** a aba "Contas de serviço"
4. **Role** até "Firebase Admin SDK"
5. **Certifique-se** de que "Node.js" está selecionado
6. **Clique** em "Gerar nova chave privada"
7. **Confirme** clicando em "Gerar chave"
8. **Salve** o arquivo JSON baixado (ex: `serviceAccountKey.json`)

**📋 O arquivo JSON terá este formato:**
```json
{
  "type": "service_account",
  "project_id": "repositionflow-simple",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADA...",
  "client_email": "firebase-adminsdk-xyz@repositionflow.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/..."
}
```

---

### 5️⃣ Configurar no Render

#### Opção A: Via Dashboard do Render (Recomendado)

1. **Acesse** [Render Dashboard](https://dashboard.render.com/)
2. **Vá para** seu serviço criado
3. **Clique** na aba "Environment"
4. **Clique** em "Add Environment Variable"
5. **Preencha:**
   - **Key:** `GOOGLE_APPLICATION_CREDENTIALS_JSON`
   - **Value:** Cole o conteúdo COMPLETO do arquivo JSON **em uma única linha**
   
   **Exemplo de como deve ficar:**
   ```
   {"type":"service_account","project_id":"repositionflow-simple","private_key_id":"abc123","private_key":"-----BEGIN PRIVATE KEY-----\nMIIEvQIB...","client_email":"firebase-adminsdk@...","client_id":"123456","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"https://www.googleapis.com/robot/v1/metadata/x509/..."}
   ```

6. **Clique** em "Save Changes"
7. **Aguarde** o redeploy automático

#### Opção B: Via render.yaml (Já configurado)

O arquivo `render.yaml` já está configurado com a variável necessária. Você só precisa adicionar o valor no dashboard como explicado acima.

---

### 6️⃣ Verificar Conexão

1. **Acesse** a URL do seu serviço no Render
2. **Abra** o console do navegador (F12)
3. **Você deve ver:** `✅ Firebase Firestore conectado!` nos logs do servidor
4. **Faça login** e envie uma planilha de teste
5. **Verifique** no Firebase Console → Firestore Database
6. **Deve aparecer** uma coleção chamada `tasks` com documentos

---

## 🔍 Verificação de Problemas

### Erro: "Firebase não configurado"

**Causa possível 1:** Variável de ambiente não configurada
- ✅ Verifique se `GOOGLE_APPLICATION_CREDENTIALS_JSON` existe no Render
- ✅ Certifique-se de que copiou o JSON completo

**Causa possível 2:** JSON malformado
- ✅ Verifique se o JSON está em uma única linha
- ✅ Certifique-se de que não há quebras de linha (\n) extras
- ✅ Use um validador JSON online para verificar

**Causa possível 3:** Chave privada inválida
- ✅ Gere uma nova chave privada no Firebase
- ✅ Copie o arquivo JSON novamente

---

### Erro: "Permission denied"

**Causa:** Regras do Firestore muito restritivas

**Solução:**
1. Vá em Firestore Database → Regras
2. Certifique-se de que tem: `allow read, write: if true;`
3. Clique em "Publicar"

---

### Dados não aparecem no Firestore

**Causa:** Problema de conexão ou escrita

**Solução:**
1. Verifique os logs do servidor no Render
2. Procure por mensagens de erro relacionadas ao Firebase
3. Tente redeployar o serviço
4. Certifique-se de que o projeto Firebase está ativo

---

## 🔐 Melhorando a Segurança (Opcional)

Para ambiente de produção, configure regras mais seguras:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      // Permitir leitura para todos (você pode adicionar autenticação depois)
      allow read: if true;
      
      // Permitir escrita apenas para usuários autenticados (se implementar auth)
      allow write: if request.auth != null;
      
      // Ou permitir tudo temporariamente para testes
      allow write: if true;
    }
  }
}
```

---

## 📊 Estrutura dos Dados no Firestore

### Coleção: `tasks`

Cada documento representa uma tarefa e contém:

```javascript
{
  id: "uuid-gerado",
  attendant_name: "Nome do Atendente",
  store_name: "Nome da Loja",
  status: "pendente" | "concluida",
  items: [
    {
      sku: "12345",
      descricao: "Produto A",
      quantidade: 10,
      localizacao: "A - E1 - R01",
      status: "pendente" | "separado"
    }
  ],
  totalItems: 10,
  uniqueSkus: 1,
  filename: "planilha.xlsx",
  filePath: "/caminho/arquivo.xlsx",
  separator_name: "Nome do Separador", // (quando concluída)
  completedAt: "2024-01-01T10:00:00Z", // (quando concluída)
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

---

## 🎯 Próximos Passos

Após configurar o Firebase:

1. ✅ Teste criar uma tarefa
2. ✅ Verifique se aparece no Firestore
3. ✅ Teste marcar itens como separados
4. ✅ Teste concluir tarefa
5. ✅ Monitore o uso no Firebase Console

---

## 💰 Custos do Firebase (Plano Gratuito)

**Plano Spark (Gratuito):**
- ✅ 1 GB de armazenamento
- ✅ 50.000 leituras/dia
- ✅ 20.000 escritas/dia
- ✅ 20.000 exclusões/dia

**Suficiente para:**
- Centenas de tarefas por dia
- Uso em pequenas/médias empresas
- Ambiente de desenvolvimento e testes

---

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs no Render Dashboard
2. Confira as regras do Firestore
3. Valide o JSON das credenciais
4. Abra uma issue no GitHub

---

**✅ Pronto! Firebase configurado com sucesso!**
