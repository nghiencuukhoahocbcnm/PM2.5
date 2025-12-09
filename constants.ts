import { ForecastFrame, DistrictData, ComparisonDataPoint } from './types';

// Helper to determine risk level based on USEPA PM2.5 standards
export const getLevel = (pm25: number): DistrictData['level'] => {
  if (pm25 <= 12.0) return 'Good';
  if (pm25 <= 35.4) return 'Moderate';
  if (pm25 <= 55.4) return 'UnhealthyForSensitive';
  if (pm25 <= 150.4) return 'Unhealthy';
  if (pm25 <= 250.4) return 'VeryUnhealthy';
  return 'Hazardous';
};

// Function to return standard JSON structure as requested
export const getAQIStandard = (pm25: number) => {
  const level = getLevel(pm25);
  // Ensure we round for display if needed, but keeping precision for logic
  const val = Math.round(pm25);

  switch (level) {
    case 'Good':
      return {
        pm25_value: val,
        aqi_level: "Good",
        color_code: "#00E400",
        health_advice: "Không khí tốt, an toàn cho mọi người.",
        range: "0.0 – 12.0"
      };
    case 'Moderate':
      return {
        pm25_value: val,
        aqi_level: "Moderate",
        color_code: "#FFFF00",
        health_advice: "Chấp nhận được, người nhạy cảm nên hạn chế tiếp xúc lâu ngoài trời.",
        range: "12.1 – 35.4"
      };
    case 'UnhealthyForSensitive':
      return {
        pm25_value: val,
        aqi_level: "Unhealthy for Sensitive Groups",
        color_code: "#FF7E00",
        health_advice: "Người có bệnh tim/phổi, trẻ em, người già cần giảm hoạt động ngoài trời.",
        range: "35.5 – 55.4"
      };
    case 'Unhealthy':
      return {
        pm25_value: val,
        aqi_level: "Unhealthy",
        color_code: "#FF0000",
        health_advice: "Hạn chế ra ngoài. Người nhạy cảm nên đeo khẩu trang và dùng máy lọc khí.",
        range: "55.5 – 150.4"
      };
    case 'VeryUnhealthy':
      return {
        pm25_value: val,
        aqi_level: "Very Unhealthy",
        color_code: "#8F3F97",
        health_advice: "Mọi người tránh hoạt động ngoài trời; nhóm nhạy cảm nên ở trong nhà.",
        range: "150.5 – 250.4"
      };
    case 'Hazardous':
      return {
        pm25_value: val,
        aqi_level: "Hazardous",
        color_code: "#7E0023",
        health_advice: "Không ra ngoài. Nguy hiểm cho sức khỏe toàn dân.",
        range: "> 250.5"
      };
  }
};

// Humanized advice helper (Updated to match USEPA text)
export const getHumanizedInsight = (level: DistrictData['level']) => {
  switch (level) {
    case 'Good':
      return { 
        short: "Tốt", 
        message: "Không khí tốt, an toàn cho mọi người.", 
        icon: "🌿",
        color: "text-emerald-600",
        bg: "bg-emerald-50",
        border: "border-emerald-100"
      };
    case 'Moderate':
      return { 
        short: "Trung bình", 
        message: "Chấp nhận được, người nhạy cảm nên hạn chế tiếp xúc lâu ngoài trời.", 
        icon: "🌤️",
        color: "text-yellow-600",
        bg: "bg-yellow-50",
        border: "border-yellow-100"
      };
    case 'UnhealthyForSensitive':
      return { 
        short: "Kém (Nhạy cảm)", 
        message: "Người có bệnh tim/phổi, trẻ em, người già cần giảm hoạt động ngoài trời.", 
        icon: "😷",
        color: "text-orange-600",
        bg: "bg-orange-50",
        border: "border-orange-100"
      };
    case 'Unhealthy':
      return { 
        short: "Kém", 
        message: "Hạn chế ra ngoài. Người nhạy cảm nên đeo khẩu trang và dùng máy lọc khí.", 
        icon: "🌫️",
        color: "text-red-600",
        bg: "bg-red-50",
        border: "border-red-100"
      };
    case 'VeryUnhealthy':
      return { 
        short: "Rất kém", 
        message: "Mọi người tránh hoạt động ngoài trời; nhóm nhạy cảm nên ở trong nhà.", 
        icon: "🚨",
        color: "text-purple-700",
        bg: "bg-purple-50",
        border: "border-purple-100"
      };
    case 'Hazardous':
      return { 
        short: "Nguy hại", 
        message: "Không ra ngoài. Nguy hiểm cho sức khỏe toàn dân.", 
        icon: "☠️",
        color: "text-rose-900",
        bg: "bg-rose-50",
        border: "border-rose-100"
      };
  }
};

