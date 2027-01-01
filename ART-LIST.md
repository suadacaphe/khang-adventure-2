# ART-LIST – hình cần vẽ (Hồi 1, Hồi 2)

Luật hình: `ART-CONTRACT.md`. Mỗi dòng một file. Trạng thái: `todo` → `review` (chờ Bố xem) → `done` (đã vào `assets/`).
Quái: `normal` và `hurt` nằm cạnh nhau trong một file, quay PHẢI. NPC Hồi 1 chỉ đứng yên nên cần 1 khung nhìn xuống.
Khang trong trận ở Hồi 1 là một hình liền (chưa có trang bị); các lớp trang bị vẽ khi Bố mở tính năng đó.

## Lô 1 – Quái trong trận, Rừng Suối Reo (`assets/monsters/battle/`)
| File | Cỡ | Mô tả | Trạng thái |
|---|---|---|---|
| slime-water.png | 256x128 (2 khung) | Giữ khung đã duyệt, thêm khung bị đánh | done |
| fox-fire.png | 256x128 (2 khung) | Cáo nhỏ lông cam, chóp đuôi là ngọn lửa, gầm gừ mà vẫn dễ thương | done |
| squirrel-wind.png | 256x128 (2 khung) | Sóc má phồng vì ngậm hạt dẻ, đuôi cuộn như lốc xoáy xanh nhạt | done |
| hedgehog-earth.png | 384x192 (2 khung) | Mini boss: nhím to, gai là phiến đá phủ rêu, mặt cau có | done |

## Lô 2 – Khang trong trận (`assets/characters/hero/battle/`)
| File | Cỡ | Mô tả | Trạng thái |
|---|---|---|---|
| hero.png | 512x128 (4 khung) | Đứng thủ, giơ trượng ra phép, bị đánh, ăn mừng. Trượng gỗ trông như cán chổi | done |

## Lô 3 – Trên bản đồ, Rừng Suối Reo
| File | Cỡ | Mô tả | Trạng thái |
|---|---|---|---|
| characters/npc/elder.png | 64x64 | Bà Lá: bà cụ nhỏ, tóc bạc búi cài chiếc lá, cầm muôi | done |
| characters/npc/smith.png | 64x64 | Chú Đe: thợ rèn to khỏe, râu nâu, tạp dề da | done |
| characters/npc/girl.png | 64x64 | Bé Na: cô bé 6 tuổi, hai bím tóc, váy vàng | done |
| monsters/overworld/slime-water.png | 128x64 (2 khung) | Slime nước, dùng cho cả Bọt | done |
| monsters/overworld/fox-fire.png | 128x64 (2 khung) | Cáo Đuôi Lửa bản chibi | done |
| monsters/overworld/squirrel-wind.png | 128x64 (2 khung) | Sóc Lốc Xoáy bản chibi | done |
| monsters/overworld/hedgehog-earth.png | 192x96 (2 khung) | Nhím Khiên Đá nằm chắn cầu | done |

## Lô 4 – Ô bản đồ (`assets/tilesets/`)
| File | Cỡ | Mô tả | Trạng thái |
|---|---|---|---|
| grass.png | 64x64 | Ô cỏ | done |
| forest-path.png | 256x256 | Đường đất và 16 ô chuyển tiếp cỏ↔đường | done |
| forest-water.png | 256x256 | Suối và 16 ô chuyển tiếp cỏ↔nước | done |
| forest-trees.png | 256x256 (4 ô 128) | Cây tròn, cây thông, bụi hoa, đá rêu có gốc cây | done |
| village-house.png | 256x256 | Nhà gỗ mái rơm | done |
| village-forge.png | 256x256 | Lò rèn có ống khói | done |
| forest-objects.png | 512x128 (4 ô 128) | Cầu gỗ cũ, Đèn Nhớ, hàng rào, biển chỉ đường | done |

## Lô 5 – Chân dung 192x192 (`assets/portraits/`), mỗi biểu cảm một file
| File | Mô tả | Trạng thái |
|---|---|---|
| hero-neutral, hero-happy, hero-worried, hero-determined | Khang, giống hình đi bộ đã duyệt | done |
| bubble-neutral, bubble-happy, bubble-worried | Bọt, giống slime nước đã duyệt | done |
| elder-neutral, elder-happy, elder-worried | Bà Lá | done |
| smith-neutral, smith-worried | Chú Đe | done |
| girl-happy, girl-worried | Bé Na | done |

## Lô 6 – Trận và giao diện
| File | Cỡ | Mô tả | Trạng thái |
|---|---|---|---|
| backgrounds/battle-forest.png | 1024x768 | Nền trận: bãi cỏ trong rừng có sương, nhìn ngang | done |
| icons/skills/water, fire, wind, earth | 64x64 | Bốn biểu tượng nguyên tố | done |
| icons/items/stone-e.png | 64x64 | Viên đá tròn khắc chữ E phát sáng | done |
| ui/panel.png, ui/button.png | 96x96 | Khung gỗ chia 16-64-16 | done |

