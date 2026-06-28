# HR Dashboard Analytics

Web app phân tích dữ liệu nhân sự từ file Excel, hiển thị Dashboard trực quan và tạo báo cáo tự động bằng Google Gemini AI.

## Các tính năng chính

- 📊 **Upload & Phân tích Excel**: Tự động nhận diện cấu trúc file, sheet và dữ liệu nhân sự.
- 🤖 **Auto-Mapping bằng AI**: Tự động phân loại các bộ phận/phòng ban vào 2 nhóm chính sử dụng thuật toán Fuzzy Matching.
- 📈 **Dashboard Trực quan**: Hiển thị tổng quan KPIs, biểu đồ phân bổ nhân sự (Bar chart, Donut chart).
- 🔍 **Bảng Dữ Liệu Nâng cao**: Lọc, tìm kiếm, sắp xếp và phân trang danh sách nhân sự với tốc độ cao.
- 📝 **Báo Cáo AI**: Gọi API Google Gemini để tạo báo cáo phân tích bằng ngôn ngữ tự nhiên tiếng Việt chuẩn xác.
- 🎨 **Giao diện Hiện đại**: Responsive trên mọi thiết bị, tích hợp Dark Mode thời thượng.

## Cài đặt và Chạy

Yêu cầu: Node.js 18+

1. Cài đặt dependencies:
   ```bash
   npm install
   ```

2. Chạy môi trường development:
   ```bash
   npm run dev
   ```

3. Mở trình duyệt ở địa chỉ: `http://localhost:5173`

## Hướng dẫn sử dụng

### 1. Tải lên dữ liệu
- Ở menu "Upload Dữ liệu", kéo thả hoặc chọn file Excel (.xlsx, .xls) hoặc .csv chứa danh sách nhân sự.
- Hệ thống sẽ tự động phân tích các cột và đọc dữ liệu.
- Nếu bạn không có file Excel, app đã tích hợp sẵn dữ liệu Demo để bạn khám phá.

### 2. Chỉnh sửa nhóm bộ phận (Mapping)
- Vào menu "Phân tích nhóm" để xem cách hệ thống đã tự động phân loại phòng ban.
- Nếu có phòng ban bị phân loại sai hoặc "Chưa phân loại", click vào icon ✏️ để chọn lại nhóm cho chính xác.
- Sự thay đổi sẽ được cập nhật ngay lập tức trên Dashboard.

### 3. Tạo báo cáo AI với Google Gemini
Để tạo báo cáo tự động, bạn cần có API Key của Google Gemini:

1. Đăng nhập vào [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Tạo một API Key mới.
3. Trong web app, vào menu "Báo cáo AI" (hoặc "Cài đặt").
4. Dán API Key vào ô cấu hình và lưu lại.
5. Quay lại tab "Báo cáo AI", nhấn "Tạo Báo Cáo" để bắt đầu.

> **Bảo mật**: API Key được lưu trực tiếp vào LocalStorage trong trình duyệt của bạn. Hệ thống chỉ gửi thông số tổng hợp (số lượng nhân sự, số lượng phòng ban) tới Google, tuyệt đối không gửi các dữ liệu nhạy cảm như họ tên hay lương.

## Công nghệ sử dụng
- React 18, TypeScript, Vite
- TailwindCSS v4
- Xlsx (đọc file Excel client-side)
- Recharts (vẽ biểu đồ)
- Fuse.js (Fuzzy search)
- Lucide React (Icons)