// --- DYNAMIC DATA GENERATOR ---

// Lấy giờ hiện tại để làm mốc
const currentHour = new Date().getHours();

// Định nghĩa loại khu vực để tạo sự phân hóa dữ liệu
type AreaType = 'urban' | 'industrial' | 'green' | 'traffic';

interface DistrictCoord {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: AreaType; // Thêm loại khu vực
  radius: number; // Bán kính hiển thị trên bản đồ (mét)
}

// Full list of HCMC Districts with Area Types and Radius (No Images)
const DISTRICT_COORDS: DistrictCoord[] = [
  // Trung tâm & Đô thị (Urban/Traffic)
  { id: 'd1', name: 'Quận 1', lat: 10.7769, lng: 106.7009, type: 'traffic', radius: 1500 },
  { id: 'd3', name: 'Quận 3', lat: 10.7843, lng: 106.6844, type: 'traffic', radius: 1200 },
  { id: 'd4', name: 'Quận 4', lat: 10.7578, lng: 106.7072, type: 'urban', radius: 1100 },
  { id: 'd5', name: 'Quận 5', lat: 10.7540, lng: 106.6633, type: 'urban', radius: 1200 },
  { id: 'd6', name: 'Quận 6', lat: 10.7480, lng: 106.6352, type: 'urban', radius: 1500 },
  { id: 'd8', name: 'Quận 8', lat: 10.7240, lng: 106.6286, type: 'urban', radius: 2000 },
  { id: 'd10', name: 'Quận 10', lat: 10.7715, lng: 106.6674, type: 'traffic', radius: 1300 },
  { id: 'd11', name: 'Quận 11', lat: 10.7630, lng: 106.6501, type: 'urban', radius: 1300 },
  { id: 'phunhuan', name: 'Phú Nhuận', lat: 10.7991, lng: 106.6802, type: 'urban', radius: 1300 },
  { id: 'binhthanh', name: 'Bình Thạnh', lat: 10.8106, lng: 106.7091, type: 'traffic', radius: 2000 },
  { id: 'tanbinh', name: 'Tân Bình', lat: 10.8015, lng: 106.6523, type: 'traffic', radius: 2000 },
  { id: 'tanphu', name: 'Tân Phú', lat: 10.7900, lng: 106.6281, type: 'urban', radius: 1800 },
  
  // Vùng ven & Công nghiệp (Industrial)
  { id: 'thuduc', name: 'TP. Thủ Đức', lat: 10.8494, lng: 106.7537, type: 'industrial', radius: 4500 },
  { id: 'binhtan', name: 'Bình Tân', lat: 10.7652, lng: 106.6038, type: 'industrial', radius: 2500 },
  { id: 'd12', name: 'Quận 12', lat: 10.8672, lng: 106.6466, type: 'industrial', radius: 3000 },
  { id: 'govap', name: 'Gò Vấp', lat: 10.8387, lng: 106.6708, type: 'urban', radius: 2200 },

  // Ngoại thành & Cây xanh (Green/Rural)
  { id: 'd7', name: 'Quận 7', lat: 10.7340, lng: 106.7138, type: 'green', radius: 2500 },
  { id: 'nhabe', name: 'H. Nhà Bè', lat: 10.6952, lng: 106.7048, type: 'green', radius: 3500 },
  { id: 'binhchanh', name: 'H. Bình Chánh', lat: 10.6873, lng: 106.5915, type: 'green', radius: 4000 },
  { id: 'hocmon', name: 'H. Hóc Môn', lat: 10.8860, lng: 106.5912, type: 'green', radius: 3500 },
  { id: 'cuchi', name: 'H. Củ Chi', lat: 11.0067, lng: 106.5132, type: 'green', radius: 8000 },
  { id: 'cangio', name: 'H. Cần Giờ', lat: 10.4114, lng: 106.9546, type: 'green', radius: 10000 },
];

