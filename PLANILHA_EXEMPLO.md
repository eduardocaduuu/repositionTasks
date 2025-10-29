# 📊 Exemplo de Planilha Excel

## Formato Aceito

Sua planilha deve ter as seguintes colunas (aceita variações de nomes):

### Colunas Obrigatórias

| Nome da Coluna | Variações Aceitas | Tipo | Exemplo |
|----------------|-------------------|------|---------|
| **SKU/Código** | `Cod Material`, `Código Material`, `Codigo Material`, `SKU`, `Cód Material` | Texto ou Número | 12345 |
| **Descrição** | `Desc Material`, `Descrição`, `Descricao`, `Descrição Material`, `Material` | Texto | Produto A |

### Colunas Opcionais (mas recomendadas)

| Nome da Coluna | Variações Aceitas | Tipo | Exemplo |
|----------------|-------------------|------|---------|
| **Quantidade** | `pegar`, `Quantidade`, `Qtd`, `Quantidade Solicitada` | Número | 10 |
| **Localização** | `Coluna`, `Estacao`, `Rack`, `Linha prod alocado` | Texto | A-01 |
| **Estoque Disponível** | `Total disponível`, `Disponível`, `Qtd Disponível` | Número | 50 |

## Exemplo Real

Crie uma planilha Excel (.xlsx) com esta estrutura:

```
| Cod Material | Desc Material      | pegar | Coluna | Estacao | Rack | Total disponível |
|--------------|--------------------|-------|--------|---------|------|------------------|
| 12345        | Arroz Tipo 1 5kg   | 10    | A-01   | EST1    | R2   | 50               |
| 67890        | Feijão Preto 1kg   | 5     | A-02   | EST1    | R2   | 30               |
| 11122        | Açúcar Cristal 1kg | 8     | B-01   | EST2    | R1   | 100              |
| 33344        | Café Torrado 500g  | 15    | B-03   | EST2    | R3   | 45               |
| 55566        | Macarrão Espaguete | 12    | C-01   | EST3    | R1   | 80               |
```

## Dicas Importantes

### ✅ O que FAZER

1. **Use a primeira linha para cabeçalhos** (nomes das colunas)
2. **Salve como .xlsx ou .xls** (Excel moderno)
3. **Preencha pelo menos SKU e Descrição**
4. **Use números inteiros para quantidade**

### ❌ O que EVITAR

1. ❌ Linhas vazias entre os dados
2. ❌ Células mescladas
3. ❌ Fórmulas complexas
4. ❌ Múltiplas abas (use apenas a primeira ou nomeie como "reposicao")
5. ❌ Caracteres especiais estranhos no SKU

## Testando Localmente

Antes de fazer upload, verifique:

1. Abra a planilha no Excel
2. Confirme que a primeira linha tem os nomes das colunas
3. Confirme que tem pelo menos uma linha de dados
4. Salve e feche o arquivo

## Exemplo Mínimo

A planilha mais simples que funciona:

```
| SKU   | Descrição      |
|-------|----------------|
| 001   | Produto 1      |
| 002   | Produto 2      |
| 003   | Produto 3      |
```

## Processamento Automático

O sistema automaticamente:

- ✅ Aceita múltiplas variações de nomes de colunas
- ✅ Agrupa SKUs duplicados e soma quantidades
- ✅ Ignora linhas sem SKU
- ✅ Extrai informações de localização se disponíveis
- ✅ Processa a aba "reposicao" se existir, caso contrário usa a primeira

## Download de Exemplo

Você pode criar facilmente no Excel, Google Sheets ou LibreOffice Calc.

### No Google Sheets:

1. Crie nova planilha
2. Preencha conforme exemplo acima
3. Arquivo → Fazer download → Microsoft Excel (.xlsx)
4. Use o arquivo baixado no RepositionFlow

### No Excel:

1. Novo arquivo em branco
2. Preencha conforme exemplo
3. Salvar como → .xlsx
4. Use no RepositionFlow

---

**Pronto! Sua planilha está no formato correto! 📊**