## Lô 7 – Nhân vật Hang Nấm Sáng
| File | Cỡ | Mô tả | Trạng thái |
|---|---|---|---|
| monsters/battle/bat-wind.png, mushroom-earth.png | 256x128 (2 khung) | Dơi Gió Hú; Nấm Lầm Lì | done |
| monsters/battle/spider-fire.png | 384x192 (2 khung) | Mini boss Nhện Than Hồng | done |
| monsters/overworld/bat-wind.png, mushroom-earth.png | 128x64 (2 khung) | Bản chibi | done |
| monsters/overworld/spider-fire.png | 192x96 (2 khung) | Nhện chắn lối | done |
| characters/npc/mole.png | 64x64 | Bác Chũi: mũ thợ mỏ vàng, cầm xẻng | done |
| portraits/mole-neutral.png, mole-happy.png | 192x192 | Chưa có kính; đeo kính dày | done |
| icons/items/stone-c.png, stone-h.png, mole-glasses.png | 64x64 | Hai viên đá chữ, cặp kính | done |

## Lô 8 – Cảnh Hang Nấm Sáng
| File | Cỡ | Mô tả | Trạng thái |
|---|---|---|---|
| tilesets/cave-path.png, cave-water.png, cave-wall.png | 256x256 | 16 ô chuyển tiếp từ nền hang sang đường, hồ, vách tối | done |
| tilesets/cave-rocks.png | 512x128 (4 ô 128) | Cột đá, măng đá, đống đá, pha lê | done |
| tilesets/cave-objects.png | 512x128 (4 ô 128) | Nấm cao, nấm nhỏ, mạng nhện đỏ, xe mỏ | done |
| backgrounds/battle-cave.png | 1024x768 | Nền trận trong hang | done |

## Lô 9 – Chiêu và trượng (biểu tượng 64x64)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/moves/ (20 hình) | 4 chiêu cho mỗi hệ nước, lửa, băng, gió, đất; tên file là id trong data/config.json | done |
| icons/skills/ice.png | Biểu tượng hệ Băng (dùng hình chiêu Kỷ Băng Hà) | done |
| icons/items/staff-fox-<hệ>.png (5 hình) | Trượng Đuôi Cáo, 5 hệ | done |

## Lô 10 – Trang bị (7 bộ × 5 hệ)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/items/<staff, hat, body, charm>-<bộ>-<hệ>.png | Biểu tượng 64x64; bộ: fox, slime, squirrel, hedgehog, bat, mushroom, spider | done |
| characters/hero/battle/hero-<bộ>-<hệ>.png (35 hình) | Khang mặc áo, 512x128, 4 dáng như hero.png; Bố xin không có đuôi | done |

## Lô 11 – Lò rèn và cửa hàng (biểu tượng 64x64)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/items/coin.png, potion-health.png, potion-mana.png, element-stone.png | Đồng vàng, bình máu, bình mana, đá đổi hệ | done |

## Lô 13 – Áo và mũ mặc chồng lên Khang (7 bộ, 5 hệ)
| File | Mô tả | Trạng thái |
|---|---|---|
| characters/hero/overworld/body-<bộ>-<hệ>.png, hat-<bộ>-<hệ>.png (70 hình) | 192x64: nhìn trước, bên phải, sau; khớp ô của hero.png | done |
| characters/hero/battle/hat-<bộ>-<hệ>.png (35 hình) | 64x64, nhìn ngang quay phải | done |

## Lô 14 – Trượng và bùa trên người Khang (7 bộ, 5 hệ)
| File | Mô tả | Trạng thái |
|---|---|---|
| characters/hero/battle/staff-<bộ>-<hệ>.png (35 hình) | 48x48: đầu trượng, gắn lên ngọn gậy gỗ có sẵn | done |
| characters/hero/overworld/staff-<bộ>-<hệ>.png (35 hình) | 64x64: cả cây trượng, dùng cho mọi hướng | done |
| characters/hero/battle/charm-<bộ>-<hệ>.png (35 hình) | 24x24: bùa thu nhỏ từ hình vật phẩm | done |
| characters/hero/overworld/charm-<bộ>-<hệ>.png (35 hình) | 128x64: nhìn trước, bên phải | done |

## Lô 15 – Ếch Sương Giá và bộ đồ Ếch
| File | Mô tả | Trạng thái |
|---|---|---|
| monsters/battle/frog-ice.png, monsters/overworld/frog-ice.png | Ếch Sương Giá hệ Băng: trận 320x160 (ô 160), bản đồ 160x80 (ô 80) vì ếch bè ngang | done |
| icons/items/<staff, hat, body, charm>-frog-<hệ>.png | 20 biểu tượng 64x64 | done |
| characters/hero/battle/hero-frog-<hệ>.png, hat-, staff-, charm-frog-… ; overworld/body-, hat-, staff-, charm-frog-… | Khang mặc đồ Ếch (40 hình) | done |

## Lô 16 – Rồng Đá (trùm Hồi 1)
| File | Mô tả | Trạng thái |
|---|---|---|
| monsters/battle/rock-dragon.png | 640x320 (2 khung 320, to hơn trùm thường vì đuôi dài): đứng, bị đánh; nhìn ngang quay phải | done |
| monsters/overworld/rock-dragon.png | 256x128 (2 khung 128): ngồi cuộn, thở | done |
| icons/items/stone-o.png | 64x64: đá tên chữ O | done |