// Hàm sinh dữ liệu quận dựa trên thời gian, độ nhiễu và loại khu vực
const generateDistricts = (baseModifier: number, hourOffset: number): DistrictData[] => {
  // Mô phỏng: Giờ cao điểm (7-9h sáng, 17-19h chiều) bụi sẽ cao hơn
  const simulatedHour = (currentHour + hourOffset) % 24;
  const isRushHour = (simulatedHour >= 7 && simulatedHour <= 9) || (simulatedHour >= 17 && simulatedHour <= 19);
  
  return DISTRICT_COORDS.map(d => {
    let basePm25 = 20; // Default base

    // Điều chỉnh base theo loại khu vực - REALISTIC HCMC SETTINGS
    switch (d.type) {
        case 'green':
            // Ngoại thành: Thường là Good (0-12) hoặc chớm Moderate (12-35)
            basePm25 = 10 + Math.random() * 15; // Range: 10 - 25
            break;
        case 'urban':
            // Đô thị: Thường xuyên Moderate (12-35) đến UnhealthyForSensitive (35-55)
            basePm25 = 25 + Math.random() * 25; // Range: 25 - 50
            break;
        case 'traffic':
            // Giao thông lớn: Thường xuyên UnhealthyForSensitive, giờ cao điểm lên Unhealthy (>55)
            basePm25 = 35 + Math.random() * 30; // Range: 35 - 65
            if (isRushHour) basePm25 += 20; // Spike: Range 55 - 85
            break;
        case 'industrial':
             // Công nghiệp: Unhealthy (55-150) là chuyện thường
            basePm25 = 55 + Math.random() * 40; // Range: 55 - 95
            break;
    }

    // Thêm yếu tố thời gian chung & baseModifier
    basePm25 += baseModifier;

    // Random variation cuối cùng và LÀM TRÒN SỐ
    const finalPm25 = Math.round(Math.max(2, basePm25 + (Math.random() - 0.5) * 8));

    return {
      ...d,
      pm25: finalPm25,
      aqi: Math.round(finalPm25 * 2.5), // AQI US approximate conversion
      level: getLevel(finalPm25),
      path: ""
    };
  });
};

// Export hàm này để Dashboard có thể gọi lại nhằm tạo dữ liệu mới
export const getForecastData = (): ForecastFrame[] => [
  { timestamp: 'now', districts: generateDistricts(0, 0) },
  { timestamp: 'plus24', districts: generateDistricts(5, 24) }, // Dự báo ngày mai ô nhiễm hơn xíu
  { timestamp: 'plus48', districts: generateDistricts(-10, 48) }, // Ngày kia mưa, sạch hơn
];

// Initial Load Data
export const FORECAST_DATA = getForecastData();

// --- CHART DATA GENERATION WITH SMOOTHING ---

const getStatusText = (pm25: number) => {
  const info = getAQIStandard(pm25);
  return { status: info.aqi_level, desc: info.health_advice };
};

