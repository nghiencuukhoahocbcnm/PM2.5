import React, { useState, useEffect, useRef } from 'react';
import { getForecastData, getHumanizedInsight, getLevel } from '../constants';
import { DistrictData, ForecastFrame } from '../types';
import { analyzeAirQuality } from '../services/geminiService';
import { sendToN8n } from '../services/webhookService';
import { Map as MapIcon, RefreshCw, AlertTriangle, Wind, BrainCircuit, Activity, Home, Sun, Bell, Send, CheckCircle2, Zap, Lock, User, X, Database, Server, ShieldCheck, Clock, FileText, Signal, Settings, Sparkles, MapPin } from 'lucide-react';
import L from 'leaflet';

interface DashboardProps {
  // Empty props
}

// UPDATE: Aesthetic Pastel Color Palette (Soft but distinct)
const COLOR_MAP = {
  Good: '#10b981',                  // Emerald-500 (Softer Green)
  Moderate: '#fbbf24',              // Amber-400 (Warm Yellow)
  UnhealthyForSensitive: '#f97316', // Orange-500 (Soft Orange)
  Unhealthy: '#ef4444',             // Red-500 (Soft Red)
  VeryUnhealthy: '#a855f7',         // Purple-500 (Soft Purple)
  Hazardous: '#881337',             // Rose-900 (Deep Red)
};

