'use client';

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Home, 
  Building2, 
  Info, 
  ArrowRight, 
  DollarSign, 
  Percent, 
  Clock, 
  ShieldAlert,
  Download,
  Share2
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Types
interface InvestmentStats {
  year: number;
  realEstateValue: number;
  fiiValue: number;
  realEstateIncome: number;
  fiiIncome: number;
  accumulatedRealEstate: number;
  accumulatedFii: number;
  realEstateNetAsset: number;
  fiiNetAsset: number;
}

export default function SimuladorInvestimento() {
  // Inputs
  const [initialAmount, setInitialAmount] = React.useState<number>(500000);
  const [years, setYears] = React.useState<number>(10);
  
  // Real Estate params
  const [realEstateAppreciation, setRealEstateAppreciation] = React.useState<number>(5.5);
  const [realEstateYield, setRealEstateYield] = React.useState<number>(0.4); // monthly
  const [realEstateTaxRate, setRealEstateTaxRate] = React.useState<number>(15); // IR on rent
  const [maintenanceRate, setMaintenanceRate] = React.useState<number>(0.5); // yearly %
  const [propertyTaxRate, setPropertyTaxRate] = React.useState<number>(0.6); // IPTU %
  const [purchaseCostsRate, setPurchaseCostsRate] = React.useState<number>(5.0); // ITBI + Notary
  const [sellingCommissionRate, setSellingCommissionRate] = React.useState<number>(6.0); // Corretagem
  const [reCapitalGainsTax, setReCapitalGainsTax] = React.useState<number>(15.0); // IR sobre lucro
  
  // FII params
  const [fiiAppreciation, setFiiAppreciation] = React.useState<number>(4.0);
  const [fiiYield, setFiiYield] = React.useState<number>(0.8); // monthly
  const [fiiManagementFee, setFiiManagementFee] = React.useState<number>(1.0); // % a.a.
  const [fiiCapitalGainsTax, setFiiCapitalGainsTax] = React.useState<number>(20.0); // Fixed IR on profit
  
  // Calculation
  const stats = React.useMemo(() => {
    const data: InvestmentStats[] = [];
    
    // Initial State - Deduct purchase fees for RE
    const reNetAssetValue = initialAmount / (1 + purchaseCostsRate / 100);
    const fiiNetAssetValue = initialAmount; 

    let currentREValue = reNetAssetValue;
    let currentFIIValue = fiiNetAssetValue;
    let accREIncome = 0;
    let accFIIIncome = 0;

    for (let i = 0; i <= years; i++) {
        const monthlyREIncome = (currentREValue * (realEstateYield / 100)) * (1 - realEstateTaxRate / 100);
        const monthlyREMaintenance = (currentREValue * (maintenanceRate / 100)) / 12;
        const monthlyIPTU = (currentREValue * (propertyTaxRate / 100)) / 12;
        const netMonthlyREIncome = monthlyREIncome - monthlyREMaintenance - monthlyIPTU;
        
        const monthlyFIIIncome = (currentFIIValue * (fiiYield / 100)) - (currentFIIValue * (fiiManagementFee / 1200));

        let liquidREValue = currentREValue;
        let liquidFIIValue = currentFIIValue;

        if (i === years) {
            const commission = currentREValue * (sellingCommissionRate / 100);
            const profitRE = (currentREValue - commission) - reNetAssetValue;
            const taxRE = profitRE > 0 ? profitRE * (reCapitalGainsTax / 100) : 0;
            liquidREValue = currentREValue - commission - taxRE;

            const profitFII = currentFIIValue - fiiNetAssetValue;
            const taxFII = profitFII > 0 ? profitFII * (fiiCapitalGainsTax / 100) : 0;
            liquidFIIValue = currentFIIValue - taxFII;
        }

        data.push({
            year: i,
            realEstateValue: Math.round(currentREValue),
            fiiValue: Math.round(currentFIIValue),
            realEstateIncome: Math.round(netMonthlyREIncome),
            fiiIncome: Math.round(monthlyFIIIncome),
            accumulatedRealEstate: Math.round(liquidREValue + accREIncome),
            accumulatedFii: Math.round(liquidFIIValue + accFIIIncome),
            realEstateNetAsset: Math.round(liquidREValue),
            fiiNetAsset: Math.round(liquidFIIValue)
        });

        if (i < years) {
            const oldRE = currentREValue;
            const oldFII = currentFIIValue;
            currentREValue *= (1 + realEstateAppreciation / 100);
            currentFIIValue *= (1 + fiiAppreciation / 100);
            
            const avgREValue = (oldRE + currentREValue) / 2;
            const avgFIIValue = (oldFII + currentFIIValue) / 2;
            
            accREIncome += ((avgREValue * (realEstateYield / 100) * (1 - realEstateTaxRate / 100)) - (avgREValue * (maintenanceRate + propertyTaxRate) / 100)) * 12;
            accFIIIncome += ((avgFIIValue * (fiiYield / 100)) - (avgFIIValue * (fiiManagementFee / 1200))) * 12;
        }
    }
    return data;
  }, [initialAmount, years, realEstateAppreciation, realEstateYield, realEstateTaxRate, maintenanceRate, propertyTaxRate, purchaseCostsRate, sellingCommissionRate, reCapitalGainsTax, fiiAppreciation, fiiYield, fiiManagementFee, fiiCapitalGainsTax]);

  const lastYear = stats[stats.length - 1];
  const betterOption = lastYear.accumulatedFii > lastYear.accumulatedRealEstate ? 'FIIs' : 'Imóveis';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] pb-20 font-sans">
      {/* Header */}
      <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center px-8 justify-between sticky top-0 z-50">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Financial Calc: Real Estate vs FIIs</h1>
        </div>
        <div className="text-sm text-[#64748B]">
          Projeção: <strong className="text-[#1E293B]">{years} Anos</strong>
        </div>
      </header>

      {/* Main Content - Grid Layout */}
      <main className="max-w-[1400px] mx-auto p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-8 items-start">
          
          {/* Sidebar Area */}
          <aside className="space-y-6">
            <section className="bg-white p-6 rounded-[24px] border border-[#E2E8F0] flex flex-col gap-6">
              <h2 className="text-base font-semibold">Parâmetros</h2>
              
              <div className="space-y-6">
                <InputGroup 
                  label="Capital Total" 
                  value={initialAmount} 
                  onChange={setInitialAmount} 
                  step={10000}
                  prefix="R$ "
                />
                <InputGroup 
                  label="Prazo (Anos)" 
                  value={years} 
                  onChange={setYears} 
                  step={1}
                  suffix=" anos"
                />
              </div>
            </section>

            {/* Imóvel Físico Settings */}
            <section className="bg-white p-6 rounded-[24px] border border-[#E2E8F0] flex flex-col gap-5">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Home className="w-4 h-4 text-[#2563EB]" />
                Taxas Imóvel Físico
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <InputGroup label="Valorização (a.a)" value={realEstateAppreciation} onChange={setRealEstateAppreciation} suffix="%" />
                <InputGroup label="Aluguel Mensal (%)" value={realEstateYield} onChange={setRealEstateYield} suffix="%" />
                <div className="grid grid-cols-2 gap-4">
                    <InputGroup label="IR Aluguel" value={realEstateTaxRate} onChange={setRealEstateTaxRate} suffix="%" />
                    <InputGroup label="Manutenção" value={maintenanceRate} onChange={setMaintenanceRate} suffix="%" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <InputGroup label="IPTU" value={propertyTaxRate} onChange={setPropertyTaxRate} suffix="%" />
                    <InputGroup label="Taxas Compra" value={purchaseCostsRate} onChange={setPurchaseCostsRate} suffix="%" />
                </div>
              </div>
            </section>

            {/* FII Settings */}
            <section className="bg-white p-6 rounded-[24px] border border-[#E2E8F0] flex flex-col gap-5">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#2563EB]" />
                Taxas FIIs
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <InputGroup label="Valorização (a.a)" value={fiiAppreciation} onChange={setFiiAppreciation} suffix="%" />
                <InputGroup label="Dividend Yield (a.m)" value={fiiYield} onChange={setFiiYield} suffix="%" />
                <div className="grid grid-cols-2 gap-4">
                    <InputGroup label="Taxa Adm." value={fiiManagementFee} onChange={setFiiManagementFee} suffix="%" />
                    <InputGroup label="IR Lucro" value={fiiCapitalGainsTax} onChange={setFiiCapitalGainsTax} suffix="%" />
                </div>
              </div>
            </section>

            <button className="w-full py-3.5 bg-[#1E293B] text-white rounded-[12px] font-semibold text-sm hover:bg-slate-800 transition-colors">
              Gerar Novo Cenário
            </button>
          </aside>

          {/* Dashboard Area */}
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-[24px] border border-[#E2E8F0] shadow-sm">
                    <p className="text-[0.7rem] font-bold text-[#64748B] uppercase tracking-[0.05em] mb-1">Resultado Líquido</p>
                    <h3 className={cn("text-xl font-bold", betterOption === 'FIIs' ? 'text-blue-600' : 'text-emerald-600')}>
                        Vantagem {betterOption}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">+R$ {Math.abs(lastYear.accumulatedFii - lastYear.accumulatedRealEstate).toLocaleString('pt-BR')}</p>
                </div>
                
                <div className="bg-white p-5 rounded-[24px] border border-[#E2E8F0] shadow-sm">
                    <p className="text-[0.7rem] font-bold text-[#64748B] uppercase tracking-[0.05em] mb-1">Renda Mensal Líquida</p>
                    <div className="space-y-1">
                        <div className="flex justify-between items-center text-sm font-bold">
                            <span>FII:</span>
                            <span className="text-blue-600">R$ {lastYear.fiiIncome.toLocaleString('pt-BR')}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-medium text-slate-400">
                            <span>Imóvel:</span>
                            <span>R$ {lastYear.realEstateIncome.toLocaleString('pt-BR')}</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-[24px] border border-[#E2E8F0] shadow-sm">
                    <p className="text-[0.7rem] font-bold text-[#64748B] uppercase tracking-[0.05em] mb-1">Patrimônio Líquido Final</p>
                    <div className="space-y-1">
                        <div className="flex justify-between items-center text-sm font-bold">
                            <span>FII:</span>
                            <span>R$ {lastYear.accumulatedFii.toLocaleString('pt-BR')}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-medium text-slate-400">
                            <span>Imóvel:</span>
                            <span>R$ {lastYear.accumulatedRealEstate.toLocaleString('pt-BR')}</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-[24px] border border-[#E2E8F0] shadow-sm">
                    <p className="text-[0.7rem] font-bold text-[#64748B] uppercase tracking-[0.05em] mb-1">Anualizado (CAGR Est.)</p>
                    <h3 className="text-xl font-bold">
                        {((Math.pow(lastYear.accumulatedFii/initialAmount, 1/years) - 1) * 100).toFixed(1)}% <span className="text-[0.6rem] text-slate-400">FII</span>
                    </h3>
                    <p className="text-[0.7rem] text-slate-400 font-medium">Imóvel: {((Math.pow(lastYear.accumulatedRealEstate/initialAmount, 1/years) - 1) * 100).toFixed(1)}%</p>
                </div>
            </div>

            {/* Evolution Chart */}
            <div className="bg-white p-6 md:p-8 rounded-[24px] border border-[#E2E8F0]">
               <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 gap-4">
                  <div>
                    <h3 className="text-lg font-semibold">Acúmulo de Valor Líquido</h3>
                    <p className="text-sm text-slate-500 italic">Descontando IR s/ Ganhos, Comissões e Custos Mensais</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2 text-[0.75rem] font-medium text-[#64748B]">
                        <span className="w-2.5 h-2.5 rounded bg-[#2563EB]"></span>
                        Imóvel Físico
                    </div>
                    <div className="flex items-center gap-2 text-[0.75rem] font-medium text-[#64748B]">
                        <span className="w-2.5 h-2.5 rounded border border-[#2563EB] bg-[#DBEAFE]"></span>
                        FIIs
                    </div>
                  </div>
               </div>

               <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats} margin={{ top: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis 
                            dataKey="year" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fontSize: 11, fill: '#64748B' }}
                        />
                        <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tickFormatter={(val) => `R$ ${(val/1000).toFixed(0)}k`}
                            tick={{ fontSize: 11, fill: '#64748B' }}
                        />
                        <Tooltip 
                            contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: 'none' }}
                            formatter={(value: any) => [`R$ ${value?.toLocaleString('pt-BR')}`, '']}
                        />
                        <Bar 
                            name="Líquido Imóvel" 
                            dataKey="accumulatedRealEstate" 
                            fill="#2563EB" 
                            radius={[4, 4, 0, 0]}
                        />
                        <Bar 
                            name="Líquido FII" 
                            dataKey="accumulatedFii" 
                            fill="#DBEAFE" 
                            stroke="#2563EB"
                            strokeWidth={1}
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Tables Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <section className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400">Comparativo Renda</h4>
                  <div className="bg-white rounded-[24px] border border-[#E2E8F0] overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                            <tr>
                                <th className="text-left px-6 py-4 font-semibold text-[#64748B]">Métrica</th>
                                <th className="text-right px-6 py-4 font-semibold text-[#64748B]">Imóvel</th>
                                <th className="text-right px-6 py-4 font-semibold text-[#64748B]">FII</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F8FAFC]">
                            <TableRow label="Valorização Ativo" val1={lastYear.realEstateValue} val2={lastYear.fiiValue} isCurrency />
                            <TableRow label="Renda Mensal Líquida" val1={lastYear.realEstateIncome} val2={lastYear.fiiIncome} isCurrency highlight />
                            <TableRow label="Custos Saída (IR+Com)" val1={lastYear.realEstateValue - lastYear.realEstateNetAsset} val2={lastYear.fiiValue - lastYear.fiiNetAsset} isCurrency isNegative />
                            <tr className="bg-blue-50/50">
                                <td className="px-6 py-4 font-bold text-blue-900">Total Final Líquido</td>
                                <td className="px-6 py-4 text-right font-bold text-blue-900">R$ {lastYear.accumulatedRealEstate.toLocaleString('pt-BR')}</td>
                                <td className="px-6 py-4 text-right font-bold text-blue-900">R$ {lastYear.accumulatedFii.toLocaleString('pt-BR')}</td>
                            </tr>
                        </tbody>
                    </table>
                  </div>
               </section>

               <section className="space-y-6">
                  <div className="bg-white p-6 rounded-[24px] border border-[#E2E8F0] space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-50 rounded-lg">
                            <ShieldAlert className="w-5 h-5 text-emerald-600" />
                        </div>
                        <h4 className="font-bold">Destaques FII</h4>
                    </div>
                    <div className="grid grid-cols-1 gap-4 text-xs font-medium text-slate-500">
                        <div className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1 flex-shrink-0"></span>
                            <span>Isenção de IR nos dividendos para pessoas físicas (Brasil).</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1 flex-shrink-0"></span>
                            <span>Menor barreira de entrada e custos transactionais (Taxas de Compra RE via ITBI são evitadas).</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1 flex-shrink-0"></span>
                            <span>Gestão profissional incluída (Taxa de Adm.), removendo dores de cabeça com reformas e vacância.</span>
                        </div>
                    </div>
                  </div>
               </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function TableRow({ label, val1, val2, isCurrency = false, highlight = false, isNegative = false }: any) {
    return (
        <tr className={cn(highlight && "bg-slate-50")}>
            <td className="px-6 py-4 text-[#64748B] font-medium">{label}</td>
            <td className={cn("px-6 py-4 text-right font-semibold", isNegative && "text-red-500")}>
                {isNegative && "-"} {isCurrency ? `R$ ${val1.toLocaleString('pt-BR')}` : val1}
            </td>
            <td className={cn("px-6 py-4 text-right font-semibold", isNegative && "text-red-500")}>
                {isNegative && "-"} {isCurrency ? `R$ ${val2.toLocaleString('pt-BR')}` : val2}
            </td>
        </tr>
    );
}

