# Khang phiêu lưu ký 2 – bản làm lại

Game nhập vai pixel cho Khang (10 tuổi) luyện từ vựng tiếng Anh. Từ vựng là "phép thuật" của cuộc phiêu lưu; bé không được cảm thấy đang làm bài tập.
Bố (chủ sản phẩm) chỉ có ~30 phút/ngày và không muốn đọc nhiều. Bố biết lập trình nhưng chỉ muốn làm chủ sản phẩm.

## Cách làm việc (một agent làm tất cả)
- Chỉ MỘT agent (Claude Code), MỘT thư mục, MỘT bản game. Không tạo thêm "vai", không tạo thư mục game song song.
- Agent tự quyết thiết kế, cốt truyện, tên gọi, số liệu. Bố chỉ trả lời: "Khang thấy vui không?" và "Hình có đồng bộ không?".
- Mỗi ngày làm MỘT việc trong `BACKLOG.md`, rồi DỪNG và báo cáo bằng tiếng Việt đơn giản, **tối đa 8 dòng**, kèm 1 ảnh chụp hoặc 1 lệnh để chạy thử. Không viết file báo cáo dài.
- Tài liệu chỉ có 3 file: `CLAUDE.md` (luật), `BACKLOG.md` (việc tiếp theo), `DECISIONS.md` (mỗi quyết định 1 dòng).
- Không tạo "bản nháp" hay file trùng tên ("xxx 2"). Sửa file đã có.
- Việc nào cần Bố đọc dài thì phải rút gọn thành tối đa 10 dòng trước khi đưa cho Bố.

## Luật bất di bất dịch
1. **Kho hình quyết định, truyện thích nghi.** Chọn đúng MỘT kho hình (cùng nét vẽ, cùng cỡ ô) ở ngày 1 và KHÔNG đổi sau đó. Lập danh sách "có sẵn" (nhân vật, quái, rồng, vật dụng, ô bản đồ, động tác của Khang, loại vũ khí) từ kho. Truyện, quái, vũ khí chỉ được dùng thứ có trong danh sách. Thiếu hình thì agent tự sửa truyện, **không hỏi Bố** và không tự vẽ.
2. **Không vẽ pixel art bằng tay/AI** cho nhân vật hay quái. Được đổi màu hình có sẵn. Không dùng nhân vật/tên/hình của franchise có sẵn (Pokémon, Dragon Quest...). Ghi nguồn và giấy phép mọi hình vào `CREDITS.md`.
3. **Hai tầng chiến đấu.** Tầng luật (`js/battle.js` thuần, không có màn hình, không lưu trữ; số trong `data/config.json`) không phụ thuộc hình. Tầng nội dung (quái nào, vũ khí nào, động tác nào) đi theo kho hình. Hiệu ứng phép (lửa, nước, gió, đất) do code tạo bằng hạt, không cần hình trong kho. Một tính năng chỉ vào game khi kho có hình cho nó, hoặc code/đổi màu làm được.
4. **Không thêm tính năng** khi Khang chưa tự đòi. Ý tưởng mới ghi vào mục "Để sau" của `BACKLOG.md`, chỉ làm khi Bố nói.
5. **Nội dung là dữ liệu, code là bộ máy.** Lời thoại, tên, số, bản đồ, danh sách từ nằm trong `data/` (một file cho mỗi vùng). Không viết chữ truyện hay số trong file `.js`. Lưu game bằng `localStorage`, có số `version` và chuyển đổi khi đổi định dạng.
6. **"Xong" nghĩa là:** Khang chơi 10 phút và xin chơi tiếp.

## Luật chiến đấu (giữ từ bản cũ)
- Mỗi lượt: người chơi chọn 1 trong 2 thẻ phép khác nguyên tố, rồi trả lời một từ.
- Đúng: đòn trúng. Sai: đòn trượt, vẫn hiện đáp án và câu ví dụ để học.
- Quái LUÔN đánh mỗi lượt (trừ khi nó chết ở lượt của Khang).
- Vòng tương khắc: nước → lửa → gió → đất → nước. Hiệu quả ×2, bị kháng ×0,5.
- Trận 5–8 lượt; thua thì về lại với đầy máu, không bị phạt nặng.
- Trùm có 3 lớp "Giáp Chữ": trả lời đúng thì vỡ một lớp.
- Đáp án A/B/X/Y trên iPad. Giao diện tiếng Việt, từ học bằng tiếng Anh.

## Kỹ thuật
- Web tĩnh, không backend, không tài khoản. Phaser 3 cho thế giới. Ưu tiên không cần bước build; nếu bắt buộc thì chỉ một lệnh.
- Chạy một lệnh: `python3 serve.py` (in địa chỉ để mở trên iPad cùng Wi-Fi).
- iPad nằm ngang là chính; cần điều khiển cảm ứng (cần điều khiển ảo). Bàn phím để thử trên máy: mũi tên/WASD, phím A/B/X/Y.
- Pixel hiển thị sắc nét (nearest-neighbour).
- Phải chạy được khi chỉ là các file tĩnh.

## Đã có sẵn từ dự án cũ (chép từ `../KhangPhieuLuuKy/game`)
- `js/battle.js` – luật trận, thuần.
- `data/words.json` – danh sách từ.
- `data/config.json` – số liệu. **Có phần gắn với truyện/hình cũ** (`world`, `people`, `scenery`, `acts`, `hero`): ngày 1 hãy giữ phần số (heroStats, levels, matchups, bossSeals...) và bỏ hoặc viết lại phần còn lại theo kho hình mới.
- `serve.py` – chạy server.
Thư mục cũ chỉ là kho lưu trữ: không sửa, không chép thêm gì khác trừ khi Khang đòi.

## Giao tiếp
Trả lời Bố bằng tiếng Việt đơn giản, ngắn. Không giải thích kỹ thuật trừ khi Bố hỏi. Cuối mỗi ngày nói rõ một câu: "Bố cần làm gì tiếp theo".