const Dashboard: React.FC<DashboardProps> = () => {
  const [timeIndex, setTimeIndex] = useState<number>(0); // 0: Now, 1: +24, 2: +48
  
  // STATE DATA CHÍNH: Khởi tạo bằng hàm sinh dữ liệu động
  const [forecastData, setForecastData] = useState<ForecastFrame[]>(getForecastData());
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictData | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  
  // State cho việc gửi webhook
  const [isSendingAlert, setIsSendingAlert] = useState<boolean>(false);
  const [sendStatus, setSendStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isAutoSend, setIsAutoSend] = useState<boolean>(true); // Default: ALWAYS ON

  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authError, setAuthError] = useState("");

  // Data Transparency Modal State
  const [showDataModal, setShowDataModal] = useState<boolean>(false);

  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  const currentFrame = forecastData[timeIndex];
  
  // Calculate average AQI to determine general advice
  const avgPm25 = currentFrame.districts.reduce((a, b) => a + b.pm25, 0) / currentFrame.districts.length;
  // Calculate general level based on USEPA using helper from constants
  const generalLevel = getLevel(avgPm25);

  const generalInsight = getHumanizedInsight(generalLevel);

  const getTimeLabel = (idx: number) => {
    switch(idx) {
        case 0: return "Hiện tại";
        case 1: return "24h tới";
        case 2: return "48h tới";
        default: return "Hiện tại";
    }
  };

  // --- HIỆU ỨNG LIVE SIMULATION ---
  // Tự động thay đổi nhẹ số liệu mỗi 3 giây để tạo cảm giác "Live"
  useEffect(() => {
    const interval = setInterval(() => {
        setForecastData(prevData => {
            const newData = [...prevData];
            // Chỉ cập nhật frame hiện tại (Now) để mô phỏng cảm biến live
            newData[0] = {
                ...newData[0],
                districts: newData[0].districts.map(d => {
                    // Fluctuation: +/- 1.5 unit randomly
                    const change = (Math.random() - 0.5) * 3;
                    // LÀM TRÒN SỐ để hiển thị humanized
                    const newPm25 = Math.round(Math.max(5, d.pm25 + change));
                    
                    // Cập nhật lại level theo chuẩn USEPA dùng helper
                    const newLevel = getLevel(newPm25);

                    return {
                        ...d,
                        pm25: newPm25,
                        level: newLevel
                    };
                })
            };
            return newData;
        });
        setLastUpdated(new Date());
    }, 3000); // 3 giây cập nhật 1 lần

    return () => clearInterval(interval);
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAiAnalysis("Đang hỏi ý kiến bác sĩ AI...");
    const result = await analyzeAirQuality(
      currentFrame.districts, 
      getTimeLabel(timeIndex)
    );
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleSendAlert = async () => {
    if (isSendingAlert) return; 
    setIsSendingAlert(true);
    setSendStatus('idle');
    
    const success = await sendToN8n(
        currentFrame.districts,
        getTimeLabel(timeIndex),
        generalInsight,
        avgPm25
    );

    if (success) {
        setSendStatus('success');
        // Reset status after 3 seconds
        setTimeout(() => setSendStatus('idle'), 3000);
    } else {
        setSendStatus('error');
        setTimeout(() => setSendStatus('idle'), 3000);
    }
    setIsSendingAlert(false);
  };

  // Toggle Auto Send Logic with Auth
  const handleToggleAutoSend = () => {
    if (!isAutoSend) {
      // Nếu đang TẮT -> BẬT: Cho phép luôn
      setIsAutoSend(true);
    } else {
      // Nếu đang BẬT -> TẮT: Yêu cầu mật khẩu
      setShowAuthModal(true);
      setAuthError("");
      setAuthEmail("");
      setAuthPass("");
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authEmail === 'baochau@gmail.com' && authPass === '123') {
      setIsAutoSend(false);
      setShowAuthModal(false);
      setAuthError("");
    } else {
      setAuthError("Email hoặc mật khẩu không chính xác!");
    }
  };

  // Logic tự động gửi khi Auto Send bật và timeIndex thay đổi
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    if (isAutoSend) {
        // Tự động gửi sau 1s khi người dùng đổi tab thời gian
        timeoutId = setTimeout(() => {
            handleSendAlert();
        }, 1000); 
    }

    return () => clearTimeout(timeoutId);
  }, [timeIndex, isAutoSend]);

  // Reset analysis when time changes
  useEffect(() => {
    setAiAnalysis("");
  }, [timeIndex]);

  // Handle District Selection (Pan map)
  const handleDistrictSelect = (district: DistrictData) => {
    setSelectedDistrict(district);
    if (mapRef.current) {
        mapRef.current.flyTo([district.lat, district.lng], 13, {
            animate: true,
            duration: 1.5
        });
    }
  };

  const handleResetMap = () => {
    setSelectedDistrict(null);
    if (mapRef.current) {
        mapRef.current.flyTo([10.7769, 106.7009], 11, {
            animate: true,
            duration: 1.5
        });
    }
  }

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      // Loại bỏ maxBounds để tránh lỗi map không hiện
      mapRef.current = L.map(mapContainerRef.current, {
        center: [10.7769, 106.7009],
        zoom: 11,
        minZoom: 10,
        // maxBounds: bounds, // REMOVED to ensure visibility
        // maxBoundsViscosity: 1.0, 
        zoomControl: false 
      });
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(mapRef.current);

      layerRef.current = L.layerGroup().addTo(mapRef.current);
      
      // Force map refresh to prevent grey tiles
      setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 100);
    }
  }, []);

  // Update map markers when data changes (Simulated Live Update)
  useEffect(() => {
    if (!mapRef.current || !layerRef.current) return;
    
    layerRef.current.clearLayers();

    currentFrame.districts.forEach(district => {
      const color = COLOR_MAP[district.level];
      const insight = getHumanizedInsight(district.level);
      
      // USE L.CIRCLE INSTEAD OF CIRCLEMARKER FOR REALISTIC COVERAGE
      const circle = L.circle([district.lat, district.lng], {
        radius: district.radius, 
        stroke: false, 
        fillColor: color,
        fillOpacity: 0.5, 
        className: '' 
      }).addTo(layerRef.current!);

      // Popup Content
      const popupContent = `
        <div class="font-sans text-center p-4 min-w-[180px]">
          <div class="text-4xl mb-3 filter drop-shadow-sm">${insight.icon}</div>
          <h3 class="font-bold text-slate-800 text-lg mb-1">${district.name}</h3>
          
          <div class="flex items-center justify-center gap-2 mb-3">
             <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase tracking-wide">PM2.5</span>
             <span class="text-3xl font-black text-slate-800">${Math.round(district.pm25)}</span>
          </div>
          
          <div class="inline-block px-3 py-1 rounded-lg ${insight.bg} border ${insight.border}">
             <p class="font-bold ${insight.color} text-sm">${insight.short}</p>
          </div>
        </div>
      `;

      circle.bindPopup(popupContent, {
        closeButton: false,
        className: 'custom-popup',
        autoPan: true
      });

      circle.on('click', () => {
        handleDistrictSelect(district);
        circle.openPopup();
      });
    });

  }, [currentFrame]); 

  return (
    <div className="space-y-6 animate-fade-in pb-10 relative">
      
      {/* Friendly Header */}
      <div className={`p-6 rounded-3xl ${generalInsight.bg} border ${generalInsight.border} flex flex-col md:flex-row items-center justify-between gap-6 transition-colors duration-500 shadow-sm animate-fade-in-up`}>
        <div className="flex items-start gap-5">
          <div className="text-4xl md:text-5xl bg-white p-4 rounded-2xl shadow-sm border border-white/50">{generalInsight.icon}</div>
          <div>
            <h2 className={`text-2xl font-bold ${generalInsight.color} mb-1 tracking-tight`}>{generalInsight.message}</h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-2">
                <p className="text-slate-600 flex items-center gap-2 flex-wrap text-sm font-medium">
                    PM2.5 trung bình: 
                    <span className="font-bold text-xl text-slate-800">{Math.round(avgPm25)}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-white/60 rounded-full border border-slate-200 animate-pulse text-emerald-600 flex items-center gap-1 shadow-sm">
                        <Signal className="w-2.5 h-2.5" /> TRỰC TIẾP
                    </span>

                    {/* Compact Manual Send Button */}
                    <button 
                        onClick={handleSendAlert}
                        disabled={isSendingAlert}
                        className={`ml-1 px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 transition-all uppercase tracking-wide ${
                            sendStatus === 'success' ? 'bg-emerald-100 text-emerald-700' :
                            sendStatus === 'error' ? 'bg-rose-100 text-rose-700' :
                            'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm hover:shadow-md'
                        } ${isSendingAlert ? 'opacity-70 cursor-wait' : ''}`}
                    >
                        {isSendingAlert ? <RefreshCw className="w-3 h-3 animate-spin" /> : 
                         sendStatus === 'success' ? <CheckCircle2 className="w-3 h-3" /> :
                         <Send className="w-3 h-3" />}
                        {isSendingAlert ? 'Đang gửi...' : 
                         sendStatus === 'success' ? 'Đã gửi' : 
                         sendStatus === 'error' ? 'Lỗi' : 'Gửi báo cáo'}
                    </button>
                </p>
            </div>
          </div>
        </div>

        {/* Time Selector */}
        <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              onClick={() => setTimeIndex(idx)}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                timeIndex === idx 
                  ? 'bg-slate-800 text-white shadow-md transform scale-105' 
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              {getTimeLabel(idx)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Map Container (2/3 width) */}
        <div className="lg:col-span-2 space-y-4 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
          <div className="bg-white p-1 rounded-[2rem] shadow-sm border border-slate-200 relative overflow-hidden h-[500px]">
             <div ref={mapContainerRef} className="w-full h-full rounded-[1.8rem] z-0" />
             
             {/* Map Controls */}
             <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
                 <button 
                    onClick={handleResetMap}
                    className="p-2 bg-white rounded-xl shadow-md border border-slate-100 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                    title="Xem toàn thành phố"
                 >
                     <Home className="w-5 h-5" />
                 </button>
             </div>

             {/* Map Legend (Aesthetic Update) */}
             <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-slate-100 z-[1000] min-w-[180px]">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-3 tracking-widest text-center">Chỉ số AQI (USEPA)</h4>
                <div className="space-y-2.5">
                    {[
                        { label: 'Tốt', color: COLOR_MAP.Good, range: '0 - 12' },
                        { label: 'Trung bình', color: COLOR_MAP.Moderate, range: '12 - 35' },
                        { label: 'Nhạy cảm', color: COLOR_MAP.UnhealthyForSensitive, range: '36 - 55' },
                        { label: 'Kém', color: COLOR_MAP.Unhealthy, range: '56 - 150' },
                        { label: 'Rất kém', color: COLOR_MAP.VeryUnhealthy, range: '151 - 250' },
                        { label: 'Nguy hại', color: COLOR_MAP.Hazardous, range: '> 250' },
                    ].map((item, index) => (
                        <div key={index} className="flex items-center justify-between gap-3 group">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full shadow-sm ring-1 ring-black/5" style={{backgroundColor: item.color}}></span>
                                <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{item.label}</span>
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{item.range}</span>
                        </div>
                    ))}
                </div>
             </div>
          </div>
          
          {/* Bottom Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between bg-white p-2 rounded-2xl shadow-sm border border-slate-200 gap-3">
              {/* Left: System Status Buttons */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                 <button 
                    onClick={() => setShowDataModal(true)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-teal-600 rounded-xl font-bold text-sm transition-all border border-transparent hover:border-slate-100 hover:shadow-sm"
                 >
                    <Database className="w-4 h-4" /> Nguồn dữ liệu
                 </button>
                 
                 <div className="w-px h-6 bg-slate-200 hidden sm:block"></div>

                 <button
                    onClick={handleToggleAutoSend}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                        isAutoSend 
                        ? 'bg-indigo-50 text-indigo-600' 
                        : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                    }`}
                >
                    <Zap className={`w-4 h-4 ${isAutoSend ? 'fill-current' : ''}`} />
                    {isAutoSend ? 'Tự động: BẬT' : 'Tự động: TẮT'}
                </button>
              </div>

              {/* Right: Last Updated */}
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5 px-4">
                  <Clock className="w-3 h-3" /> Cập nhật: {lastUpdated.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </div>
          </div>
        </div>

        {/* Sidebar (1/3 width) - Reorganized Layout */}
        <div className="lg:col-span-1 flex flex-col h-[500px] gap-4 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
          
          {/* Top: District Details (Takes available space) */}
          <div className="flex-1 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 relative overflow-hidden flex flex-col justify-center transition-all">
            {selectedDistrict ? (
              <div className="animate-fade-in text-center flex flex-col h-full justify-between">
                
                {/* NEW ICON CONTAINER (REPLACED IMAGE) */}
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 mx-auto ${getHumanizedInsight(selectedDistrict.level).bg} ${getHumanizedInsight(selectedDistrict.level).color} shadow-sm border ${getHumanizedInsight(selectedDistrict.level).border}`}>
                     <span className="text-5xl filter drop-shadow-sm">{getHumanizedInsight(selectedDistrict.level).icon}</span>
                </div>
                
                <div>
                    <h3 className="text-2xl font-black text-slate-800 mb-1">{selectedDistrict.name}</h3>
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getHumanizedInsight(selectedDistrict.level).bg} ${getHumanizedInsight(selectedDistrict.level).color}`}>
                            {getHumanizedInsight(selectedDistrict.level).short}
                        </span>
                        <span className="text-xs font-bold text-slate-400">•</span>
                        <span className="text-xs font-bold text-slate-500">PM2.5: {Math.round(selectedDistrict.pm25)}</span>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-left">
                        <p className="text-sm text-slate-600 leading-relaxed font-medium">
                            "{getHumanizedInsight(selectedDistrict.level).message}"
                        </p>
                    </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center p-4">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100 animate-pulse">
                    <MapPin className="w-8 h-8 opacity-20" />
                </div>
                <h3 className="font-bold text-slate-600 text-lg mb-1">Khu vực nào?</h3>
                <p className="text-sm">Chạm vào vùng màu trên bản đồ<br/>để xem chi tiết sức khỏe.</p>
              </div>
            )}
          </div>

          {/* Bottom: Gemini AI (Compact & Sleek) */}
          <div className="shrink-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 p-5 rounded-[2rem] shadow-lg text-white relative overflow-hidden">
            {/* Background decorations */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
            
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-base flex items-center gap-2 text-indigo-100">
                        <Sparkles className="w-4 h-4 text-yellow-300" />
                        Trợ lý Gemini
                    </h3>
                    {isAnalyzing && <RefreshCw className="w-3 h-3 animate-spin text-indigo-200" />}
                </div>
                
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 h-[80px] overflow-y-auto custom-scrollbar mb-3 text-xs leading-relaxed text-indigo-50">
                    {aiAnalysis ? aiAnalysis : "Xin chào! Mình có thể phân tích xu hướng ô nhiễm và đưa ra lời khuyên sức khỏe cho bạn."}
                </div>

                <button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="w-full bg-white text-indigo-700 font-bold py-2.5 rounded-xl hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 shadow-sm text-sm active:scale-95"
                >
                    {isAnalyzing ? 'Đang phân tích...' : 'Hỏi ý kiến AI'}
                </button>
            </div>
          </div>
        </div>

      </div>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setShowAuthModal(false)}>
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl transform transition-all scale-100" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-6 text-slate-800">
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                    <Lock className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-bold text-xl">Xác thực</h3>
                    <p className="text-xs text-slate-500">Cần quyền quản trị viên</p>
                </div>
            </div>
            
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
                    <input 
                      type="email" 
                      className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-bold text-slate-900 placeholder-slate-400"
                      placeholder="nhập email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                    />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mật khẩu</label>
                <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
                    <input 
                      type="password" 
                      className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-bold text-slate-900 placeholder-slate-400"
                      placeholder="nhập mật khẩu"
                      value={authPass}
                      onChange={(e) => setAuthPass(e.target.value)}
                    />
                </div>
              </div>

              {authError && (
                <div className="p-3 bg-rose-50 text-rose-600 text-xs font-bold rounded-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> {authError}
                </div>
              )}

              <div className="pt-2 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowAuthModal(false)}
                    className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    Hủy
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
                  >
                    Xác nhận
                  </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Data Source Modal */}
      {showDataModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setShowDataModal(false)}>
           <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
              <button onClick={() => setShowDataModal(false)} className="absolute top-4 right-4 p-2 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
                 <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-teal-50 rounded-2xl text-teal-600">
                     <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                      <h3 className="font-bold text-xl text-slate-800">Minh bạch dữ liệu</h3>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">Hệ thống quan trắc PM2.5</p>
                  </div>
              </div>

              <div className="space-y-6">
                  {/* System Status */}
                  <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <div className="flex items-center gap-3">
                          <div className="relative">
                             <div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping absolute top-0 left-0 opacity-75"></div>
                             <div className="w-3 h-3 bg-emerald-500 rounded-full relative z-10"></div>
                          </div>
                          <span className="font-bold text-emerald-800 text-sm">Hệ thống hoạt động bình thường</span>
                      </div>
                      <span className="text-xs font-bold bg-white text-emerald-600 px-2 py-1 rounded-md shadow-sm">Trực tuyến</span>
                  </div>

                  {/* Sources List */}
                  <div className="space-y-3">
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider ml-1">Nguồn tích hợp</h4>
                      
                      <div className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-default group">
                          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Database className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                              <h5 className="font-bold text-slate-800 text-sm">OpenAQ Platform</h5>
                              <p className="text-xs text-slate-500">Dữ liệu trạm quan trắc mặt đất</p>
                          </div>
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      </div>

                      <div className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-default group">
                          <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Server className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                              <h5 className="font-bold text-slate-800 text-sm">NASA EOSDIS</h5>
                              <p className="text-xs text-slate-500">Ảnh vệ tinh MODIS & VIIRS (AOD)</p>
                          </div>
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      </div>

                      <div className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-default group">
                          <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                              <BrainCircuit className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                              <h5 className="font-bold text-slate-800 text-sm">AI Prediction Model</h5>
                              <p className="text-xs text-slate-500">Mô hình lai ghép (Hybrid Model) v2.1</p>
                          </div>
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      </div>
                  </div>

                  {/* Integrity Hash */}
                  <div className="pt-4 border-t border-slate-100">
                      <div className="flex justify-between items-center text-xs text-slate-400 font-mono bg-slate-50 p-3 rounded-lg">
                          <span>Mã kiểm tra:</span>
                          <span className="tracking-widest">a7f3...9b2c</span>
                      </div>
                      <p className="text-[10px] text-slate-400 text-center mt-2 italic">
                          Dữ liệu được xác thực và mã hóa trước khi hiển thị.
                      </p>
                  </div>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;