# 📊 Sistema de Cálculo de Débitos Automático

## 📋 Visão Geral

O **Sistema de Cálculo de Débitos Automático** é uma aplicação web desenvolvida em React com TypeScript que permite calcular automaticamente multas e juros de mora sobre parcelas em atraso, gerar relatórios profissionais e incluir assinaturas digitais. O sistema é voltado para contabilidades e empresas que precisam gerenciar débitos de clientes.

## 🏗️ Arquitetura do Sistema

### Stack Tecnológica
- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite 5.4.19
- **Styling**: Tailwind CSS + shadcn/ui
- **Roteamento**: React Router DOM
- **Gerenciamento de Estado**: React Hooks + Context
- **Assinatura Digital**: Lacuna Web PKI + PKI.js
- **Geração de PDF**: html2pdf.js
- **Manipulação de Arquivos**: XLSX (Excel), Fabric.js (Canvas)

### Estrutura de Pastas
```
src/
├── components/           # Componentes React
│   ├── ui/              # Componentes de UI (shadcn/ui)
│   ├── CalculadoraDebitos.tsx      # Componente principal
│   ├── ConfiguracaoEmpresa.tsx     # Configuração da empresa
│   ├── FormularioManual.tsx        # Entrada manual de dados
│   ├── ImportacaoArquivos.tsx      # Importação de planilhas
│   ├── TabelaRelatorio.tsx         # Geração de relatórios
│   ├── GerenciadorDescontos.tsx    # Gestão de descontos
│   ├── GerenciadorAssinaturas.tsx  # Gestão de assinaturas
│   └── AssinaturaDigitalAvancada.tsx # Assinatura digital
├── hooks/               # Hooks customizados
│   ├── useAssinaturaDigital.ts     # Hook para Web PKI
│   └── usePKIjs.ts                 # Hook para PKI.js
├── pages/               # Páginas da aplicação
├── lib/                 # Utilitários
└── main.tsx            # Ponto de entrada
```

## 🔧 Funcionalidades Principais

### 1. **Configuração da Empresa**
- Cadastro de dados da contabilidade
- Upload de logo da empresa
- Informações para cabeçalho dos relatórios

### 2. **Entrada de Dados**
#### Importação de Arquivos
- **Formatos suportados**: Excel (.xlsx, .xls), CSV, TXT
- **Detecção automática** de colunas
- **Mapeamento inteligente** de campos:
  - Número/Parcela
  - Data de Vencimento
  - Valor
- **Preview** dos dados antes da importação
- **Modelo de planilha** disponível para download

#### Entrada Manual
- Formulário para adicionar parcelas individualmente
- Validação de dados em tempo real
- Lista de parcelas com opção de remoção

### 3. **Cálculo Automático de Débitos**

#### Regras de Negócio
```typescript
// Cálculo de Multa
const percentualMulta = atraso === 0 ? 0 : (parcela.valor > 200 ? 2 : 3);
const valorMulta = atraso === 0 ? 0 : (parcela.valor * percentualMulta) / 100;

// Cálculo de Mora
const percentualMora = atraso === 0 ? 0 : (parcela.valor > 200 ? 1 : 2);
const valorMora = atraso === 0 ? 0 : ((parcela.valor * percentualMora) / 100) / 30 * atraso;
```

#### Critérios de Aplicação
- **Multa**: 2% para valores > R$ 200,00 | 3% para valores ≤ R$ 200,00
- **Mora**: 1% ao mês para valores > R$ 200,00 | 2% ao mês para valores ≤ R$ 200,00
- **Cálculo diário** de juros de mora
- **Data de referência** configurável

### 4. **Gerenciamento de Descontos**
- Adição de descontos por tipo
- Categorização automática
- Cálculo de totais por categoria
- Histórico de descontos aplicados

### 5. **Sistema de Assinaturas**

#### Tipos de Assinatura
1. **Manual**: Desenho em canvas usando Fabric.js
2. **Digital Simples**: Linha de assinatura para certificado externo
3. **Digital Avançada**: 
   - **Lacuna Web PKI**: Integração com certificados A1/A3
   - **PKI.js**: Upload de certificados .p12/.pfx
   - **Manual**: Linha de assinatura digital

#### Funcionalidades
- Canvas interativo para assinatura manual
- Integração com certificados digitais
- Validação de certificados
- Geração de hash SHA-256
- Timestamp de assinatura

### 6. **Geração de Relatórios**

#### Relatório PDF
- **Layout profissional** com cabeçalho da empresa
- **Tabela detalhada** com todas as parcelas
- **Cálculos automáticos** de multas e mora
- **Resumo financeiro** com totais
- **Seção de descontos** aplicados
- **Área de assinaturas** com validação
- **Rodapé** com dados da empresa

#### Características do PDF
- Formato A4 otimizado
- Quebras de página inteligentes
- Cores corporativas
- Fonte legível e profissional

## 🔄 Fluxo de Funcionamento

### 1. **Inicialização**
```mermaid
graph TD
    A[Usuário acessa sistema] --> B[Configuração da Empresa]
    B --> C[Dados do Cliente]
    C --> D[Importação/Entrada de Dados]
```

### 2. **Processamento de Dados**
```mermaid
graph TD
    A[Dados das Parcelas] --> B[Validação de Dados]
    B --> C[Cálculo de Atraso]
    C --> D[Aplicação de Multa]
    D --> E[Cálculo de Mora]
    E --> F[Total por Parcela]
    F --> G[Totais Gerais]
```

