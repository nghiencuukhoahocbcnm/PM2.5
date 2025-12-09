import React, { useState } from 'react';
import { LayoutDashboard, BarChart2, Info, Home as HomeIcon, X, Microscope, ShieldAlert, Wind, Activity, Check } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Charts from './components/Charts';
import TechnicalInfo from './components/TechnicalInfo';
import Home from './components/Home';

enum View {
  HOME,
  DASHBOARD,
  CHARTS,
  TECH
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.HOME);
  const [showIntroModal, setShowIntroModal] = useState(false);

  const renderContent = () => {
    switch (currentView) {
      case View.HOME: return <Home onStart={() => setCurrentView(View.DASHBOARD)} />;
      case View.DASHBOARD: return <Dashboard />;
      case View.CHARTS: return <Charts />;
      case View.TECH: return <TechnicalInfo />;
      default: return <Home onStart={() => setCurrentView(View.DASHBOARD)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo Area - Click to show Info Modal */}
            <div className="flex items-center cursor-pointer group" onClick={() => setShowIntroModal(true)} title="Bấm để tìm hiểu nhanh">
              <div className="w-8 h-8 bg-gradient-to-tr from-teal-400 to-indigo-500 rounded-lg flex items-center justify-center text-white font-bold mr-2 shadow-lg shadow-teal-500/30 group-hover:scale-110 transition-transform">
                P
              </div>
              <div>
                <span className="font-bold text-xl text-slate-800 tracking-tight block leading-none">PM2.5</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none group-hover:text-indigo-500 transition-colors">TP.HCM</span>
              </div>
            </div>
            
            <div className="hidden md:flex space-x-1 items-center">
              <button 
                onClick={() => setCurrentView(View.HOME)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentView === View.HOME ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Trang Chủ
              </button>
              <button 
                onClick={() => setCurrentView(View.DASHBOARD)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${currentView === View.DASHBOARD ? 'bg-teal-50 text-teal-700' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </button>
              <button 
                onClick={() => setCurrentView(View.CHARTS)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${currentView === View.CHARTS ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <BarChart2 className="w-4 h-4" /> Biểu Đồ
              </button>
              <button 
                onClick={() => setCurrentView(View.TECH)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${currentView === View.TECH ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <Info className="w-4 h-4" /> Kỹ Thuật
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {renderContent()}
      </main>

      {/* Mobile Footer Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-2 flex justify-around z-50">
          <button onClick={() => setCurrentView(View.HOME)} className={`p-2 rounded-lg ${currentView === View.HOME ? 'text-teal-600' : 'text-slate-400'}`}>
            <HomeIcon className="w-6 h-6" />
          </button>
          <button onClick={() => setCurrentView(View.DASHBOARD)} className={`p-2 rounded-lg ${currentView === View.DASHBOARD ? 'text-teal-600' : 'text-slate-400'}`}>
            <LayoutDashboard className="w-6 h-6" />
          </button>
          <button onClick={() => setCurrentView(View.CHARTS)} className={`p-2 rounded-lg ${currentView === View.CHARTS ? 'text-teal-600' : 'text-slate-400'}`}>
            <BarChart2 className="w-6 h-6" />
          </button>
          <button onClick={() => setCurrentView(View.TECH)} className={`p-2 rounded-lg ${currentView === View.TECH ? 'text-teal-600' : 'text-slate-400'}`}>
            <Info className="w-6 h-6" />
          </button>
      </div>

      {/* Intro Modal when clicking Logo */}
      {showIntroModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setShowIntroModal(false)}>
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full shadow-2xl relative overflow-hidden" onClick={e => e.stopPropagation()}>
            {/* Decorative Background */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-teal-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            
            <button 
              onClick={() => setShowIntroModal(false)}
              className="absolute top-4 right-4 p-2 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-400 transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative z-10">
                <div className="flex items-center gap-4 mb-5">
                    <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-teal-500/30">
                        <Microscope className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-slate-800">PM2.5 là gì?</h3>
                        <div className="w-12 h-1 bg-teal-500 rounded-full mt-1"></div>
                    </div>
                </div>
                
                <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    Là những hạt bụi <span className="font-bold text-teal-700">siêu nhỏ</span> (nhỏ hơn 1/30 sợi tóc). Vì quá nhỏ, chúng có thể đi sâu vào phổi và máu, gây hại cho sức khỏe tim mạch và hô hấp.
                </p>

                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-2">
                             <Wind className="w-4 h-4 text-slate-500" />
                             <span className="text-xs font-bold uppercase text-slate-400">Nguồn gốc</span>
                        </div>
                        <p className="text-xs text-slate-700 font-medium">Khói xe máy, bụi đường, công trình xây dựng và khí thải công nghiệp.</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-2">
                             <Activity className="w-4 h-4 text-rose-500" />
                             <span className="text-xs font-bold uppercase text-slate-400">Tác hại</span>
                        </div>
                        <p className="text-xs text-slate-700 font-medium">Gây ho, khó thở, các bệnh về phổi và tăng nguy cơ đột quỵ.</p>
                    </div>
                </div>

                <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100 space-y-3">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="w-5 h-5 text-indigo-600" />
                        <span className="text-sm font-bold text-indigo-800">Cách bảo vệ bản thân:</span>
                    </div>
                    <ul className="space-y-2">
                        <li className="flex items-start gap-2 text-xs text-slate-700">
                            <Check className="w-3 h-3 text-teal-600 mt-0.5 shrink-0" />
                            <span>Đeo khẩu trang chuyên dụng <strong>(N95, KN95)</strong> khi ra đường.</span>
                        </li>
                        <li className="flex items-start gap-2 text-xs text-slate-700">
                            <Check className="w-3 h-3 text-teal-600 mt-0.5 shrink-0" />
                            <span>Hạn chế mở cửa sổ vào giờ cao điểm.</span>
                        </li>
                        <li className="flex items-start gap-2 text-xs text-slate-700">
                            <Check className="w-3 h-3 text-teal-600 mt-0.5 shrink-0" />
                            <span>Sử dụng máy lọc không khí nếu có điều kiện.</span>
                        </li>
                    </ul>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;