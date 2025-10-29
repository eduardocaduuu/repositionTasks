# 📊 Exemplo de Planilha Excel

## Formato Aceito

A aplicação aceita planilhas Excel (.xlsx ou .xls) com as seguintes colunas:

### ✅ Colunas Obrigatórias:

1. **Cod Material** (ou variações: SKU, Código Material, Codigo Material)
   - Código único do produto
   - Pode ser número ou texto
   - Exemplo: `12345`, `ABC-001`

2. **Desc Material** (ou variações: Descrição, Descricao, Material)
   - Nome/descrição do produto
   - Texto livre
   - Exemplo: `Caneta Azul BIC`, `Papel A4 500fls`

### 📋 Colunas Opcionais:

3. **pegar** (ou variações: Quantidade, Qtd, Quantidade Solicitada)
   - Quantidade a ser separada
   - Número inteiro
   - Se não informado, separador pode preencher manualmente

4. **Coluna** - Localização (coluna do estoque)
5. **Estacao** - Localização (estação do estoque)
6. **Rack** - Localização (rack do estoque)

---

## 📝 Exemplo Básico (Mínimo)

| Cod Material | Desc Material          |
|--------------|------------------------|
| 12345        | Caneta Azul BIC        |
| 67890        | Papel A4 500fls        |
| ABC-001      | Cola Bastão 40g        |

---

## 📝 Exemplo Completo (Recomendado)

| Cod Material | Desc Material          | pegar | Coluna | Estacao | Rack |
|--------------|------------------------|-------|--------|---------|------|
| 12345        | Caneta Azul BIC        | 10    | A      | E1      | R01  |
| 67890        | Papel A4 500fls        | 5     | B      | E2      | R05  |
| ABC-001      | Cola Bastão 40g        | 20    | A      | E1      | R03  |
| XYZ-999      | Caderno 100fls         | 15    | C      | E3      | R10  |

---

## 📝 Exemplo com Variações de Nomes

A aplicação aceita múltiplas variações de nomes de colunas:

| SKU   | Descrição             | Quantidade | Coluna | Estacao | Rack |
|-------|-----------------------|------------|--------|---------|------|
| 12345 | Caneta Azul BIC       | 10         | A      | E1      | R01  |
| 67890 | Papel A4 500fls       | 5          | B      | E2      | R05  |

**Ou:**

| Código Material | Material              | Qtd | Coluna | Estacao | Rack |
|-----------------|-----------------------|-----|--------|---------|------|
| 12345           | Caneta Azul BIC       | 10  | A      | E1      | R01  |
| 67890           | Papel A4 500fls       | 5   | B      | E2      | R05  |

---

## ⚠️ Importante

### ✅ O que funciona:
- Primeira linha deve ser o cabeçalho
- SKUs podem ser números ou texto
- Quantidade pode ser omitida (separador preenche)
- Localização é opcional mas recomendada
- Planilha pode ter aba chamada "Reposicao" ou usar primeira aba
- SKUs duplicados são automaticamente agrupados (quantidades somadas)

### ❌ O que NÃO funciona:
- Planilhas sem as colunas obrigatórias (Cod Material e Desc Material)
- Planilhas vazias
- Arquivos que não são .xlsx ou .xls
- Arquivos corrompidos

---

## 🎯 Dicas para Criar a Planilha

1. **Use o Excel ou Google Sheets** para criar
2. **Primeira linha sempre = cabeçalhos**
3. **Segunda linha em diante = dados**
4. **Salve como .xlsx** (recomendado)
5. **Teste com poucas linhas** primeiro

---

## 📥 Download de Template

Você pode criar uma planilha modelo seguindo este formato:

```
Cod Material | Desc Material          | pegar | Coluna | Estacao | Rack
-------------|------------------------|-------|--------|---------|------
12345        | Produto Exemplo 1      | 10    | A      | E1      | R01
67890        | Produto Exemplo 2      | 5     | B      | E2      | R05
```

Salve como `template_reposicao.xlsx` e use como base.

---

## 🧪 Validações Automáticas

Ao fazer upload, a aplicação:

1. ✅ Verifica se tem as colunas obrigatórias
2. ✅ Remove linhas vazias ou sem SKU
3. ✅ Agrupa SKUs duplicados automaticamente
4. ✅ Soma quantidades de SKUs repetidos
5. ✅ Monta localização completa (Coluna - Estacao - Rack)
6. ✅ Conta itens únicos e quantidade total

---

## 📊 Exemplos de Saída Após Processamento

### Planilha Original:
| Cod Material | Desc Material | pegar |
|--------------|---------------|-------|
| 12345        | Produto A     | 10    |
| 12345        | Produto A     | 5     |
| 67890        | Produto B     | 8     |

### Após Processamento:
- **SKU 12345:** Quantidade = 15 (10 + 5 somados)
- **SKU 67890:** Quantidade = 8
- **Total:** 2 itens únicos, 23 unidades

---

## ❓ Perguntas Frequentes

**P: Posso ter SKUs duplicados?**
R: Sim! A aplicação agrupa automaticamente e soma as quantidades.

**P: E se eu não souber a quantidade?**
R: Deixe em branco ou coloque 0. O separador pode ajustar.

**P: Preciso preencher a localização?**
R: Não é obrigatório, mas ajuda muito o separador a encontrar os produtos.

**P: Quantas linhas posso ter na planilha?**
R: Não há limite específico, mas recomenda-se até 1000 itens por planilha para melhor performance.

**P: Posso usar Google Sheets?**
R: Sim! Crie no Google Sheets e exporte como .xlsx antes de fazer upload.

---

**✅ Pronto! Agora você sabe como criar a planilha perfeita!**