### 3. **Geração de Relatório**
```mermaid
graph TD
    A[Parcelas Calculadas] --> B[Aplicação de Descontos]
    B --> C[Adição de Assinaturas]
    C --> D[Geração de HTML]
    D --> E[Conversão para PDF]
    E --> F[Download do Relatório]
```

## 🛠️ Componentes Técnicos

### Hooks Customizados

#### Hooks Utilitários
```typescript
// Hook para detecção de dispositivos móveis
interface UseMobileReturn {
  isMobile: boolean;
}

// Hook para toast/notifications
interface UseToastReturn {
  toast: (message: ToastProps) => void;
  dismiss: (toastId?: string) => void;
  toasts: ToastProps[];
}
```
  certificadoCarregado: CertificadoPKIjs | null;
  carregando: boolean;
  carregarCertificado: (arquivo: File, senha: string) => Promise<boolean>;
  assinarDocumento: (dados: string) => Promise<any>;
  limparCertificado: () => void;
}
```

### Interfaces Principais

#### Parcela
```typescript
interface Parcela {
  numero: string;
  dataVencimento: string;
  valor: number;
}
```

#### ParcelaCalculada
```typescript
interface ParcelaCalculada extends Parcela {
  atraso: number;
  percentualMulta: number;
  valorMulta: number;
  percentualMora: number;
  valorMora: number;
  totalParcela: number;
}
```

## 🎨 Interface do Usuário

### Design System
- **Framework**: shadcn/ui + Tailwind CSS
- **Tema**: Cores corporativas (verde/azul)
- **Responsividade**: Mobile-first design
- **Acessibilidade**: Componentes acessíveis
- **UX**: Feedback visual e validações em tempo real

### Componentes de UI
- Cards com sombras e bordas
- Botões com gradientes
- Formulários com validação
- Tabelas responsivas
- Modais e diálogos
- Toast notifications
- Loading states

## 📊 Exemplo de Uso

### 1. **Configuração Inicial**
```typescript
// Dados da empresa
const dadosEmpresa = {
  nomeEmpresa: "IMPERIAL CONSULTORIA E CONTABILIDADE LTDA",
  cnpjEmpresa: "12.089.694/0001-64",
  logo: "data:image/png;base64,..."
};
```

### 2. **Importação de Dados**
```typescript
// Exemplo de planilha
const parcelas = [
  {
    numero: "001",
    dataVencimento: "2024-01-15",
    valor: 1250.50
  },
  {
    numero: "002", 
    dataVencimento: "2024-01-20",
    valor: 980.75
  }
];
```

### 3. **Resultado do Cálculo**
```typescript
// Parcela calculada
const parcelaCalculada = {
  numero: "001",
  dataVencimento: "2024-01-15",
  valor: 1250.50,
  atraso: 45, // dias
  percentualMulta: 2,
  valorMulta: 25.01,
  percentualMora: 1,
  valorMora: 18.76,
  totalParcela: 1294.27
};
```

## 🔒 Segurança

### Assinatura Digital
- **Algoritmo**: SHA-256 com RSA
- **Certificados**: Validação de validade
- **Hash**: Geração segura de hash
- **Timestamp**: Registro temporal
- **Integridade**: Verificação de dados

### Dados Sensíveis
- **Processamento local**: Dados não enviados para servidores
- **Certificados**: Processamento no navegador
- **PDFs**: Geração client-side
- **Armazenamento**: Apenas dados temporários

## 🚀 Execução do Sistema

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Navegador moderno

### Instalação
```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build para produção
npm run build
```

### Acesso
- **URL Local**: http://localhost:8080
- **URL Rede**: http://192.168.0.15:8080

## 📈 Benefícios do Sistema

### Para Contabilidades
- **Automatização** de cálculos complexos
- **Padronização** de relatórios
- **Redução de erros** manuais
- **Economia de tempo**
- **Profissionalização** dos documentos

### Para Clientes
- **Transparência** nos cálculos
- **Documentação** completa
- **Validação** por assinatura digital
- **Relatórios** profissionais
- **Histórico** de débitos

## 🔮 Funcionalidades Futuras

### Melhorias Planejadas
- [ ] Integração com APIs de certificados
- [ ] Armazenamento em nuvem
- [ ] Múltiplos templates de relatório
- [ ] Exportação para outros formatos
- [ ] Dashboard de estatísticas
- [ ] Notificações automáticas
- [ ] Backup automático
- [ ] Versionamento de relatórios

### Integrações
- [ ] Sistemas contábeis
- [ ] APIs bancárias
- [ ] Serviços de certificação
- [ ] Plataformas de assinatura
- [ ] Sistemas de CRM

## 📞 Suporte

### Documentação
- README.md com instruções básicas
- Comentários no código
- Interfaces TypeScript documentadas
- Exemplos de uso

### Desenvolvimento
- Código modular e reutilizável
- Testes unitários (planejado)
- CI/CD (planejado)
- Monitoramento (planejado)

---

**Sistema desenvolvido para IMPERIAL CONSULTORIA E CONTABILIDADE LTDA**  
*CNPJ: 12.089.694/0001-64*

*Documentação gerada automaticamente - Versão 1.0*