## Lô 17 – Cảnh Đỉnh Núi Im Lặng
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/peak-path.png, peak-cliff.png | 256x256: 16 ô chuyển từ cỏ núi sang đường, vách đá | done |
| tilesets/peak-rocks.png | 512x128 (4 ô 128): đá cổ đứng, mỏm đá, đống đá phủ sương, pha lê băng | done |
| tilesets/peak-plants.png | 512x128 (4 ô 128): thông tuyết, bụi tuyết, ụ đá xếp, cột đá gãy | done |
| backgrounds/battle-peak.png | 1024x768: nền trận trên đỉnh núi | done |

# Hồi 2 – Hiệp Sĩ Không Tên (truyện: `story/act-2.json`)
Thị Trấn Ống Khói là thị trấn công nghiệp: gạch đỏ, ống khói, bánh răng, đường ray, kênh nước, hơi nước. Vẫn đúng phong cách 3 hình mẫu.

## Lô 18 – Đốm, bạn đồng hành hệ Lửa
| File | Mô tả | Trạng thái |
|---|---|---|
| monsters/battle/salamander-fire.png | 256x128 (2 khung 128): kỳ nhông lửa nhỏ, đuôi là ngọn lửa; đứng, bị đánh; quay phải | done |
| monsters/overworld/salamander-fire.png | 128x64 (2 khung 64): bản chibi đi theo Khang | done |
| portraits/ember-neutral, -happy, -worried, -determined.png | 192x192 mỗi file | done |

## Lô 19 – Cảnh Thị Trấn Ống Khói (hướng E "nhà máy cổ tích", BAN NGÀY, ít đèn; mẫu `assets/incoming/batch-19-concepts/concept-f-daytime.png`)
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/town-road.png | 256x256: 16 ô chuyển từ nền đá tấm ấm sang đường lát đá lớn | done |
| tilesets/town-canal.png | 256x256: 16 ô chuyển sang kênh nước (giữ bản đã duyệt) | done |
| tilesets/town-wall.png | 256x256: 16 ô mái/tường thép tối (giữ bản đã duyệt) | done |
| tilesets/town-houses.png | 1024x256 (4 ô 256, rộng hết ô để ghép sát vách): nhà ở mái tròn, xưởng cửa cuốn có mái hiên sọc, nhà cửa sổ tròn có bậu hoa và mèo ngủ, cửa hàng mái hiên hồng đào | done |
| tilesets/town-forge.png | 256x256: Lò Rèn Cũ kiểu cổ tích (dấu ngôi sao trên cửa) | done |
| tilesets/town-machines.png | 512x128: cột dầm thép, xe goòng, ống hơi nước, đống bánh răng (giữ bản đã duyệt) | done |
| tilesets/town-street.png | 512x128 (4 ô 128): cột đèn tắt có giỏ hoa, thùng gỗ và phuy, ghế sắt, lan can kênh | done |
| tilesets/town-garden.png | 512x128 (4 ô 128): cây tròn trong chậu sắt, thùng gỗ trồng hoa, cột thép có thường xuân, cọc sắt nối xích | done |
| tilesets/town-fountain.png | 256x256: đài phun nước bể hình bánh răng | done |
| backgrounds/battle-town.png | 1024x768: nền trận ban ngày ở sân nhà máy cổ tích, cầu tàu điện phía sau | done |

## Lô 20 – Người dân thị trấn (`characters/npc/`, 64x64, đứng nhìn xuống)
| File | Mô tả | Trạng thái |
|---|---|---|
| tinker.png | Cô Bễ: thợ rèn trẻ, tóc đỏ buộc cao, tạp dề da, cầm cái bễ | done |
| engraver.png | Ông Khắc: ông già kính lúp, râu trắng, cầm dùi khắc | done |
| potion-maker.png | Chị Lọ: áo choàng xanh lá, đeo nhiều lọ thuốc ở thắt lưng | done |
| lamp-keeper.png | Ông Bấc: ông già cao gầy, mũ chóp, cầm sào thắp đèn | done |
| gear-lady.png | Cô Ốc: thợ máy, kính bảo hộ trên trán, cờ lê to | done |
| postboy.png | Bé Tem: cậu bé đưa thư, mũ lưỡi trai, túi thư | done |
| baker.png | Chú Bột: thợ bánh tròn trịa, mũ trắng, má dính bột | done |
| miner.png | Bác Cuốc: thợ mỏ, mũ có đèn, cầm cuốc (ở Mỏ Sắt Đỏ) | done |

## Lô 21 – Chân dung người dân (`portraits/`, 192x192)
| File | Mô tả | Trạng thái |
|---|---|---|
| tinker-, lamp-keeper-, gear-lady-, postboy-, baker- (neutral, worried, happy) | 15 hình | done |
| engraver-, potion-maker- (neutral, happy); miner- (neutral, worried) | 6 hình | done |

## Lô 22 – Quái thị trấn (trận 256x128, bản đồ 128x64)
| File | Mô tả | Trạng thái |
|---|---|---|
| steam-puff | Mây Hơi Nước, hệ Nước: đám hơi nước có mắt, phì phì | done |
| gear-beetle | Bọ Bánh Răng, hệ Đất: bọ cánh cứng mai là bánh răng đồng | done |
| kettle-imp | Ấm Sôi Cáu Kỉnh, hệ Lửa: ấm đồng có chân, sôi sùng sục | done |

