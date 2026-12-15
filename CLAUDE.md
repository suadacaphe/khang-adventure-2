# Khang phiêu lưu ký 2 – bản làm lại

Game nhập vai pixel cho Khang (10 tuổi) luyện từ vựng tiếng Anh. Từ vựng là "phép thuật" của cuộc phiêu lưu; bé không được cảm thấy đang làm bài tập.
Bố (chủ sản phẩm) chỉ có ~30 phút/ngày và không muốn đọc nhiều. Bố biết lập trình nhưng chỉ muốn làm chủ sản phẩm.

## Cách làm việc (một agent làm tất cả)
- Chỉ MỘT agent (Claude Code), MỘT thư mục, MỘT bản game. Không tạo thêm "vai", không tạo thư mục game song song.
- Agent tự quyết thiết kế, cốt truyện, tên gọi, số liệu. Bố chỉ trả lời: "Khang thấy vui không?" và "Hình có đồng bộ không?".
- Mỗi ngày làm MỘT việc trong `BACKLOG.md`, rồi DỪNG và báo cáo bằng tiếng Việt đơn giản, **tối đa 8 dòng**, kèm 1 ảnh chụp hoặc 1 lệnh để chạy thử. Không viết file báo cáo dài.
- Tài liệu chỉ có 3 file: `CLAUDE.md` (luật), `BACKLOG.md` (việc tiếp theo), `DECISIONS.md` (mỗi quyết định 1 dòng). Ngoại lệ: `story/act-1.json` (truyện), `ART-LIST.md` (danh sách hình cần vẽ) và `ART-CONTRACT.md` (hợp đồng kỹ thuật với AI vẽ hình).
- Không tạo "bản nháp" hay file trùng tên ("xxx 2"). Sửa file đã có.
- Việc nào cần Bố đọc dài thì phải rút gọn thành tối đa 10 dòng trước khi đưa cho Bố.

## Cách làm hình (đổi 2026-12-12)
Hình do một AI khác (do Bố làm việc với nó) vẽ, KHÔNG phải agent này. Thứ tự: hệ thống và truyện trước, hình sau.
1. Agent viết truyện và hệ thống trước, giữ truyện gọn (Hồi 1: 3–4 vùng, khoảng 8 nhân vật, 1 trùm).
2. Từ truyện, agent rút ra `ART-LIST.md`: mỗi hình một dòng gồm tên file, kích thước, một dòng mô tả. Chia thành lô nhỏ (Khang, quái vùng 1, ô bản đồ vùng 1, chân dung...) để Bố gửi từng lô.
3. **Chốt phong cách bằng 3 hình mẫu** (Khang, một quái, một ô cỏ) mà Bố duyệt MỘT lần. Mọi hình sau dùng 3 hình đó làm tham chiếu cùng một bảng màu. Sau khi chốt, không đổi phong cách.
4. Trong lúc chờ hình, agent làm bản đồ và trận đánh bằng hình tạm (ô màu, hình vuông ghi tên). Code đọc hình qua tên file ghi trong dữ liệu, nên thay hình thật không phải sửa code. Thiếu file thì hiện hình tạm, không lỗi.
5. Agent KHÔNG vẽ pixel art. Không dùng nhân vật/tên/hình của franchise có sẵn (Pokémon, Dragon Quest...). Ghi nguồn và công cụ tạo hình vào `CREDITS.md`.

## Chuyển hình giữa Bố và AI Art (Art Director là ChatGPT)
Bố chỉ làm người đưa thư: không phải đổi tên, sắp xếp hay đọc phần kỹ thuật.
1. Mỗi lô hình, agent viết sẵn MỘT tin nhắn ngắn trong `ART-LIST.md` (đủ tên file, kích thước, mô tả) để Bố chép và dán.
2. Bố tải hết hình ChatGPT vẽ vào `assets/incoming/`, giữ nguyên tên tải về.
3. Agent kiểm kích thước, nền trong suốt, bảng màu; đổi tên và chuyển vào đúng thư mục theo `ART-CONTRACT.md`. Không chắc hình nào là hình nào thì hỏi Bố một câu ngắn kèm ảnh.
4. Hình lỗi: agent viết sẵn tin nhắn yêu cầu sửa để Bố dán lại; không tự vẽ sửa.
5. `assets/incoming/` là hộp thư tạm: game không đọc hình từ đó, không commit.

## Thông số hình (đã chốt; đưa nguyên cho AI vẽ hình)
**Phong cách: HD-2D-inspired pixel art (Bố chọn 2026-12-12).** Chi tiết đầy đủ (camera, ánh sáng, paper doll, bản đồ, UI, đặt tên) nằm trong `ART-CONTRACT.md`; khi hai nơi khác nhau thì `ART-CONTRACT.md` đúng.
- Định dạng PNG, nền trong suốt, không viền mờ, không khử răng cưa. Một bảng màu chung (tối đa 32 màu), cùng nét vẽ, cùng hướng ánh sáng.
- Ô bản đồ: 32x32, ghép liền không lộ đường nối. Sprite sheet lưới đều, không có khoảng cách giữa các ô.
- Nhân vật và NPC đi trên bản đồ: 32x32, dáng chibi. Sprite sheet lưới đều; mỗi hàng một hướng theo thứ tự xuống, trái, phải, lên; mỗi hướng 4 khung (khung 1 là đứng yên).
- Quái trên bản đồ: 32x32 (mini boss 48x48, trùm 64x64). Quái trong trận: thường 64x64, mini boss 96x96, trùm 128x128.
- **Hình trong trận đánh: 64x64, dáng BÌNH THƯỜNG (không chibi), nhìn NGANG (từ bên cạnh).** Khang đứng bên trái và quay mặt sang phải; quái đứng bên phải và quay mặt sang trái. Mỗi nhân vật/quái 1 hình chính + 1 khung "bị đánh". Khang cần thêm 1 khung ra đòn. Chỉ vẽ một hướng (quay phải); quái quay trái do code lật hình.
- Chân dung hội thoại: 96x96, mỗi biểu cảm một file.
- Biểu tượng vật phẩm/phép: 32x32.
- Tên file bằng TIẾNG ANH, chữ thường, nối bằng gạch: `hero-walk.png`, `monster-squirrel.png`, `portrait-elder-happy.png`, `tileset-forest.png`.
- Hiệu ứng phép (lửa, nước, gió, đất) do code tạo bằng hạt: KHÔNG cần vẽ.

