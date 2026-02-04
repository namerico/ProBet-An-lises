
import React, { useState, useCallback } from 'react';
import { analyzeMatchData } from './services/geminiService';
import { AppStatus, MatchAnalysis } from './types';
import Dashboard from './components/Dashboard';

// PDF.js worker setup
// @ts-ignore
const pdfjsLib = window['pdfjs-dist/build/pdf'];
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const App: React.FC = () => {
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [analysis, setAnalysis] = useState<MatchAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const extractTextFromPDF = async (pdfFile: File): Promise<string> => {
    const arrayBuffer = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n';
    }
    
    return fullText;
  };

  const handleRunAnalysis = async () => {
    if (!homeTeam || !awayTeam || !file) {
      setError('Por favor, informe os nomes dos times e envie o relatório em PDF.');
      return;
    }

    try {
      setError(null);
      setAnalysis(null);
      setStatus(AppStatus.EXTRACTING);
      
      const pdfText = await extractTextFromPDF(file);
      
      setStatus(AppStatus.ANALYZING);
      const result = await analyzeMatchData(homeTeam, awayTeam, pdfText);
      
      setAnalysis(result);
      setStatus(AppStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ocorreu um erro durante a análise.');
      setStatus(AppStatus.ERROR);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-black text-xl italic">
            PB
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">ProBet Análises</h1>
            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest leading-none">Insights via IA</p>
          </div>
        </div>
        <div className="flex gap-4">
           {status === AppStatus.COMPLETED && (
             <button 
               onClick={() => setStatus(AppStatus.IDLE)}
               className="text-xs font-medium text-slate-400 hover:text-white transition-colors"
             >
               Iniciar Nova Análise
             </button>
           )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {status === AppStatus.IDLE || status === AppStatus.ERROR ? (
          <div className="max-w-2xl mx-auto space-y-8 mt-12">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-extrabold text-white tracking-tight">Preveja o jogo como um profissional.</h2>
              <p className="text-slate-400 text-lg">Carregue prévias, escalações ou relatórios estatísticos para obter um detalhamento avançado via IA.</p>
            </div>

            <div className="glass p-8 rounded-3xl space-y-6 shadow-2xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Time da Casa</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Flamengo"
                    value={homeTeam}
                    onChange={(e) => setHomeTeam(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-600"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Time Visitante</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Palmeiras"
                    value={awayTeam}
                    onChange={(e) => setAwayTeam(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Dados da Partida (PDF)</label>
                <div className="relative group">
                  <input 
                    type="file" 
                    accept="application/pdf"
                    onChange={handleFileChange}
                    className="hidden" 
                    id="file-upload"
                  />
                  <label 
                    htmlFor="file-upload" 
                    className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-all ${
                      file ? 'border-blue-500 bg-blue-500/5' : 'border-slate-700 hover:border-slate-500 bg-slate-800/20'
                    }`}
                  >
                    <svg className={`w-8 h-8 mb-2 ${file ? 'text-blue-400' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-sm font-medium">{file ? file.name : 'Selecione o Relatório PDF'}</span>
                    <span className="text-xs text-slate-500 mt-1">Arquivos PDF de até 10MB</span>
                  </label>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-900/30 border border-red-800 rounded-xl text-red-300 text-sm flex gap-3 items-center">
                  <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  {error}
                </div>
              )}

              <button 
                onClick={handleRunAnalysis}
                disabled={status === AppStatus.ANALYZING || status === AppStatus.EXTRACTING}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
              >
                {status === AppStatus.IDLE || status === AppStatus.ERROR ? 'Gerar Análise Profunda' : 'Processando...'}
              </button>
            </div>
          </div>
        ) : status === AppStatus.EXTRACTING || status === AppStatus.ANALYZING ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
            <div className="relative">
               <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-10 h-10 bg-slate-900 rounded-full"></div>
               </div>
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">
                {status === AppStatus.EXTRACTING ? 'Extraindo dados do PDF' : 'Análise por IA em Andamento'}
              </h3>
              <p className="text-slate-400 animate-pulse">
                {status === AppStatus.EXTRACTING 
                  ? 'Processando estatísticas e informações táticas...' 
                  : 'O Gemini está avaliando métricas de desempenho e odds...'}
              </p>
            </div>
            <div className="max-w-xs w-full bg-slate-800 h-1 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 animate-[loading_2s_ease-in-out_infinite]"></div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
               <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase px-2 py-1 rounded">Análise Finalizada</span>
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black text-white italic tracking-tighter">
                    {homeTeam} <span className="text-slate-500 not-italic font-light">vs</span> {awayTeam}
                  </h2>
               </div>
               <button 
                  onClick={() => setStatus(AppStatus.IDLE)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-6 py-3 rounded-xl font-semibold transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                  Nova Previsão
                </button>
            </div>

            {analysis && <Dashboard data={analysis} homeTeam={homeTeam} awayTeam={awayTeam} />}
          </div>
        )}
      </main>

      {/* Footer Branding */}
      <footer className="fixed bottom-0 left-0 right-0 py-4 bg-slate-900/80 backdrop-blur border-t border-slate-800 flex justify-center text-[10px] font-medium text-slate-500 uppercase tracking-[0.2em]">
        Modelo de Dados Proprietário • Powered by Google Gemini 3
      </footer>
    </div>
  );
};

export default App;