## Lô 26 – Quái thị trấn cho đủ 5 hệ, bộ đồ Bánh Răng
| File | Mô tả | Trạng thái |
|---|---|---|
| frost-pipe | Ống Băng, hệ Băng: khúc ống đồng đóng băng, có mắt, phả hơi lạnh (trận 256x128, bản đồ 128x64) | done |
| fan-sprite | Chong Chóng Sắt, hệ Gió: chong chóng sắt nhỏ có chân, quay vù vù (trận 256x128, bản đồ 128x64) | done |
| icons/items/{staff,hat,body,charm}-gear-{water,fire,ice,wind,earth}.png | 20 hình 64x64: trượng, mũ, áo, bùa kiểu bánh răng đồng, 5 hệ | done |
| characters/hero/battle/hero-gear-*, hat-gear-*, charm-gear-*, staff-gear-*; overworld/body-gear-*, hat-gear-*, charm-gear-*, staff-gear-* | Khang mặc bộ Bánh Răng, 5 hệ, cỡ như bộ Nhím | done |

## Lô 23 – Mỏ Sắt Đỏ
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/mine-path.png, mine-wall.png (256x256, nền đá đỏ, đường sỏi, vách mỏ); mine-rails.png (256x128: đường ray ngang, dọc, nối liền) | nền và đường ray | done |
| tilesets/mine-objects.png | 512x128: cột gỗ chống, quặng đỏ phát sáng, xe goòng đầy than, đèn thợ mỏ | done |
| walking-hammer, angry-cart | Quái thường hệ Đất, hệ Lửa (trận 320x160, bản đồ 128x64) | done |
| furnace-golem | Trùm nhỏ hệ Lửa: lò nung có tay chân (trận 512x256, bản đồ 192x96) | done |
| backgrounds/battle-mine.png | 1024x768 | done |

## Lô 24 – Lâu Đài Gỉ Sét và Hiệp Sĩ Không Tên
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/castle-floor.png, castle-snow.png, castle-wall.png | 256x256 mỗi file | done |
| tilesets/castle-objects.png | 512x128: cờ đóng băng, tượng giáp, cột gỉ, ngai sắt | done |
| tilesets/castle-towers.png | 384x192: hai tháp canh hai bên cổng lâu đài | done |
| empty-armor | Quái thường hệ Băng | done |
| owl-wind, cat-fire | Con vật thay Cờ Gió Hú (bạn chê 2026-12-19): Cú Tháp Gió (Gió), Mèo Than Hồng (Lửa) | done |
| frost-gargoyle | Trùm nhỏ hệ Băng (trận 384x192, bản đồ 192x96) | done |
| knight-iron | Trùm Hiệp Sĩ Không Tên, hệ Băng: giáp sắt, dấu búa ngôi sao trên ngực (trận 512x256, bản đồ 256x128) | done |
| portraits/knight-neutral, -worried, -happy.png | Mũ giáp che mặt ở neutral, lộ mặt chàng trai trẻ ở happy | done |
| backgrounds/battle-castle.png | 1024x768 | done |

## Lô 27 – Bộ đồ Thợ Mỏ (rơi từ quái Mỏ Sắt Đỏ)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/items/{staff,hat,body,charm}-miner-{water,fire,ice,wind,earth}.png | 20 hình 64x64: trượng đầu quặng sáng trong móng sắt, mũ bảo hộ có đèn, áo gi-lê da có túi, bùa đèn lồng nhỏ; 5 hệ | done |
| characters/hero/battle/hero-miner-*, hat-miner-*, charm-miner-*, staff-miner-*; overworld/body-miner-*, hat-miner-*, charm-miner-*, staff-miner-* | Khang mặc bộ Thợ Mỏ, 5 hệ, cỡ như bộ Bánh Răng | done |

## Lô 28 – Bộ đồ Hiệp Sĩ (rơi từ quái Lâu Đài)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/items/{staff,hat,body,charm}-knight-{water,fire,ice,wind,earth}.png | 20 hình 64x64: trượng đầu ngôi sao, mũ sắt hở mặt có chỏm, áo giáp ngực, bùa khiên nhỏ; 5 hệ | done |
| characters/hero/battle/hero-knight-*, hat-, charm-, staff-; overworld/body-, hat-, charm-, staff- | Khang mặc bộ Hiệp Sĩ, 5 hệ, cỡ như bộ Thợ Mỏ | done |

## Lô 25 – Đồ trong truyện Hồi 2 (`icons/items/`, 64x64)
| File | Mô tả | Trạng thái |
|---|---|---|
| big-gear, letter-bag, old-letter, shield-piece-1, shield-piece-2, shield-piece-3 | Bánh răng lớn, túi thư, lá thư cũ, ba mảnh khiên có dấu ngôi sao | xong (duyệt 2026-12-19) |

## Lô 29 – Than ở thị trấn (`characters/npc/`, 64x64)
| File | Mô tả | Trạng thái |
|---|---|---|
| knight.png | Anh Than (Hiệp Sĩ Không Tên khi đã có tên): chibi, không mũ giáp, ôm mũ dưới tay, giáp ngực dấu búa ngôi sao, tạp dề da | xong (duyệt 2026-12-19) |

