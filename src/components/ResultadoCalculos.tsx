import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Download, FileText, TrendingUp, AlertTriangle, Calculator, Plus, X } from 'lucide-react';
import { Totais, ParcelaCalculada } from './CalculadoraDebitos';
import { DadosEmpresa } from './ConfiguracaoEmpresa';
import html2pdf from 'html2pdf.js';

interface DescontoPersonalizado {
  id: string;
  nome: string;
  valor: number;
}

interface ResultadoCalculosProps {
  totais: Totais;
  formatarMoeda: (valor: number) => string;
  nomeDevedor: string;
  dataReferencia: string;
  dadosEmpresa: DadosEmpresa;
  parcelas: ParcelaCalculada[];
  cnpjDevedor?: string;
}

export const ResultadoCalculos: React.FC<ResultadoCalculosProps> = ({ 
  totais, 
  formatarMoeda,
  nomeDevedor,
  dataReferencia,
  dadosEmpresa,
  parcelas,
  cnpjDevedor
}) => {
  const [descontoMoraMulta, setDescontoMoraMulta] = useState<number>(0);
  const [descontoNota, setDescontoNota] = useState<number>(0);
  const [descontosPersonalizados, setDescontosPersonalizados] = useState<DescontoPersonalizado[]>([]);
  const [novoDesconto, setNovoDesconto] = useState({ nome: '', valor: 0 });
  
  // Calcular total de descontos personalizados
  const totalDescontosPersonalizados = descontosPersonalizados.reduce((total, desconto) => total + desconto.valor, 0);
  
  // Calcular saldo devedor final
  const saldoDevedor = totais.totalAPagar - descontoMoraMulta - descontoNota - totalDescontosPersonalizados;

  // Função para adicionar desconto personalizado
  const adicionarDesconto = () => {
    if (novoDesconto.nome.trim() && novoDesconto.valor > 0) {
      const desconto: DescontoPersonalizado = {
        id: Date.now().toString(),
        nome: novoDesconto.nome.trim(),
        valor: novoDesconto.valor
      };
      setDescontosPersonalizados([...descontosPersonalizados, desconto]);
      setNovoDesconto({ nome: '', valor: 0 });
    }
  };

  // Função para remover desconto personalizado
  const removerDesconto = (id: string) => {
    setDescontosPersonalizados(descontosPersonalizados.filter(desconto => desconto.id !== id));
  };
  const gerarRelatorio = () => {
    const nomeArquivo = `relatorio-debitos-${nomeDevedor.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`;
    
    // Criar conteúdo HTML para o PDF
    const conteudoHTML = `
      <div style="font-family: Arial, sans-serif; padding: 10px; color: #333; font-size: 12px; line-height: 1.3;" class="no-break">
        <div style="text-align: center; margin-bottom: 15px; border-bottom: 1px solid #2563eb; padding-bottom: 10px;">
          <h1 style="color: #2563eb; margin: 0; font-size: 16px;">Relatório de Débitos Acumulados</h1>
          <div style="margin-top: 8px; font-size: 10px;">
            <p style="margin: 2px 0;"><strong>Contabilidade:</strong> ${dadosEmpresa.nomeEmpresa || "Nome não informado"}</p>
            <p style="margin: 2px 0;"><strong>CNPJ:</strong> ${dadosEmpresa.cnpjEmpresa || "00.000.000/0001-00"}</p>
            <p style="margin: 2px 0;"><strong>Devedor:</strong> ${nomeDevedor || "Nome não informado"}</p>
            ${cnpjDevedor ? `<p style="margin: 2px 0;"><strong>CNPJ Devedor:</strong> ${cnpjDevedor}</p>` : ""}
            <p style="margin: 2px 0;"><strong>Data do Relatório:</strong> ${new Date(dataReferencia).toLocaleDateString("pt-BR")}</p>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 10px;" class="no-break">
          <thead>
            <tr style="background-color: #f8f9fa; border-bottom: 1px solid #2563eb;">
              <th style="padding: 6px; text-align: left; border: 1px solid #ddd; font-size: 9px;">VENCIMENTO</th>
              <th style="padding: 6px; text-align: right; border: 1px solid #ddd; font-size: 9px;">VALOR</th>
              <th style="padding: 6px; text-align: center; border: 1px solid #ddd; font-size: 9px;">ATRASO</th>
              <th style="padding: 6px; text-align: right; border: 1px solid #ddd; font-size: 9px;">MULTA</th>
              <th style="padding: 6px; text-align: right; border: 1px solid #ddd; background-color: #e3f2fd; font-size: 9px;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${parcelas.map(parcela => `
              <tr style="border-bottom: 1px solid #ddd;">
                <td style="padding: 4px; border: 1px solid #ddd; font-size: 9px;">${new Date(parcela.dataVencimento).toLocaleDateString("pt-BR")}</td>
                <td style="padding: 4px; text-align: right; border: 1px solid #ddd; font-size: 9px;">${formatarMoeda(parcela.valor)}</td>
                <td style="padding: 4px; text-align: center; border: 1px solid #ddd; font-size: 9px;">${parcela.atraso > 0 ? `${parcela.atraso} dias` : "Em dia"}</td>
                <td style="padding: 4px; text-align: right; border: 1px solid #ddd; color: #dc2626; font-size: 9px;">${parcela.valorJurosFixo > 0 ? formatarMoeda(parcela.valorJurosFixo) : "-"}</td>
                <td style="padding: 4px; text-align: right; border: 1px solid #ddd; font-weight: bold; color: #2563eb; font-size: 9px;">${formatarMoeda(parcela.totalParcela)}</td>
              </tr>
            `).join('')}
            <tr style="background-color: #e3f2fd; border-top: 2px solid #2563eb;">
              <td colspan="4" style="padding: 12px; text-align: right; font-weight: bold; border: 1px solid #ddd;">TOTAL A PAGAR:</td>
              <td style="padding: 12px; text-align: right; font-weight: bold; color: #2563eb; font-size: 18px; border: 1px solid #ddd;">${formatarMoeda(totais.totalAPagar)}</td>
            </tr>
          </tbody>
        </table>

        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
          <h3 style="color: #2563eb; margin-top: 0;">Resumo dos Valores</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div>
              <p><strong>Data do Cálculo:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
              <p><strong>Total de Parcelas:</strong> ${parcelas.length}</p>
            </div>
            <div>
              <p><strong>Total de Multas:</strong> ${formatarMoeda(totais.totalMulta)}</p>
              <p><strong>Valor Total:</strong> ${formatarMoeda(totais.totalAPagar)}</p>
            </div>
          </div>
        </div>

        ${(descontoMoraMulta > 0 || descontoNota > 0 || descontosPersonalizados.length > 0) ? `
        <div style="background-color: #e3f2fd; padding: 20px; border-radius: 8px; margin-bottom: 30px; border-left: 4px solid #2563eb;">
          <h3 style="color: #2563eb; margin-top: 0;">Descontos Aplicados</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            ${descontoMoraMulta > 0 ? `
            <div>
              <p><strong>Desconto de Mora e Multa:</strong></p>
              <p style="color: #16a34a; font-size: 18px; font-weight: bold;">- ${formatarMoeda(descontoMoraMulta)}</p>
            </div>
            ` : ''}
            ${descontoNota > 0 ? `
            <div>
              <p><strong>Desconto de Nota:</strong></p>
              <p style="color: #16a34a; font-size: 18px; font-weight: bold;">- ${formatarMoeda(descontoNota)}</p>
            </div>
            ` : ''}
            ${descontosPersonalizados.map(desconto => `
            <div>
              <p><strong>${desconto.nome}:</strong></p>
              <p style="color: #16a34a; font-size: 18px; font-weight: bold;">- ${formatarMoeda(desconto.valor)}</p>
            </div>
            `).join('')}
          </div>
          <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #2563eb;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <p style="margin: 0; font-size: 16px;"><strong>Total de Descontos:</strong></p>
              <p style="margin: 0; color: #16a34a; font-size: 20px; font-weight: bold;">- ${formatarMoeda(descontoMoraMulta + descontoNota + totalDescontosPersonalizados)}</p>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
              <p style="margin: 0; font-size: 18px;"><strong>SALDO DEVEDOR FINAL:</strong></p>
              <p style="margin: 0; color: #2563eb; font-size: 24px; font-weight: bold;">${formatarMoeda(saldoDevedor)}</p>
            </div>
          </div>
        </div>
        ` : ''}

        <div style="border-top: 1px solid #ddd; padding-top: 20px;">
          <h3 style="color: #2563eb;">Observações</h3>
          <div style="font-size: 14px; line-height: 1.6;">
            <p>• O devedor confessa e assume integral responsabilidade pelo pagamento da dívida descrita, o qual foi ajustado pelas partes conforme os critérios legais estabelecidos.</p>
            <p>• <strong>Critérios de Multa:</strong> 2% para valores acima de R$ 200,00 / 3% para valores até R$ 200,00</p>
            <p>• <strong>Critérios de Mora:</strong> 1% ao mês para valores acima de R$ 200,00 / 2% ao mês para valores até R$ 200,00</p>
            <p>• <strong>Cálculo proporcional:</strong> Mora calculada por dia (considerando 30 dias por mês)</p>
            <p>• Este relatório serve como base para confissão de dívida e acordo de pagamento entre as partes.</p>
          </div>
        </div>

        <div style="margin-top: 60px; padding-top: 30px; border-top: 1px solid #ddd;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px; text-align: center;">
            <div>
              <div style="border-top: 1px solid #333; margin-top: 60px; padding-top: 10px;">
                <p style="font-weight: bold;">DEVEDOR</p>
                <p>${nomeDevedor}</p>
                ${cnpjDevedor ? `<p>${cnpjDevedor}</p>` : ''}
              </div>
            </div>
            <div>
              <div style="border-top: 1px solid #333; margin-top: 60px; padding-top: 10px;">
                <p style="font-weight: bold;">CREDOR</p>
                <p>Contabilidade</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Configurações do PDF para caber em uma única folha
    const opcoes = {
      margin: [0.5, 0.5, 0.5, 0.5], // margens menores
      filename: nomeArquivo,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 1.5, // escala menor para caber mais conteúdo
        useCORS: true,
        letterRendering: true
      },
      jsPDF: { 
        unit: 'in', 
        format: 'a4', 
        orientation: 'portrait',
        compress: true
      },
      pagebreak: { avoid: '.no-break' } // evitar quebras de página
    };

    // Gerar e baixar o PDF
    html2pdf().set(opcoes).from(conteudoHTML).save();
  };

  return (
    <div className="space-y-6 mb-6">
      {/* Header do Relatório */}
      <Card className="shadow-elevated bg-gradient-primary text-primary-foreground">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {dadosEmpresa.logo && (
                <div className="w-16 h-16 bg-primary-foreground/10 rounded-lg p-2">
                  <img 
                    src={dadosEmpresa.logo} 
                    alt="Logo da empresa" 
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
              
              <div>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <FileText className="h-6 w-6" />
                  Relatório de Débitos Acumulados
                </CardTitle>
                <div className="mt-2 space-y-1">
                  <p className="text-primary-foreground/90">
                    <strong>Contabilidade:</strong> {dadosEmpresa.nomeEmpresa || 'Nome não informado'}
                  </p>
                  <p className="text-primary-foreground/90">
                    <strong>Devedor:</strong> {nomeDevedor || 'Nome não informado'}
                  </p>
                  <p className="text-primary-foreground/90">
                    <strong>Data do Relatório:</strong> {new Date(dataReferencia).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <Badge variant="secondary" className="mb-2">
                CNPJ: {dadosEmpresa.cnpjEmpresa || '00.000.000/0001-00'}
              </Badge>
              <Button 
                variant="secondary" 
                onClick={gerarRelatorio}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Gerar PDF
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Resumo Financeiro */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Valor */}
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-business-light rounded-lg">
                <TrendingUp className="h-5 w-5 text-business-blue" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Valor</p>
                <p className="text-2xl font-bold text-foreground">
                  {formatarMoeda(totais.totalValor)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Multa */}
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-destructive/10 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Multa</p>
                <p className="text-2xl font-bold text-destructive">
                  {formatarMoeda(totais.totalMulta)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Mora */}
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-warning/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Mora</p>
                <p className="text-2xl font-bold text-warning">
                  {formatarMoeda(totais.totalMora)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total a Pagar */}
        <Card className="shadow-card border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total à Pagar</p>
                <p className="text-2xl font-bold text-primary">
                  {formatarMoeda(totais.totalAPagar)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Análise Resumida */}
      <Card className="shadow-card">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">
                {((totais.totalMulta + totais.totalMora) / totais.totalValor * 100).toFixed(1)}%
              </div>
              <p className="text-sm text-muted-foreground">Percentual de Acréscimos</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-destructive mb-2">
                {formatarMoeda(totais.totalMulta + totais.totalMora)}
              </div>
              <p className="text-sm text-muted-foreground">Total de Multas + Mora</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-business-blue mb-2">
                {(totais.totalAPagar / totais.totalValor).toFixed(2)}x
              </div>
              <p className="text-sm text-muted-foreground">Fator de Multiplicação</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Observação Legal */}
      <Card className="bg-muted/30 border-muted">
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground text-center">
            <strong>*</strong> O devedor confessa e assume integral responsabilidade pelo pagamento da dívida descrita, 
            o qual foi ajustado pelas partes conforme os critérios legais estabelecidos.
          </p>
        </CardContent>
      </Card>

      {/* Seção de Descontos e Saldo Devedor */}
      <Card className="shadow-elevated border-primary/20">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Cálculo Final com Descontos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Tabela de Resumo dos Valores */}
          <div className="bg-gradient-subtle rounded-lg p-6">
            <div className="grid grid-cols-5 gap-4 mb-4">
              <div className="text-center">
                <Label className="text-sm font-semibold text-muted-foreground">Data de Cálculo*:</Label>
                <div className="mt-1 p-2 bg-primary/5 rounded border">
                  <span className="text-sm font-medium">{new Date(dataReferencia).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
              <div className="text-center">
                <Label className="text-sm font-semibold text-muted-foreground">Total Valor:</Label>
                <div className="mt-1 p-2 bg-primary/5 rounded border">
                  <span className="text-sm font-medium">{formatarMoeda(totais.totalValor)}</span>
                </div>
              </div>
              <div className="text-center">
                <Label className="text-sm font-semibold text-muted-foreground">Total Multa:</Label>
                <div className="mt-1 p-2 bg-destructive/5 rounded border">
                  <span className="text-sm font-medium text-destructive">{formatarMoeda(totais.totalMulta)}</span>
                </div>
              </div>
              <div className="text-center">
                <Label className="text-sm font-semibold text-muted-foreground">Total Mora:</Label>
                <div className="mt-1 p-2 bg-warning/5 rounded border">
                  <span className="text-sm font-medium text-warning">{formatarMoeda(totais.totalMora)}</span>
                </div>
              </div>
              <div className="text-center">
                <Label className="text-sm font-semibold text-muted-foreground">Total a Pagar:</Label>
                <div className="mt-1 p-2 bg-primary/10 rounded border border-primary/20">
                  <span className="text-sm font-bold text-primary">{formatarMoeda(totais.totalAPagar)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Campos de Desconto */}
          <div className="grid md:grid-cols-3 gap-6">
            {/* Saldo Devedor Inicial */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold bg-business-light text-business-blue p-2 rounded block text-center">
                SALDO DEVEDOR
              </Label>
              <div className="p-3 bg-business-light/50 rounded border">
                <div className="text-center text-lg font-bold text-business-blue">
                  {formatarMoeda(totais.totalAPagar)}
                </div>
              </div>
            </div>

            {/* Desconto de Mora e Multa */}
            <div className="space-y-2">
              <Label htmlFor="descontoMoraMulta" className="text-sm font-semibold bg-success-light text-success p-2 rounded block text-center">
                DESCONTO DE MORA E MULTA
              </Label>
              <Input
                id="descontoMoraMulta"
                type="number"
                min="0"
                max={totais.totalMulta + totais.totalMora}
                step="0.01"
                value={descontoMoraMulta}
                onChange={(e) => setDescontoMoraMulta(Number(e.target.value) || 0)}
                placeholder="0,00"
                className="text-center font-medium"
              />
              <div className="text-xs text-muted-foreground text-center">
                Máximo: {formatarMoeda(totais.totalMulta + totais.totalMora)}
              </div>
            </div>

            {/* Desconto de Nota */}
            <div className="space-y-2">
              <Label htmlFor="descontoNota" className="text-sm font-semibold bg-info-light text-info p-2 rounded block text-center">
                DESCONTO DE NOTA
              </Label>
              <Input
                id="descontoNota"
                type="number"
                min="0"
                step="0.01"
                value={descontoNota}
                onChange={(e) => setDescontoNota(Number(e.target.value) || 0)}
                placeholder="0,00"
                className="text-center font-medium"
              />
            </div>
          </div>

          {/* Seção de Descontos Personalizados */}
          <div className="border-t pt-6">
            <div className="space-y-4">
              <Label className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Adicionar Descontos Personalizados
              </Label>
              
              {/* Formulário para adicionar desconto */}
              <div className="grid md:grid-cols-3 gap-4 p-4 bg-muted/20 rounded-lg border">
                <div className="space-y-2">
                  <Label htmlFor="nomeDesconto" className="text-sm font-medium">
                    Nome do Desconto
                  </Label>
                  <Input
                    id="nomeDesconto"
                    type="text"
                    placeholder="Ex: Desconto por pagamento à vista"
                    value={novoDesconto.nome}
                    onChange={(e) => setNovoDesconto(prev => ({ ...prev, nome: e.target.value }))}
                    className="font-medium"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="valorDesconto" className="text-sm font-medium">
                    Valor do Desconto
                  </Label>
                  <Input
                    id="valorDesconto"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0,00"
                    value={novoDesconto.valor}
                    onChange={(e) => setNovoDesconto(prev => ({ ...prev, valor: Number(e.target.value) || 0 }))}
                    className="font-medium"
                  />
                </div>
                
                <div className="flex items-end">
                  <Button 
                    onClick={adicionarDesconto}
                    className="w-full"
                    disabled={!novoDesconto.nome.trim() || novoDesconto.valor <= 0}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar
                  </Button>
                </div>
              </div>

              {/* Lista de descontos personalizados */}
              {descontosPersonalizados.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-muted-foreground">
                    Descontos Adicionados:
                  </Label>
                  <div className="space-y-2">
                    {descontosPersonalizados.map((desconto) => (
                      <div key={desconto.id} className="flex items-center justify-between p-3 bg-success-light/20 rounded-lg border border-success-light">
                        <div className="flex-1">
                          <span className="font-medium text-success">{desconto.nome}</span>
                          <span className="ml-2 font-bold text-success">- {formatarMoeda(desconto.valor)}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removerDesconto(desconto.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Saldo Devedor Final */}
          <div className="border-t pt-6">
            <div className="bg-gradient-primary text-primary-foreground rounded-lg p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold">
                    SALDO DEVEDOR EM: {new Date(dataReferencia).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <div className="text-2xl font-bold">
                  {formatarMoeda(saldoDevedor)}
                </div>
              </div>
            </div>
          </div>

          {/* Resumo dos Descontos */}
          {(descontoMoraMulta > 0 || descontoNota > 0 || descontosPersonalizados.length > 0) && (
            <div className="bg-muted/30 rounded-lg p-4">
              <h4 className="font-semibold text-muted-foreground mb-2">Resumo dos Descontos Aplicados:</h4>
              <div className="space-y-1 text-sm">
                {descontoMoraMulta > 0 && (
                  <div className="flex justify-between">
                    <span>Desconto em Mora e Multa:</span>
                    <span className="text-success font-medium">- {formatarMoeda(descontoMoraMulta)}</span>
                  </div>
                )}
                {descontoNota > 0 && (
                  <div className="flex justify-between">
                    <span>Desconto de Nota:</span>
                    <span className="text-success font-medium">- {formatarMoeda(descontoNota)}</span>
                  </div>
                )}
                {descontosPersonalizados.map((desconto) => (
                  <div key={desconto.id} className="flex justify-between">
                    <span>{desconto.nome}:</span>
                    <span className="text-success font-medium">- {formatarMoeda(desconto.valor)}</span>
                  </div>
                ))}
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Total de Descontos:</span>
                  <span className="text-success">- {formatarMoeda(descontoMoraMulta + descontoNota + totalDescontosPersonalizados)}</span>
                </div>
                <div className="flex justify-between font-bold text-primary">
                  <span>Economia:</span>
                  <span>{(((descontoMoraMulta + descontoNota + totalDescontosPersonalizados) / totais.totalAPagar) * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};