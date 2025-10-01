import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Upload, Calendar, Calculator } from 'lucide-react';
import { Parcela } from './CalculadoraDebitos';

interface FormularioManualProps {
  onParcelasAdicionadas: (parcelas: Parcela[]) => void;
}

export const FormularioManual: React.FC<FormularioManualProps> = ({ 
  onParcelasAdicionadas 
}) => {
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [novaParcela, setNovaParcela] = useState<Parcela>({
    numero: '',
    dataVencimento: '',
    valor: 0
  });

  // Estado para geração automática de parcelas
  const [geracaoParcelas, setGeracaoParcelas] = useState({
    numeroParcelas: 12,
    valorTotal: 0,
    dataInicial: '',
    periodicidade: 'mensal',
    prefixo: 'PARC-'
  });

  const adicionarParcela = () => {
    if (novaParcela.numero && novaParcela.dataVencimento && novaParcela.valor > 0) {
      const novasParcelas = [...parcelas, { ...novaParcela }];
      setParcelas(novasParcelas);
      setNovaParcela({
        numero: '',
        dataVencimento: '',
        valor: 0
      });
    }
  };

  const removerParcela = (index: number) => {
    const novasParcelas = parcelas.filter((_, i) => i !== index);
    setParcelas(novasParcelas);
  };

  const processarParcelas = () => {
    if (parcelas.length > 0) {
      onParcelasAdicionadas(parcelas);
    }
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  const gerarParcelasAutomaticas = () => {
    if (!geracaoParcelas.valorTotal || !geracaoParcelas.dataInicial || geracaoParcelas.numeroParcelas <= 0) {
      return;
    }

    const valorPorParcela = geracaoParcelas.valorTotal / geracaoParcelas.numeroParcelas;
    const dataBase = new Date(geracaoParcelas.dataInicial);
    const novasParcelas: Parcela[] = [];

    for (let i = 0; i < geracaoParcelas.numeroParcelas; i++) {
      const dataVencimento = new Date(dataBase);
      
      // Adicionar meses baseado na periodicidade
      if (geracaoParcelas.periodicidade === 'mensal') {
        dataVencimento.setMonth(dataVencimento.getMonth() + i);
      } else if (geracaoParcelas.periodicidade === 'bimestral') {
        dataVencimento.setMonth(dataVencimento.getMonth() + (i * 2));
      } else if (geracaoParcelas.periodicidade === 'trimestral') {
        dataVencimento.setMonth(dataVencimento.getMonth() + (i * 3));
      } else if (geracaoParcelas.periodicidade === 'semestral') {
        dataVencimento.setMonth(dataVencimento.getMonth() + (i * 6));
      }

      novasParcelas.push({
        numero: `${geracaoParcelas.prefixo}${String(i + 1).padStart(3, '0')}`,
        dataVencimento: dataVencimento.toISOString().split('T')[0],
        valor: Number(valorPorParcela.toFixed(2))
      });
    }

    setParcelas(novasParcelas);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="individual" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-12">
          <TabsTrigger value="individual" className="flex items-center gap-3 text-base font-medium">
            <Plus className="h-5 w-5" />
            Parcela Individual
          </TabsTrigger>
          <TabsTrigger value="multiplas" className="flex items-center gap-3 text-base font-medium">
            <Calendar className="h-5 w-5" />
            Múltiplas Parcelas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="individual" className="mt-6">
          {/* Formulário de Nova Parcela - Versão Profissional */}
      <Card className="shadow-lg border border-slate-200">
        <CardHeader className="bg-slate-50 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl text-slate-800 flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Plus className="h-5 w-5 text-blue-600" />
                </div>
                Adicionar Nova Parcela
              </CardTitle>
              <CardDescription className="text-slate-600 mt-2">
                Insira os dados da parcela em atraso para cálculo automático de multas e juros
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              {parcelas.length} parcela{parcelas.length !== 1 ? 's' : ''} cadastrada{parcelas.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-3">
              <Label htmlFor="numero" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                Número da Parcela *
              </Label>
              <Input
                id="numero"
                value={novaParcela.numero}
                onChange={(e) => setNovaParcela(prev => ({ ...prev, numero: e.target.value }))}
                placeholder="Ex: 001, 002, Nota 123"
                className="h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500">
                Identificador único da parcela
              </p>
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="vencimento" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                Data de Vencimento *
              </Label>
              <Input
                id="vencimento"
                type="date"
                value={novaParcela.dataVencimento}
                onChange={(e) => setNovaParcela(prev => ({ ...prev, dataVencimento: e.target.value }))}
                className="h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500">
                Data original de vencimento
              </p>
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="valor" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                Valor Original (R$) *
              </Label>
              <Input
                id="valor"
                type="number"
                step="0.01"
                min="0"
                value={novaParcela.valor || ''}
                onChange={(e) => setNovaParcela(prev => ({ ...prev, valor: parseFloat(e.target.value) || 0 }))}
                placeholder="0,00"
                className="h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500">
                Valor sem multas ou juros
              </p>
            </div>
            
            <div className="flex items-end">
              <Button 
                onClick={adicionarParcela}
                disabled={!novaParcela.numero || !novaParcela.dataVencimento || novaParcela.valor <= 0}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-base font-medium"
              >
                <Plus className="h-5 w-5 mr-2" />
                Adicionar Parcela
              </Button>
            </div>
          </div>
          
          {/* Informações sobre o cálculo */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="p-1 bg-blue-100 rounded">
                <Calculator className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-blue-800 text-sm mb-1">Como funciona o cálculo automático:</h4>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• <strong>Multa:</strong> 2% para valores acima de R$ 200,00 | 3% para valores até R$ 200,00</li>
                  <li>• <strong>Juros de Mora:</strong> 1% ao mês para valores acima de R$ 200,00 | 2% ao mês para valores até R$ 200,00</li>
                  <li>• <strong>Cálculo diário:</strong> Os juros são calculados proporcionalmente aos dias de atraso</li>
                  <li>• <strong>Data de referência:</strong> Utilizada para calcular os dias de atraso</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
        </TabsContent>

        <TabsContent value="multiplas" className="mt-6">
          {/* Gerador de Múltiplas Parcelas */}
          <Card className="shadow-lg border border-slate-200">
            <CardHeader className="bg-slate-50 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl text-slate-800 flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Calendar className="h-5 w-5 text-purple-600" />
                    </div>
                    Gerador de Múltiplas Parcelas
                  </CardTitle>
                  <CardDescription className="text-slate-600 mt-2">
                    Gere automaticamente várias parcelas com datas sequenciais e valores divididos
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-sm">
                  {geracaoParcelas.numeroParcelas} parcelas
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="numeroParcelas" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    Número de Parcelas *
                  </Label>
                  <Input
                    id="numeroParcelas"
                    type="number"
                    min="1"
                    max="60"
                    value={geracaoParcelas.numeroParcelas}
                    onChange={(e) => setGeracaoParcelas(prev => ({ ...prev, numeroParcelas: parseInt(e.target.value) || 1 }))}
                    className="h-12 text-base border-slate-300 focus:border-purple-500 focus:ring-purple-500"
                  />
                  <p className="text-xs text-slate-500">
                    Quantidade de parcelas a gerar (1-60)
                  </p>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="valorTotal" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Valor Total (R$) *
                  </Label>
                  <Input
                    id="valorTotal"
                    type="number"
                    step="0.01"
                    min="0"
                    value={geracaoParcelas.valorTotal || ''}
                    onChange={(e) => setGeracaoParcelas(prev => ({ ...prev, valorTotal: parseFloat(e.target.value) || 0 }))}
                    placeholder="0,00"
                    className="h-12 text-base border-slate-300 focus:border-purple-500 focus:ring-purple-500"
                  />
                  <p className="text-xs text-slate-500">
                    Valor total a ser dividido entre as parcelas
                  </p>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="dataInicial" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    Data da Primeira Parcela *
                  </Label>
                  <Input
                    id="dataInicial"
                    type="date"
                    value={geracaoParcelas.dataInicial}
                    onChange={(e) => setGeracaoParcelas(prev => ({ ...prev, dataInicial: e.target.value }))}
                    className="h-12 text-base border-slate-300 focus:border-purple-500 focus:ring-purple-500"
                  />
                  <p className="text-xs text-slate-500">
                    Data de vencimento da primeira parcela
                  </p>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="periodicidade" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    Periodicidade *
                  </Label>
                  <Select value={geracaoParcelas.periodicidade} onValueChange={(value) => setGeracaoParcelas(prev => ({ ...prev, periodicidade: value }))}>
                    <SelectTrigger className="h-12">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mensal">Mensal</SelectItem>
                      <SelectItem value="bimestral">Bimestral (2 meses)</SelectItem>
                      <SelectItem value="trimestral">Trimestral (3 meses)</SelectItem>
                      <SelectItem value="semestral">Semestral (6 meses)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-slate-500">
                    Intervalo entre as parcelas
                  </p>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="prefixo" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                    Prefixo das Parcelas
                  </Label>
                  <Input
                    id="prefixo"
                    value={geracaoParcelas.prefixo}
                    onChange={(e) => setGeracaoParcelas(prev => ({ ...prev, prefixo: e.target.value }))}
                    placeholder="PARC-"
                    className="h-12 text-base border-slate-300 focus:border-purple-500 focus:ring-purple-500"
                  />
                  <p className="text-xs text-slate-500">
                    Prefixo para numeração (ex: PARC-001)
                  </p>
                </div>

                <div className="flex items-end">
                  <Button 
                    onClick={gerarParcelasAutomaticas}
                    disabled={!geracaoParcelas.valorTotal || !geracaoParcelas.dataInicial || geracaoParcelas.numeroParcelas <= 0}
                    className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-base font-medium"
                  >
                    <Calendar className="h-5 w-5 mr-2" />
                    Gerar Parcelas
                  </Button>
                </div>
              </div>

              {/* Preview dos valores */}
              {geracaoParcelas.valorTotal > 0 && geracaoParcelas.numeroParcelas > 0 && (
                <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="p-1 bg-purple-100 rounded">
                      <Calculator className="h-4 w-4 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-purple-800 text-sm mb-3">Preview da Geração:</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-purple-700 font-medium">Valor por Parcela:</p>
                          <p className="text-purple-900 font-bold">{formatarMoeda(geracaoParcelas.valorTotal / geracaoParcelas.numeroParcelas)}</p>
                        </div>
                        <div>
                          <p className="text-purple-700 font-medium">Total de Parcelas:</p>
                          <p className="text-purple-900 font-bold">{geracaoParcelas.numeroParcelas}</p>
                        </div>
                        <div>
                          <p className="text-purple-700 font-medium">Periodicidade:</p>
                          <p className="text-purple-900 font-bold">
                            {geracaoParcelas.periodicidade === 'mensal' ? 'Mensal' :
                             geracaoParcelas.periodicidade === 'bimestral' ? 'Bimestral' :
                             geracaoParcelas.periodicidade === 'trimestral' ? 'Trimestral' : 'Semestral'}
                          </p>
                        </div>
                        <div>
                          <p className="text-purple-700 font-medium">Valor Total:</p>
                          <p className="text-purple-900 font-bold">{formatarMoeda(geracaoParcelas.valorTotal)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Informações sobre a funcionalidade */}
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-blue-100 rounded">
                    <Calendar className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-800 text-sm mb-1">Como funciona a geração automática:</h4>
                    <ul className="text-xs text-blue-700 space-y-1">
                      <li>• <strong>Divisão automática:</strong> O valor total é dividido igualmente entre as parcelas</li>
                      <li>• <strong>Numeração sequencial:</strong> As parcelas são numeradas automaticamente com o prefixo escolhido</li>
                      <li>• <strong>Datas automáticas:</strong> As datas são calculadas baseadas na periodicidade selecionada</li>
                      <li>• <strong>Substituição:</strong> As parcelas geradas substituem qualquer lista anterior</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Lista de Parcelas */}
      {parcelas.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                Parcelas Adicionadas
                <Badge variant="secondary" className="ml-3">
                  {parcelas.length} parcela{parcelas.length !== 1 ? 's' : ''}
                </Badge>
              </CardTitle>
              
              <Button onClick={processarParcelas} className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Processar Parcelas
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {parcelas.map((parcela, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-4 border rounded-lg bg-muted/30"
                >
                  <div className="grid grid-cols-3 gap-4 flex-1">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Parcela</p>
                      <p className="font-semibold">{parcela.numero}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Vencimento</p>
                      <p className="font-semibold">
                        {new Date(parcela.dataVencimento).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Valor</p>
                      <p className="font-semibold text-primary">
                        {formatarMoeda(parcela.valor)}
                      </p>
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removerParcela(index)}
                    className="ml-4 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            
            {/* Resumo */}
            <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total das Parcelas:</span>
                <span className="text-lg font-bold text-primary">
                  {formatarMoeda(parcelas.reduce((sum, p) => sum + p.valor, 0))}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instruções */}
      {parcelas.length === 0 && (
        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <h4 className="font-medium mb-2">Como usar:</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>• Preencha os dados de cada parcela em atraso</p>
              <p>• Número da parcela deve ser único (ex: 001, 002, etc.)</p>
              <p>• Use a data de vencimento original da parcela</p>
              <p>• Informe o valor nominal da parcela (sem juros/multa)</p>
              <p>• Clique em "Processar Parcelas" para calcular os débitos</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};