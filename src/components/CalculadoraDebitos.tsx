import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, Calculator, Download, CheckCircle, PenTool } from 'lucide-react';
import { ImportacaoArquivos } from './ImportacaoArquivos';
// ImportacaoPlanilhaPadrao removed from UI (tab "Planilha Padrão" hidden)
import { FormularioManual } from './FormularioManual';
import { TabelaRelatorio } from './TabelaRelatorio';
import { ConfiguracaoEmpresa, DadosEmpresa } from './ConfiguracaoEmpresa';
import { GerenciadorDescontos, Desconto } from './GerenciadorDescontos';


export interface Parcela {
  numero: string;
  dataVencimento: string;
  valor: number;
}

export interface ParcelaCalculada extends Parcela {
  atraso: number;
  percentualJuros: number;
  valorJurosFixo: number;
  percentualMora: number;
  valorMora: number;
  totalParcela: number;
}

export interface Totais {
  totalValor: number;
  totalMulta: number;
  totalMora: number;
  totalAPagar: number;
}

const CalculadoraDebitos = () => {
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [parcelasCalculadas, setParcelasCalculadas] = useState<ParcelaCalculada[]>([]);
  const [totais, setTotais] = useState<Totais>({
    totalValor: 0,
    totalMulta: 0,
    totalMora: 0,
    totalAPagar: 0
  });
  const [dataReferencia, setDataReferencia] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [dataEmissaoRelatorio] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [nomeDevedor, setNomeDevedor] = useState<string>('');
  const [cnpjDevedor, setCnpjDevedor] = useState<string>('');
  const [dadosEmpresa, setDadosEmpresa] = useState<DadosEmpresa>({
    nomeEmpresa: '',
    cnpjEmpresa: '',
    logo: undefined
  });
  const [nomeSetor, setNomeSetor] = useState<string>(dadosEmpresa.nomeSetor || '');
  const [descontos, setDescontos] = useState<Desconto[]>([]);
  const [assinaturaClienteNome, setAssinaturaClienteNome] = useState<string>('');
  const [assinaturaClienteCnpj, setAssinaturaClienteCnpj] = useState<string>('');
  
  // Parâmetros configuráveis do modelo de cálculo
  const [jurosFixo] = useState<number>(0.02); // 2% - pode ser tornado configurável posteriormente
  const [taxaMoraDiaria] = useState<number>(0.01); // 1% ao dia - pode ser tornado configurável posteriormente


  const calcularDebitos = (parcelasInput: Parcela[]) => {
    try {
      console.log('Iniciando cálculo de débitos com:', parcelasInput.length, 'parcelas');
      // Sempre usa a data atual (hoje) como referência para cálculo de atraso
      const hoje = new Date();
      console.log('Data de referência (hoje):', hoje.toLocaleDateString('pt-BR'));
      const resultados: ParcelaCalculada[] = [];
      let somaValor = 0;
      let somaMulta = 0;
      let somaMora = 0;
      let somaTotal = 0;

      parcelasInput.forEach((parcela, index) => {
        console.log(`Processando parcela ${index + 1}:`, parcela);
        
        if (!parcela.dataVencimento || !parcela.valor) {
          console.log(`Parcela ${index + 1} inválida, pulando`);
          return;
        }

        const vencimento = new Date(parcela.dataVencimento);
        const dias_de_atraso = Math.max(0, Math.floor((hoje.getTime() - vencimento.getTime()) / (1000 * 60 * 60 * 24)));
        
        // Parâmetros do modelo de cálculo de atraso
        const valor_principal = parcela.valor; // Valor original da fatura sem nenhum acréscimo
        // jurosFixo e taxaMoraDiaria já definidos no estado do componente
        // dias_de_atraso já foi definido acima
        
        // Aplicação das fórmulas conforme especificação
        let valor_juros_fixo = 0;
        let valor_mora = 0;
        let percentualJuros = 0;
        let percentualMora = 0;
        
        if (dias_de_atraso > 0) {
          // Fórmula: valor_juros_fixo = valor_principal * juros_fixo
          // O juro fixo é cobrado uma única vez e não varia com os dias
          valor_juros_fixo = valor_principal * jurosFixo;
          percentualJuros = jurosFixo * 100;
          
          // Fórmula: valor_mora = valor_principal * taxa_mora_diaria * dias_de_atraso
          // A mora é recalculada de acordo com os dias em atraso e a taxa diária
          valor_mora = valor_principal * taxaMoraDiaria * dias_de_atraso;
          percentualMora = taxaMoraDiaria * 100;
        }
        
        // Fórmula: total_pagar = valor_principal + valor_juros_fixo + valor_mora
        const totalParcela = valor_principal + valor_juros_fixo + valor_mora;

        const parcelaCalculada: ParcelaCalculada = {
          ...parcela,
          atraso: dias_de_atraso,
          percentualJuros,
          valorJurosFixo: valor_juros_fixo,
          percentualMora,
          valorMora: valor_mora,
          totalParcela
        };

        console.log(`Parcela calculada ${index + 1}:`, parcelaCalculada);
        resultados.push(parcelaCalculada);
        
        somaValor += parcela.valor;
        somaMulta += valor_juros_fixo;
        somaMora += valor_mora;
        somaTotal += totalParcela;
      });

      console.log('Resultados finais:', resultados);
      console.log('Totais:', { somaValor, somaMulta, somaMora, somaTotal });

      setParcelasCalculadas(resultados);
      setTotais({
        totalValor: somaValor,
        totalMulta: somaMulta,
        totalMora: somaMora,
        totalAPagar: somaTotal
      });
      
      console.log('Estado atualizado com sucesso');
    } catch (error) {
      console.error('Erro no cálculo de débitos:', error);
    }
  };

  const handleParcelasImportadas = (novasParcelas: Parcela[]) => {
    try {
      console.log('Parcelas recebidas:', novasParcelas);
      setParcelas(novasParcelas);
      calcularDebitos(novasParcelas);
      console.log('Parcelas processadas com sucesso');
    } catch (error) {
      console.error('Erro ao processar parcelas:', error);
    }
  };



  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  return (
    <div className="space-y-6">
      {/* Header Profissional */}
      <div className="bg-white rounded-lg shadow-lg border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-blue-600 rounded-xl shadow-lg">
              <Calculator className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-800 mb-2">
                Sistema de Cálculo de Débitos
              </h1>
              <p className="text-slate-600 text-lg">
                Plataforma profissional para cálculo automático de multas, juros de mora e geração de relatórios contábeis
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-500 mb-1">Versão do Sistema</div>
            <Badge variant="outline" className="text-sm font-mono">v2.1.0</Badge>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-lg border">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div>
              <div className="text-sm font-medium text-slate-700">Status do Sistema</div>
              <div className="text-xs text-slate-500">Operacional</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <div>
              <div className="text-sm font-medium text-slate-700">Contabilidade</div>
              <div className="text-xs text-slate-500">IMPERIAL CONSULTORIA</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <div>
              <div className="text-sm font-medium text-slate-700">CNPJ</div>
              <div className="text-xs text-slate-500">12.089.694/0001-64</div>
            </div>
          </div>
        </div>
      </div>

        {/* Configuração da Empresa */}
        <ConfiguracaoEmpresa 
          dados={dadosEmpresa}
          onChange={(novosDados) => {
            setDadosEmpresa(novosDados);
            if (novosDados.nomeSetor !== undefined) setNomeSetor(novosDados.nomeSetor);
          }}
        />



        {/* Configurações do Cliente - Versão Profissional */}
        <Card className="mb-6 shadow-lg border border-slate-200">
          <CardHeader className="bg-slate-50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl text-slate-800 flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                  Dados do Cliente/Devedor
                </CardTitle>
                <CardDescription className="text-slate-600 mt-2">
                  Informações completas do devedor para geração do relatório de débitos acumulados
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-sm">
                {nomeDevedor ? 'Cliente Cadastrado' : 'Aguardando Dados'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="nomeDevedor" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                  Nome/Razão Social *
                </Label>
                <Input
                  id="nomeDevedor"
                  value={nomeDevedor}
                  onChange={(e) => setNomeDevedor(e.target.value)}
                  placeholder="Digite o nome completo ou razão social"
                  className="h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="cnpjDevedor" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  CPF/CNPJ
                </Label>
                <Input
                  id="cnpjDevedor"
                  value={cnpjDevedor}
                  onChange={(e) => setCnpjDevedor(e.target.value)}
                  placeholder="000.000.000-00 ou 00.000.000/0001-00"
                  className="h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>
            
            {/* Informações sobre Data de Referência Automática */}
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="p-1 bg-green-100 rounded">
                  <FileText className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-green-800 text-sm mb-1">Cálculo Automático de Atraso e Data de Emissão</h4>
                  <ul className="text-xs text-green-700 space-y-1">
                    <li>• O sistema sempre usa a <strong>data atual (hoje)</strong> como referência para calcular atraso</li>
                    <li>• Data de emissão do relatório: <strong>{new Date(dataEmissaoRelatorio).toLocaleDateString('pt-BR')}</strong></li>
                    <li>• Data de hoje: <strong>{new Date().toLocaleDateString('pt-BR')}</strong></li>
                    <li>• O cálculo é atualizado automaticamente a cada dia</li>
                    <li>• Não é necessário definir data de referência manualmente</li>
                    <li>• Relatórios sempre emitidos com base na data atual</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assinaturas - controle do que aparece nas linhas de assinatura */}
        <Card className="mb-6 shadow-lg border border-slate-200">
          <CardHeader className="bg-slate-50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl text-slate-800 flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <PenTool className="h-6 w-6 text-blue-600" />
                  </div>
                  Assinatura do Financeiro/Cliente
                </CardTitle>
                <CardDescription className="text-slate-600 mt-2">
                  Defina os nomes que aparecerão abaixo das linhas de assinatura no relatório e no PDF
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="assinaturaSetor" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                  Setor Financeiro
                </Label>
                <Input
                  id="assinaturaSetor"
                  value={nomeSetor}
                  onChange={(e) => {
                    setNomeSetor(e.target.value);
                    setDadosEmpresa({ ...dadosEmpresa, nomeSetor: e.target.value });
                  }}
                  placeholder="Nome a exibir na assinatura à esquerda"
                  className="h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                />
                {/* helper text removido conforme solicitação do usuário */}
              </div>

              <div className="space-y-3">
                <Label htmlFor="assinaturaClienteNome" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Nome do Cliente
                </Label>
                <Input
                  id="assinaturaClienteNome"
                  value={assinaturaClienteNome}
                  onChange={(e) => setAssinaturaClienteNome(e.target.value)}
                  placeholder="Nome a exibir na assinatura à direita"
                  className="h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                />
                <Label htmlFor="assinaturaClienteCnpj" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  CPF/CNPJ
                </Label>
                <Input
                  id="assinaturaClienteCnpj"
                  value={assinaturaClienteCnpj}
                  onChange={(e) => setAssinaturaClienteCnpj(e.target.value)}
                  placeholder="000.000.000-00 ou 00.000.000/0001-00"
                  className="h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                />
                {/* helper text removido conforme solicitação do usuário */}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Importação de Dados - Versão Profissional */}
        <Card className="mb-6 shadow-lg border border-slate-200">
          <CardHeader className="bg-slate-50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl text-slate-800 flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Upload className="h-6 w-6 text-green-600" />
                  </div>
                  Importação e Entrada de Dados
                </CardTitle>
                <CardDescription className="text-slate-600 mt-2">
                  Importe dados de planilhas Excel/CSV ou insira manualmente as parcelas em atraso
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-sm text-slate-500 mb-1">Parcelas Processadas</div>
                <Badge variant="outline" className="text-sm font-mono">
                  {parcelasCalculadas.length} registros
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs defaultValue="arquivo" className="w-full">
              <TabsList className="grid w-full grid-cols-2 h-12">
                <TabsTrigger value="arquivo" className="flex items-center gap-3 text-base font-medium">
                  <FileText className="h-5 w-5" />
                  Importar Arquivo
                </TabsTrigger>
                <TabsTrigger value="manual" className="flex items-center gap-3 text-base font-medium">
                  <Calculator className="h-5 w-5" />
                  Entrada Manual
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="arquivo" className="mt-6">
                <ImportacaoArquivos onParcelasImportadas={handleParcelasImportadas} />
              </TabsContent>
              
              <TabsContent value="manual" className="mt-6">
                <FormularioManual onParcelasAdicionadas={handleParcelasImportadas} />
              </TabsContent>
            </Tabs>
            
            {/* Resumo de Dados Importados */}
            {parcelasCalculadas.length > 0 && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-1 bg-green-100 rounded">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-green-800">Dados Processados com Sucesso</h4>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-lg text-green-700">{parcelasCalculadas.length}</div>
                    <div className="text-green-600">Parcelas</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg text-green-700">
                      {formatarMoeda(totais.totalValor)}
                    </div>
                    <div className="text-green-600">Valor Original</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg text-green-700">
                      {formatarMoeda(totais.totalMulta + totais.totalMora)}
                    </div>
                    <div className="text-green-600">Juros + Mora</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg text-green-700">
                      {formatarMoeda(totais.totalAPagar)}
                    </div>
                    <div className="text-green-600">Total a Pagar</div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gerenciador de Descontos */}
        {parcelasCalculadas.length > 0 && (
          <GerenciadorDescontos 
            descontos={descontos}
            onChange={setDescontos}
          />
        )}

        {/* Resultado único - Relatório */}
        {parcelasCalculadas.length > 0 && (
          <TabelaRelatorio 
            parcelas={parcelasCalculadas}
            formatarMoeda={formatarMoeda}
            nomeCliente={nomeDevedor}
            cnpjCliente={cnpjDevedor}
            descontos={descontos}
            dataReferencia={dataReferencia}
            nomeSetor={nomeSetor}
            assinaturaClienteNome={assinaturaClienteNome}
            assinaturaClienteCnpj={assinaturaClienteCnpj}
          />
        )}
    </div>
  );
};

export default CalculadoraDebitos;