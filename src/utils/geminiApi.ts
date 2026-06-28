import { KPIData, MappingResult } from '../types';
import { GROUP_BUSINESS, GROUP_TECH } from '../constants/groups';

interface ReportData {
  kpiData: KPIData;
  mappings: MappingResult[];
  businessGroupCount: number;
  techGroupCount: number;
  unclassifiedCount: number;
  totalDepartments: number;
  topDepartments: { name: string; count: number }[];
  bottomDepartments: { name: string; count: number }[];
  positionDistribution: Record<string, number>;
  educationDistribution: Record<string, number>;
  statusDistribution: Record<string, number>;
}

export async function generateGeminiReport(
  apiKey: string,
  data: ReportData
): Promise<string> {
  const prompt = `Bạn là chuyên gia phân tích nhân sự. Hãy viết báo cáo phân tích nhân sự bằng tiếng Việt dựa trên dữ liệu sau:

## Dữ liệu tổng hợp:
- Tổng số nhân sự: ${data.kpiData.totalEmployees}
- Nhóm "${GROUP_BUSINESS.groupName}": ${data.businessGroupCount} người (${((data.businessGroupCount / data.kpiData.totalEmployees) * 100).toFixed(1)}%)
- Nhóm "${GROUP_TECH.groupName}": ${data.techGroupCount} người (${((data.techGroupCount / data.kpiData.totalEmployees) * 100).toFixed(1)}%)
- Chưa phân loại: ${data.unclassifiedCount} người
- Tổng số phòng ban/bộ phận: ${data.totalDepartments}

## Phân bổ theo bộ phận:
${Object.entries(data.kpiData.departmentCounts)
    .sort(([, a], [, b]) => b - a)
    .map(([dept, count]) => `- ${dept}: ${count} người`)
    .join('\n')}

## Top bộ phận đông nhân sự nhất:
${data.topDepartments.map((d) => `- ${d.name}: ${d.count} người`).join('\n')}

## Bộ phận ít nhân sự nhất:
${data.bottomDepartments.map((d) => `- ${d.name}: ${d.count} người`).join('\n')}

## Phân bổ theo chức vụ:
${Object.entries(data.positionDistribution)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 15)
    .map(([pos, count]) => `- ${pos}: ${count} người`)
    .join('\n')}

## Phân bổ theo trình độ:
${Object.entries(data.educationDistribution)
    .sort(([, a], [, b]) => b - a)
    .map(([edu, count]) => `- ${edu}: ${count} người`)
    .join('\n')}

## Phân bổ theo trạng thái:
${Object.entries(data.statusDistribution)
    .sort(([, a], [, b]) => b - a)
    .map(([status, count]) => `- ${status}: ${count} người`)
    .join('\n')}

---

Hãy viết báo cáo phân tích theo đúng cấu trúc sau (dùng markdown):

# BÁO CÁO PHÂN TÍCH NHÂN SỰ

## 1. Tóm tắt tổng quan nhân sự
(Tổng quan số lượng, cơ cấu tổ chức)

## 2. Phân tích nhóm Phát Triển Kinh Doanh & Sản Phẩm
(Chi tiết từng bộ phận, nhận xét về quy mô, vai trò)

## 3. Phân tích nhóm Kỹ Thuật & Vận Hành
(Chi tiết từng bộ phận, nhận xét về quy mô, vai trò)

## 4. So sánh tỷ trọng giữa 2 nhóm
(Phân tích tỷ lệ, đánh giá cân bằng)

## 5. Các bộ phận đông nhân sự nhất
(Liệt kê và phân tích)

## 6. Các bộ phận ít nhân sự nhất
(Liệt kê và phân tích rủi ro)

## 7. Nhận diện bất thường hoặc rủi ro
(Phát hiện các điểm bất thường trong dữ liệu)

## 8. Gợi ý cân bằng nguồn lực
(Đề xuất điều chỉnh phân bổ nhân sự)

## 9. Đề xuất hành động cho lãnh đạo
(Các bước cụ thể cần thực hiện)

Viết chuyên nghiệp, chi tiết, có số liệu cụ thể.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
        },
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    if (response.status === 400) {
      throw new Error('API Key không hợp lệ hoặc request sai định dạng. Vui lòng kiểm tra lại API Key.');
    }
    if (response.status === 403) {
      throw new Error('API Key không có quyền truy cập. Vui lòng kiểm tra lại API Key.');
    }
    if (response.status === 429) {
      throw new Error('Đã vượt quá giới hạn request. Vui lòng thử lại sau.');
    }
    throw new Error(
      `Lỗi từ Gemini API: ${response.status} - ${errorData?.error?.message || 'Unknown error'}`
    );
  }

  const result = await response.json();
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error('Không nhận được phản hồi từ Gemini API. Vui lòng thử lại.');
  }

  return text;
}