export const getChartDataForecast = () => {
  const rawData: number[] = [];
  
  // 1. Generate Raw Data based on Diurnal Cycle (Chu kỳ ngày đêm thực tế)
  // Thường thấp vào sáng sớm, cao vào giờ cao điểm sáng, giảm trưa, cao giờ cao điểm chiều
  for (let i = 0; i < 24; i++) {
    const d = new Date();
    d.setHours(currentHour + i);
    const h = d.getHours();

    // HCMC Realistic Base: ~35-40 average
    let baseVal = 35; 
    
    // Giả lập chu kỳ 2 đỉnh (morning rush & evening rush)
    if ((h >= 6 && h <= 9) || (h >= 17 && h <= 20)) {
        baseVal += 30; // Cao điểm (lên tới 65 - Unhealthy)
    } else if (h >= 10 && h <= 16) {
        baseVal += 15; // Ban ngày (lên tới 50 - Sensitive)
    } else {
        baseVal -= 10; // Ban đêm (xuống 25 - Moderate)
    }
    
    // Thêm nhiễu ngẫu nhiên
    const noise = (Math.random() - 0.5) * 10; 
    rawData.push(Math.max(5, baseVal + noise));
  }

  // 2. Apply Moving Average (Window size = 3) to smooth
  const smoothedData: number[] = [];
  for (let i = 0; i < rawData.length; i++) {
    const prev = rawData[i - 1] || rawData[i];
    const curr = rawData[i];
    const next = rawData[i + 1] || rawData[i];
    
    // Trung bình trượt
    const avg = (prev + curr + next) / 3;
    smoothedData.push(avg);
  }

  // 3. Apply Variation Clamping (Max change 5 units per hour)
  const finalData: any[] = [];
  let previousValue = smoothedData[0];

  for (let i = 0; i < 24; i++) {
    const d = new Date();
    d.setHours(currentHour + i);
    const hourLabel = `${d.getHours()}:00`;
    
    let currentValue = smoothedData[i];

    // Clamping: Nếu chênh lệch quá 5 so với giờ trước, kéo nó lại
    if (i > 0) {
        const diff = currentValue - previousValue;
        const maxDiff = 5; 
        if (Math.abs(diff) > maxDiff) {
            currentValue = previousValue + (Math.sign(diff) * maxDiff);
        }
    }
    
    previousValue = currentValue;
    const finalPm25 = Math.round(currentValue); // Làm tròn số liệu biểu đồ
    const info = getHumanizedInsight(getLevel(finalPm25));

    finalData.push({
      hour: hourLabel,
      pm25: finalPm25,
      status: info.short,
      description: info.message
    });
  }

  return finalData;
};

export const CHART_DATA_FORECAST = getChartDataForecast();

// Comparison Data
export const CHART_DATA_COMPARISON: ComparisonDataPoint[] = Array.from({ length: 12 }, (_, i) => ({
  hour: `+${(i + 1) * 4}h`,
  baseline: Math.floor(40 + Math.random() * 30),
  hybrid: Math.floor(40 + Math.random() * 20 + (i % 2 === 0 ? 5 : -5)), // Ổn định hơn
}));

// Accuracy Data
export const ACCURACY_OVER_TIME_DATA = [
  { hour: '4h', baseline: 82, hybrid: 96 },
  { hour: '8h', baseline: 78, hybrid: 95 },
  { hour: '12h', baseline: 74, hybrid: 94 },
  { hour: '16h', baseline: 69, hybrid: 93 },
  { hour: '20h', baseline: 65, hybrid: 92 },
  { hour: '24h', baseline: 58, hybrid: 90 }, 
  { hour: '32h', baseline: 50, hybrid: 88 },
  { hour: '40h', baseline: 45, hybrid: 86 },
  { hour: '48h', baseline: 42, hybrid: 85 },
];

export const SCIENTIFIC_METRICS = [
  { model: "Mô hình Cơ sở", accuracy: 68.5, precision: 64.2, recall: 60.8, f1: 62.4 },
  { model: "Mô hình Lai (AOD)", accuracy: 92.1, precision: 89.5, recall: 90.2, f1: 89.8 }
];

export const SCIENTIFIC_CHART_DATA = [
  { metric: "Độ chính xác", baseline: 68.5, hybrid: 92.1 },
  { metric: "Độ chuẩn", baseline: 64.2, hybrid: 89.5 },
  { metric: "Độ nhạy", baseline: 60.8, hybrid: 90.2 },
  { metric: "Điểm F1", baseline: 62.4, hybrid: 89.8 },
];

export const CONFUSION_MATRIX_LABELS = ['Tốt', 'T.Bình', 'Kém', 'Nguy hại'];

export const CONFUSION_MATRIX_DATA = {
  baseline: [
    [35, 10, 5, 0],
    [8, 40, 12, 5],
    [2, 15, 30, 8],
    [0, 5, 10, 15]
  ],
  hybrid: [
    [48, 2, 0, 0],
    [3, 58, 4, 0],
    [0, 5, 45, 5],
    [0, 0, 3, 27]
  ]
};