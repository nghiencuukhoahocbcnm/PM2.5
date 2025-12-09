import React from 'react';
import { Heart, Wind, ShieldCheck, ArrowRight, Smile } from 'lucide-react';

interface HomeProps {
  onStart: () => void;
}

const Home: React.FC<HomeProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center max-w-4xl mx-auto space-y-12 animate-fade-in py-10">
      
      <div className="space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-semibold border border-emerald-100 shadow-sm">
          <Smile className="w-4 h-4 text-emerald-500" />
          <span>Vì sức khỏe của bạn</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-tight">
          Hít thở an lành, <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-600">Sống khỏe mỗi ngày</span>
        </h1>
        
        <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Theo dõi chất lượng không khí tại TP.HCM để bảo vệ sức khỏe của bạn.
        </p>

        <button 
          onClick={onStart}
          className="group bg-slate-900 text-white px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:bg-slate-800 hover:scale-105 transition-all flex items-center gap-3 mx-auto"
        >
          Xem bản đồ không khí <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mt-12">
        <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 mb-6 mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-xl mb-3 text-slate-800">Dự báo sớm 48h</h3>
          <p className="text-slate-500 leading-relaxed">Biết trước khi nào không khí tốt để lên kế hoạch dã ngoại, chạy bộ và các hoạt động ngoài trời khác.</p>
        </div>

        <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all">
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 mb-6 mx-auto">
            <Wind className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-xl mb-3 text-slate-800">Công nghệ thông minh</h3>
          <p className="text-slate-500 leading-relaxed">Kết hợp dữ liệu vệ tinh và mô hình AI để lấp đầy các "điểm mù", giúp dữ liệu luôn liền mạch.</p>
        </div>

        <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all">
          <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mb-6 mx-auto">
            <Heart className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-xl mb-3 text-slate-800">Trợ lý tận tâm</h3>
          <p className="text-slate-500 leading-relaxed">Không chỉ là con số, Gemini AI sẽ cho bạn lời khuyên sức khỏe như một người bạn.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;