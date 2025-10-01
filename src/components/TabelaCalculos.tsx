import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calculator } from 'lucide-react';
import { ParcelaCalculada } from './CalculadoraDebitos';

interface TabelaCalculosProps {
  parcelas: ParcelaCalculada[];
  formatarMoeda: (valor: number) => string;
}

export const TabelaCalculos: React.FC<TabelaCalculosProps> = ({ 
  parcelas, 
  formatarMoeda 
}) => {
  return (
    <Card className="shadow-elevated">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Detalhamento dos Cálculos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-border">
                <th className="text-left py-3 px-2 font-semibold text-sm">N°</th>
                <th className="text-left py-3 px-2 font-semibold text-sm">VENCIMENTO</th>
                <th className="text-right py-3 px-2 font-semibold text-sm">VALOR</th>
                <th className="text-center py-3 px-2 font-semibold text-sm">ATRASO</th>
                <th className="text-center py-3 px-2 font-semibold text-sm">% JUROS</th>
                <th className="text-right py-3 px-2 font-semibold text-sm">VALOR JUROS</th>
                <th className="text-center py-3 px-2 font-semibold text-sm">% MORA</th>
                <th className="text-right py-3 px-2 font-semibold text-sm">VALOR MORA</th>
                <th className="text-right py-3 px-2 font-semibold text-sm bg-primary/10">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {parcelas.map((parcela, index) => (
                <tr 
                  key={index}
                  className="border-b border-border hover:bg-muted/30 transition-colors"
                >
                  <td className="py-3 px-2 font-medium">{parcela.numero}</td>
                  <td className="py-3 px-2">
                    {new Date(parcela.dataVencimento).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="py-3 px-2 text-right font-medium">
                    {formatarMoeda(parcela.valor)}
                  </td>
                  <td className="py-3 px-2 text-center">
                    {parcela.atraso > 0 ? (
                      <Badge variant={parcela.atraso > 30 ? "destructive" : "warning"}>
                        {parcela.atraso} dias
                      </Badge>
                    ) : (
                      <Badge variant="outline">Em dia</Badge>
                    )}
                  </td>
                  <td className="py-3 px-2 text-center">
                    {parcela.percentualJuros > 0 ? `${parcela.percentualJuros}%` : '-'}
                  </td>
                  <td className="py-3 px-2 text-right text-destructive font-medium">
                    {parcela.valorJurosFixo > 0 ? formatarMoeda(parcela.valorJurosFixo) : '-'}
                  </td>
                  <td className="py-3 px-2 text-center">
                    {parcela.percentualMora > 0 ? `${parcela.percentualMora}%` : '-'}
                  </td>
                  <td className="py-3 px-2 text-right text-warning font-medium">
                    {parcela.valorMora > 0 ? formatarMoeda(parcela.valorMora) : '-'}
                  </td>
                  <td className="py-3 px-2 text-right font-bold text-primary bg-primary/5">
                    {formatarMoeda(parcela.totalParcela)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Notas Explicativas */}
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h4 className="font-medium mb-2 text-sm">Critérios de Cálculo:</h4>
          <div className="text-xs text-muted-foreground space-y-1">
            <p>• <strong>Juros Fixo:</strong> Percentual aplicado uma única vez, independente dos dias de atraso</p>
            <p>• <strong>Mora Diária:</strong> Percentual por dia multiplicado pelos dias de atraso</p>
            <p>• <strong>Cálculo do modelo:</strong> valor_principal + valor_juros_fixo + valor_mora</p>
            <p>• <strong>Parcelas em dia:</strong> Não incidem juros nem mora</p>
            <p>• <strong>Parâmetros:</strong> Configuráveis na aba "Lógica de Cálculo"</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};