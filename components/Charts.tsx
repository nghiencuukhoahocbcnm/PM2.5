import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar
} from 'recharts';
import { 
  CHART_DATA_COMPARISON, 
  CHART_DATA_FORECAST, 
  CONFUSION_MATRIX_DATA,
  CONFUSION_MATRIX_LABELS,
  ACCURACY_OVER_TIME_DATA,
  SCIENTIFIC_CHART_DATA,
  SCIENTIFIC_METRICS
} from '../constants';
import { TrendingUp, Activity, CheckCircle2, HelpCircle, Trophy, Grid3X3, ArrowRight, MapPin, Satellite, ScanEye, Lightbulb, Timer, ClipboardList, BarChart2 } from 'lucide-react';

const Charts: React.FC = () => {

  // Helper function để tính tổng mẫu và độ chính xác từ Matrix
  const calculateAccuracy = (matrix: number[][]) => {
    let correct = 0;
    let total = 0;
    matrix.forEach((row, i) => {
      row.forEach((val, j) => {
        total += val;
        if (i === j) correct += val;
      });
    });
    return total === 0 ? 0 : (correct / total * 100).toFixed(1);
  };

  const baselineAcc = calculateAccuracy(CONFUSION_MATRIX_DATA.baseline);
  const hybridAcc = calculateAccuracy(CONFUSION_MATRIX_DATA.hybrid);

  // Custom Tooltip cho Area Chart để hiển thị text mô tả
  const CustomAreaTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-slate-100 shadow-md rounded-xl">
          <p className="font-bold text-slate-700 mb-1 text-sm">{label}</p>
          <div className="flex items-center gap-2 mb-1">
             <span className="w-2 h-2 rounded-full bg-teal-500"></span>
             <span className="text-teal-700 font-bold text-lg">{data.pm25} µg/m³</span>
          </div>
          <div className="pt-1 border-t border-slate-100 mt-1">
             <p className={`text-xs font-bold uppercase ${
                data.pm25 <= 35 ? 'text-emerald-600' : 
                data.pm25 <= 75 ? 'text-yellow-600' : 
                data.pm25 <= 150 ? 'text-orange-600' : 'text-red-600'
             }`}>
                {data.status}
             </p>
             <p className="text-xs text-slate-500">{data.description}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const renderConfusionMatrix = (title: string, matrix: number[][], isHybrid: boolean) => (
    <div className={`p-5 rounded-2xl border ${isHybrid ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-slate-200 shadow-sm'}`}>
      <div className="flex justify-between items-center mb-4">
        <h4 className={`font-bold ${isHybrid ? 'text-indigo-800' : 'text-slate-700'}`}>{title}</h4>
        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${isHybrid ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-200 text-slate-600'}`}>
          Độ chính xác: {isHybrid ? hybridAcc : baselineAcc}%
        </span>
      </div>
      
      <div className="relative">
        {/* Y-axis Label */}
        <div className="absolute -left-6 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Thực tế
        </div>

        <div className="grid grid-cols-5 gap-1 text-center text-xs">
          {/* Header Row */}
          <div className="font-bold text-slate-400 flex items-end justify-center pb-1">Dự báo ➝</div>
          {CONFUSION_MATRIX_LABELS.map((label, i) => (
            <div key={i} className="font-bold text-slate-600 pb-1">{label}</div>
          ))}

          {/* Data Rows */}
          {matrix.map((row, i) => (
            <React.Fragment key={i}>
              <div className="font-bold text-slate-600 flex items-center justify-end pr-2">{CONFUSION_MATRIX_LABELS[i]}</div>
              {row.map((val, j) => {
                // Color scaling logic based on value and whether it's diagonal (correct)
                const isDiagonal = i === j;
                let bgClass = 'bg-slate-50';
                let textClass = 'text-slate-400';

                if (val > 0) {
                   if (isDiagonal) {
                     // Correct predictions: Green/Indigo intensity
                     if (val > 40) bgClass = isHybrid ? 'bg-indigo-600' : 'bg-emerald-600';
                     else if (val > 20) bgClass = isHybrid ? 'bg-indigo-500' : 'bg-emerald-500';
                     else bgClass = isHybrid ? 'bg-indigo-400' : 'bg-emerald-400';
                     textClass = 'text-white font-bold';
                   } else {
                     // Incorrect: Red/Orange intensity
                     bgClass = 'bg-rose-100';
                     textClass = 'text-rose-600 font-medium';
                     if (val > 10) { bgClass = 'bg-rose-200'; textClass = 'text-rose-800 font-bold'; }
                   }
                }

                return (
                  <div key={j} className={`h-10 flex items-center justify-center rounded-md ${bgClass} ${textClass} transition-all hover:scale-105 cursor-default`} title={`Thực tế: ${CONFUSION_MATRIX_LABELS[i]}, Dự báo: ${CONFUSION_MATRIX_LABELS[j]}: ${val} mẫu`}>
                    {val}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-12 animate-fade-in-up pb-10">
      
      {/* Introduction Text for Accuracy */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 flex gap-4">
        <div className="bg-white p-2 rounded-full h-fit shadow-sm text-blue-600">
            <HelpCircle className="w-6 h-6" />
        </div>
        <div>
            <h4 className="font-bold text-blue-900 text-lg mb-1">Độ chính xác được đo lường như thế nào?</h4>
            <p className="text-blue-800 text-sm leading-relaxed">
                Biểu đồ dưới đây so sánh <span className="font-bold">giá trị PM2.5 dự báo</span> và <span className="font-bold">Độ chính xác (Accuracy)</span> của hai mô hình. 
                Sử dụng dữ liệu kiểm thử thực tế từ tháng 10/2023.
            </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Main Forecast Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-teal-600" />
            Dự báo xu hướng PM2.5 (Giá trị)
          </h3>
          <p className="text-sm text-slate-500 mb-6">Biến động PM2.5 trung bình toàn thành phố trong 24 giờ tới.</p>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CHART_DATA_FORECAST} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPm25" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="hour" stroke="#94a3b8" style={{ fontSize: '12px' }} />
                <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} label={{ value: 'µg/m³', angle: -90, position: 'insideLeft', style: {fontSize: '12px', fill: '#94a3b8'} }} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip content={<CustomAreaTooltip />} />
                <Area type="monotone" dataKey="pm25" stroke="#0d9488" fillOpacity={1} fill="url(#colorPm25)" name="PM2.5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Accuracy Over Time Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Timer className="w-5 h-5 text-indigo-600" />
            Độ chính xác theo thời gian (%)
          </h3>
          <p className="text-sm text-slate-500 mb-6">Mô hình Lai duy trì độ chính xác cao hơn khi dự báo xa (24h-48h).</p>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ACCURACY_OVER_TIME_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="hour" stroke="#94a3b8" style={{ fontSize: '12px' }} tickFormatter={(val) => `+${val}`} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" style={{ fontSize: '12px' }} label={{ value: 'Độ chính xác (%)', angle: -90, position: 'insideLeft', style: {fontSize: '12px', fill: '#94a3b8'} }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`${value}%`, '']}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Line type="monotone" dataKey="baseline" stroke="#94a3b8" strokeWidth={2} name="Mô hình Cơ sở" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="hybrid" stroke="#6366f1" strokeWidth={3} name="Mô hình Lai (RF + AOD)" activeDot={{ r: 8 }} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* NEW SECTION: Scientific Evaluation Metrics */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-teal-600" />
                    Đánh giá Chỉ số Khoa học (Evaluation Metrics)
                </h3>
                <p className="text-sm text-slate-500 mt-1">So sánh chi tiết các chỉ số thống kê quan trọng trong học máy.</p>
            </div>
            <div className="flex gap-2">
               <span className="flex items-center gap-1.5 text-xs font-medium px-3 py-1 bg-slate-100 rounded-full text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> Mô hình Cơ sở
               </span>
               <span className="flex items-center gap-1.5 text-xs font-medium px-3 py-1 bg-indigo-50 rounded-full text-indigo-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span> Mô hình Lai
               </span>
            </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Scientific Bar Chart */}
            <div className="space-y-4">
               <h4 className="font-bold text-slate-700 flex items-center gap-2 text-sm">
                  <BarChart2 className="w-4 h-4" /> Biểu đồ so sánh
               </h4>
               <div className="h-[250px] w-full bg-slate-50/50 rounded-xl border border-slate-100 p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SCIENTIFIC_CHART_DATA} barGap={8} barCategoryGap="20%">
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                       <XAxis dataKey="metric" stroke="#64748b" style={{ fontSize: '11px', fontWeight: 'bold' }} />
                       <YAxis stroke="#64748b" style={{ fontSize: '11px' }} domain={[0, 100]} />
                       <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                          formatter={(value: number) => [`${value}%`, '']}
                       />
                       <Bar dataKey="baseline" name="Mô hình Cơ sở" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                       <Bar dataKey="hybrid" name="Mô hình Lai" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Scientific Table */}
            <div className="space-y-4">
                <h4 className="font-bold text-slate-700 flex items-center gap-2 text-sm">
                   <Grid3X3 className="w-4 h-4" /> Bảng số liệu chi tiết
                </h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs">
                            <tr>
                                <th className="px-4 py-3">Tên Mô hình</th>
                                <th className="px-4 py-3 text-center text-teal-700">Độ chính xác (Accuracy)</th>
                                <th className="px-4 py-3 text-center">Độ chuẩn (Precision)</th>
                                <th className="px-4 py-3 text-center">Độ nhạy (Recall)</th>
                                <th className="px-4 py-3 text-center">Điểm F1</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                            {SCIENTIFIC_METRICS.map((item, idx) => (
                                <tr key={idx} className={idx % 2 === 1 ? 'bg-indigo-50/20' : ''}>
                                    <td className="px-4 py-3 font-medium text-slate-700">{item.model}</td>
                                    <td className="px-4 py-3 text-center font-bold text-teal-600 bg-teal-50/30">{item.accuracy}%</td>
                                    <td className="px-4 py-3 text-center text-slate-600">{item.precision}%</td>
                                    <td className="px-4 py-3 text-center text-slate-600">{item.recall}%</td>
                                    <td className="px-4 py-3 text-center font-bold text-indigo-600">{item.f1}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-500 space-y-1 mt-4">
                    <p><strong className="text-slate-700">Độ chuẩn (Precision):</strong> Tỉ lệ dự báo đúng trong tổng số lần dự báo là ô nhiễm.</p>
                    <p><strong className="text-slate-700">Độ nhạy (Recall):</strong> Tỉ lệ phát hiện được ô nhiễm trong tổng số trường hợp ô nhiễm thực tế.</p>
                    <p><strong className="text-slate-700">Điểm F1:</strong> Trung bình điều hòa giữa Precision và Recall, đánh giá tổng quát mô hình.</p>
                </div>
            </div>
        </div>
      </div>

      {/* Model Performance Report & Confusion Matrix */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
         <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Grid3X3 className="w-5 h-5 text-slate-600" />
                Báo cáo Hiệu suất Mô hình (Ma trận nhầm lẫn)
            </h3>
            <p className="text-sm text-slate-500 mt-1">So sánh chi tiết khả năng phân loại mức độ ô nhiễm của hai mô hình.</p>
         </div>

         <div className="p-6">
            <div className="flex flex-col md:flex-row gap-8 items-start">
               {/* Left: Matrices */}
               <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-6">
                  {renderConfusionMatrix("Mô hình Cơ sở", CONFUSION_MATRIX_DATA.baseline, false)}
                  {renderConfusionMatrix("Mô hình Lai (RF + AOD)", CONFUSION_MATRIX_DATA.hybrid, true)}
               </div>

               {/* Right: Analysis Text */}
               <div className="md:w-80 bg-slate-50 p-5 rounded-2xl border border-slate-100 shrink-0">
                  <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <ArrowRight className="w-4 h-4 text-teal-600" /> Tổng kết
                  </h4>
                  <ul className="space-y-4 text-sm text-slate-600">
                     <li className="flex gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>
                           Mô hình Lai đạt độ chính xác <strong className="text-indigo-700">{hybridAcc}%</strong>, vượt trội so với mức {baselineAcc}% của mô hình cơ sở.
                        </span>
                     </li>
                     <li className="flex gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>
                           <strong className="text-slate-800">Cải thiện rõ rệt:</strong> Khả năng phân loại đúng các mức độ ô nhiễm cao (Kém/Nguy hại) tăng mạnh nhờ dữ liệu AOD.
                        </span>
                     </li>
                     <li className="flex gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>
                           <strong className="text-slate-800">Giảm thiểu sai số:</strong> Các ô màu đỏ (dự báo sai) ở mô hình Lai ít hơn đáng kể so với mô hình cơ sở.
                        </span>
                     </li>
                  </ul>
                  <div className="mt-6 pt-4 border-t border-slate-200">
                    <p className="text-xs text-slate-400 italic">
                       * Đường chéo (Màu đậm): Dự báo đúng.<br/>
                       * Các ô còn lại (Màu đỏ): Dự báo sai.
                    </p>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Why AOD Makes a Difference (Educational) */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 text-white shadow-xl overflow-hidden relative">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative z-10">
            <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
                <Lightbulb className="w-6 h-6 text-yellow-400" />
                Giải mã công nghệ: Tại sao AOD giúp dự báo chính xác hơn?
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Baseline Explanation */}
                <div className="bg-white/5 rounded-2xl p-6 border border-white/10 flex flex-col">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-slate-700 rounded-lg text-slate-300">
                            <MapPin className="w-6 h-6" />
                        </div>
                        <h4 className="font-bold text-lg text-slate-200">Mô hình Cơ sở (Chỉ trạm đo)</h4>
                    </div>
                    <ul className="space-y-3 text-slate-400 text-sm leading-relaxed flex-1">
                        <li className="flex gap-3">
                            <span className="text-rose-400 font-bold">•</span>
                            <span>
                                <strong className="text-slate-300">Điểm mù không gian:</strong> TP.HCM rất rộng nhưng chỉ có vài trạm đo. Các khu vực xa trạm (như Quận 9, Bình Chánh) phải "đoán mò" dựa trên dữ liệu trung bình.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-rose-400 font-bold">•</span>
                            <span>
                                <strong className="text-slate-300">Bị động:</strong> Chỉ biết ô nhiễm khi bụi đã bay tới trạm đo. Khó phát hiện sớm các đám mây bụi từ xa bay tới.
                            </span>
                        </li>
                    </ul>
                    <div className="mt-4 pt-4 border-t border-white/5 text-xs text-slate-500 font-medium uppercase tracking-wide">
                        Độ chính xác giới hạn: ~68%
                    </div>
                </div>

                {/* Hybrid Explanation */}
                <div className="bg-indigo-500/20 rounded-2xl p-6 border border-indigo-500/30 flex flex-col relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none"></div>
                    <div className="relative z-10 flex flex-col h-full">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-indigo-600 rounded-lg text-white shadow-lg shadow-indigo-500/40">
                                <Satellite className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold text-lg text-white">Mô hình Lai (Tích hợp AOD)</h4>
                        </div>
                        <ul className="space-y-3 text-indigo-100 text-sm leading-relaxed flex-1">
                            <li className="flex gap-3">
                                <span className="text-teal-400 font-bold">•</span>
                                <span>
                                    <strong className="text-white">Phủ sóng toàn diện:</strong> Vệ tinh chụp ảnh toàn bộ thành phố. AOD (Độ dày quang học) giúp "nhìn thấy" mật độ hạt bụi ở cả những nơi không có trạm đo.
                                </span>
                            </li>
                            <li className="flex gap-3">
                                <span className="text-teal-400 font-bold">•</span>
                                <span>
                                    <strong className="text-white">Cái nhìn từ trên cao:</strong> Đo được tổng lượng bụi trong cả cột khí quyển, giúp dự báo chính xác hơn hướng di chuyển của ô nhiễm.
                                </span>
                            </li>
                        </ul>
                        <div className="mt-4 pt-4 border-t border-indigo-500/30 text-xs text-indigo-300 font-medium uppercase tracking-wide flex items-center gap-2">
                           <ScanEye className="w-4 h-4" /> Độ chính xác vượt trội: ~92%
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Charts;