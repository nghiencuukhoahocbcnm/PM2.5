
import React, { useState } from 'react';
import { Database, Server, Cpu, Layers, Microscope, Factory, HeartPulse, X, ArrowRight, ShieldAlert } from 'lucide-react';

const TechnicalInfo: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState<{title: string, content: string, icon: any, color: string} | null>(null);

  const TOPICS = [
    {
      id: 'what',
      title: "PM2.5 là gì?",
      icon: <Microscope className="w-8 h-8" />,
      color: "text-blue-600 bg-blue-50 border-blue-100",
      content: "PM2.5 là những hạt bụi siêu nhỏ lơ lửng trong không khí. Kích thước của chúng chỉ bằng 1/30 sợi tóc của bạn thôi! Vì quá nhỏ, chúng ta không thể nhìn thấy bằng mắt thường, nhưng chúng có thể len lỏi vào sâu bên trong cơ thể."
    },
    {
      id: 'source',
      title: "Nguồn gốc từ đâu?",
      icon: <Factory className="w-8 h-8" />,
      color: "text-orange-600 bg-orange-50 border-orange-100",
      content: "Chúng sinh ra từ hoạt động hàng ngày của con người: khói xe máy, ô tô, bụi từ các nhà máy công nghiệp, công trình xây dựng, hay việc đốt rác và rơm rạ. Đôi khi, cháy rừng hoặc bụi từ xa bay tới cũng làm tăng nồng độ PM2.5."
    },
    {
      id: 'impact',
      title: "Ảnh hưởng sức khỏe",
      icon: <HeartPulse className="w-8 h-8" />,
      color: "text-rose-600 bg-rose-50 border-rose-100",
      content: "Đây là 'kẻ thù vô hình' nguy hiểm. Khi hít vào, PM2.5 đi thẳng vào phổi và thậm chí ngấm vào máu. Về ngắn hạn, nó gây ho, khó thở, cay mắt. Về lâu dài, nó làm tăng nguy cơ mắc bệnh tim mạch, đột quỵ và các bệnh hô hấp mãn tính."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-10">
      
      {/* Interactive Intro Section */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-800 text-center">Khám phá về PM2.5</h2>
        <p className="text-slate-500 text-center max-w-2xl mx-auto text-sm">Bấm vào các biểu tượng bên dưới để tìm hiểu xem "kẻ thù vô hình" này là gì và tại sao chúng ta cần đề phòng nhé.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          {TOPICS.map((topic) => (
            <button 
              key={topic.id}
              onClick={() => setSelectedTopic(topic)}
              className={`p-6 rounded-3xl border transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group flex flex-col items-center text-center gap-4 ${topic.color} bg-white border-slate-200 hover:border-current`}
            >
              <div className={`p-4 rounded-2xl ${topic.color} bg-opacity-20`}>
                {topic.icon}
              </div>
              <h3 className="font-bold text-lg text-slate-800 group-hover:text-current transition-colors">
                {topic.title}
              </h3>
              <div className="mt-auto flex items-center text-xs font-bold uppercase tracking-wider opacity-60 group-hover:opacity-100 transition-opacity">
                Xem chi tiết <ArrowRight className="w-3 h-3 ml-1" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedTopic && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedTopic(null)}>
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl transform transition-all scale-100 relative" onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setSelectedTopic(null)}
              className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${selectedTopic.color} bg-opacity-20 text-current`}>
              {selectedTopic.icon}
            </div>

            <h3 className="text-2xl font-bold text-slate-800 mb-4">{selectedTopic.title}</h3>
            <p className="text-slate-600 leading-relaxed text-lg">
              {selectedTopic.content}
            </p>
            
            <div className="mt-8 pt-6 border-t border-slate-100">
               <div className="flex gap-3 bg-slate-50 p-4 rounded-xl">
                  <ShieldAlert className="w-6 h-6 text-teal-600 shrink-0" />
                  <p className="text-sm text-slate-600 italic">
                    <span className="font-bold text-teal-700 not-italic">Lời khuyên:</span> Hãy thường xuyên theo dõi chỉ số trên ứng dụng này để bảo vệ bản thân khi ra đường nhé!
                  </p>
               </div>
            </div>
          </div>
        </div>
      )}

      <hr className="border-slate-200 my-8" />

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 p-6 text-white">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Cpu className="w-5 h-5" /> Chi tiết kỹ thuật hệ thống
          </h2>
        </div>
        
        <div className="p-8 space-y-10">
          
          {/* Data Sources */}
          <section>
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Database className="w-5 h-5 text-teal-600" /> Dữ liệu đầu vào
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-200 transition-colors">
                <div className="font-bold text-slate-700 mb-1">Trạm mặt đất</div>
                <div className="text-xs text-slate-400 uppercase font-bold mb-2">OpenAQ</div>
                <div className="text-sm text-slate-600">Dữ liệu thực tế từ các trạm quan trắc rải rác trong thành phố (Lãnh sự quán, trạm địa phương).</div>
              </div>
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-200 transition-colors">
                <div className="font-bold text-slate-700 mb-1">Vệ tinh NASA</div>
                <div className="text-xs text-slate-400 uppercase font-bold mb-2">MODIS AOD</div>
                <div className="text-sm text-slate-600">Nhìn từ vũ trụ: Đo độ dày quang học của tầng khí quyển để ước tính bụi ở nơi không có trạm đo.</div>
              </div>
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-200 transition-colors">
                <div className="font-bold text-slate-700 mb-1">Thời tiết</div>
                <div className="text-xs text-slate-400 uppercase font-bold mb-2">OpenWeather</div>
                <div className="text-sm text-slate-600">Gió và độ ẩm ảnh hưởng lớn đến việc bụi bay đi hay đọng lại.</div>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Model Architecture */}
          <section>
             <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" /> Cách AI hoạt động
            </h3>
            <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
              <ul className="space-y-4 text-slate-700">
                <li className="flex gap-4 items-start">
                  <span className="w-6 h-6 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-xs mt-0.5">1</span>
                  <span>
                    <strong className="text-indigo-900">Học hỏi:</strong> Mô hình Random Forest học quy luật từ dữ liệu quá khứ (khi trời nóng, gió nhẹ thì bụi thường cao).
                  </span>
                </li>
                <li className="flex gap-4 items-start">
                  <span className="w-6 h-6 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-xs mt-0.5">2</span>
                  <span>
                    <strong className="text-indigo-900">Kết hợp:</strong> Dùng ảnh vệ tinh để "nhìn" toàn cảnh thành phố, lấp đầy khoảng trống giữa các trạm đo.
                  </span>
                </li>
                <li className="flex gap-4 items-start">
                  <span className="w-6 h-6 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-xs mt-0.5">3</span>
                  <span>
                    <strong className="text-indigo-900">Dự báo:</strong> Tính toán khả năng ô nhiễm trong 48 giờ tới để đưa ra cảnh báo sớm.
                  </span>
                </li>
              </ul>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default TechnicalInfo;
