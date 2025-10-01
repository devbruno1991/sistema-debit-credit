import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, AlertCircle, CheckCircle, Settings, Download, X } from 'lucide-react';
import { Parcela } from './CalculadoraDebitos';
import * as XLSX from 'xlsx';

interface ImportacaoArquivosProps {
  onParcelasImportadas: (parcelas: Parcela[]) => void;
}

interface ColumnMapping {
  numero: string;
  dataVencimento: string;
  valor: string;
}

export const ImportacaoArquivos: React.FC<ImportacaoArquivosProps> = ({ 
  onParcelasImportadas 
}) => {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>('');
  const [carregando, setCarregando] = useState(false);
  const [colunas, setColunas] = useState<string[]>([]);
  const [mapeamento, setMapeamento] = useState<ColumnMapping>({
    numero: '',
    dataVencimento: '',
    valor: ''
  });
  const [dadosPreview, setDadosPreview] = useState<string[][]>([]);
  const [mostrarMapeamento, setMostrarMapeamento] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setArquivo(file);
      setErro('');
      setSucesso('');
      setMostrarMapeamento(false);
      await analisarArquivo(file);
    }
  };

  const analisarArquivo = async (file: File) => {
    try {
      const extension = file.name.split('.').pop()?.toLowerCase();
      let dados: string[][] = [];

      if (extension === 'csv' || extension === 'txt') {
        const content = await file.text();
        dados = lerCSV(content);
      } else if (extension === 'xlsx' || extension === 'xls') {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        dados = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      } else {
        throw new Error('Formato de arquivo não suportado. Use CSV, TXT, XLS ou XLSX.');
      }

      if (dados.length < 2) {
        throw new Error('Arquivo deve conter pelo menos um cabeçalho e uma linha de dados');
      }

      const header = dados[0].map((h: string) => String(h || '').trim()).filter(h => h.length > 0);
      setColunas(header);
      setDadosPreview(dados.slice(0, 6)); // Primeiras 5 linhas + header
      
      // Tentar mapear automaticamente
      const mapeamentoAuto = detectarColunas(header);
      setMapeamento(mapeamentoAuto);
      setMostrarMapeamento(true);
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Erro ao analisar arquivo');
    }
  };

  const lerCSV = (content: string): string[][] => {
    const lines = content.split('\n').filter(line => line.trim());
    return lines.map(line => {
      // Detectar separador automaticamente
      const separadores = [',', ';', '\t', '|'];
      let melhorSeparador = ',';
      let maxColunas = 0;

      for (const sep of separadores) {
        const colunas = line.split(sep).length;
        if (colunas > maxColunas) {
          maxColunas = colunas;
          melhorSeparador = sep;
        }
      }

      return line.split(melhorSeparador).map(cell => cell.trim().replace(/^"|"$/g, ''));
    });
  };

  const detectarColunas = (header: string[]): ColumnMapping => {
    const mapping: ColumnMapping = { numero: '', dataVencimento: '', valor: '' };
    
    console.log('Cabeçalhos encontrados:', header);
    
    header.forEach((col, index) => {
      const colLower = col.toLowerCase();
      console.log(`Analisando coluna ${index}: "${col}" (lower: "${colLower}")`);
      
      // Detectar número/parcela - PRIORIZAR "número da parcela" sobre outros
      if (!mapping.numero) {
        if (colLower.includes('numero') && colLower.includes('parcela')) {
          mapping.numero = col;
          console.log(`Mapeado NUMERO (prioridade): ${col}`);
        } else if (colLower.includes('numero') || colLower.includes('n°') || 
                   colLower.includes('parcela') || colLower.includes('seq')) {
          mapping.numero = col;
          console.log(`Mapeado NUMERO: ${col}`);
        }
      }
      
      // Detectar data de vencimento
      if (!mapping.dataVencimento && (
        colLower.includes('vencimento') || colLower.includes('data') ||
        colLower.includes('due') || colLower.includes('date') ||
        colLower.includes('completa')
      )) {
        mapping.dataVencimento = col;
        console.log(`Mapeado DATA_VENCIMENTO: ${col}`);
      }
      
      // Detectar valor - priorizar "Valor Original" ou "Valor da Conta"
      if (!mapping.valor) {
        if (colLower.includes('valor') && (colLower.includes('original') || colLower.includes('conta'))) {
          mapping.valor = col;
          console.log(`Mapeado VALOR (prioridade): ${col}`);
        } else if (colLower.includes('valor') || colLower.includes('price') ||
                   colLower.includes('amount') || colLower.includes('receber') || 
                   colLower.includes('total')) {
          mapping.valor = col;
          console.log(`Mapeado VALOR: ${col}`);
        }
      }
    });

    console.log('Mapeamento final:', mapping);
    return mapping;
  };

  const processarDados = (): Parcela[] => {
    if (!dadosPreview.length || !mapeamento.numero || !mapeamento.dataVencimento || !mapeamento.valor) {
      throw new Error('Mapeamento de colunas incompleto');
    }

    const header = dadosPreview[0];
    const numeroIndex = header.indexOf(mapeamento.numero);
    const vencimentoIndex = header.indexOf(mapeamento.dataVencimento);
    const valorIndex = header.indexOf(mapeamento.valor);

    console.log('Índices das colunas:', { numeroIndex, vencimentoIndex, valorIndex });

    const parcelas: Parcela[] = [];

    for (let i = 1; i < dadosPreview.length; i++) {
      const row = dadosPreview[i];
      console.log(`Processando linha ${i}:`, row);
      
      if (row && row.length > Math.max(numeroIndex, vencimentoIndex, valorIndex)) {
        try {
          // Pular linhas de total
          const primeiraColuna = String(row[0] || '').toLowerCase();
          if (primeiraColuna.includes('total') || primeiraColuna.includes('soma')) {
            console.log(`Pulando linha de total: ${i}`);
            continue;
          }

          // Processar valor com formato brasileiro
          let valorStr = String(row[valorIndex] || '');
          console.log(`Valor original: "${valorStr}"`);
          
          // Remover "R$" e espaços, manter vírgulas e pontos
          valorStr = valorStr.replace(/R\$/g, '').trim();
          
          // Converter formato brasileiro (1.234,56) para formato internacional (1234.56)
          if (valorStr.includes(',') && valorStr.includes('.')) {
            // Formato: 1.234,56 -> 1234.56
            valorStr = valorStr.replace(/\./g, '').replace(',', '.');
          } else if (valorStr.includes(',') && !valorStr.includes('.')) {
            // Formato: 1234,56 -> 1234.56
            valorStr = valorStr.replace(',', '.');
          }
          // Se só tem ponto, já está no formato correto
          
          const valor = parseFloat(valorStr) || 0;
          console.log(`Valor processado: ${valor}`);

          if (valor > 0) {
            const parcela: Parcela = {
              numero: String(row[numeroIndex] || i),
              dataVencimento: formatarData(String(row[vencimentoIndex] || '')),
              valor
            };
            console.log(`Parcela criada:`, parcela);
            parcelas.push(parcela);
          } else {
            console.log(`Valor inválido na linha ${i}: ${valorStr} -> ${valor}`);
          }
        } catch (error) {
          console.warn(`Erro ao processar linha ${i + 1}:`, error);
        }
      } else {
        console.log(`Linha ${i} inválida ou incompleta:`, row);
      }
    }

    console.log(`Total de parcelas processadas: ${parcelas.length}`);
    return parcelas;
  };

  const formatarData = (dataStr: string): string => {
    console.log(`Formatando data: "${dataStr}"`);
    
    if (!dataStr || dataStr.trim() === '') {
      throw new Error('Data vazia ou inválida');
    }

    // Limpar a string de data
    const dataLimpa = dataStr.trim().replace(/[^\d/\-.]/g, '');
    
    // Tentar diferentes formatos de data
    const formats = [
      /(\d{2})\/(\d{2})\/(\d{4})/, // DD/MM/YYYY
      /(\d{4})-(\d{2})-(\d{2})/, // YYYY-MM-DD
      /(\d{2})-(\d{2})-(\d{4})/, // DD-MM-YYYY
      /(\d{1,2})\/(\d{1,2})\/(\d{4})/, // D/M/YYYY ou DD/M/YYYY
      /(\d{1,2})\/(\d{1,2})\/(\d{2})/, // D/M/YY ou DD/M/YY
    ];

    for (const format of formats) {
      const match = dataLimpa.match(format);
      if (match) {
        if (format === formats[1]) { // YYYY-MM-DD
          console.log(`Data já no formato ISO: ${dataStr}`);
          return dataStr;
        } else { // DD/MM/YYYY ou DD-MM-YYYY
          const [, day, month, yearConst] = match;
          
          // Se o ano tem apenas 2 dígitos, assumir 20xx
          let yearValue = yearConst;
          if (yearValue.length === 2) {
            yearValue = '20' + yearValue;
          }
          
          const resultado = `${yearValue}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
          console.log(`Data convertida: ${dataStr} -> ${resultado}`);
          
          // Validar se a data é válida
          const dataObj = new Date(resultado);
          if (isNaN(dataObj.getTime())) {
            console.warn(`Data inválida após conversão: ${resultado}`);
            continue;
          }
          
          return resultado;
        }
      }
    }

    console.warn(`Formato de data não reconhecido: ${dataStr}`);
    throw new Error(`Formato de data inválido: ${dataStr}. Use DD/MM/AAAA, YYYY-MM-DD ou DD-MM-AAAA`);
  };

  const processarArquivo = async () => {
    if (!arquivo || !mostrarMapeamento) return;

    setCarregando(true);
    setErro('');
    setSucesso('');

    try {
      console.log('Iniciando processamento do arquivo:', arquivo.name);
      console.log('Mapeamento configurado:', mapeamento);

      // Reprocessar arquivo completo
      const extension = arquivo.name.split('.').pop()?.toLowerCase();
      let dados: string[][] = [];

      if (extension === 'csv' || extension === 'txt') {
        const content = await arquivo.text();
        dados = lerCSV(content);
      } else if (extension === 'xlsx' || extension === 'xls') {
        const buffer = await arquivo.arrayBuffer();
        const workbook = XLSX.read(buffer);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        dados = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        console.log('Dados do Excel carregados:', dados.length, 'linhas');
      }

      if (dados.length < 2) {
        throw new Error('Arquivo deve conter pelo menos um cabeçalho e uma linha de dados');
      }

      const header = dados[0].map((h: string) => String(h || '').trim()).filter(h => h.length > 0);
      console.log('Cabeçalhos encontrados:', header);

      const numeroIndex = header.indexOf(mapeamento.numero);
      const vencimentoIndex = header.indexOf(mapeamento.dataVencimento);
      const valorIndex = header.indexOf(mapeamento.valor);

      console.log('Índices das colunas:', { numeroIndex, vencimentoIndex, valorIndex });

      if (numeroIndex === -1 || vencimentoIndex === -1 || valorIndex === -1) {
        throw new Error('Mapeamento de colunas inválido. Verifique se as colunas selecionadas existem no arquivo.');
      }

      const parcelas: Parcela[] = [];

      for (let i = 1; i < dados.length; i++) {
        const row = dados[i];
        console.log(`Processando linha ${i}:`, row);
        
        if (row && row.length > Math.max(numeroIndex, vencimentoIndex, valorIndex)) {
          try {
            // Pular linhas vazias ou de total
            const primeiraColuna = String(row[0] || '').toLowerCase();
            if (primeiraColuna.includes('total') || primeiraColuna.includes('soma') || primeiraColuna.trim() === '') {
              console.log(`Pulando linha ${i}: ${primeiraColuna}`);
              continue;
            }

            // Processar valor com formato brasileiro
            let valorStr = String(row[valorIndex] || '');
            console.log(`Valor original da linha ${i}: "${valorStr}"`);
            
            // Remover "R$" e espaços, manter vírgulas e pontos
            valorStr = valorStr.replace(/R\$/g, '').trim();
            
            // Converter formato brasileiro (1.234,56) para formato internacional (1234.56)
            if (valorStr.includes(',') && valorStr.includes('.')) {
              // Formato: 1.234,56 -> 1234.56
              valorStr = valorStr.replace(/\./g, '').replace(',', '.');
            } else if (valorStr.includes(',') && !valorStr.includes('.')) {
              // Formato: 1234,56 -> 1234.56
              valorStr = valorStr.replace(',', '.');
            }
            
            const valor = parseFloat(valorStr) || 0;
            console.log(`Valor processado da linha ${i}: ${valor}`);

            if (valor > 0) {
              const parcela: Parcela = {
                numero: String(row[numeroIndex] || i),
                dataVencimento: formatarData(String(row[vencimentoIndex] || '')),
                valor
              };
              console.log(`Parcela criada da linha ${i}:`, parcela);
              parcelas.push(parcela);
            } else {
              console.log(`Valor inválido na linha ${i}: ${valorStr} -> ${valor}`);
            }
          } catch (error) {
            console.warn(`Erro ao processar linha ${i + 1}:`, error);
          }
        } else {
          console.log(`Linha ${i} inválida ou incompleta:`, row);
        }
      }
      
      console.log(`Total de parcelas processadas: ${parcelas.length}`);
      
      if (parcelas.length === 0) {
        throw new Error('Nenhuma parcela válida encontrada no arquivo. Verifique se os dados estão no formato correto.');
      }

      onParcelasImportadas(parcelas);
      setSucesso(`${parcelas.length} parcelas importadas com sucesso!`);
      setMostrarMapeamento(false);
    } catch (error) {
      console.error('Erro ao processar arquivo:', error);
      setErro(error instanceof Error ? error.message : 'Erro ao processar arquivo');
    } finally {
      setCarregando(false);
    }
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      setArquivo(files[0]);
      setErro('');
      setSucesso('');
      setMostrarMapeamento(false);
      await analisarArquivo(files[0]);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const baixarModelo = () => {
    // Criar dados do modelo Excel com um único cliente e múltiplos débitos
    const dadosModelo = [
      ['Número da Parcela', 'Data de Vencimento', 'Valor Original', 'Cliente', 'Observações'],
      ['001', '15/01/2024', '1250.50', 'EMPRESA ABC LTDA', 'Nota Fiscal 001'],
      ['002', '20/01/2024', '980.75', 'EMPRESA ABC LTDA', 'Nota Fiscal 002'],
      ['003', '25/01/2024', '1500.00', 'EMPRESA ABC LTDA', 'Nota Fiscal 003'],
      ['004', '30/01/2024', '750.25', 'EMPRESA ABC LTDA', 'Nota Fiscal 004'],
      ['005', '05/02/2024', '2100.80', 'EMPRESA ABC LTDA', 'Nota Fiscal 005'],
      ['006', '10/02/2024', '890.30', 'EMPRESA ABC LTDA', 'Nota Fiscal 006'],
      ['007', '15/02/2024', '3250.75', 'EMPRESA ABC LTDA', 'Nota Fiscal 007'],
      ['008', '20/02/2024', '1680.90', 'EMPRESA ABC LTDA', 'Nota Fiscal 008'],
      ['009', '25/02/2024', '425.60', 'EMPRESA ABC LTDA', 'Nota Fiscal 009'],
      ['010', '28/02/2024', '1890.40', 'EMPRESA ABC LTDA', 'Nota Fiscal 010']
    ];

    // Criar workbook Excel
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(dadosModelo);
    
    // Ajustar largura das colunas
    const colWidths = [
      { wch: 15 }, // Número da Parcela
      { wch: 15 }, // Data de Vencimento
      { wch: 15 }, // Valor Original
      { wch: 25 }, // Cliente
      { wch: 20 }  // Observações
    ];
    ws['!cols'] = colWidths;
    
    // Adicionar ao workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Modelo Importação');
    
    // Gerar arquivo e fazer download
    XLSX.writeFile(wb, 'modelo_importacao_completo.xlsx');
  };

  return (
    <div className="space-y-6">
      {/* Área de Upload Profissional */}
      <Card 
        className="border-2 border-dashed border-slate-300 cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-300 bg-white"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => inputRef.current?.click()}
      >
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="p-6 bg-blue-100 rounded-full mb-6">
            <Upload className="h-16 w-16 text-blue-600" />
          </div>
          
          <div className="text-center max-w-2xl">
            <h3 className="text-2xl font-bold text-slate-800 mb-3">
              Importar Dados de Planilha
            </h3>
            <p className="text-slate-600 text-lg mb-4">
              Clique para selecionar ou arraste um arquivo para esta área
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Excel (.xlsx, .xls)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>CSV (.csv)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>Texto (.txt)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span>Detecção Automática</span>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={(e) => {
                  e.stopPropagation();
                  baixarModelo();
                }}
                variant="outline"
                className="h-12 px-8 border-blue-300 text-blue-700 hover:bg-blue-50"
              >
                <Download className="h-5 w-5 mr-2" />
                Baixar Modelo Excel
              </Button>
              
              <Button 
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                className="h-12 px-8 bg-blue-600 hover:bg-blue-700"
              >
                <Upload className="h-5 w-5 mr-2" />
                Selecionar Arquivo
              </Button>
            </div>
          </div>
          
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.txt,.xls,.xlsx"
            onChange={handleFileChange}
            className="hidden"
          />
        </CardContent>
      </Card>

      {/* Arquivo Selecionado - Versão Profissional */}
      {arquivo && (
        <Card className="shadow-lg border border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <FileText className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-lg">{arquivo.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-slate-600">
                    <span>Tamanho: {(arquivo.size / 1024).toFixed(2)} KB</span>
                    <span>•</span>
                    <span>Tipo: {arquivo.name.split('.').pop()?.toUpperCase()}</span>
                    <span>•</span>
                    <span>Status: <span className="text-green-600 font-medium">Carregado</span></span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  onClick={() => setMostrarMapeamento(!mostrarMapeamento)}
                  variant="outline"
                  className="h-10 px-6 border-slate-300"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  {mostrarMapeamento ? 'Ocultar Configurações' : 'Configurar Mapeamento'}
                </Button>
                
                <Button 
                  onClick={() => {
                    setArquivo(null);
                    setMostrarMapeamento(false);
                    setColunas([]);
                    setDadosPreview([]);
                    setMapeamento({ numero: '', dataVencimento: '', valor: '' });
                    setErro('');
                    setSucesso('');
                  }}
                  variant="outline"
                  className="h-10 px-6 border-red-300 text-red-600 hover:bg-red-50"
                >
                  <X className="h-4 w-4 mr-2" />
                  Remover
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mapeamento de Colunas - Versão Profissional */}
      {mostrarMapeamento && colunas.length > 0 && (
        <Card className="shadow-lg border border-slate-200">
          <CardHeader className="bg-slate-50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl text-slate-800 flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Settings className="h-5 w-5 text-blue-600" />
                  </div>
                  Configuração de Mapeamento de Colunas
                </CardTitle>
                <CardDescription className="text-slate-600 mt-2">
                  Configure qual coluna corresponde a cada campo necessário para o cálculo
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-sm">
                {colunas.length} colunas detectadas
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="space-y-3">
                <Label htmlFor="numeroCol" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                  Número/Parcela *
                </Label>
                <Select value={mapeamento.numero} onValueChange={(value) => setMapeamento({...mapeamento, numero: value})}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Selecione a coluna" />
                  </SelectTrigger>
                  <SelectContent>
                    {colunas.filter(col => col && col.trim()).map((col, idx) => (
                      <SelectItem key={idx} value={col}>{col}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500">
                  Identificador único da parcela (ex: 001, 002, Nota Fiscal 123)
                </p>
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="dataCol" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Data de Vencimento *
                </Label>
                <Select value={mapeamento.dataVencimento} onValueChange={(value) => setMapeamento({...mapeamento, dataVencimento: value})}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Selecione a coluna" />
                  </SelectTrigger>
                  <SelectContent>
                    {colunas.filter(col => col && col.trim()).map((col, idx) => (
                      <SelectItem key={idx} value={col}>{col}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500">
                  Data original de vencimento da parcela (DD/MM/AAAA)
                </p>
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="valorCol" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  Valor Original *
                </Label>
                <Select value={mapeamento.valor} onValueChange={(value) => setMapeamento({...mapeamento, valor: value})}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Selecione a coluna" />
                  </SelectTrigger>
                  <SelectContent>
                    {colunas.filter(col => col && col.trim()).map((col, idx) => (
                      <SelectItem key={idx} value={col}>{col}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500">
                  Valor nominal da parcela sem multas ou juros
                </p>
              </div>
            </div>

            {/* Preview dos dados */}
            {dadosPreview.length > 0 && (
              <div className="space-y-3">
                <h5 className="font-medium text-sm">Preview dos Dados:</h5>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border border-border rounded">
                    <thead>
                      <tr className="bg-muted">
                        {dadosPreview[0]?.map((header: string, idx: number) => (
                          <th key={idx} className="p-2 text-left border-r border-border last:border-r-0">
                            {String(header)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dadosPreview.slice(1, 4).map((row: string[], idx: number) => (
                        <tr key={idx} className="border-t border-border">
                          {row.map((cell: string, cellIdx: number) => (
                            <td key={cellIdx} className="p-2 border-r border-border last:border-r-0">
                              {String(cell || '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

             <div className="flex gap-4 mt-4">
               <Button 
                 onClick={processarArquivo}
                 disabled={carregando || !mapeamento.numero || !mapeamento.dataVencimento || !mapeamento.valor}
                 className="flex-1 bg-blue-600 hover:bg-blue-700"
               >
                 {carregando ? 'Processando...' : 'Processar Dados'}
               </Button>
               
               <Button 
                 onClick={() => {
                   console.log('=== DEBUG INFORMAÇÕES ===');
                   console.log('Arquivo:', arquivo?.name);
                   console.log('Mapeamento:', mapeamento);
                   console.log('Colunas detectadas:', colunas);
                   console.log('Preview dos dados:', dadosPreview);
                   console.log('========================');
                 }}
                 variant="outline"
                 className="px-4"
               >
                 Debug
               </Button>
             </div>
          </CardContent>
        </Card>
      )}

      {/* Mensagens de Status */}
      {erro && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{erro}</AlertDescription>
        </Alert>
      )}

      {sucesso && (
        <Alert className="border-success bg-success/10">
          <CheckCircle className="h-4 w-4 text-success" />
          <AlertDescription className="text-success">{sucesso}</AlertDescription>
        </Alert>
      )}

      {/* Instruções */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <h4 className="font-medium mb-2">Formatos Suportados:</h4>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>• <strong>Excel:</strong> .xlsx, .xls</p>
            <p>• <strong>CSV/TXT:</strong> Separadores: vírgula, ponto-vírgula, tab</p>
            <p>• <strong>Detecção automática:</strong> O sistema identifica as colunas automaticamente</p>
            <p>• <strong>Formatos de data:</strong> DD/MM/AAAA, YYYY-MM-DD, DD-MM-AAAA</p>
            <p>• <strong>Valores:</strong> Aceita vírgula ou ponto como separador decimal</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};