function InputGroup({ label, value, onChange, prefix = '', suffix = '', step = 0.1 }: { 
    label: string, 
    value: number, 
    onChange: (val: number) => void,
    prefix?: string,
    suffix?: string,
    step?: number
}) {
    const [inputValue, setInputValue] = React.useState<string>(value.toString());
    const [prevValue, setPrevValue] = React.useState<number>(value);

    // Sync with external state if 'value' prop changes
    if (value !== prevValue) {
        setPrevValue(value);
        setInputValue(value.toString());
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setInputValue(val);
        
        const num = val === "" ? 0 : Number(val);
        if (!isNaN(num)) {
            onChange(num);
        }
    };

    return (
        <div className="space-y-2">
            <label className="text-[0.7rem] font-bold text-[#64748B] uppercase tracking-[0.05em]">{label}</label>
            <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B] font-semibold text-xs pointer-events-none">
                    {prefix}
                </div>
                <input 
                    type="number"
                    step={step}
                    value={inputValue}
                    onChange={handleChange}
                    className={cn(
                        "w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] py-3.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all font-semibold text-[#1E293B] text-sm",
                        prefix ? "pl-10 pr-12" : "px-4 pr-12"
                    )}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] font-semibold text-xs pointer-events-none">
                    {suffix}
                </div>
            </div>
        </div>
    );
}
