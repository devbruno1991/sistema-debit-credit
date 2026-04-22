import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Building, FileText } from 'lucide-react';

export interface DadosEmpresa {
  nomeEmpresa: string;
  cnpjEmpresa: string;
  logo?: string;
  nomeSetor?: string;
}

interface ConfiguracaoEmpresaProps {
  dados: DadosEmpresa;
  onChange: (dados: DadosEmpresa) => void;
}

export const ConfiguracaoEmpresa: React.FC<ConfiguracaoEmpresaProps> = ({
  dados,
  onChange
}) => {
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64String = e.target?.result as string;
        setLogoPreview(base64String);
        onChange({ ...dados, logo: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Card className="shadow-card mb-6">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <Building className="h-5 w-5" />
          Dados da Contabilidade
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nomeEmpresa">Nome da Empresa</Label>
              <Input
                id="nomeEmpresa"
                value={dados.nomeEmpresa}
                onChange={(e) => onChange({ ...dados, nomeEmpresa: e.target.value })}
                placeholder="Digite o nome da contabilidade"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="cnpjEmpresa">CNPJ da Empresa</Label>
              <Input
                id="cnpjEmpresa"
                value={dados.cnpjEmpresa}
                onChange={(e) => onChange({ ...dados, cnpjEmpresa: e.target.value })}
                placeholder="00.000.000/0001-00"
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Logo da Contabilidade</Label>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  className="relative overflow-hidden"
                  asChild
                >
                  <label htmlFor="logo-upload" className="cursor-pointer flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Carregar Logo
                    <input
                      id="logo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </label>
                </Button>
                
                {(logoPreview || dados.logo) && (
                  <div className="w-16 h-16 border rounded-lg overflow-hidden bg-muted">
                    <img
                      src={logoPreview || dados.logo}
                      alt="Logo preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};