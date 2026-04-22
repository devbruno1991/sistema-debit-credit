import React from 'react';
import { ParcelaCalculada } from './CalculadoraDebitos';
import { Desconto } from './GerenciadorDescontos';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import LogoImperial from '@/img/IMPERIAL CONTABILIDADE - LOGO COR 01 (1).png';

interface TabelaRelatorioProps {
  parcelas: ParcelaCalculada[];
  formatarMoeda: (valor: number) => string;
  nomeCliente: string;
  cnpjCliente?: string;
  descontos?: Desconto[];
  dataReferencia?: string;
  nomeSetor?: string;
  assinaturaClienteNome?: string;
  assinaturaClienteCnpj?: string;
}

export const TabelaRelatorio: React.FC<TabelaRelatorioProps> = ({ 
  parcelas, 
  formatarMoeda,
  nomeCliente,
  cnpjCliente,
  descontos = [],
  dataReferencia,
  nomeSetor,
  assinaturaClienteNome,
  assinaturaClienteCnpj
}) => {
  const totalValorOriginal = parcelas.reduce((sum, parcela) => sum + parcela.valor, 0);
  const totalMulta = parcelas.reduce((sum, parcela) => sum + parcela.valorJurosFixo, 0);
  const totalMora = parcelas.reduce((sum, parcela) => sum + parcela.valorMora, 0);
  const totalGeral = parcelas.reduce((sum, parcela) => sum + parcela.totalParcela, 0);

  // Preferir os dados digitados nas assinaturas para exibição no cabeçalho
  const nomeParaCabecalho = (assinaturaClienteNome && assinaturaClienteNome.trim()) ? assinaturaClienteNome : nomeCliente;
  const cnpjParaCabecalho = (assinaturaClienteCnpj && assinaturaClienteCnpj.trim()) ? assinaturaClienteCnpj : (cnpjCliente || '');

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

  const preVisualizarRelatorio = () => {
    console.log('nomeSetor na pré-visualização:', nomeSetor);
    // HTML do PDF seguindo exatamente o layout da imagem
    const conteudoHTML = `
      <div style="font-family: Arial, sans-serif; padding: 15px 20px 20px 20px; color: #333; font-size: 14px; line-height: 1.4; box-sizing: border-box; margin-top: 5px;" class="no-break">
        <!-- Logo e Cabeçalho -->
        <div style="display: flex; flex-direction: column; align-items: flex-start; margin-bottom: 15px; gap: 6px;">
          <div>
            <img src="${LogoImperial}" alt="Logo" style="height: 60px; object-fit: contain;"/>
          </div>
          <div style="margin-top: 50px;">
            <div style="margin-top: 0; font-size: 12px;">
              <p style="margin: 0 0 3px 0;"><strong>Cliente:</strong> ${(nomeParaCabecalho || '—').toUpperCase()}</p>
              <p style="margin: 0;"><strong>CNPJ:</strong> ${cnpjParaCabecalho || '—'}</p>
            </div>
          </div>
        </div>

        <!-- Barra de Título -->
      <div style="width:100%; background-color:#fed7aa; border:1px solid #d1d5db; padding:3px 0; margin:5px 0 5px 0; box-sizing:border-box; text-align:center;">
          <span style="font-size: 16px; font-weight: bold; color: #000; position: relative; top: -6px;">Relatório de Débitos Acumulados</span>
        </div>

        <!-- Seção/Departamento -->
        <div style="margin: 0 0 8px 0; font-size: 12px; font-weight: bold; color: #333;">
          Financeiro
        </div>

        <!-- Tabela Principal -->
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px;" class="no-break">
          <thead>
            <tr style="background-color: #FEE8CC; border: 1px solid #d1d5db;">
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">n°</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">VENCIMENTO</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">VALOR</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">ATRASO</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">MULTA</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">MORA</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${parcelas.map((parcela, index) => `
              <tr style="border: 1px solid #d1d5db;">
                <td style="padding: 6px; border: 1px solid #d1d5db; font-size: 11px; text-align: center;">${String(index + 1).padStart(2, '0')}</td>
                <td style="padding: 6px; border: 1px solid #d1d5db; font-size: 11px; text-align: center;">${new Date(parcela.dataVencimento).toLocaleDateString("pt-BR")}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px;">${parcela.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px;">${parcela.atraso > 0 ? `${parcela.atraso} dias` : "0 dias"}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px;">${parcela.valorJurosFixo.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px;">${parcela.valorMora.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">${parcela.totalParcela.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- Texto de Confissão -->
        <div style="margin-bottom: 15px; font-size: 10px; text-align: center;">
          <p style="margin: 0;">O DEVEDOR confessa e assume integral responsabilidade pelo pagamento da dívida descrita, o qual foi ajustado pelas partes.</p>
        </div>

        <!-- Seção de Totais (Tabela) -->
        <div style="padding: 0; margin-bottom: 10px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 9px; border: 2px solid #c7c7c7;">
            <tbody>
              <tr style="background-color:#ffe8cc;">
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Data de Cálculo:</strong></td>
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Total Valor:</strong></td>
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Total Multa:</strong></td>
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Total Mora:</strong></td>
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Total á Pagar:</strong></td>
              </tr>
              <tr style="background-color:#ffe8cc;">
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center;">${dataReferencia ? new Date(dataReferencia).toLocaleDateString("pt-BR") : new Date().toLocaleDateString("pt-BR")}</td>
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center;">${totalValorOriginal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center;">${totalMulta.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center;">${totalMora.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center; font-weight:bold;">${saldoDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
              </tr>

              <!-- SALDO DEVEDOR -->
              <tr style="background-color:#ffe8cc;">
                <td colspan="3" style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; font-weight:bold;">SALDO DEVEDOR</td>
                <td style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; width:60px; text-align:left; font-weight:bold;"></td>
                <td style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; text-align:center; font-weight:bold;">${saldoDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace("R$ ","")}</td>
              </tr>

              <!-- DESCONTO JUROS E MULTAS -->
              <tr style="background-color:#ffe8cc;">
                <td colspan="3" style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; font-weight:bold;">DESCONTO JUROS E MULTAS</td>
                <td style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; width:60px; text-align:left; font-weight:bold;"></td>
                <td style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; text-align:center; font-weight:bold;">${totalGeralDescontos.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace("R$ ","")}</td>
              </tr>

              <!-- Linha separadora -->
              <tr style="background-color:#ffe8cc;">
                <td colspan="4" style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px;"></td>
                <td style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px;"></td>
              </tr>

              <!-- SALDO DEVEDOR EM -->
              <tr style="background-color:#ffe8cc; font-weight:bold;">
                <td colspan="3" style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px;">SALDO DEVEDOR EM: ${dataReferencia ? new Date(dataReferencia).toLocaleDateString("pt-BR") : new Date().toLocaleDateString("pt-BR")}</td>
                <td style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px; width:60px; text-align:left;"></td>
                <td style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px; text-align:center;">${ (saldoDevedor - totalGeralDescontos).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace("R$ ","") }</td>
              </tr>
            </tbody>
          </table>
        </div>


        <!-- Observações (estilo conforme imagem) -->
        <div style="margin-top: 24px; margin-bottom: 16px; font-size: 10px; border: 1px solid #d1d5db;">
          <div style="background:#ffffff; padding:6px 8px; border-bottom:1px solid #000; font-weight:bold; text-align: left;">Observações e condições</div>
          <div style="background:#ffe0c2; padding:12px;">
            <p style="margin: 0; text-align: left;">
              Foi dado desconto de juros e multas no valor de ${totalGeralDescontos.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })},
              e parcelado o valor total restante de ${saldoFinalDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              em 10 vezes de ${(saldoFinalDevedor / 10).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}, valores a serem pagos todo dia 19 a partir da competencia 03/2024
            </p>
          </div>
        </div>

        <!-- Rodapé com Assinaturas -->
        <div style="margin-top: 120px; font-size: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <!-- Assinatura Esquerda --> 
            <div style="text-align: center; width: 200px;">
              <div style="border-bottom: 1px solid #333; width: 100%; height: 1px; margin-bottom: 5px;"></div>
              <p style="margin: 0;">${nomeSetor && nomeSetor.trim() ? nomeSetor : 'Financeiro'}</p>
            </div>
            
            <!-- Assinatura Direita -->
            <div style="text-align: center; width: 200px;">
              <div style="border-bottom: 1px solid #333; width: 100%; height: 1px; margin-bottom: 5px;"></div>
              <p style="margin: 0;">${(assinaturaClienteNome || nomeCliente || 'Nome do Cliente')}</p>
              <p style="margin: 0; font-size: 10px;">${(assinaturaClienteCnpj || cnpjCliente || '')}</p>
            </div>
          </div>
        </div>
      </div>
    `;

    // Abrir pré-visualização em nova janela
    const novaJanela = window.open('', '_blank', 'width=800,height=1000,scrollbars=yes,resizable=yes');
    novaJanela.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Pré-visualização do Relatório</title>
          <style>
            body { margin: 0; padding: 20px; background: #f5f5f5; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 20px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
            .buttons { margin-bottom: 20px; text-align: center; }
            .btn { padding: 10px 20px; margin: 0 10px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
            .btn:hover { background: #0056b3; }
            .btn-secondary { background: #6c757d; }
            .btn-secondary:hover { background: #545b62; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="buttons">
              <button class="btn" onclick="window.print()">Imprimir</button>
              <button class="btn btn-secondary" onclick="window.close()">Fechar</button>
            </div>
            ${conteudoHTML}
          </div>
        </body>
      </html>
    `);
    novaJanela.document.close();
  };

  const gerarRelatorio = () => {
    const nomeArquivo = `relatorio-debitos-${(nomeParaCabecalho || 'cliente').replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`;

    // HTML do PDF seguindo exatamente o layout da imagem
    const conteudoHTML = `
      <div style="font-family: Arial, sans-serif; padding: 15px 20px 20px 20px; color: #333; font-size: 14px; line-height: 1.4; box-sizing: border-box; margin-top: 5px;" class="no-break">
        <!-- Logo e Cabeçalho -->
        <div style="display: flex; flex-direction: column; align-items: flex-start; margin-bottom: 15px; gap: 6px;">
          <div>
            <img src="${LogoImperial}" alt="Logo" style="height: 60px; object-fit: contain;"/>
          </div>
          <div style="margin-top: 50px;">
            <div style="margin-top: 0; font-size: 12px;">
              <p style="margin: 0 0 3px 0;"><strong>Cliente:</strong> ${(nomeParaCabecalho || '—').toUpperCase()}</p>
              <p style="margin: 0;"><strong>CNPJ:</strong> ${cnpjParaCabecalho || '—'}</p>
            </div>
          </div>
        </div>

        <!-- Barra de Título -->
      <div style="width:100%; background-color:#fed7aa; border:1px solid #d1d5db; padding:3px 0; margin:5px 0 5px 0; box-sizing:border-box; text-align:center;">
          <span style="font-size: 16px; font-weight: bold; color: #000; position: relative; top: -6px;">Relatório de Débitos Acumulados</span>
        </div>

        <!-- Seção/Departamento -->
        <div style="margin: 0 0 8px 0; font-size: 12px; font-weight: bold; color: #333;">
          Financeiro
        </div>

        <!-- Tabela Principal -->
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px;" class="no-break">
          <thead>
            <tr style="background-color: #FEE8CC; border: 1px solid #d1d5db;">
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">n°</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">VENCIMENTO</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">VALOR</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">ATRASO</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">MULTA</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">MORA</th>
              <th style="padding: 8px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${parcelas.map((parcela, index) => `
              <tr style="border: 1px solid #d1d5db;">
                <td style="padding: 6px; border: 1px solid #d1d5db; font-size: 11px; text-align: center;">${String(index + 1).padStart(2, '0')}</td>
                <td style="padding: 6px; border: 1px solid #d1d5db; font-size: 11px; text-align: center;">${new Date(parcela.dataVencimento).toLocaleDateString("pt-BR")}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px;">${parcela.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px;">${parcela.atraso > 0 ? `${parcela.atraso} dias` : "0 dias"}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px;">${parcela.valorJurosFixo.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px;">${parcela.valorMora.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="padding: 6px; text-align: center; border: 1px solid #d1d5db; font-size: 11px; font-weight: bold;">${parcela.totalParcela.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- Texto de Confissão -->
        <div style="margin-bottom: 15px; font-size: 10px; text-align: center;">
          <p style="margin: 0;">O DEVEDOR confessa e assume integral responsabilidade pelo pagamento da dívida descrita, o qual foi ajustado pelas partes.</p>
        </div>

        <!-- Seção de Totais (Tabela) -->
        <div style="padding: 0; margin-bottom: 10px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 9px; border: 2px solid #c7c7c7;">
            <tbody>
              <tr style="background-color:#ffe8cc;">
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Data de Cálculo:</strong></td>
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Total Valor:</strong></td>
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Total Multa:</strong></td>
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Total Mora:</strong></td>
                <td style="border:1px solid #c7c7c7; padding: 6px; text-align:center;"><strong>Total á Pagar:</strong></td>
              </tr>
              <tr style="background-color:#ffe8cc;">
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center;">${dataReferencia ? new Date(dataReferencia).toLocaleDateString("pt-BR") : new Date().toLocaleDateString("pt-BR")}</td>
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center;">${totalValorOriginal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center;">${totalMulta.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center;">${totalMora.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td style="border:1px solid #c7c7c7; padding:6px; text-align:center; font-weight:bold;">${saldoDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
              </tr>

              <!-- SALDO DEVEDOR -->
              <tr style="background-color:#ffe8cc;">
                <td colspan="3" style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; font-weight:bold;">SALDO DEVEDOR</td>
                <td style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; width:60px; text-align:left; font-weight:bold;"></td>
                <td style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; text-align:center; font-weight:bold;">${saldoDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace("R$ ","")}</td>
              </tr>

              <!-- DESCONTO JUROS E MULTAS -->
              <tr style="background-color:#ffe8cc;">
                <td colspan="3" style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; font-weight:bold;">DESCONTO JUROS E MULTAS</td>
                <td style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; width:60px; text-align:left; font-weight:bold;"></td>
                <td style="border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; padding:6px; text-align:center; font-weight:bold;">${totalGeralDescontos.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace("R$ ","")}</td>
              </tr>

              <!-- Linha separadora -->
              <tr style="background-color:#ffe8cc;">
                <td colspan="4" style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px;"></td>
                <td style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px;"></td>
              </tr>

              <!-- SALDO DEVEDOR EM -->
              <tr style="background-color:#ffe8cc; font-weight:bold;">
                <td colspan="3" style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px;">SALDO DEVEDOR EM: ${dataReferencia ? new Date(dataReferencia).toLocaleDateString("pt-BR") : new Date().toLocaleDateString("pt-BR")}</td>
                <td style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px; width:60px; text-align:left;"></td>
                <td style="border-top:1px solid #c7c7c7; border-bottom:1px solid #c7c7c7; padding:6px; text-align:center;">${ (saldoDevedor - totalGeralDescontos).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace("R$ ","") }</td>
              </tr>
            </tbody>
          </table>
        </div>


        <!-- Observações (estilo conforme imagem) -->
        <div style="margin-top: 24px; margin-bottom: 16px; font-size: 10px; border: 1px solid #d1d5db;">
          <div style="background:#ffffff; padding:6px 8px; border-bottom:1px solid #000; font-weight:bold; text-align: left;">Observações e condições</div>
          <div style="background:#ffe0c2; padding:12px;">
            <p style="margin: 0; text-align: left;">
              Foi dado desconto de juros e multas no valor de ${totalGeralDescontos.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })},
              e parcelado o valor total restante de ${saldoFinalDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              em 10 vezes de ${(saldoFinalDevedor / 10).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}, valores a serem pagos todo dia 19 a partir da competencia 03/2024
            </p>
          </div>
        </div>

        <!-- Rodapé com Assinaturas -->
        <div style="margin-top: 120px; font-size: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <!-- Assinatura Esquerda --> 
            <div style="text-align: center; width: 200px;">
              <div style="border-bottom: 1px solid #333; width: 100%; height: 1px; margin-bottom: 5px;"></div>
              <p style="margin: 0;">${nomeSetor && nomeSetor.trim() ? nomeSetor : 'Financeiro'}</p>
            </div>
            
            <!-- Assinatura Direita -->
            <div style="text-align: center; width: 200px;">
              <div style="border-bottom: 1px solid #333; width: 100%; height: 1px; margin-bottom: 5px;"></div>
              <p style="margin: 0;">${(assinaturaClienteNome || nomeCliente || 'Nome do Cliente')}</p>
              <p style="margin: 0; font-size: 10px;">${(assinaturaClienteCnpj || cnpjCliente || '')}</p>
            </div>
          </div>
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
      {/* Botões de Ação */}
      <div className="flex justify-end gap-3">
        <Button 
          onClick={preVisualizarRelatorio}
          variant="outline"
          className="flex items-center gap-2"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Pré-visualizar
        </Button>
        <Button 
          onClick={gerarRelatorio}
          className="flex items-center gap-2 bg-gradient-primary hover:opacity-90"
        >
          <Download className="h-4 w-4" />
          Gerar Relatório PDF
        </Button>
      </div>
      
      <div className="w-full max-w-5xl mx-auto bg-white p-6 mb-6 mt-5">
        {/* Logo e Cabeçalho */}
        <div className="flex flex-col items-start gap-1 mb-1">
          <div className="">
            <img src={LogoImperial} alt="Logo" className="h-16 object-contain" />
          </div>
          <div className="mt-12">
          <div className="mt-0 text-base">
            <p className="m-0 mb-2"><strong>Cliente:</strong> {(nomeParaCabecalho || '—').toUpperCase()}</p>
            <p className="m-0"><strong>CNPJ:</strong> {cnpjParaCabecalho || '—'}</p>
            </div>
          </div>
         </div>

        {/* Barra de Título */}
        <div className="bg-orange-200 border border-gray-300 py-1 text-center mb-2 mt-1 flex items-center justify-center">
          <span className="text-lg font-bold text-black relative -top-1.5">Relatório de Débitos Acumulados</span>
        </div>

        {/* Seção/Departamento */}
        <div className="mb-2 text-base font-bold text-gray-800">
          Financeiro
        </div>

        {/* Tabela Principal */}
        <div className="overflow-x-auto mb-6">
          <table className="w-full border-collapse text-base">
            <thead>
              <tr className="bg-[#FEE8CC]">
                <th className="border border-gray-400 px-3 py-3 text-center font-bold text-sm">n°</th>
                <th className="border border-gray-400 px-3 py-3 text-center font-bold text-sm">VENCIMENTO</th>
                <th className="border border-gray-400 px-3 py-3 text-center font-bold text-sm">VALOR</th>
                <th className="border border-gray-400 px-3 py-3 text-center font-bold text-sm">ATRASO</th>
                <th className="border border-gray-400 px-3 py-3 text-center font-bold text-sm">MULTA</th>
                <th className="border border-gray-400 px-3 py-3 text-center font-bold text-sm">MORA</th>
                <th className="border border-gray-400 px-3 py-3 text-center font-bold text-sm">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {parcelas.map((parcela, index) => (
                <tr key={index} className="border border-gray-400">
                  <td className="border border-gray-400 px-3 py-2 text-center text-sm">
                    {String(index + 1).padStart(2, '0')}
                  </td>
                  <td className="border border-gray-400 px-3 py-2 text-center text-sm">
                    {new Date(parcela.dataVencimento).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="border border-gray-400 px-3 py-2 text-center text-sm">
                    {formatarMoeda(parcela.valor)}
                  </td>
                  <td className="border border-gray-400 px-3 py-2 text-center text-sm">
                    {parcela.atraso > 0 ? `${parcela.atraso} dias` : '0 dias'}
                  </td>
                  <td className="border border-gray-400 px-3 py-2 text-center text-sm">
                    {formatarMoeda(parcela.valorJurosFixo)}
                  </td>
                  <td className="border border-gray-400 px-3 py-2 text-center text-sm">
                    {formatarMoeda(parcela.valorMora)}
                  </td>
                  <td className="border border-gray-400 px-3 py-2 text-center text-sm font-bold">
                    {formatarMoeda(parcela.totalParcela)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Texto de Confissão */}
        <div className="mb-4 text-sm text-center">
          <p>O DEVEDOR confessa e assume integral responsabilidade pelo pagamento da dívida descrita, o qual foi ajustado pelas partes.</p>
        </div>

        {/* Seção de Totais (Tabela) */}
<div className="mb-3">
  <table className="w-full border-2 border-gray-400 text-xs border-collapse">
    <thead>
      <tr className="bg-orange-200">
        <th className="border border-gray-400 px-1 py-1 text-center">Data de Cálculo:</th>
        <th className="border border-gray-400 px-1 py-1 text-center">Total Valor:</th>
        <th className="border border-gray-400 px-1 py-1 text-center">Total Multa:</th>
        <th className="border border-gray-400 px-1 py-1 text-center">Total Mora:</th>
        <th className="border border-gray-400 px-1 py-1 text-center">Total á Pagar:</th>
      </tr>
    </thead>
    <tbody>
      <tr className="bg-orange-200">
        <td className="border border-gray-400 px-1 py-1 text-center">
          {dataReferencia ? new Date(dataReferencia).toLocaleDateString('pt-BR') : new Date().toLocaleDateString('pt-BR')}
        </td>
        <td className="border border-gray-400 px-1 py-1 text-center">{formatarMoeda(totalValorOriginal)}</td>
        <td className="border border-gray-400 px-1 py-1 text-center">{formatarMoeda(totalMulta)}</td>
        <td className="border border-gray-400 px-1 py-1 text-center">{formatarMoeda(totalMora)}</td>
        <td className="border border-gray-400 px-1 py-1 text-center font-bold">{formatarMoeda(saldoDevedor)}</td>
      </tr>

      {/* SALDO DEVEDOR */}
      <tr className="bg-orange-200">
        <td className="border-t border-b border-gray-400 px-1 py-1 font-bold" colSpan={3}>SALDO DEVEDOR</td>
        <td className="border-t border-b border-gray-400 px-1 py-1 font-bold w-16">R$</td>
        <td className="border-t border-b border-gray-400 px-1 py-1 text-center font-bold">
          {formatarMoeda(saldoDevedor).replace('R$ ','')}
        </td>
      </tr>

      {/* DESCONTO JUROS E MULTAS */}
      <tr className="bg-orange-200">
        <td className="border-t border-b border-gray-400 px-1 py-1 font-bold" colSpan={3}>DESCONTO JUROS E MULTAS</td>
        <td className="border-t border-b border-gray-400 px-1 py-1 font-bold w-16">R$</td>
        <td className="border-t border-b border-gray-400 px-1 py-1 text-center font-bold">
          {formatarMoeda(totalGeralDescontos).replace('R$ ','')}
        </td>
      </tr>

      {/* Linha separadora vazia */}
      <tr className="bg-orange-200">
        <td className="border-t border-b border-gray-400 py-2" colSpan={5}></td>
      </tr>

      {/* SALDO DEVEDOR EM */}
      <tr className="bg-orange-200 font-bold">
        <td className="border-t border-b border-gray-400 px-1 py-1" colSpan={3}>
          SALDO DEVEDOR EM: {dataReferencia ? new Date(dataReferencia).toLocaleDateString('pt-BR') : new Date().toLocaleDateString('pt-BR')}
        </td>
        <td className="border-t border-b border-gray-400 px-1 py-1 w-16">R$</td>
        <td className="border-t border-b border-gray-400 px-1 py-1 text-center">
          {formatarMoeda(saldoDevedor - totalGeralDescontos).replace('R$ ','')}
        </td>
      </tr>
    </tbody>
  </table>
</div>
        {/* Resumos abaixo substituídos pela tabela acima */}

        {/* Observações (estilo conforme imagem) */}
        <div className="mt-8 mb-5 text-xs border border-black">
          <div className="bg-white border-b border-black font-bold px-2 py-1">Observações e condições</div>
          <div className="bg-[#ffe0c2] px-3 py-2">
            <p className="m-0 text-left">
              Foi dado desconto de juros e multas no valor de {formatarMoeda(totalGeralDescontos)}, e parcelado o valor total restante de {formatarMoeda(saldoFinalDevedor)} em 10 vezes de {formatarMoeda(saldoFinalDevedor / 10)}, valores a serem pagos todo dia 19 a partir da competencia 03/2024
            </p>
          </div>
        </div>

        {/* Rodapé com Assinaturas */}
        <div className="mt-28 text-sm">
          <div className="flex justify-between items-start">
            {/* Assinatura Esquerda */}
            <div className="text-center w-48">
              <div className="border-b border-gray-400 w-full h-px mb-2"></div>
              <p className="m-0">Financeiro</p>
            </div>
            
            {/* Assinatura Direita */}
            <div className="text-center w-48">
              <div className="border-b border-gray-400 w-full h-px mb-2"></div>
              <p className="m-0">{assinaturaClienteNome || nomeCliente || 'Nome do Cliente'}</p>
              <p className="m-0 text-xs">{assinaturaClienteCnpj || cnpjCliente || ''}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
