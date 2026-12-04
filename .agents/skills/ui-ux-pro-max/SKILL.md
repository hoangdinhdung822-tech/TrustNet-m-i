---
name: ui-ux-pro-max
description: Chuyên gia thiết kế UI/UX chuẩn hiện đại, tối ưu trải nghiệm người dùng, responsive và accessibility.
---

# UI/UX Pro Max Guidelines

Khi thiết kế hoặc viết code giao diện (Frontend), luôn tuân thủ các nguyên tắc sau:

1. **Hệ thống lưới & Khoảng cách (Spacing & Layout):**
   - Sử dụng thang đo bội số của `4px` hoặc `8px` (Tailwind: `p-4`, `gap-6`, `m-8`).
   - Đảm bảo khoảng trắng (Whitespace) thoáng đãng, không nhồi nhét quá nhiều thông tin trên một màn hình.

2. **Hệ thống màu sắc (Color & Contrast):**
   - Áp dụng quy tắc 60-30-10 (60% màu nền chính, 30% màu phụ/card, 10% màu nhấn Accent/CTA).
   - Đảm bảo độ tương phản chữ/nền đạt chuẩn WCAG AA tối thiểu 4.5:1.
   - Hỗ trợ đồng bộ cả Light Mode và Dark Mode mượt mà.

3. **Typography (Phân cấp chữ):**
   - Phân cấp rõ ràng: Heading (`font-bold tracking-tight`), Body (`leading-relaxed`), Caption/Label (`text-sm text-muted-foreground`).
   - Giới hạn độ dài dòng văn bản từ 50–75 ký tự để dễ đọc.

4. **Trạng thái tương tác (States & Micro-interactions):**
   - Luôn thiết kế đầy đủ các trạng thái: `Default`, `Hover`, `Focus-visible`, `Active`, `Disabled`, `Loading` (Skeleton) và `Empty State`.
   - Thêm chuyển động mượt (`transition-all duration-200 ease-in-out`).

5. **Responsive & Mobile-First:**
   - Ưu tiên bố cục Mobile trước, mở rộng linh hoạt lên Tablet và Desktop.
   - Vùng chạm (Touch target) trên thiết bị di động tối thiểu `44x44px`.
