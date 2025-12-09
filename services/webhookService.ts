import { DistrictData } from "../types";
import { getAQIStandard } from "../constants";

const WEBHOOK_URL = 'https://phamhoangbaochau.app.n8n.cloud/webhook/pm25-alert';

export interface AlertPayload {
  timestamp: string;
  timeframe: string;
  summary: ReturnType<typeof getAQIStandard>; // Use the precise JSON structure from constants
  high_risk_areas: {
    name: string;
    pm25: number;
    level: string;
  }[];
  raw_data_count: number;
}

export const sendToN8n = async (
  districts: DistrictData[],
  timeframeLabel: string,
  generalInsight: any, // Keeping for compatibility, but mainly using getAQIStandard now
  avgPm25: number
): Promise<boolean> => {
  
  // Lọc ra các quận có chỉ số không tốt (ví dụ > 35 là bắt đầu Moderate)
  const highRisk = districts
    .filter(d => d.pm25 > 35.4)
    .map(d => ({
      name: d.name,
      pm25: Math.round(d.pm25),
      level: d.level
    }))
    .sort((a, b) => b.pm25 - a.pm25); // Sắp xếp giảm dần

  // Sử dụng hàm getAQIStandard để lấy đúng format JSON yêu cầu
  const summaryInfo = getAQIStandard(avgPm25);

  const payload: AlertPayload = {
    timestamp: new Date().toISOString(),
    timeframe: timeframeLabel,
    summary: summaryInfo,
    high_risk_areas: highRisk,
    raw_data_count: districts.length
  };

  try {
    // CẬP NHẬT QUAN TRỌNG ĐỂ SỬA LỖI FAILED TO FETCH (CORS):
    // 1. Sử dụng mode: 'no-cors'.
    // 2. Không set 'Content-Type': 'application/json'.
    // 3. Thay vào đó dùng 'text/plain'. n8n sẽ nhận được body là chuỗi JSON raw.
    
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors', 
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify(payload),
    });

    // Vì response là opaque nên không thể check response.ok. 
    console.log("Đã gửi signal đến n8n (no-cors mode) với dữ liệu chuẩn USEPA");
    return true;

  } catch (error) {
    console.error("Lỗi kết nối Webhook:", error);
    return false;
  }
};