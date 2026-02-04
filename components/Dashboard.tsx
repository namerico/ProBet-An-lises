
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';
import { MatchAnalysis } from '../types';

interface DashboardProps {
  data: MatchAnalysis;
  homeTeam: string;
  awayTeam: string;
}

const Dashboard: React.FC<DashboardProps> = ({ data, homeTeam, awayTeam }) => {
  const probData = [
    { name: homeTeam, value: data.probabilities.homeWin, color: '#3b82f6' },
    { name: 'Empate', value: data.probabilities.draw, color: '#94a3b8' },
    { name: awayTeam, value: data.probabilities.awayWin, color: '#ef4444' },
  ];

  const statData = data.keyStatistics.map(s => ({
    name: s.label,
    home: s.homeValue,
    away: s.awayValue,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Probabilidades & xG Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-6 rounded-2xl">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
            Probabilidades de Vitória
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={probData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {probData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {probData.map((p) => (
              <div key={p.name}>
                <p className="text-xs text-slate-400 uppercase tracking-wider">{p.name}</p>
                <p className="text-xl font-bold" style={{ color: p.color }}>{(p.value * 100).toFixed(1)}%</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass p-6 rounded-2xl flex flex-col justify-center items-center text-center">
          <h3 className="text-xl font-semibold mb-6">Gols Esperados (xG)</h3>
          <div className="flex items-center gap-8">
            <div>
              <p className="text-blue-400 text-sm font-medium mb-1 uppercase tracking-wider">{homeTeam}</p>
              <p className="text-5xl font-black">{data.expectedGoals.home.toFixed(2)}</p>
            </div>
            <div className="h-12 w-px bg-slate-700"></div>
            <div>
              <p className="text-red-400 text-sm font-medium mb-1 uppercase tracking-wider">{awayTeam}</p>
              <p className="text-5xl font-black">{data.expectedGoals.away.toFixed(2)}</p>
            </div>
          </div>
          <p className="mt-6 text-sm text-slate-400 italic">
            "{data.matchSummary.length > 120 ? data.matchSummary.slice(0, 120) + '...' : data.matchSummary}"
          </p>
        </div>
      </div>

      {/* Statistics Bar Chart */}
      <div className="glass p-6 rounded-2xl">
        <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
          Métricas Principais
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statData} layout="vertical" margin={{ left: 40, right: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={true} vertical={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={12} width={100} />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
              />
              <Legend verticalAlign="top" align="right" />
              <Bar dataKey="home" name={homeTeam} fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
              <Bar dataKey="away" name={awayTeam} fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Betting Tips & Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass p-6 rounded-2xl">
          <h3 className="text-xl font-semibold mb-4 text-blue-400">Análise Tática</h3>
          <ul className="space-y-3">
            {data.tacticalInsights.map((insight, idx) => (
              <li key={idx} className="flex gap-3 text-sm leading-relaxed text-slate-300">
                <span className="text-blue-500 mt-1">•</span>
                {insight}
              </li>
            ))}
          </ul>
        </div>

        <div className="glass p-6 rounded-2xl border-l-4 border-emerald-500">
          <h3 className="text-xl font-semibold mb-4 text-emerald-400">Dicas Pro de Apostas</h3>
          <div className="space-y-4">
            {data.bettingTips.map((tip, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-slate-100">{tip.type}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                    tip.confidence > 0.8 ? 'bg-emerald-900 text-emerald-300' : 'bg-amber-900 text-amber-300'
                  }`}>
                    {Math.round(tip.confidence * 100)}% Conf.
                  </span>
                </div>
                <p className="text-sm text-slate-400">{tip.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* H2H Info */}
      <div className="glass p-6 rounded-2xl">
        <h3 className="text-xl font-semibold mb-2 text-slate-200">Contexto Histórico (H2H)</h3>
        <p className="text-sm text-slate-400 leading-relaxed italic">{data.historicalH2H}</p>
      </div>
    </div>
  );
};

export default Dashboard;
