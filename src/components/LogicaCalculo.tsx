import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calculator, Eye, Code, Play, Settings } from 'lucide-react';

interface TesteCalculoProps {
  valor: number;
  dataVencimento: string;
  dataReferencia: string;
}

interface ResultadoTeste {
  atraso: number;
  percentualJuros: number;
  valorJurosFixo: number;
  percentualMora: number;
  valorMora: number;
  total: number;
}

export const LogicaCalculo: React.FC = () => {
  const [teste, setTeste] = useState<TesteCalculoProps>({
    valor: 1000,
    dataVencimento: '2024-01-01',
    dataReferencia: '2024-01-31'
  });
  
  // Estados para parâmetros configuráveis
  const [jurosFixo, setJurosFixo] = useState<number>(0.02); // 2%
  const [taxaMoraDiaria, setTaxaMoraDiaria] = useState<number>(0.01); // 1% ao dia
  
  const [resultado, setResultado] = useState<ResultadoTeste | null>(null);

  const executarTeste = () => {
    const vencimento = new Date(teste.dataVencimento);
    const referencia = new Date(teste.dataReferencia);
    const atraso = Math.max(0, Math.floor((referencia.getTime() - vencimento.getTime()) / (1000 * 60 * 60 * 24)));
    
    // Parâmetros do modelo de cálculo de atraso
    const valor_principal = teste.valor;
    const dias_de_atraso = atraso;
    
    let valor_juros_fixo = 0;
    let valor_mora = 0;
    let percentualJuros = 0;
    let percentualMora = 0;
    
    if (dias_de_atraso > 0) {
      // Fórmula: valor_juros_fixo = valor_principal * juros_fixo
      valor_juros_fixo = valor_principal * jurosFixo;
      percentualJuros = jurosFixo * 100;
      
      // Fórmula: valor_mora = valor_principal * taxa_mora_diaria * dias_de_atraso
      valor_mora = valor_principal * taxaMoraDiaria * dias_de_atraso;
      percentualMora = taxaMoraDiaria * 100;
    }
    
    // Fórmula: total_pagar = valor_principal + valor_juros_fixo + valor_mora
    const total = valor_principal + valor_juros_fixo + valor_mora;

    setResultado({
      atraso: dias_de_atraso,
      percentualJuros,
      valorJurosFixo: valor_juros_fixo,
      percentualMora,
      valorMora: valor_mora,
      total
    });
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  return (
    <div className="space-y-6">
      {/* Configuração de Parâmetros */}
      <Card className="shadow-lg border border-blue-200 bg-blue-50">
        <CardHeader className="bg-blue-100 border-b border-blue-200">
          <CardTitle className="text-xl text-blue-800 flex items-center gap-3">
            <div className="p-2 bg-blue-200 rounded-lg">
              <Settings className="h-5 w-5 text-blue-700" />
            </div>
            Configuração dos Parâmetros de Cálculo
          </CardTitle>
          <CardDescription className="text-blue-700">
            Ajuste os percentuais de juros fixo e mora diária conforme necessário
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label htmlFor="jurosFixo" className="text-sm font-semibold text-blue-800">
                Juros Fixo (%)
              </Label>
              <Input
                id="jurosFixo"
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={jurosFixo}
                onChange={(e) => setJurosFixo(parseFloat(e.target.value) || 0)}
                className="h-12 text-base border-blue-300 focus:border-blue-500"
              />
              <p className="text-xs text-blue-600">
                Percentual em decimal (ex: 0.02 = 2%). Aplicado uma única vez.
              </p>
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="taxaMoraDiaria" className="text-sm font-semibold text-blue-800">
                Taxa Mora Diária (%)
              </Label>
              <Input
                id="taxaMoraDiaria"
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={taxaMoraDiaria}
                onChange={(e) => setTaxaMoraDiaria(parseFloat(e.target.value) || 0)}
                className="h-12 text-base border-blue-300 focus:border-blue-500"
              />
              <p className="text-xs text-blue-600">
                Percentual em decimal (ex: 0.01 = 1% ao dia). Multiplicado pelos dias de atraso.
              </p>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-white rounded border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">Parâmetros Atuais:</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">juros_fixo:</span> 
                <Badge className="ml-2 bg-blue-100 text-blue-800">{jurosFixo} ({(jurosFixo * 100).toFixed(1)}%)</Badge>
              </div>
              <div>
                <span className="font-medium">taxa_mora_diaria:</span> 
                <Badge className="ml-2 bg-green-100 text-green-800">{taxaMoraDiaria} ({(taxaMoraDiaria * 100).toFixed(1)}% ao dia)</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modelo de Cálculo */}
      <Card className="shadow-lg border border-slate-200">
        <CardHeader className="bg-slate-50 border-b border-slate-200">
          <CardTitle className="text-2xl text-slate-800 flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Code className="h-6 w-6 text-blue-600" />
            </div>
            Modelo de Cálculo de Atraso
          </CardTitle>
          <CardDescription className="text-slate-600 mt-2">
            Este modelo calcula quanto um boleto vencido deve pagar a mais, separando multa/juros fixo e mora diária.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Juros Fixo */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <div className="w-5 h-5 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-xs font-bold">
                  J
                </div>
                Cálculo de Juros Fixo
              </h3>
              
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-red-800">Parâmetro atual:</span>
                    <Badge variant="outline" className="text-red-700">
                      juros_fixo = {jurosFixo} ({(jurosFixo * 100).toFixed(1)}%)
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 bg-white rounded border">
                      <span className="text-sm text-red-700">Aplicação:</span>
                      <Badge className="bg-red-100 text-red-800">Uma única vez</Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-white rounded border">
                      <span className="text-sm text-red-700">Independe de:</span>
                      <Badge className="bg-red-100 text-red-800">Número de dias</Badge>
                    </div>
                  </div>
                  
                  <div className="mt-3 p-3 bg-white rounded border">
                    <div className="text-xs text-red-600 font-mono">
                      <div>valor_juros_fixo = valor_principal × juros_fixo</div>
                      <div className="text-red-500 text-[10px] mt-1">// O juro fixo é cobrado uma única vez e não varia com os dias</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mora Diária */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
                  M
                </div>
                Cálculo de Mora Diária
              </h3>
              
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-blue-800">Parâmetro atual:</span>
                    <Badge variant="outline" className="text-blue-700">
                      taxa_mora_diaria = {taxaMoraDiaria} ({(taxaMoraDiaria * 100).toFixed(1)}% ao dia)
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 bg-white rounded border">
                      <span className="text-sm text-blue-700">Aplicação:</span>
                      <Badge className="bg-blue-100 text-blue-800">Diária</Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-white rounded border">
                      <span className="text-sm text-blue-700">Proporcional:</span>
                      <Badge className="bg-blue-100 text-blue-800">Baseado nos dias de atraso</Badge>
                    </div>
                  </div>
                  
                  <div className="mt-3 p-3 bg-white rounded border">
                    <div className="text-xs text-blue-600 font-mono">
                      <div>valor_mora = valor_principal × taxa_mora_diaria × dias_de_atraso</div>
                      <div className="text-blue-500 text-[10px] mt-1">// A mora é recalculada de acordo com os dias em atraso e a taxa diária</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Testador de Cálculo */}
      <Card className="shadow-lg border border-slate-200">
        <CardHeader className="bg-slate-50 border-b border-slate-200">
          <CardTitle className="text-xl text-slate-800 flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Calculator className="h-5 w-5 text-green-600" />
            </div>
            Testador de Cálculo
          </CardTitle>
          <CardDescription className="text-slate-600 mt-2">
            Teste a lógica de cálculo com valores personalizados
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="space-y-3">
              <Label htmlFor="valorTeste" className="text-sm font-semibold text-slate-700">
                Valor da Parcela (R$)
              </Label>
              <Input
                id="valorTeste"
                type="number"
                step="0.01"
                min="0"
                value={teste.valor}
                onChange={(e) => setTeste(prev => ({ ...prev, valor: parseFloat(e.target.value) || 0 }))}
                className="h-12 text-base"
              />
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="vencimentoTeste" className="text-sm font-semibold text-slate-700">
                Data de Vencimento
              </Label>
              <Input
                id="vencimentoTeste"
                type="date"
                value={teste.dataVencimento}
                onChange={(e) => setTeste(prev => ({ ...prev, dataVencimento: e.target.value }))}
                className="h-12 text-base"
              />
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="referenciaTeste" className="text-sm font-semibold text-slate-700">
                Data de Referência
              </Label>
              <Input
                id="referenciaTeste"
                type="date"
                value={teste.dataReferencia}
                onChange={(e) => setTeste(prev => ({ ...prev, dataReferencia: e.target.value }))}
                className="h-12 text-base"
              />
            </div>
          </div>
          
          <div className="flex justify-center mb-6">
            <Button 
              onClick={executarTeste}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
            >
              <Play className="h-4 w-4" />
              Executar Teste de Cálculo
            </Button>
          </div>

          {/* Resultado do Teste */}
          {resultado && (
            <div className="p-6 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-1 bg-green-100 rounded">
                  <Eye className="h-4 w-4 text-green-600" />
                </div>
                <h4 className="font-semibold text-green-800 text-lg">Resultado do Cálculo</h4>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="text-center p-4 bg-white rounded border">
                  <div className="text-2xl font-bold text-green-700">{resultado.atraso}</div>
                  <div className="text-sm text-green-600">Dias de Atraso</div>
                </div>
                
                <div className="text-center p-4 bg-white rounded border">
                  <div className="text-2xl font-bold text-red-700">{resultado.percentualJuros.toFixed(1)}%</div>
                  <div className="text-sm text-red-600">% Juros Fixo</div>
                </div>
                
                <div className="text-center p-4 bg-white rounded border">
                  <div className="text-lg font-bold text-red-700">{formatarMoeda(resultado.valorJurosFixo)}</div>
                  <div className="text-sm text-red-600">Valor Juros</div>
                </div>
                
                <div className="text-center p-4 bg-white rounded border">
                  <div className="text-2xl font-bold text-blue-700">{resultado.percentualMora.toFixed(1)}%</div>
                  <div className="text-sm text-blue-600">% Mora/Dia</div>
                </div>
                
                <div className="text-center p-4 bg-white rounded border">
                  <div className="text-lg font-bold text-blue-700">{formatarMoeda(resultado.valorMora)}</div>
                  <div className="text-sm text-blue-600">Valor Mora</div>
                </div>
                
                <div className="text-center p-4 bg-green-100 rounded border border-green-300">
                  <div className="text-lg font-bold text-green-800">{formatarMoeda(resultado.total)}</div>
                  <div className="text-sm text-green-700">Total Final</div>
                </div>
              </div>
              
              {/* Explicação do Cálculo */}
              <div className="mt-6 p-4 bg-white rounded border">
                <h5 className="font-semibold text-slate-800 mb-3">Explicação do Cálculo Executado (Modelo Parametrizável):</h5>
                <div className="space-y-2 text-sm text-slate-600">
                  <div>💰 <strong>valor_principal:</strong> {formatarMoeda(teste.valor)}</div>
                  <div>📅 <strong>dias_de_atraso:</strong> {resultado.atraso} dias</div>
                  {resultado.atraso > 0 ? (
                    <>
                      <div>🏦 <strong>valor_juros_fixo = valor_principal × juros_fixo:</strong> {formatarMoeda(teste.valor)} × {jurosFixo} = {formatarMoeda(resultado.valorJurosFixo)}</div>
                      <div>⏱️ <strong>Mora diária (taxa_mora_diaria = {(taxaMoraDiaria * 100).toFixed(1)}% ao dia):</strong></div>
                      <div className="ml-4 text-xs text-slate-500">
                        valor_mora = valor_principal × taxa_mora_diaria × dias_de_atraso<br/>
                        valor_mora = {formatarMoeda(teste.valor)} × {taxaMoraDiaria} × {resultado.atraso} = {formatarMoeda(resultado.valorMora)}
                      </div>
                    </>
                  ) : (
                    <div>✅ <strong>Sem atraso:</strong> Não há juros nem mora aplicados</div>
                  )}
                  <div className="pt-2 border-t">
                    <strong>💰 total_pagar = valor_principal + valor_juros_fixo + valor_mora</strong><br/>
                    <strong>💰 total_pagar = {formatarMoeda(teste.valor)} + {formatarMoeda(resultado.valorJurosFixo)} + {formatarMoeda(resultado.valorMora)} = {formatarMoeda(resultado.total)}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Observações */}
      <Card className="bg-yellow-50 border border-yellow-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-yellow-100 rounded">
              <Eye className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <h4 className="font-semibold text-yellow-800 text-lg mb-3">Observações do Modelo</h4>
              <ul className="text-sm text-yellow-700 space-y-2">
                <li>• <strong>O juro fixo não depende do número de dias:</strong> ele é aplicado uma única vez</li>
                <li>• <strong>A mora é recalculada de acordo com os dias em atraso:</strong> usando a taxa diária</li>
                <li>• <strong>Para ajustar juros:</strong> altere 'juros_fixo' na configuração acima</li>
                <li>• <strong>Para alterar mora diária:</strong> edite 'taxa_mora_diaria'; o cálculo se adapta automaticamente</li>
                <li>• <strong>Tudo é parametrizável:</strong> você troca as porcentagens e o cálculo se adapta</li>
                <li>• <strong>Os parâmetros são aplicados em tempo real:</strong> teste diferentes cenários</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};