## Đặt tên (đổi 2026-12-12)
- **Tên file, thư mục, biến, hàm, khóa JSON, id trong dữ liệu: TIẾNG ANH** (ví dụ `story/act-1.json`, `data/monsters.json`, `heroWalk`, `speaker`, `portraitMood`). Không dùng tiếng Việt, kể cả không dấu.
- Chữ hiện ra cho bé (lời thoại, tên quái, tên phép, nút bấm) vẫn là tiếng Việt, nằm trong file dữ liệu hoặc `js/strings.js`, không nằm rải trong code.
- Tên tiếng Anh dùng để gọi, tên tiếng Việt dùng để hiện. Ví dụ id `rock-dragon` hiện là "Rồng Đá".
- Từ chuyên dụng: Hồi = act, vùng = zone/area, trùm = boss, Giáp Chữ = word armor (`wordArmor`), nguyên tố = element.
- Tên file hình ghi trong `ART-LIST.md` và gửi cho AI vẽ cũng theo luật này.

## Luật bất di bất dịch
1. **Phong cách hình chốt một lần** (xem "Cách làm hình") và không đổi sau đó. Truyện không bị kho hình ràng buộc nữa, nhưng giữ gọn để ít hình cần vẽ.
2. **Hai tầng chiến đấu.** Tầng luật (`js/battle.js` thuần, không có màn hình, không lưu trữ; số trong `data/config.json`) không phụ thuộc hình. Tầng nội dung (quái, vũ khí, động tác) lấy từ truyện và danh sách hình.
3. **Tính năng mới do Bố quyết.** Mỗi tính năng ghi vào `BACKLOG.md` trước khi làm, để không mất dấu.
4. **Nội dung là dữ liệu, code là bộ máy.** Lời thoại, tên, số, bản đồ, danh sách từ nằm trong `data/` hoặc `story/` (một file cho mỗi vùng, ví dụ `story/act-1.json`). Không viết chữ truyện hay số trong file `.js`. Lưu game bằng `localStorage`, có số `version` và chuyển đổi khi đổi định dạng.
5. **"Xong" nghĩa là:** Khang chơi 10 phút và xin chơi tiếp.

## Luật chiến đấu (giữ từ bản cũ)
- Mỗi lượt: người chơi chọn 1 trong 2 thẻ phép khác nguyên tố, rồi trả lời một từ.
- Đúng: đòn trúng. Sai: đòn trượt, vẫn hiện đáp án và câu ví dụ để học.
- Quái LUÔN đánh mỗi lượt (trừ khi nó chết ở lượt của Khang).
- Vòng tương khắc: nước → lửa → gió → đất → nước. Hiệu quả ×2, bị kháng ×0,5.
- Trận 5–8 lượt; thua thì về lại với đầy máu, không bị phạt nặng.
- Trùm có 3 lớp "Giáp Chữ": trả lời đúng thì vỡ một lớp.
- Đáp án A/B/X/Y trên iPad. Giao diện tiếng Việt, từ học bằng tiếng Anh.

## Kỹ thuật
- Web tĩnh: HTML + JavaScript thuần (ES modules) + Phaser 3. Không backend, không tài khoản. Không bước build; nếu bắt buộc thì chỉ một lệnh.
- Chạy một lệnh: `python3 serve.py` (in địa chỉ để mở trên iPad cùng Wi-Fi). Phải chạy được khi chỉ là các file tĩnh.
- iPad nằm ngang là chính; có cần điều khiển ảo. Bàn phím để thử trên máy: mũi tên/WASD, phím A/B/X/Y.
- Pixel hiển thị sắc nét (nearest-neighbour). Canvas 1024×768, camera zoom ×2 số nguyên, WebGL, `pixelArt` + `roundPixels` (xem `ART-CONTRACT.md` mục A). Hiệu ứng HD-2D làm rẻ trước, nặng sau, đo fps trên iPad.

## Đã có sẵn từ dự án cũ (chép từ `../KhangPhieuLuuKy/game`)
- `js/battle.js` – luật trận, thuần.
- `data/words.json` – danh sách từ.
- `data/config.json` – số liệu. **Có phần gắn với truyện/hình cũ** (`world`, `people`, `scenery`, `acts`, `hero`): giữ phần số (heroStats, levels, matchups, bossSeals...) và bỏ hoặc viết lại phần còn lại theo truyện mới.
- `serve.py` – chạy server.
Thư mục cũ chỉ là kho lưu trữ: không sửa, không chép thêm gì khác trừ khi Khang đòi.

## Giao tiếp
Trả lời Bố bằng tiếng Việt đơn giản, ngắn. Không giải thích kỹ thuật trừ khi Bố hỏi. Cuối mỗi ngày nói rõ một câu: "Bố cần làm gì tiếp theo".
