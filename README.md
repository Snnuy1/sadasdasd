# SYSTEM // QUEST 75KG — Solo Leveling Fitness Tracker

Gói ứng dụng web theo dõi hành trình giảm cân **103kg → 75kg (Hạn chót: 03/12/2027)** thiết kế theo phong cách **Solo Leveling Holographic HUD**.

## Cấu trúc thư mục trong file ZIP

```text
system-quest-75kg/
├── index.html                        # Giao diện chính của ứng dụng web
├── styles.css                        # Giao diện Solo Leveling Dark Holographic HUD
├── app.js                            # Bộ máy tính điểm Rank D→SSS, bài tập, calo, biểu đồ & AI
├── reminders/
│   └── quest-75kg-daily-20h.ics      # Lịch nhắc đổ chuông 20:00 hàng ngày cho iPhone / Android
├── docs/
│   └── ke-hoach-giam-can-2027.md     # Toàn bộ kế hoạch dinh dưỡng, lịch tập & lộ trình 2027
└── README.md                         # Hướng dẫn sử dụng & triển khai
```

## Cách sử dụng ngay lập tức

1. **Chạy trực tiếp trên máy tính:** Giải nén file ZIP và mở file `index.html` bằng Chrome, Edge hoặc Brave. Toàn bộ dữ liệu được lưu tự động trên `localStorage` của trình duyệt (có nút **Sao Lưu / Khôi Phục JSON** ở góc trên).
2. **Đưa lên web dùng cả trên điện thoại (GitHub Pages miễn phí):**
   - Tạo một repository mới trên GitHub và đẩy toàn bộ file trong thư mục `system-quest-75kg/` lên nhánh `main`.
   - Vào **Settings → Pages → Source: Deploy from a branch (`main` / `root`)** để có đường link mở trực tiếp trên điện thoại mọi lúc.
3. **Cài cảnh báo 20:00 hàng ngày lên điện thoại:**
   - Gửi file `reminders/quest-75kg-daily-20h.ics` sang điện thoại (hoặc bấm nút **📅 Lịch Điện Thoại (.ICS)** ngay trong web) rồi mở bằng ứng dụng Lịch (Apple Calendar / Google Calendar).
   - Lịch sẽ tự động đổ chuông lúc **20:00** và nhắc lại lúc **20:45** mỗi ngày cho đến 03/12/2027 (kể cả khi tắt trình duyệt).
4. **Liên kết AI phân tích tuần/tháng:**
   - **Cách 1 (Không cần API Key):** Dùng nút **Phân Tích 7 Ngày / 30 Ngày** trong tab *AI Core* để hệ thống tự động đề xuất và áp dụng mức Calo/Đạm/Bước chân mới, hoặc bấm **📋 Copy Báo Cáo Gửi Gemini** để dán trực tiếp vào khung chat Gemini.
   - **Cách 2 (Kết nối trực tiếp):** Dán Gemini API Key vào ô trong tab *AI Core* để trò chuyện trực tiếp với Gemini ngay trên web.
