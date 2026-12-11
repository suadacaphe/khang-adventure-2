# BACKLOG (mỗi ngày làm 1 việc, rồi dừng)

Mục tiêu tuần 1: một lát chơi trọn vẹn nhỏ (1 vùng đi bộ, vài nhân vật nói chuyện, 3 quái, 1 trùm nhỏ, lưu game). Khang chơi 10–15 phút. Các vùng khác làm ở tuần sau.
Thứ tự: hệ thống và truyện → danh sách hình → (Bố gửi AI vẽ) → code bằng hình tạm → ghép hình thật.

- [ ] **Ngày 1. Hệ thống.** Cắt gọn `data/config.json` (bỏ phần gắn truyện/hình cũ, giữ số). Chốt luật cho Hồi 1 (act 1): nguyên tố, cấp, XP, Giáp Chữ, loại vũ khí (chỉ liệt kê, tối đa 3 loại). Đưa Bố bản tóm tắt tối đa 10 dòng.
- [ ] **Ngày 2. Truyện.** Viết truyện Hồi 1 thành dữ liệu thoại (`story/act-1.json`). Đưa Bố tóm tắt 10 dòng (nhân vật chính, phụ, kẻ thù, cái kết, các vùng). Bố chỉ duyệt tóm tắt.
- [ ] **Ngày 3. Danh sách hình.** Rút `ART-LIST.md` từ truyện và hệ thống, chia lô nhỏ, dùng "Thông số hình" trong `CLAUDE.md`. Soạn sẵn một đoạn chữ để Bố dán cho AI vẽ. **Bố gửi lô đầu (3 hình mẫu) cho AI vẽ và chốt phong cách.**
- [ ] **Ngày 4. Bản đồ.** Một vùng, Khang đi bộ (cần điều khiển ảo + bàn phím), va chạm, camera; dùng hình tạm nếu hình thật chưa tới. Làm theo `ART-CONTRACT.md`: cấu hình Phaser (mục A), kiểm tra đường nối ô và độ sắc nét trên iPad thật, các hiệu ứng HD-2D rẻ (che phía trước, bóng, lớp phủ màu).
- [ ] **Ngày 5. Trận đánh.** Nối `battle.js`, màn trận nhìn ngang, hiệu ứng nguyên tố, XP và lên cấp.
- [ ] **Ngày 6. Nhân vật nói chuyện, trùm với Giáp Chữ, lưu game.** Ghép hình thật những lô đã có.
- [ ] **Ngày 7.** Kiểm tra cuối trên iPad cùng Khang, chỉnh theo lời Khang.

## Ý tưởng chờ xếp lịch (Bố quyết thứ tự)
Vàng, nâng cấp phép, vũ khí và rương, kỹ năng quái, Hồi 2, các vùng thêm, Khang tự vẽ nhân vật.