## Lô 30 – Tháp Thử Thách
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/tower-entrance.png (384x384) | Chân tháp ở thị trấn: tháp đá tròn, mái ngói xanh có ngôi sao, mặt đồng hồ không số, cửa vòm đôi | done |
| tilesets/tower-objects.png (4 ô 128x128) | Cầu thang lên, lối xuống (lỗ cầu thang + biển mũi tên xanh), rương báu, bảng gỗ | done |

# Hồi 3 – Hải Đăng Trong Sương (story/act-3.json; vẽ sau khi Bạn duyệt truyện)

## Lô 31 – Cảng Gió (vùng chính)
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/harbor-pier.png, harbor-water.png, harbor-wall.png (256x256, nền cát) | ván cầu cảng, nước biển xanh ngọc, kè đá | done |
| tilesets/harbor-houses.png (1024x256) | nhà sàn mái sọc, nhà hai tầng phơi lưới, sạp chợ cá, chòi Bác Neo | done |
| tilesets/harbor-objects.png (512x128) | thuyền buồm vá, đống lưới, thùng gỗ và cuộn dây, cột phơi lưới | done |
| tilesets/harbor-objects2.png (512x128) | phà khóa xích, cọc buộc thuyền, lồng bẫy và thùng cá, đèn hình hải đăng nhỏ | done |
| backgrounds/battle-harbor.png | 1024x768 | done |

## Lô 32 – Người Cảng Gió và Cánh
| File | Mô tả | Trạng thái |
|---|---|---|
| characters/npc/harbor-master.png, net-girl.png, salt-cook.png, lighthouse-keeper.png (64x64) | Bác Neo (râu, mũ thuyền trưởng), Bé Lưới (tóc tết, ôm lưới), Bà Muối (tạp dề, muôi to), Cô Mây (áo choàng xanh nhạt, khăn gió) | done |
| portraits: harbor-master-, net-girl- (neutral, worried, happy); salt-cook- (neutral, happy); lighthouse-keeper- (neutral, worried, happy, sad); gull- (neutral, happy, worried, determined) | 16 hình 192x192 | done |
| gull-wind | Cánh, hải âu con hệ Gió: bạn đồng hành (trận 256x128, bản đồ 128x64) | done |

## Lô 33 – Quái biển
| File | Mô tả | Trạng thái |
|---|---|---|
| sand-crab, fog-jelly, hat-gull | Cua Cát (Đất), Sứa Sương (Nước), Hải Âu Giật Mũ (Gió) | done |
| frost-octopus, puffer-wind, ember-shrimp, moss-turtle | Bạch Tuộc Băng (Băng, thay Cầu Gai theo ý Bạn 2026-12-20), Cá Nóc Phồng (Gió), Tôm Lửa (Lửa), Rùa Đá Rêu (Đất) | done |

## Lô 34 – Rạn San Hô
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/reef-water.png, reef-rock.png (256x256, trên nền cát Cảng Gió) | vũng nước nông, đá đen | done |
| tilesets/reef-objects.png (512x128) | san hô đỏ hồng, san hô não cam, vũng sao biển, rong biển | done |
| tilesets/reef-objects2.png (512x128) | vỏ ốc to, đống đá hà, thuyền mục, đèn gỗ trôi dạt | done |
| tilesets/reef-objects3.png (512x128) | san hô quạt, san hô bàn, san hô sừng hươu, cụm san hô bong bóng (Bạn xin thêm 2026-12-20) | done |
| tilesets/reef-cave.png (384x384) | cửa hang cua, có vết càng cào | done |
| rusty-crab | Cua Vỏ Gỉ, trùm nhỏ hệ Đất, kẹp chìa khóa đồng (trận 512x256, bản đồ 192x96) | done |
| backgrounds/battle-reef.png | 1024x768 | done |

## Lô 35 – Đảo Hải Đăng
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/isle-path.png, isle-cliff.png, isle-water.png (256x256, trên nền cỏ grass.png) | đường đá, vách đá, biển | done |
| tilesets/isle-lighthouse.png (384x384), isle-cottage.png (256x256) | hải đăng trắng đỏ, đèn tắt; nhà nhỏ Cô Mây | done |
| tilesets/isle-objects.png (512x128) | đá sóng vỗ, thông gió uốn, ghế gỗ, thùng dầu | done |
| fog-squid | Mực Mù Sương, trùm nhỏ hệ Băng (trận 512x256, bản đồ 192x96) | done |
| fog-whale | Cá Voi Sương, trùm hệ Nước, làm bằng sương (trận 768x384, bản đồ 256x128) | done |
| backgrounds/battle-isle.png, battle-sea.png | 1024x768; battle-sea = cầu tàu giữa biển, chỉ cho trận cá voi (Bạn xin 2026-12-20) | done |
| icons/items/harbor-letter.png, ferry-key.png, fog-shell.png (64x64) | lá thư ướt, chìa khóa phà đồng, vỏ ốc xám | done |

## Lô 36 – Bạn đồng hành đi 4 hướng (Bạn xin 2026-12-21)
| File | Mô tả | Trạng thái |
|---|---|---|
| characters/friends/bubble.png, ember.png, gull.png (256x256, 4 hàng xuống/trái/phải/lên × 4 khung) | Bọt, Đốm, Cánh đi trên bản đồ, nhìn đủ 4 hướng | done |

