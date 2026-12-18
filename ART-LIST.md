# ART-LIST – hình cần vẽ cho Hồi 1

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
