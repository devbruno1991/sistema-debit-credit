import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, AlertCircle, CheckCircle, Settings, Download, X, Calendar } from 'lucide-react';
import { Parcela } from './CalculadoraDebitos';
import * as XLSX from 'xlsx';

interface ImportacaoPlanilhaPadraoProps {
  onParcelasImportadas: (parcelas: Parcela[]) => void;
}

type CellData = string | number | undefined;
type RowData = CellData[];
type SheetData = RowData[];

export const ImportacaoPlanilhaPadrao: React.FC<ImportacaoPlanilhaPadraoProps> = ({ 
  onParcelasImportadas 
}) => {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<string>('');
  const [carregando, setCarregando] = useState(false);
  const [abas, setAbas] = useState<string[]>([]);
  const [abaSelecionada, setAbaSelecionada] = useState<string>('');
  const [dadosPreview, setDadosPreview] = useState<SheetData>([]);
  const [mostrarMapeamento, setMostrarMapeamento] = useState(false);
  const [dataEmissaoRelatorio] = useState<string>(new Date().toISOString().split('T')[0]);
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
      
      if (!['xlsx', 'xls'].includes(extension || '')) {
        throw new Error('Formato de arquivo não suportado. Use apenas Excel (.xlsx, .xls).');
      }

      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer);
      
      setAbas(workbook.SheetNames);
      
      // Procurar pela aba padrão "RELATÓRIO DE HONORÁRIOS ATR..."
      const abaRelatorio = workbook.SheetNames.find(nome => 
        nome.toLowerCase().includes('relatório') && 
        nome.toLowerCase().includes('honorários') &&
        nome.toLowerCase().includes('atr')
      );
      
      const abaEscolhida = abaRelatorio || workbook.SheetNames[0];
      setAbaSelecionada(abaEscolhida);
      await processarAba(workbook, abaEscolhida);
      setMostrarMapeamento(true);
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Erro ao analisar arquivo');
    }
  };

  const processarAba = async (workbook: XLSX.WorkBook, nomeAba: string) => {
    try {
      const worksheet = workbook.Sheets[nomeAba];
      const dados: SheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      setDadosPreview(dados.slice(0, 10));
    } catch (error) {
      setErro('Erro ao processar a aba selecionada');
    }
  };

  const formatarData = (dataStr: string): string => {
    if (!dataStr || dataStr.trim() === '') {
      throw new Error('Data vazia ou inválida');
    }

    const dataLimpa = dataStr.trim().replace(/[^\d/-]/g, '');
    const formats = [
      /(\d{2})\/(\d{2})\/(\d{4})/, // DD/MM/YYYY
      /(\d{4})-(\d{2})-(\d{2})/, // YYYY-MM-DD
      /(\d{2})-(\d{2})-(\d{4})/, // DD-MM-YYYY
    ];

    for (const format of formats) {
      const match = dataLimpa.match(format);
      if (match) {
        if (format === formats[1]) {
          return dataStr;
        } else {
          const [, day, month, year] = match;
          const resultado = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
          const dataObj = new Date(resultado);
          if (!isNaN(dataObj.getTime())) {
            return resultado;
          }
        }
      }
    }

    throw new Error(`Formato de data inválido: ${dataStr}. Use DD/MM/AAAA, YYYY-MM-DD ou DD-MM-AAAA`);
  };

  const processarArquivo = async () => {
    if (!arquivo || !abaSelecionada) return;

    setCarregando(true);
    setErro('');
    setSucesso('');

    try {
      console.log('Processando planilha padrão:', arquivo.name);
      console.log('Data de emissão:', dataEmissaoRelatorio);

      const buffer = await arquivo.arrayBuffer();
      const workbook = XLSX.read(buffer);
      const worksheet = workbook.Sheets[abaSelecionada];
      const dados: SheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (dados.length < 2) {
        throw new Error('Arquivo deve conter pelo menos um cabeçalho e uma linha de dados');
      }

      // Encontrar cabeçalho
      let headerRowIndex = -1;
      for (let i = 0; i < Math.min(10, dados.length); i++) {
        const row = dados[i];
        if (row && Array.isArray(row)) {
          const rowStr = row.map(cell => String(cell || '').toLowerCase()).join('|');
          if (rowStr.includes('cliente') && rowStr.includes('vencimento') && rowStr.includes('pagar')) {
            headerRowIndex = i;
            break;
          }
        }
      }

      if (headerRowIndex === -1) {
        throw new Error('Cabeçalho não encontrado. Verifique se contém: Cliente, Data de Vencimento e A Pagar ou Receber');
      }

      const parcelas: Parcela[] = [];
      let contadorParcelas = 1;

      // Mapear por posição: A=0, B=1, F=5
      const clienteIndex = 0;
      const vencimentoIndex = 1;
      const situacaoIndex = 5;

      for (let i = headerRowIndex + 1; i < dados.length; i++) {
        const row = dados[i];
        
        if (row && Array.isArray(row) && row.length > Math.max(clienteIndex, vencimentoIndex, situacaoIndex)) {
          try {
            const cliente = String(row[clienteIndex] || '').trim();
            if (!cliente || cliente.toLowerCase().includes('total')) {
              continue;
            }

            const dataVencimentoStr = String(row[vencimentoIndex] || '').trim();
            const situacaoStr = String(row[situacaoIndex] || '').toLowerCase().trim();

            if (!situacaoStr.includes('pagar') && !situacaoStr.includes('receber')) {
              continue;
            }

            // Buscar valor numérico nas colunas próximas
            let valor = 0;
            for (let colIdx = 2; colIdx < Math.min(10, row.length); colIdx++) {
              const cellValue = row[colIdx];
              if (typeof cellValue === 'number' && cellValue > 0) {
                valor = cellValue;
                break;
              } else if (typeof cellValue === 'string') {
                const valorStr = cellValue.replace(/[R$\s]/g, '').replace(',', '.');
                const valorNum = parseFloat(valorStr);
                if (!isNaN(valorNum) && valorNum > 0) {
                  valor = valorNum;
                  break;
                }
              }
            }

            if (valor > 0 && dataVencimentoStr) {
              const parcela: Parcela = {
                numero: `${contadorParcelas.toString().padStart(3, '0')}`,
                dataVencimento: formatarData(dataVencimentoStr),
                valor
              };
              
              parcelas.push(parcela);
              contadorParcelas++;
            }
          } catch (error) {
            console.warn(`Erro na linha ${i + 1}:`, error);
          }
        }
      }
      
      if (parcelas.length === 0) {
        throw new Error('Nenhuma parcela válida encontrada. Verifique se os dados estão corretos.');
      }

      onParcelasImportadas(parcelas);
      setSucesso(`${parcelas.length} débitos importados! Relatório em ${new Date(dataEmissaoRelatorio).toLocaleDateString('pt-BR')}`);
      setMostrarMapeamento(false);
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Erro ao processar arquivo');
    } finally {
      setCarregando(false);
    }
  };

  const baixarModeloPadrao = () => {
    const dadosModelo = [
      ['Cliente ou Fornecedor (Razão Social)', 'Data de Vencimento (completa)', 'Valor da Conta', 'Observações', 'Status', 'A Pagar ou Receber'],
      ['EMPRESA ABC LTDA', '15/01/2024', '1250.50', 'Nota Fiscal 001', 'Vencido', 'A Pagar'],
      ['EMPRESA XYZ LTDA', '20/01/2024', '980.75', 'Nota Fiscal 002', 'Vencido', 'A Pagar'],
      ['FORNECEDOR 123', '25/01/2024', '1500.00', 'Prestação de Serviço', 'Vencido', 'A Pagar'],
      ['CLIENTE DEF LTDA', '30/01/2024', '750.25', 'Honorários Contábeis', 'Vencido', 'A Receber']
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(dadosModelo);
    XLSX.utils.book_append_sheet(wb, ws, 'RELATÓRIO DE HONORÁRIOS ATR');
    XLSX.writeFile(wb, 'modelo_planilha_padrao_honorarios.xlsx');
  };

  return (
    <div className="space-y-6">
      {/* Data de Emissão */}
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-green-600" />
            <div>
              <h4 className="font-semibold text-green-800 text-sm">Data de Emissão: {new Date(dataEmissaoRelatorio).toLocaleDateString('pt-BR')}</h4>
              <p className="text-green-700 text-xs">Atraso calculado até hoje automaticamente</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload */}
      <Card 
        className="border-2 border-dashed border-slate-300 cursor-pointer hover:border-blue-400 transition-all"
        onClick={() => inputRef.current?.click()}
      >
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Upload className="h-12 w-12 text-blue-600 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-2">Importar Planilha Padrão</h3>
          <p className="text-slate-600 mb-4">Planilha "RELATÓRIO DE HONORÁRIOS ATR..."</p>
          
          <div className="flex gap-4">
            <Button onClick={(e) => { e.stopPropagation(); baixarModeloPadrao(); }} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Baixar Modelo
            </Button>
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              Selecionar Arquivo
            </Button>
          </div>
          
          <input ref={inputRef} type="file" accept=".xls,.xlsx" onChange={handleFileChange} className="hidden" />
        </CardContent>
      </Card>

      {/* Arquivo Selecionado */}
      {arquivo && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <FileText className="h-8 w-8 text-green-600" />
                <div>
                  <h4 className="font-semibold">{arquivo.name}</h4>
                  <p className="text-sm text-slate-600">Aba: {abaSelecionada}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setMostrarMapeamento(!mostrarMapeamento)} variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  {mostrarMapeamento ? 'Ocultar' : 'Configurar'}
                </Button>
                <Button onClick={() => setArquivo(null)} variant="outline" size="sm">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Configurações */}
      {mostrarMapeamento && (
        <Card>
          <CardHeader>
            <CardTitle>Configuração da Planilha Padrão</CardTitle>
            <CardDescription>Mapeamento automático: A=Cliente, B=Data, F=Situação</CardDescription>
          </CardHeader>
          <CardContent>
            {abas.length > 1 && (
              <div className="mb-4">
                <Label>Selecionar Aba:</Label>
                <Select value={abaSelecionada} onValueChange={setAbaSelecionada}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {abas.map((aba, idx) => (
                      <SelectItem key={idx} value={aba}>{aba}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <Button onClick={processarArquivo} disabled={carregando} className="w-full">
              {carregando ? 'Processando...' : 'Processar Planilha'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Status */}
      {erro && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{erro}</AlertDescription>
        </Alert>
      )}

      {sucesso && (
        <Alert className="border-green-500 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700">{sucesso}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};