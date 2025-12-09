import { GoogleGenAI } from "@google/genai";
import { DistrictData } from "../types";

const createClient = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is not set.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeAirQuality = async (
  currentData: DistrictData[],
  timeframe: string
): Promise<string> => {
  const client = createClient();
  if (!client) return "⚠️ Chức năng phân tích tạm thời gián đoạn do thiếu kết nối.";

  // Calculate high risk areas for context
  const highRiskAreas = currentData
    .filter(d => d.pm25 > 50)
    .map(d => d.name)
    .join(', ');

  const prompt = `
    Bạn là một "Trợ lý Sức khỏe & Không khí" thân thiện, ân cần dành cho người dân TP.HCM.
    Hãy xem xét dữ liệu dự báo bụi mịn PM2.5 cho khung giờ: ${timeframe}.
    
    Tóm tắt dữ liệu:
    - Khu vực cần chú ý (bụi cao): ${highRiskAreas || "Không có, không khí đều rất tốt!"}
    - Mức độ bụi trung bình: ${Math.round(currentData.reduce((a, b) => a + b.pm25, 0) / currentData.length)} µg/m³

    Hãy viết một lời nhắn gửi ngắn gọn (dưới 150 từ), giọng điệu ấm áp, đời thường (như một người bạn):
    1. Thông báo nhanh tình hình không khí chung (Ví dụ: "Hôm nay trời đẹp lắm..." hoặc "Hôm nay bụi hơi nhiều...").
    2. Nhắc nhở nhẹ nhàng những khu vực ${highRiskAreas} nếu có.
    3. Đưa ra 1 lời khuyên thực tế về lối sống (chạy bộ, phơi đồ, cafe sân thượng hay đóng cửa sổ).

    Tuyệt đối không dùng văn phong báo cáo khoa học cứng nhắc. Dùng emoji phù hợp.
  `;

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text || "Trợ lý đang nghỉ ngơi một chút, thử lại sau nhé!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Đang gặp chút trục trặc khi kết nối với Trợ lý AI. Bạn đợi xíu nhé.";
  }
};