# BACKLOG (mỗi ngày làm 1 việc, rồi dừng)

Mục tiêu tuần 1: một lát chơi trọn vẹn nhỏ (1 vùng đi bộ, vài nhân vật nói chuyện, 3 quái, 1 trùm nhỏ, lưu game). Khang chơi 10–15 phút. Các vùng khác làm ở tuần sau.
Thứ tự: hệ thống và truyện → danh sách hình → (Codex vẽ) → code bằng hình tạm → ghép hình thật.

- [x] **Ngày 1. Hệ thống.** (xong 2026-12-15) Cắt gọn `data/config.json` (bỏ phần gắn truyện/hình cũ, giữ số). Chốt luật cho Hồi 1 (act 1): nguyên tố, cấp, XP, Giáp Chữ, loại vũ khí (chỉ liệt kê, tối đa 3 loại). Đưa Bố bản tóm tắt tối đa 10 dòng.
- [x] **Ngày 2. Truyện.** (xong, Bố duyệt 2026-12-15) Viết truyện Hồi 1 thành dữ liệu thoại (`story/act-1.json`). Đưa Bố tóm tắt 10 dòng (nhân vật chính, phụ, kẻ thù, cái kết, các vùng). Bố chỉ duyệt tóm tắt.
- [x] **Ngày 3. Danh sách hình.** (xong 2026-12-15: `ART-LIST.md` và đủ 6 lô hình cho vùng đầu) Rút `ART-LIST.md` từ truyện và hệ thống, chia lô nhỏ, dùng "Thông số hình" trong `CLAUDE.md`. Gọi Codex vẽ từng lô và đưa Bố duyệt (cách làm trong `CLAUDE.md`). Hình mẫu Khang đã duyệt.
- [ ] **Ngày 4. Bản đồ.** (2026-12-15: làm xong và chạy đúng trên máy; chờ Bố thử trên iPad: nét, mượt, cần điều khiển) Một vùng, Khang đi bộ (cần điều khiển ảo + bàn phím), va chạm, camera; dùng hình tạm nếu hình thật chưa tới. Làm theo `ART-CONTRACT.md`: cấu hình Phaser (mục A), kiểm tra đường nối ô và độ sắc nét trên iPad thật, các hiệu ứng HD-2D rẻ (che phía trước, bóng, lớp phủ màu).
- [ ] **Ngày 5. Trận đánh.** (2026-12-15: làm xong và chạy đúng trên máy; chờ Bố và Khang thử trên iPad) Nối `battle.js`, màn trận nhìn ngang, hiệu ứng nguyên tố, XP và lên cấp.
- [ ] **Ngày 6. Nhân vật nói chuyện, trùm với Giáp Chữ, lưu game.** (2026-12-15: làm xong, chơi được hết vùng Rừng Suối Reo trên máy; chờ thử trên iPad) Ghép hình thật những lô đã có.
- [ ] **Ngày 7.** (2026-12-15: đã chơi thử hết vùng bằng bộ máy WebKit của Safari ở 4 cỡ iPad, không lỗi; chờ Khang chơi trên iPad thật) Kiểm tra cuối trên iPad cùng Khang, chỉnh theo lời Khang.
- [ ] **Khang xin (2026-12-16): bạn đi theo cùng đánh quái.** Khang trả lời đúng thì bạn đồng hành (Hồi 1: Bọt) đánh thêm một đòn nhỏ theo nguyên tố của mình. Chờ Khang thử.
- [ ] **Âm thanh (Bố xin 2026-12-16).** Nhạc nền, tiếng phép, nút tắt tiếng ♪; trả lời đúng thì giọng trẻ con hô từ tiếng Anh. Làm xong trên máy; Bố nghe trên iPad: giọng hô mạnh bị chói, giật mình; đổi sang giọng Ava chỉnh thành trẻ em đọc thần chú, nhấn nhiều, hạ tông chút theo lời Bố (2026-12-17); chờ Khang nghe trên iPad.
- [ ] **Vùng Hang Nấm Sáng (Bố xin 2026-12-16).** Bản đồ, quái, Bác Chũi, Nhện và chuyển vùng đã chạy trên bản thử. Bố muốn rộng hơn rừng để Khang khám phá, cày cấp: đã làm rộng gần gấp đôi (2026-12-17). Bố duyệt hình và mở cửa hang 2026-12-17; chờ Khang chơi trên iPad.
- [ ] **Phép và mana (Bố xin 2026-12-17).** 5 hệ, mỗi hệ 4 chiêu tốn mana theo hệ của trượng; lên cấp được điểm để học hoặc nâng chiêu; đổi trượng trong trận mất 1 lượt. Làm xong và chạy đúng trên máy (2026-12-17); chờ Khang chơi trên iPad.
- [ ] **Trang bị.** Bố đã duyệt thiết kế: 7 bộ theo quái, mỗi bộ có trượng, mũ, áo, bùa; hệ ngẫu nhiên; khắc hệ của quái thì đỡ đau, cùng hệ thì chiêu mạnh hơn; 5 cấp bậc; hiện trên người Khang trong trận. Làm xong, hình Bố đã duyệt, chạy đúng trên máy (2026-12-17); chờ Khang chơi trên iPad.
- [ ] **Lò rèn và cửa hàng.** Nói chuyện với Chú Đe để vào: ghép 2 món cùng loại cùng bậc, mua, bán, đổi hệ; quái rơi vàng; bình máu, bình mana uống trong Túi đồ. Làm xong và chạy đúng trên máy (2026-12-17), hình Bố đã duyệt; chờ Khang chơi trên iPad.
- [ ] **Khang báo (2026-12-17): không thấy đồ đang mặc.** Hiện áo, mũ khi đi trên bản đồ và mũ trong trận, áo mũ khác hệ vẫn hiện đủ. Làm xong, hình Bố đã duyệt, chạy đúng trên máy (2026-12-17); chờ Khang chơi trên iPad.
- [ ] **Trượng và bùa hiện trên người Khang (Bố xin 2026-12-17).** Trượng cầm tay đúng hình đang dùng, bùa đeo trước ngực, cả trên bản đồ và trong trận. Làm xong, hình Bố đã duyệt, chạy đúng trên máy (2026-12-17); chờ Khang chơi trên iPad.
- [ ] **Chiêu kết hợp các hệ.** Để sang Hồi 2 (Bố chốt 2026-12-18).

