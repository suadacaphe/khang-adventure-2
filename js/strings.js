// Words on the screen that are not part of the story (the story is in story/).
export const strings = {
  loading: "Đang mở bản đồ…",
  loadFailed: "Không mở được game. Bố kiểm tra lại giúp nhé!",
  rotate: "Xoay ngang iPad để chơi nhé!",

  title: "Khang phiêu lưu ký 2",
  continueGame: (level) => `Chơi tiếp (cấp ${level})`,
  newGame: "Chơi lại từ đầu",
  newGameSure: "Chắc chưa? Bấm lần nữa!",

  talkTo: (name) => `Nói chuyện: ${name}`,
  gotItem: (name) => `Nhặt được ${name}!`,
  zoneNotReady: (name) => `Sương còn che kín ${name}. Khang đã làm rất tốt, hẹn lần sau mình vào nhé!`,

  soundOn: "Bật âm thanh",
  soundOff: "Tắt âm thanh",

  level: (level) => `Cấp ${level}`,
  tired: "Khang mệt rồi! Đến bên Đèn Nhớ nghỉ một lát nhé.",
  rested: "Ánh đèn ấm áp. Khang khỏe lại rồi!",

  chooseSpell: "Chọn một phép!",
  callByMeaning: "Gọi bằng Tiếng Cổ:",
  callByHint: "Tiếng Cổ nói về thứ gì?",
  strong: (spell, monster) => `${spell} khắc ${monster}! Trúng mạnh!`,
  weak: (spell, monster) => `${monster} cản bớt ${spell}.`,
  hit: "Trúng rồi!",
  armorBroken: "Một lớp Giáp Chữ vỡ tan!",
  missed: "Phép bay trượt mất!",
  monsterTurn: (name) => `${name} đánh trả!`,
  wordArmor: "Giáp Chữ",

  won: "Thắng rồi!",
  xp: (xp) => `+${xp} kinh nghiệm`,
  levelUp: (level) => `Khang lên cấp ${level}!`,
  levelUpGain: (hp, damage) => `Máu +${hp}   Sức phép +${damage}`,
  goOn: "Đi tiếp",
  lost: "Khang mệt lả…",
  lostText: "Ánh Đèn Nhớ dẫn Khang về. Nghỉ một chút là khỏe lại ngay!",
  wakeUp: "Dậy thôi!",
};
