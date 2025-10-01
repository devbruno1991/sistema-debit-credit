import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export interface Desconto {
  id: string;
  data: string;
  valor: number;
  tipo: string;
  descricao?: string;
}

interface GerenciadorDescontosProps {
  descontos: Desconto[];
  onChange: (descontos: Desconto[]) => void;
}

export const GerenciadorDescontos: React.FC<GerenciadorDescontosProps> = ({
  descontos,
  onChange
}) => {
  const { toast } = useToast();
  const [novoDesconto, setNovoDesconto] = useState({
    data: new Date().toISOString().split('T')[0],
    valor: 0,
    tipo: '',
    descricao: ''
  });

  const adicionarDesconto = () => {
    if (novoDesconto.valor <= 0) {
      toast({
        title: "Erro",
        description: "Por favor, insira um valor maior que zero.",
        variant: "destructive",
      });
      return;
    }

    if (!novoDesconto.tipo.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, informe o tipo de desconto.",
        variant: "destructive",
      });
      return;
    }

    const desconto: Desconto = {
      id: Date.now().toString(),
      data: novoDesconto.data,
      valor: novoDesconto.valor,
      tipo: novoDesconto.tipo,
      descricao: novoDesconto.descricao
    };

    onChange([...descontos, desconto]);
    setNovoDesconto({
      data: new Date().toISOString().split('T')[0],
      valor: 0,
      tipo: '',
      descricao: ''
    });

    toast({
      title: "Desconto adicionado!",
      description: `${desconto.tipo} de ${formatarMoeda(desconto.valor)} foi adicionado.`,
    });
  };

  const removerDesconto = (id: string) => {
    const descontoRemovido = descontos.find(d => d.id === id);
    onChange(descontos.filter(d => d.id !== id));
    
    if (descontoRemovido) {
      toast({
        title: "Desconto removido!",
        description: `${descontoRemovido.tipo} de ${formatarMoeda(descontoRemovido.valor)} foi removido.`,
      });
    }
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  const tiposDescontos = [...new Set(descontos.map(d => d.tipo))];
  const totalPorTipo = tiposDescontos.map(tipo => ({
    tipo,
    total: descontos.filter(d => d.tipo === tipo).reduce((sum, d) => sum + d.valor, 0)
  }));

  return (
    <Card className="mb-6 shadow-card">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Gerenciar Descontos
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Aba Adicionar Desconto */}
        <div className="mb-6 p-6 bg-gradient-to-r from-primary/5 to-secondary/5 border border-primary/20 rounded-lg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              <h3 className="text-xl font-semibold text-primary">Adicionar Novo Desconto</h3>
            </div>
            <div className="text-sm text-muted-foreground">
              {descontos.length > 0 && `${descontos.length} desconto(s) já adicionado(s)`}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="data" className="text-sm font-medium text-foreground">
                Data do Desconto
              </Label>
              <Input
                id="data"
                type="date"
                value={novoDesconto.data}
                onChange={(e) => setNovoDesconto({...novoDesconto, data: e.target.value})}
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="valor" className="text-sm font-medium text-foreground">
                Valor do Desconto (R$)
              </Label>
              <Input
                id="valor"
                type="number"
                step="0.01"
                min="0"
                value={novoDesconto.valor || ''}
                onChange={(e) => setNovoDesconto({...novoDesconto, valor: parseFloat(e.target.value) || 0})}
                placeholder="Digite o valor..."
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="tipo" className="text-sm font-medium text-foreground">
                Tipo de Desconto
              </Label>
              <Input
                id="tipo"
                value={novoDesconto.tipo}
                onChange={(e) => setNovoDesconto({...novoDesconto, tipo: e.target.value})}
                placeholder="Ex: DESCONTO DE NOTA, DESCONTO DE MORA E MULTA..."
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="descricao" className="text-sm font-medium text-foreground">
                Descrição (Opcional)
              </Label>
              <Input
                id="descricao"
                value={novoDesconto.descricao}
                onChange={(e) => setNovoDesconto({...novoDesconto, descricao: e.target.value})}
                placeholder="Ex: Nota fiscal 123..."
                className="w-full"
              />
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <Button 
              onClick={adicionarDesconto} 
              className="w-full sm:w-auto px-8 py-2 bg-gradient-primary hover:opacity-90 transition-all"
              disabled={novoDesconto.valor <= 0 || !novoDesconto.tipo.trim()}
            >
              <Plus className="w-4 h-4 mr-2" />
              {descontos.length === 0 ? 'Adicionar Primeiro Desconto' : 'Adicionar Mais um Desconto'}
            </Button>
            
            {novoDesconto.valor > 0 && (
              <div className="text-sm text-muted-foreground">
                Valor a ser descontado: <span className="font-semibold text-primary">{formatarMoeda(novoDesconto.valor)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Lista de descontos */}
        {descontos.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">Descontos Cadastrados</h3>
              <span className="text-sm text-muted-foreground">
                {descontos.length} desconto(s)
              </span>
            </div>
            
            <div className="space-y-3">
              {descontos.map((desconto) => (
                <div key={desconto.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">Data:</span>
                        <span className="font-medium">
                          {new Date(desconto.data).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">Valor:</span>
                        <span className="font-bold text-lg text-green-600">
                          {formatarMoeda(desconto.valor)}
                        </span>
                      </div>
                      
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                        {desconto.tipo}
                      </span>
                      
                      {desconto.descricao && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">Obs:</span>
                          <span className="text-sm text-gray-700 italic">
                            {desconto.descricao}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => removerDesconto(desconto.id)}
                    className="ml-4 flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remover
                  </Button>
                </div>
              ))}
            </div>

            {/* Resumo dos descontos */}
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-semibold mb-2">Resumo dos Descontos:</h4>
              <div className="space-y-2 text-sm">
                {totalPorTipo.map(({ tipo, total }) => (
                  <div key={tipo} className="flex justify-between">
                    <span className="font-medium">Total {tipo}:</span>
                    <span className="font-bold text-green-600">
                      {formatarMoeda(total)}
                    </span>
                  </div>
                ))}
                {totalPorTipo.length > 0 && (
                  <div className="pt-2 border-t border-green-300 flex justify-between">
                    <span className="font-bold">Total Geral de Descontos:</span>
                    <span className="font-bold text-green-600">
                      {formatarMoeda(totalPorTipo.reduce((sum, item) => sum + item.total, 0))}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};