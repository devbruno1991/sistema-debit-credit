# Sistema de Cálculo de Débitos - Atualização Planilha Padrão

## Mudanças Implementadas

### 1. **Data de Emissão Sempre Atual**
- ✅ Sistema sempre usa a data atual como data de emissão do relatório
- ✅ Cálculo de atraso sempre baseado no dia de hoje
- ✅ Não há mais configuração manual de data de referência
- ✅ Relatórios sempre atualizados com a data real de emissão

### 2. **Novo Modelo de Importação - Planilha Padrão**
Implementado novo componente `ImportacaoPlanilhaPadrao.tsx` seguindo o mapeamento especificado:

#### **Mapeamento da Planilha Padrão:**
```typescript
mapeamento_planilha: {
  aba: "RELATÓRIO DE HONORÁRIOS ATR...",
  colunas: {
    cliente: {
      cabecalho: "Cliente ou Fornecedor (Razão Social)",
      coordenada: "Coluna A"
    },
    data_vencimento: {
      cabecalho: "Data de Vencimento (completa)", 
      coordenada: "Coluna B"
    },
    situacao: {
      cabecalho: "A Pagar ou Receber",
      coordenada: "Coluna F"
    }
  }
}
```

#### **Funcionalidades do Novo Sistema:**
- 🔍 **Detecção automática da aba**: Procura por "RELATÓRIO DE HONORÁRIOS ATR..."
- 📍 **Mapeamento fixo por posição**: Coluna A, B e F conforme especificação
- 🔢 **Numeração automática**: Gera números sequenciais (001, 002, 003...)
- 💰 **Detecção inteligente de valores**: Busca valores numéricos nas colunas próximas
- 📅 **Suporte a formatos de data**: DD/MM/AAAA, YYYY-MM-DD, DD-MM-AAAA
- ⚡ **Processamento otimizado**: Foca apenas em débitos (A Pagar ou Receber)

### 3. **Interface Atualizada**
- ✅ Nova aba "Planilha Padrão" como primeira opção
- ✅ Aba "Importar Arquivo" mantida para compatibilidade
- ✅ Aba "Entrada Manual" preservada
- ✅ Informações claras sobre data de emissão automática

### 4. **Fluxo de Trabalho Otimizado**

#### **Para Planilha Padrão:**
1. **Upload**: Arrastar ou selecionar arquivo Excel (.xlsx, .xls)
2. **Detecção**: Sistema encontra automaticamente a aba correta
3. **Mapeamento**: Colunas mapeadas automaticamente (A, B, F)
4. **Processamento**: Gera parcelas com numeração sequencial
5. **Cálculo**: Aplica atraso baseado na data atual
6. **Relatório**: Emite com data de hoje

#### **Vantagens:**
- ⚡ **Rapidez**: Sem configuração manual de mapeamento
- 🎯 **Precisão**: Mapeamento fixo reduz erros
- 📊 **Automação**: Numeração e data automáticas
- 🔄 **Consistência**: Sempre usa data atual para cálculos

### 5. **Modelo de Download Atualizado**
Criado modelo Excel específico para a planilha padrão:
- Nome do arquivo: `modelo_planilha_padrao_honorarios.xlsx`
- Aba: "RELATÓRIO DE HONORÁRIOS ATR"
- Colunas organizadas conforme especificação
- Exemplos de dados para referência

### 6. **Arquivos Modificados**
```
/src/components/
├── ImportacaoPlanilhaPadrao.tsx (NOVO)
├── CalculadoraDebitos.tsx (ATUALIZADO)
└── importacao-anterior/ (mantida para compatibilidade)
    └── ImportacaoArquivos.tsx
```

### 7. **Compatibilidade**
- ✅ Sistema anterior de importação mantido
- ✅ Entrada manual preservada
- ✅ Todas as funcionalidades existentes funcionando
- ✅ Interface melhorada com nova opção

### 8. **Benefícios da Atualização**

#### **Para o Usuário:**
- Processo mais rápido e direto
- Menos possibilidade de erro
- Data sempre atualizada
- Relatórios mais precisos

#### **Para o Sistema:**
- Código mais organizado
- Mapeamento padronizado
- Melhor manutenibilidade
- Menos configurações manuais

## Como Usar o Novo Sistema

### **Passo 1: Preparar Planilha**
- Use o modelo baixado ou adapte planilha existente
- Certifique-se que tem aba "RELATÓRIO DE HONORÁRIOS ATR..."
- Dados nas colunas A (Cliente), B (Data), F (Situação)

### **Passo 2: Importar**
- Acesse aba "Planilha Padrão"
- Faça upload do arquivo Excel
- Sistema detecta automaticamente configurações

### **Passo 3: Verificar**
- Confira preview dos dados
- Sistema mostra quantos débitos foram encontrados
- Data de emissão sempre será a data atual

### **Passo 4: Processar**
- Clique em "Processar Planilha Padrão"
- Sistema gera relatório com data de hoje
- Cálculo de atraso até a data atual

## Resultado

✅ **Sistema sempre atualizado** - Usa data atual para emissão e cálculo de atraso
✅ **Importação otimizada** - Planilha padrão com mapeamento automático
✅ **Numeração inteligente** - Baseada na quantidade de registros, não em campo manual
✅ **Interface melhorada** - Três opções: Planilha Padrão, Arquivo Genérico, Manual
✅ **Compatibilidade total** - Funcionalidades anteriores preservadas