## Lô 37 – Cảnh kết Hồi 3 (Bạn xin 2026-12-21)
| File | Mô tả | Trạng thái |
|---|---|---|
| scenes/act-3-end-1.png (1024x768) | đêm, hải đăng sáng lại, tia đèn vàng quét qua biển, thuyền về cảng | done |
| scenes/act-3-end-2.png (1024x768) | hoàng hôn, cá voi Bông (hết sương) phun nước cạnh vách đảo, Cô Mây vẫy tay | done |
| scenes/act-3-end-3.png (1024x768) | sáng, Khang và 3 bạn ngồi đầu cầu tàu nhìn xa, cầm vỏ ốc và nửa bản đồ; xa xa núi lộn ngược, bóng áo xám nhỏ trên mỏm đá | done |

# Hồi 4 – Ngọn Núi Lộn Ngược (truyện: `story/act-4.json`)
Quy ước như Hồi 3. Khu to hơn (cỡ Mỏ), nên mỗi khu cần nhiều đồ vật hơn để ngõ cụt và đường rẽ không trống.

## Lô 38 – Ốc Đảo Lạc Đà
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/desert-track.png, desert-dune.png, oasis-water.png (256x256, trên nền cát vàng; ô số 0 là cát trơn) | cát vàng gợn gió, đường đoàn lữ hành, đỉnh đồi cát (không đi được), hồ nước xanh | done |
| tilesets/oasis-objects.png, oasis-objects2.png (512x128) | lều vải sọc, cây chà là, lạc đà nằm nghỉ, chum gốm và thảm; quầy chợ, xương rồng và bụi khô, cột đá gãy, tảng đá | done |
| tilesets/oasis-well.png (128x128; Bạn bảo thu nhỏ cho thấp hơn lều) | giếng đá cổ | done |
| caravan-leader, water-seller, map-maker | Bà Đà, Chú Gáo, Ông La Bàn: hình đi bản đồ + chân dung neutral/worried/happy | done |
| sand-scorpion, cactus-hopper, dust-devil, spiky-lizard, camel-calf | Bọ Cạp Cát (Đất), Xương Rồng Nhảy (Nước), Lốc Cát Con (Gió), Thằn Lằn Gai Lửa (Lửa), Lạc Đà Con (Đất) | done |
| backgrounds/battle-desert.png | 1024x768 | done |
| icons/items/map-piece-calf.png, map-piece-well.png, map-piece-stone.png, desert-map.png, singing-stone.png (64x64) | ba mảnh bản đồ rách, bản đồ ghép đủ, hòn đá tròn biết hát | done |

## Lô 39 – Thành Cổ Vùi Cát
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/city-wall.png, city-floor.png (256x256) | tường đá cát khắc mặt trời và ngôi sao, nền gạch xanh phai lấp cát | done |
| tilesets/city-objects.png, city-objects2.png (512x128) | vòm gãy, đài phun khô, chum gốm, bậc thang lún cát; cần gạt đồng lên, cần gạt xuống, đầu tượng sư tử, đống đá vỡ | done |
| tilesets/city-gates.png (512x256) | cổng trong có xích, cổng ngôi sao có ổ khóa hình sao | done |
| armadillo-earth + characters/friends/pebble.png + chân dung pebble | Sỏi, tatu con (Đất): bản đồ, trận, đi 4 hướng, 4 biểu cảm | done |
| frost-firefly, walking-jar | Đom Đóm Băng (Băng), Chum Gốm Biết Đi (Nước) | done |
| bronze-scarab | Bọ Hung Đồng, trùm nhỏ hệ Lửa, đẩy quả cầu lửa (trận 512x256, bản đồ 192x96) | done |
| backgrounds/battle-city.png | 1024x768 | done |
| icons/items/star-key.png (64x64) | chìa khóa hình ngôi sao | done |

## Lô 40 – Bậc Đá Lên Núi Lộn Ngược
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/sky-stone.png, sky-cloud.png (256x256) | phiến đá bay trên trời, mây trắng và xám làm nền | done |
| tilesets/sky-objects.png (512x128) | cầu dây cũ, cột đá treo, đèn nhớ trên đá | done |
| floating-rock, cloud-bird | Đá Bay (Đất), Chim Mây (Gió) | done |
| sand-hawk, ice-mirror | Diều Hâu Cát (Gió), Gương Băng (Băng): trùm nhỏ (trận 512x256, bản đồ 192x96) | done |
| fog-serpent | Rắn Cát Sương, trùm hệ Đất (trận 768x384, bản đồ 256x128) | done |
| backgrounds/battle-sky.png | 1024x768, bậc đá giữa trời, núi lộn ngược phía trên | done |
| icons/items/torn-ribbon.png (64x64) | mảnh khăn xám thêu nửa cái tên | done |

## Lô 41 – Cảnh kết Hồi 4
| File | Mô tả | Trạng thái |
|---|---|---|
| scenes/act-4-end-1.png … act-4-end-4.png (1024x768) | đoàn lạc đà lên đường lúc chiều; bậc đá bay sáng lúc hoàng hôn; cả đội 4 bạn quanh đống lửa ở ốc đảo; bóng áo xám ngồi một mình trên đỉnh núi lộn ngược | done |

