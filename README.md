# SYSTEM // QUEST 75KG (v2.7) — Solo Leveling Fitness Tracker

Bản cập nhật **v2.7** nâng cấp AI Coach Console thành **Universal Multi-AI Connector**, cho phép bạn kết nối **bất kỳ API AI nào** trực tiếp từ trình duyệt.

## Điểm mới trong bản v2.7
- **Nhập được mọi loại API Key AI:**
  - **Tự động nhận diện từ API Key** hoặc chọn thủ công trong danh sách:
    - **Google Gemini** (`AIza...`)
    - **OpenAI / ChatGPT** (`sk-...`)
    - **Anthropic Claude** (`sk-ant-...` — hỗ trợ gọi trực tiếp từ trình duyệt)
    - **OpenRouter** (`sk-or-...` — dùng 1 key cho hàng trăm model)
    - **Groq** (`gsk_...` — Llama 3.3 70B miễn phí/siêu nhanh)
    - **DeepSeek** (`deepseek-chat`, `deepseek-reasoner`)
    - **xAI Grok** (`xai-...`)
    - **Mistral AI**
    - **Custom / Ollama / LM Studio / Proxy chuẩn OpenAI** (nhập URL bất kỳ, hỗ trợ cả model chạy local không cần key)
- **Tùy chỉnh Model & Endpoint URL tự do:** Nhập tên bất kỳ model mới nào trong ô Model (có gợi ý sẵn) và bấm **⚡ Test Kết Nối** để kiểm tra ngay.
- **Nhớ ngữ cảnh hội thoại:** Tự lưu 6 lượt hỏi-đáp gần nhất kèm dữ liệu thực tế của bạn để hỏi đáp nối tiếp mượt mà.

## Cập nhật lên GitHub Pages
Giải nén và up đè **3 file** trong thư mục `system-quest-75kg/` lên thư mục gốc (root) của repo:
- `index.html`
- `styles.css`
- `app.js`
