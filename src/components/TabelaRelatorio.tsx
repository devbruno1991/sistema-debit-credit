import React from 'react';
import { ParcelaCalculada } from './CalculadoraDebitos';
import { Desconto } from './GerenciadorDescontos';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import html2pdf from 'html2pdf.js';

interface TabelaRelatorioProps {
  parcelas: ParcelaCalculada[];
  formatarMoeda: (valor: number) => string;
  nomeCliente: string;
  cnpjCliente?: string;
  descontos?: Desconto[];
  dataReferencia?: string;
}

export const TabelaRelatorio: React.FC<TabelaRelatorioProps> = ({ 
  parcelas, 
  formatarMoeda,
  nomeCliente,
  cnpjCliente,
  descontos = [],
  dataReferencia
}) => {
  const totalValorOriginal = parcelas.reduce((sum, parcela) => sum + parcela.valor, 0);
  const totalMulta = parcelas.reduce((sum, parcela) => sum + parcela.valorJurosFixo, 0);
  const totalMora = parcelas.reduce((sum, parcela) => sum + parcela.valorMora, 0);
  const totalGeral = parcelas.reduce((sum, parcela) => sum + parcela.totalParcela, 0);

  // Agrupar descontos por tipo
  const descontosPorTipo = descontos.reduce((acc, desconto) => {
    if (!acc[desconto.tipo]) acc[desconto.tipo] = [];
    acc[desconto.tipo].push(desconto);
    return acc;
  }, {} as Record<string, Desconto[]>);

  // Calcular totais por tipo de desconto
  const totaisDescontos = Object.entries(descontosPorTipo).map(([tipo, descontosDoTipo]) => ({
    tipo,
    total: descontosDoTipo.reduce((sum, d) => sum + d.valor, 0),
    descontos: descontosDoTipo
  }));

  const totalGeralDescontos = descontos.reduce((sum, d) => sum + d.valor, 0);
  const saldoDevedor = totalGeral;
  const saldoFinalDevedor = saldoDevedor - totalGeralDescontos;

  const gerarRelatorio = () => {
    const nomeArquivo = `relatorio-debitos-${nomeCliente.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`;

    // HTML do PDF (sem colunas de %)
    const conteudoHTML = `
      <div style="font-family: Arial, sans-serif; padding: 10px; color: #333; font-size: 12px; line-height: 1.3;" class="no-break">
        <div style="text-align: center; margin-bottom: 15px; border-bottom: 1px solid #2563eb; padding-bottom: 10px;">
          <h1 style="color: #2563eb; margin: 0; font-size: 16px;">Relatório de Débitos Acumulados</h1>
          <div style="margin-top: 8px; font-size: 10px;">
            <p style="margin: 2px 0;"><strong>Cliente:</strong> ${nomeCliente}</p>
            ${cnpjCliente ? `<p style="margin: 2px 0;"><strong>CNPJ:</strong> ${cnpjCliente}</p>` : ""}
            <p style="margin: 2px 0;"><strong>Data do Relatório:</strong> ${dataReferencia ? new Date(dataReferencia).toLocaleDateString("pt-BR") : new Date().toLocaleDateString("pt-BR")}</p>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 10px;" class="no-break">
          <thead>
            <tr style="background-color: #f8f9fa; border-bottom: 1px solid #2563eb;">
              <th style="padding: 6px; text-align: left; border: 1px solid #ddd; font-size: 9px;">N°</th>
              <th style="padding: 6px; text-align: left; border: 1px solid #ddd; font-size: 9px;">VENCIMENTO</th>
              <th style="padding: 6px; text-align: right; border: 1px solid #ddd; font-size: 9px;">VALOR</th>
              <th style="padding: 6px; text-align: center; border: 1px solid #ddd; font-size: 9px;">ATRASO</th>
              <th style="padding: 6px; text-align: right; border: 1px solid #ddd; font-size: 9px;">MULTA (R$)</th>
              <th style="padding: 6px; text-align: right; border: 1px solid #ddd; font-size: 9px;">MORA (R$)</th>
              <th style="padding: 6px; text-align: right; border: 1px solid #ddd; background-color: #e3f2fd; font-size: 9px;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${parcelas.map((parcela, index) => `
              <tr style="border-bottom: 1px solid #ddd;">
                <td style="padding: 4px; border: 1px solid #ddd; font-size: 9px; text-align: center;">${String(index + 1).padStart(2, '0')}</td>
                <td style="padding: 4px; border: 1px solid #ddd; font-size: 9px;">${new Date(parcela.dataVencimento).toLocaleDateString("pt-BR")}</td>
                <td style="padding: 4px; text-align: right; border: 1px solid #ddd; font-size: 9px;">${parcela.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="padding: 4px; text-align: center; border: 1px solid #ddd; font-size: 9px;">${parcela.atraso > 0 ? `${parcela.atraso} dias` : "0 dias"}</td>
                <td style="padding: 4px; text-align: right; border: 1px solid #ddd; color: #dc2626; font-size: 9px;">${parcela.valorJurosFixo.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="padding: 4px; text-align: right; border: 1px solid #ddd; color: #dc2626; font-size: 9px;">${parcela.valorMora.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="padding: 4px; text-align: right; border: 1px solid #ddd; font-weight: bold; color: #2563eb; font-size: 9px;">${parcela.totalParcela.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="background-color: #f8f9fa; border: 1px solid #ddd; padding: 10px; font-size: 10px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
            <span><strong>Total Valor Original:</strong></span>
            <span>${totalValorOriginal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
            <span><strong>Total Multa:</strong></span>
            <span>${totalMulta.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
            <span><strong>Total Mora:</strong></span>
            <span>${totalMora.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-weight: bold; font-size: 12px;">
            <span>SALDO DEVEDOR:</span>
            <span>${saldoDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
          </div>

          ${totaisDescontos.map(({ tipo, total }) => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
              <span>DESCONTO - ${tipo.toUpperCase()}:</span>
              <span>${total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
            </div>
          `).join('')}

          ${totalGeralDescontos > 0 ? `
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px; border-top: 1px solid #ddd; padding-top: 5px;">
              <span><strong>TOTAL DESCONTOS:</strong></span>
              <span><strong>${totalGeralDescontos.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong></span>
            </div>
          ` : ''}

          <div style="background-color: #e3f2fd; border: 1px solid #2563eb; padding: 8px; font-weight: bold; font-size: 14px;">
            <div style="display: flex; justify-content: space-between;">
              <span>SALDO DEVEDOR FINAL:</span>
              <span>${saldoFinalDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
            </div>
          </div>
        </div>

        <div style="margin-top: 20px; text-align: center; font-size: 10px; color: #666; border-top: 1px solid #ddd; padding-top: 10px;">
          <p>IMPERIAL CONSULTORIA E CONTABILIDADE LTDA</p>
          <p>CNPJ: 12.089.694/0001-64</p>
        </div>
      </div>
    `;

    const opcoes = {
      margin: [0.5, 0.5, 0.5, 0.5],
      filename: nomeArquivo,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 1.5, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait', compress: true },
      pagebreak: { avoid: '.no-break' }
    };

    html2pdf().set(opcoes).from(conteudoHTML).save();
  };

  return (
    <div className="space-y-4">
      {/* Botão de Gerar PDF */}
      <div className="flex justify-end">
        <Button 
          onClick={gerarRelatorio}
          className="flex items-center gap-2 bg-gradient-primary hover:opacity-90"
        >
          <Download className="h-4 w-4" />
          Gerar Relatório PDF
        </Button>
      </div>
      
      <div className="w-full max-w-4xl mx-auto bg-white border border-gray-300 p-0 mb-6">
        {/* Cabeçalho do Cliente */}
        <div className="bg-green-100 border border-green-300 p-2 text-center">
          <p className="font-medium text-sm">Cliente: {nomeCliente.toUpperCase()}</p>
        </div>
        
        {/* Título do Relatório */}
        <div className="bg-green-200 border border-green-400 py-3 text-center">
          <h2 className="text-lg font-bold text-green-800">Relatório de Débitos Acumulados</h2>
        </div>
        
        {/* Tabela Principal (sem colunas de %) */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-green-100">
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">N°</th>
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">VENCIMENTO</th>
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">VALOR</th>
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">ATRASO</th>
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">MULTA (R$)</th>
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">MORA (R$)</th>
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {parcelas.map((parcela, index) => (
                <tr key={index} className="odd:bg-white even:bg-green-50">
                  <td className="border border-gray-400 px-2 py-1 text-center font-medium">
                    {String(index + 1).padStart(2, '0')}
                  </td>
                  <td className="border border-gray-400 px-2 py-1 text-center">
                    {new Date(parcela.dataVencimento).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="border border-gray-400 px-2 py-1 text-right">
                    {formatarMoeda(parcela.valor)}
                  </td>
                  <td className="border border-gray-400 px-2 py-1 text-center">
                    {parcela.atraso > 0 ? `${parcela.atraso} dias` : '0 dias'}
                  </td>
                  <td className="border border-gray-400 px-2 py-1 text-right">
                    {formatarMoeda(parcela.valorJurosFixo)}
                  </td>
                  <td className="border border-gray-400 px-2 py-1 text-right">
                    {formatarMoeda(parcela.valorMora)}
                  </td>
                  <td className="border border-gray-400 px-2 py-1 text-right font-medium">
                    {formatarMoeda(parcela.totalParcela)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Seção de Resumo */}
        <div className="bg-green-50 border border-green-300 p-4">
          <p className="text-center text-sm font-medium mb-4">
            O DEVEDOR confessa e assume integral responsabilidade pelo pagamento da dívida descrita,
            o qual foi ajustado pelas partes conforme os critérios legais estabelecidos.
          </p>
          
          <div className="grid grid-cols-2 gap-8 text-sm">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Data de Cálculo:</span>
                <span>{dataReferencia ? new Date(dataReferencia).toLocaleDateString('pt-BR') : new Date().toLocaleDateString('pt-BR')}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Valor Original:</span>
                <span>{formatarMoeda(totalValorOriginal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Multa:</span>
                <span>{formatarMoeda(totalMulta)}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Mora:</span>
                <span>{formatarMoeda(totalMora)}</span>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-lg">
                <span>SALDO DEVEDOR</span>
                <span>{formatarMoeda(saldoDevedor)}</span>
              </div>

              {/* Descontos por tipo */}
              {totaisDescontos.map(({ tipo, total, descontos: descontosDoTipo }) => (
                <div key={tipo}>
                  <div className="flex justify-between font-medium">
                    <span>DESCONTO - {tipo.toUpperCase()}</span>
                    <span>{formatarMoeda(total)}</span>
                  </div>

                  {/* Detalhes dos descontos */}
                  {descontosDoTipo.map((desconto) => (
                    <div key={desconto.id} className="flex justify-between text-xs text-gray-600 ml-4">
                      <span>
                        {new Date(desconto.data).toLocaleDateString('pt-BR')}
                        {desconto.descricao && ` - ${desconto.descricao}`}
                      </span>
                      <span>{formatarMoeda(desconto.valor)}</span>
                    </div>
                  ))}
                </div>
              ))}

              {totalGeralDescontos > 0 && (
                <div className="flex justify-between font-medium border-t pt-1">
                  <span>TOTAL DESCONTOS</span>
                  <span>{formatarMoeda(totalGeralDescontos)}</span>
                </div>
              )}

              {/* >>> BLOCO REPOSTO <<< */}
              <div className="bg-green-200 border border-green-400 p-2 mt-2 font-bold text-lg">
                <div className="flex justify-between">
                  <span>SALDO DEVEDOR FINAL</span>
                  <span>{formatarMoeda(saldoFinalDevedor)}</span>
                </div>
              </div>
              {/* >>> FIM DO BLOCO REPOSTO <<< */}
            </div>
          </div>
        </div>

        {/* Rodapé com dados da empresa */}
        <div className="bg-gray-100 border-t border-gray-300 p-4 text-center">
          <div className="text-sm text-gray-700">
            <p className="font-medium">IMPERIAL CONSULTORIA E CONTABILIDADE LTDA</p>
            <p>CNPJ: 12.089.694/0001-64</p>
          </div>
        </div>
      </div>
    </div>
  );
};
