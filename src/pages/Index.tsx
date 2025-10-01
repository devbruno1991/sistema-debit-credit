import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, Code } from 'lucide-react';
import CalculadoraDebitos from '@/components/CalculadoraDebitos';
import { LogicaCalculo } from '@/components/LogicaCalculo';

const Index = () => {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto p-6">
        <Tabs defaultValue="calculadora" className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-14 mb-8">
            <TabsTrigger value="calculadora" className="flex items-center gap-3 text-lg font-medium">
              <Calculator className="h-6 w-6" />
              Calculadora de Débitos
            </TabsTrigger>
            <TabsTrigger value="logica" className="flex items-center gap-3 text-lg font-medium">
              <Code className="h-6 w-6" />
              Lógica de Cálculo
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="calculadora" className="mt-0">
            <CalculadoraDebitos />
          </TabsContent>
          
          <TabsContent value="logica" className="mt-0">
            <LogicaCalculo />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
