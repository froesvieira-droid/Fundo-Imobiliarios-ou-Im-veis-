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
}

export default function SimuladorInvestimento() {
  // Inputs
  const [initialAmount, setInitialAmount] = React.useState<number>(500000);
  const [years, setYears] = React.useState<number>(10);
  
  // Real Estate params
  const [realEstateAppreciation, setRealEstateAppreciation] = React.useState<number>(5.5);
  const [realEstateYield, setRealEstateYield] = React.useState<number>(0.4); // monthly
  const [realEstateTaxRate, setRealEstateTaxRate] = React.useState<number>(15); // IR on rent
  const [maintenanceRate, setMaintenanceRate] = React.useState<number>(0.5); // yearly % of property value
  
  // FII params
  const [fiiAppreciation, setFiiAppreciation] = React.useState<number>(4.0);
  const [fiiYield, setFiiYield] = React.useState<number>(0.8); // monthly
  
  // Calculation
  const stats = React.useMemo(() => {
    const data: InvestmentStats[] = [];
    let currentREValue = initialAmount;
    let currentFIIValue = initialAmount;
    let accREIncome = 0;
    let accFIIIncome = 0;

    for (let i = 0; i <= years; i++) {
        // Simple yearly snapshot
        const monthlyREIncome = (currentREValue * (realEstateYield / 100)) * (1 - realEstateTaxRate / 100);
        const monthlyREMaintenance = (currentREValue * (maintenanceRate / 100)) / 12;
        const netMonthlyREIncome = monthlyREIncome - monthlyREMaintenance;
        
        const monthlyFIIIncome = currentFIIValue * (fiiYield / 100);

        data.push({
            year: i,
            realEstateValue: Math.round(currentREValue),
            fiiValue: Math.round(currentFIIValue),
            realEstateIncome: Math.round(netMonthlyREIncome),
            fiiIncome: Math.round(monthlyFIIIncome),
            accumulatedRealEstate: Math.round(currentREValue + accREIncome),
            accumulatedFii: Math.round(currentFIIValue + accFIIIncome),
        });

        if (i < years) {
            // Apply appreciation
            currentREValue *= (1 + realEstateAppreciation / 100);
            currentFIIValue *= (1 + fiiAppreciation / 100);
            
            // Add to accumulated (assuming they drain the income, but we track for comparison)
            accREIncome += netMonthlyREIncome * 12 * (1 + realEstateAppreciation/200); // simplified avg value for year
            accFIIIncome += monthlyFIIIncome * 12 * (1 + fiiAppreciation/200);
        }
    }
    return data;
  }, [initialAmount, years, realEstateAppreciation, realEstateYield, realEstateTaxRate, maintenanceRate, fiiAppreciation, fiiYield]);

  const lastYear = stats[stats.length - 1];
  const betterOption = lastYear.accumulatedFii > lastYear.accumulatedRealEstate ? 'FIIs' : 'Imóveis';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] pb-20 font-sans">
      {/* Header - Clean Minimalism Style */}
      <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center px-8 justify-between sticky top-0 z-50">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Simulador de Patrimônio</h1>
        </div>
        <div className="text-sm text-[#64748B]">
          Período: <strong className="text-[#1E293B]">{years} Anos</strong>
        </div>
      </header>

      {/* Main Content - Grid Layout */}
      <main className="max-w-[1400px] mx-auto p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8 items-start">
          
          {/* Sidebar Area */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <section className="bg-white p-6 rounded-[24px] border border-[#E2E8F0] flex flex-col gap-6">
              <h2 className="text-base font-semibold">Parâmetros</h2>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[0.75rem] font-semibold text-[#64748B] uppercase tracking-[0.05em] flex justify-between">
                    Investimento Inicial
                    <span className="text-[#1E293B]">R$ {initialAmount.toLocaleString('pt-BR')}</span>
                  </label>
                  <input 
                    type="range" 
                    min="50000" 
                    max="5000000" 
                    step="50000"
                    value={initialAmount}
                    onChange={(e) => setInitialAmount(Number(e.target.value))}
                    className="w-full h-1.5 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[0.75rem] font-semibold text-[#64748B] uppercase tracking-[0.05em] flex justify-between">
                    Anos de Investimento
                    <span className="text-[#1E293B]">{years} anos</span>
                  </label>
                  <input 
                    type="range" 
                    min="1" 
                    max="30" 
                    step="1"
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="w-full h-1.5 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
                  />
                </div>
              </div>
            </section>

            {/* Imóvel Físico Settings */}
            <section className="bg-white p-6 rounded-[24px] border border-[#E2E8F0] flex flex-col gap-5">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Home className="w-4 h-4 text-[#2563EB]" />
                Configurar Imóvel
              </h3>
              <div className="space-y-4">
                <InputGroup 
                  label="Valorização do Imóvel (a.a)" 
                  value={realEstateAppreciation} 
                  onChange={setRealEstateAppreciation} 
                  suffix="%"
                />
                <InputGroup 
                  label="Dividendo Mensal (%)" 
                  value={realEstateYield} 
                  onChange={setRealEstateYield} 
                  suffix="%"
                />
              </div>
            </section>

            {/* FII Settings */}
            <section className="bg-white p-6 rounded-[24px] border border-[#E2E8F0] flex flex-col gap-5">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#2563EB]" />
                Configurar FIIs
              </h3>
              <div className="space-y-4">
                <InputGroup 
                  label="Valorização Cota (a.a)" 
                  value={fiiAppreciation} 
                  onChange={setFiiAppreciation} 
                  suffix="%"
                />
                <InputGroup 
                  label="Dividend Yield (a.m)" 
                  value={fiiYield} 
                  onChange={setFiiYield} 
                  suffix="%"
                />
              </div>
            </section>

            <button className="w-full py-3.5 bg-[#1E293B] text-white rounded-[12px] font-semibold text-sm hover:bg-slate-800 transition-colors">
              Gerar Novo Cenário
            </button>
          </aside>

          {/* Dashboard Area */}
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-[24px] border border-[#E2E8F0]">
                    <p className="text-[0.75rem] font-semibold text-[#64748B] uppercase tracking-[0.05em] mb-2">Vantagem {betterOption}</p>
                    <h3 className={cn("text-2xl font-bold", betterOption === 'FIIs' ? 'text-emerald-600' : 'text-[#2563EB]')}>
                        +R$ {Math.abs(lastYear.accumulatedFii - lastYear.accumulatedRealEstate).toLocaleString('pt-BR')}
                    </h3>
                </div>
                
                <div className="bg-white p-5 rounded-[24px] border border-[#E2E8F0]">
                    <p className="text-[0.75rem] font-semibold text-[#64748B] uppercase tracking-[0.05em] mb-2">Total Final (Imóvel)</p>
                    <h3 className="text-2xl font-bold">R$ {lastYear.realEstateValue.toLocaleString('pt-BR')}</h3>
                </div>

                <div className="bg-white p-5 rounded-[24px] border border-[#E2E8F0]">
                    <p className="text-[0.75rem] font-semibold text-[#64748B] uppercase tracking-[0.05em] mb-2">Total Final (FII)</p>
                    <h3 className="text-2xl font-bold">R$ {lastYear.fiiValue.toLocaleString('pt-BR')}</h3>
                </div>
            </div>

            {/* Evolution Chart */}
            <div className="bg-white p-6 md:p-8 rounded-[24px] border border-[#E2E8F0]">
               <div className="flex justify-between items-center mb-8">
                  <h3 className="text-lg font-semibold">Evolução Patrimonial</h3>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2 text-[0.75rem] font-medium text-[#64748B]">
                        <span className="w-2 h-2 rounded-full bg-[#2563EB]"></span>
                        Imóvel Físico
                    </div>
                    <div className="flex items-center gap-2 text-[0.75rem] font-medium text-[#64748B]">
                        <span className="w-2 h-2 rounded-full border border-[#2563EB] bg-[#DBEAFE]"></span>
                        FIIs
                    </div>
                  </div>
               </div>

               <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats}>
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
                            tickFormatter={(val) => `R$ ${(val/1000000).toFixed(1)}M`}
                            tick={{ fontSize: 11, fill: '#64748B' }}
                        />
                        <Tooltip 
                            contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: 'none' }}
                            formatter={(value: any) => [`R$ ${value?.toLocaleString('pt-BR')}`, '']}
                        />
                        <Line 
                            name="Imóvel" 
                            type="monotone" 
                            dataKey="realEstateValue" 
                            stroke="#2563EB" 
                            strokeWidth={2.5} 
                            dot={false}
                            activeDot={{ r: 6, fill: '#2563EB', stroke: '#fff', strokeWidth: 2 }} 
                        />
                        <Line 
                            name="FII" 
                            type="monotone" 
                            dataKey="fiiValue" 
                            stroke="#2563EB" 
                            strokeDasharray="5 5"
                            strokeWidth={2.5} 
                            dot={false}
                            activeDot={{ r: 6, fill: '#DBEAFE', stroke: '#2563EB', strokeWidth: 2 }} 
                        />
                    </LineChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="bg-white p-6 rounded-[24px] border border-[#E2E8F0] h-full flex flex-col">
                    <h3 className="text-sm font-semibold mb-6">Renda Mensal Estável</h3>
                    <div className="h-[200px] mt-auto">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                                { name: 'Imóvel', value: lastYear.realEstateIncome },
                                { name: 'FIIs', value: lastYear.fiiIncome }
                            ]}>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                                    <Cell fill="#2563EB" />
                                    <Cell fill="#DBEAFE" stroke="#2563EB" strokeWidth={1} />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                <section className="bg-white p-6 rounded-[24px] border border-[#E2E8F0]">
                    <h3 className="text-sm font-semibold mb-4">Detalhamento de Custos</h3>
                    <ul className="space-y-0 text-[0.875rem]">
                        <li className="flex justify-between py-2.5 border-b border-[#F8FAFC]">
                            <span className="text-[#64748B]">IR sobre Aluguel (Imóvel)</span>
                            <span className="font-medium text-red-500">15% - 27.5%</span>
                        </li>
                        <li className="flex justify-between py-2.5 border-b border-[#F8FAFC]">
                            <span className="text-[#64748B]">IR sobre Dividendos (FII)</span>
                            <span className="font-medium text-emerald-500">Isento</span>
                        </li>
                        <li className="flex justify-between py-2.5 border-b border-[#F8FAFC]">
                            <span className="text-[#64748B]">Custos Escritura/ITBI</span>
                            <span className="font-medium text-red-500">~4.5%</span>
                        </li>
                        <li className="flex justify-between py-2.5 border-b border-[#F8FAFC]">
                            <span className="text-[#64748B]">Taxa de Vacância</span>
                            <span className="font-medium text-[#64748B]">Variável</span>
                        </li>
                        <li className="flex justify-between py-2.5">
                            <span className="text-[#64748B]">Manutenção (Imóvel)</span>
                            <span className="font-medium text-red-500">~1% a.a.</span>
                        </li>
                    </ul>
                </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function InputGroup({ label, value, onChange, suffix = '' }: { 
    label: string, 
    value: number, 
    onChange: (val: number) => void,
    suffix?: string
}) {
    return (
        <div className="space-y-2">
            <label className="text-[0.75rem] font-semibold text-[#64748B] uppercase tracking-[0.05em]">{label}</label>
            <div className="relative">
                <input 
                    type="number"
                    step="0.1"
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] px-4 py-3 focus:outline-none focus:ring-1 focus:ring-[#2563EB] transition-all font-medium text-[#1E293B]"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] font-semibold text-xs">{suffix}</span>
            </div>
        </div>
    );
}