## Ý tưởng chờ xếp lịch (Bố quyết thứ tự)
Rương, kiếm và cung, kỹ năng quái, Hồi 2, các vùng thêm, Khang tự vẽ nhân vật.
- [x] **Lưu ra file (Bố xin 2026-12-18).** Nút bánh xe thay nút ♪, mở bảng Cài đặt: bật tắt âm thanh, Lưu ra file, Mở file lưu. Vẫn tự lưu như cũ. Làm xong và chạy đúng trên máy (2026-12-18); Bố thử trên iPad: lưu và mở file được (2026-12-18).
- [ ] **Khang báo (2026-12-18): chưa gặp quái hệ Băng.** Bố chọn: quái thường Ếch Sương Giá ở hồ nước ngầm Hang Nấm Sáng, kèm cả bộ đồ Ếch (trượng, mũ, áo, bùa, 5 hệ) như 7 bộ kia. Làm xong, hình Bố đã duyệt, chạy đúng trên máy (2026-12-18); chờ Khang chơi trên iPad.
- [ ] **Đi nhanh giữa các Đèn Nhớ (Bố xin 2026-12-18).** Đứng cạnh Đèn Nhớ, bấm nút để bay tới đèn khác đã ghé, cả sang vùng khác (về làng gặp Chú Đe). Hồi sau mỗi làng mới có thợ rèn hoặc người có việc mới. Làm xong và chạy đúng trên máy (2026-12-18); chờ Khang chơi trên iPad.
- [x] **Giáp theo 3 mức (Bố chốt 2026-12-18).** Mũ, áo, bùa khắc hệ quái đỡ 15%, không liên quan đỡ 5%, bị khắc thì không đỡ (không còn bị đau hơn); các món nhân nối tiếp. Xong trên máy.
- [ ] **Đỉnh Núi Im Lặng, xong Hồi 1 (Bố xin 2026-12-18).** Bản đồ, quái, 2 Đèn Nhớ, trùm Rồng Đá 3 lớp Giáp Chữ, cưỡi rồng về làng, cảnh kết Hồi 1. Làm xong, hình Bố đã duyệt, chơi hết Hồi 1 trên máy (2026-12-18); chờ Khang chơi trên iPad.