## Lô 42 – Bộ đồ Lữ Hành Sa Mạc (rơi từ quái Ốc Đảo)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/items/{staff,hat,body,charm}-nomad-{water,fire,ice,wind,earth}.png | 20 hình 64x64: trượng cong treo chuông lạc đà, khăn quấn đầu, áo choàng cát ngắn, bùa la bàn; 5 hệ | done |
| characters/hero/battle/hero-nomad-*, hat-, charm-, staff-; overworld/body-, hat-, charm-, staff- | Khang mặc bộ này, 5 hệ, cỡ như bộ Hiệp Sĩ | done |

## Lô 43 – Bộ đồ Vua Mặt Trời (rơi từ quái Thành Cổ và Bậc Đá)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/items/{staff,hat,body,charm}-sun-{water,fire,ice,wind,earth}.png | 20 hình 64x64: trượng đĩa mặt trời, mũ vàng hình mặt trời, áo giáp đồng, bùa bọ hung; 5 hệ | done |
| characters/hero/battle/hero-sun-*, hat-, charm-, staff-; overworld/body-, hat-, charm-, staff- | Khang mặc bộ này, 5 hệ, cỡ như bộ Hiệp Sĩ | done |

## Lô 44 – Chú Nung, lò rèn ghép hệ (Hồi 4)
| File | Mô tả | Trạng thái |
|---|---|---|
| characters/npc/camp-smith.png (64x64), portraits/camp-smith-neutral.png, camp-smith-happy.png (192x192) | thợ rèn của đoàn lữ hành: khăn đỏ, tạp dề da khóa mặt trời, búa | done |
| tilesets/camp-forge.png (128x128) | xe lò rèn mui vải sọc, đe, hai ngọn lửa xanh và cam xoắn vào nhau | done |

# Hồi 5 – Người Áo Xám (truyện: `story/act-5.json`)
Quy ước như Hồi 4. Quái canh dùng lại hình quái thường khi được (Lửa Bếp dùng Đốm Cực Quang, Vệt Mực Giữ Sông dùng Vệt Mực); đỉnh núi dùng lại quái của làng.

## Lô 45 – Làng Khăn Thêu
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/snow-path.png, frozen-lake.png (256x256, trên nền tuyết; ô số 0 là tuyết trơn) | tuyết trắng, lối đi tuyết nén, mặt hồ băng | done |
| tilesets/village-snow-house.png (512x256) | hai nhà gỗ tròn mái tuyết dày, cửa sổ vàng ấm | done |
| tilesets/village-snow-objects.png, village-snow-objects2.png (512x128) | dây phơi khăn trắng, đống củi, quầy trà, xe trượt tuyết; thông phủ tuyết, hang băng, tảng đá tuyết, hàng rào | done |
| embroiderer, woodcutter, button-girl, tea-lady | Bà Len, Bác Củi, Bé Nút, Cô Gừng: hình đi bản đồ + chân dung neutral/worried/happy | done |
| penguin-ice + characters/friends/scoop.png + chân dung scoop | Kem, cánh cụt con (Băng): bản đồ, trận, đi 4 hướng, 4 biểu cảm | done |
| snow-hare, scarf-ghost, melt-seal, ram-earth, aurora-wisp | Thỏ Tuyết (Băng), Khăn Bay (Gió), Hải Cẩu (Nước), Dê Núi (Đất), Đốm Cực Quang (Lửa) | done |
| sled-dog, runaway-snowman | Chó Kéo Xe (Gió), Người Tuyết mũi cà rốt quàng khăn (Băng) | done |
| backgrounds/battle-snow.png | 1024x768, trên cao là sa mạc vàng thay cho bầu trời | done |
| icons/items/thread-red.png, thread-blue.png, thread-gold.png, name-scarf.png (64x64) | ba cuộn chỉ, khăn thêu tên | done |

## Lô 46 – Thư Viện Những Cái Tên
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/library-shelf.png, ink-river.png (256x256, trên nền băng; ô số 0 là nền băng trơn) | nền băng xanh, kệ sách băng (tường mê cung), sông mực đen | done |
| tilesets/library-objects.png, library-objects2.png (512x128) | bàn đọc có đèn, thang gỗ, chồng sách, cầu gãy; đèn cổ tắt, đèn cổ sáng, mặt mực đóng băng, chữ vàng bay | done |
| tilesets/names-door.png (256x256) | cửa tròn khắc hàng trăm cái tên | done |
| librarian | Ông Gáy: hình đi bản đồ + chân dung neutral/worried/happy | done |
| paper-moth, ink-blot, candle-hopper, biting-book | Bướm Giấy (Gió), Vệt Mực (Nước), Nến Nhảy (Lửa), Sách Cắn (Đất) | done |
| bookworm | Mọt Sách Khổng Lồ, trùm nhỏ hệ Đất (trận 512x256, bản đồ 192x96) | done |
| backgrounds/battle-library.png | 1024x768 | done |
| icons/items/ink-key.png, index-card.png, dawn-scarf.png (64x64) | chìa khóa, tấm thẻ tìm sách, khăn xám đã nối liền | done |

