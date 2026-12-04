---
description: Quy tắc làm việc cho dự án TrustNet — tự động kiểm tra build và đẩy code lên GitHub sau mỗi lần hoàn thành chỉnh sửa.
---

# TrustNet Workspace Rules

1. **Tự động đẩy lên GitHub sau khi chỉnh sửa xong:**
   - Sau khi hoàn thành chỉnh sửa code trong dự án TrustNet, luôn chạy kiểm tra build (`npm run build`) để bảo đảm không có lỗi TypeScript/Vite.
   - Sau đó tự động thực hiện `git add`, `git commit` (với commit message rõ ràng) và `git push origin main` (không commit file `.env` hay thông tin nhạy cảm).
2. **Tuân thủ chuẩn UI/UX:**
   - Khi thiết kế hoặc chỉnh sửa giao diện Frontend, ưu tiên áp dụng skill `ui-ux-pro-max` (`.agents/skills/ui-ux-pro-max/SKILL.md`), giữ nguyên tone màu nhận diện của TrustNet và bảo đảm Light/Dark Mode đồng bộ.