## Lô 47 – Đỉnh Lộn Ngược
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/summit-rock.png (256x256) | sườn đá tối trên tuyết đêm (ô 0 là tuyết trơn) | done |
| tilesets/summit-objects.png (512x128) | đèn đá tắt, đèn đá sáng, thông cong, thác đóng băng | done |
| storm-yak, aurora-fox | Bò Bão Tuyết (Băng), Cáo Cực Quang chín đuôi (Lửa): trùm nhỏ (trận 512x256, bản đồ 192x96) | done |
| fog-giant | Khổng Lồ Sương, trùm hệ Gió (trận 768x384, bản đồ 256x128) | done |
| characters/npc/grey-hood.png | người áo xám trùm mũ, không thấy mặt, đứng trên bản đồ | done |
| dawn, lamp-boy | Sương Mai bỏ mũ (neutral/sad/happy), Bé Nắng cầm đèn (neutral/happy): hình đi bản đồ + chân dung | done |
| backgrounds/battle-summit.png | 1024x768, đêm bão tuyết, cực quang sau sương, một đốm sáng vàng | done |

## Lô 48 – Ảnh tĩnh Hồi 5
| File | Mô tả | Trạng thái |
|---|---|---|
| scenes/act-5-memory.png (1024x768) | trong trang sách: hai chị em thắp đèn trên đỉnh núi tuyết | done |
| scenes/act-5-reunion.png (1024x768) | Sương Mai ôm Nắng cạnh ngọn đèn, mặt trời mọc | done |
| scenes/act-5-end-1.png … act-5-end-4.png (1024x768) | Rồng Echo bay trên làng Suối Reo, mọi người vẫy tay; tiệc đêm; Khang và 5 bạn nằm ngắm sao; sáng sớm hai chị em nắm tay đi trong sương mỏng | done |

## Lô 49 – Bộ đồ Khăn Len (rơi từ quái Làng Khăn Thêu)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/items/{staff,hat,body,charm}-wool-{water,fire,ice,wind,earth}.png | 20 hình 64x64: trượng cuộn len cắm hai que đan, mũ len có quả bông, áo len quàng khăn, bùa cúc áo gỗ; 5 hệ | done |
| characters/hero/battle/hero-wool-*, hat-, charm-, staff-; overworld/body-, hat-, charm-, staff- | Khang mặc bộ này, 5 hệ, cỡ như bộ Hiệp Sĩ | done |

## Lô 50 – Bộ đồ Thủ Thư (rơi từ quái Thư Viện)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/items/{staff,hat,body,charm}-library-{water,fire,ice,wind,earth}.png | 20 hình 64x64: trượng quyển sách mở, mũ thủ thư cài lông chim, áo gi-lê khóa sách, bùa quyển sách nhỏ; 5 hệ | done |
| characters/hero/battle/hero-library-*, hat-, charm-, staff-; overworld/body-, hat-, charm-, staff- | Khang mặc bộ này, 5 hệ, cỡ như bộ Hiệp Sĩ | done |

## Lô 51 – Bộ đồ Cực Quang (rơi từ quái Đỉnh Lộn Ngược)
| File | Mô tả | Trạng thái |
|---|---|---|
| icons/items/{staff,hat,body,charm}-aurora-{water,fire,ice,wind,earth}.png | 20 hình 64x64: trượng đèn đá đỉnh núi, mũ lông viền dải cực quang, áo khoác lông, bùa giọt pha lê; 5 hệ | done |
| characters/hero/battle/hero-aurora-*, hat-, charm-, staff-; overworld/body-, hat-, charm-, staff- | Khang mặc bộ này, 5 hệ, cỡ như bộ Hiệp Sĩ | done |

## Lô 52 – Cửa vào Thư Viện (thêm khi làm bản đồ Hồi 5)
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/library-gate.png | 256x256: cửa đôi bằng băng trong vách núi tuyết, hai đèn vàng, quyển sách băng phía trên | done |
| tilesets/village-rock.png | 256x256: vách đá cho làng tuyết; cắt từ hai hình đã duyệt (đá Lô 47, tuyết Lô 45), không vẽ mới | done |

## Lô 53 – Cầu thang Thư Viện
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/library-stairs.png | 256x128, 2 hình 128: cầu thang băng đi lên, lối cầu thang đi xuống | done |

## Lô 54 – Lễ hội Tết (cần xong trước 6/2/2027)
| File | Mô tả | Trạng thái |
|---|---|---|
| tilesets/tet-objects.png | 512x128, 4 hình 128: cây đào nở hoa hồng, cây mai nở hoa vàng, dây đèn lồng đỏ trên hai cọc gỗ, mâm bánh chưng và dưa hấu | chờ vẽ |
| monsters/overworld/lion-dancer.png + monsters/battle/lion-dancer.png | Lân con múa lạc nhịp, trùm nhỏ hệ Lửa: 192x96 và 512x256, mỗi hình 2 khung (thường, bị đánh) | chờ vẽ |
| monsters/overworld/firecracker.png + monsters/battle/firecracker.png | dây pháo giấy nhảy tưng tưng, quái thường hệ Lửa: 128x64 và 256x128, 2 khung | chờ vẽ |
| backgrounds/battle-tet.png | 1024x768, làng Suối Reo đêm giao thừa: đèn lồng, đào mai, pháo hoa xa | chờ vẽ |
| icons/items/lucky-money.png | 64x64, phong bao lì xì đỏ viền vàng | chờ vẽ |
