// One battle on the screen. The rules are in battle.js, the buttons in battle-panel.js.
import { createBattle } from "./battle.js";
import { strings } from "./strings.js";

const GROUND = 540; // where the feet are
const HERO_X = 294, MONSTER_X = 752;
const FRIEND_X = 168, FRIEND_GAP = 96; // friends stand behind Khang, one after the other
const POSE = { stance: 0, cast: 1, hurt: 2, victory: 3 };
const FOOT = 7; // empty rows under the feet in a battle picture (ART-CONTRACT.md section E)

const wait = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));
const toColor = (hex) => parseInt(hex.slice(1), 16);

export class BattleScene extends Phaser.Scene {
  constructor() { super("battle"); }

  /** data = { monster, friends: [{ id, sprite, element, attackLine }], background, adventure, config, panel, sound, heroName, onEnd } */
  init(data) { this.setup = data; }

  create() {
    const { monster, adventure, config, panel, heroName } = this.setup;
    this.add.image(512, 384, `background-${this.setup.background}`);
    if (!this.textures.exists("spark")) {
      const pen = this.make.graphics({ add: false });
      pen.fillStyle(0xffffff).fillRect(0, 0, 6, 6).generateTexture("spark", 6, 6).destroy();
    }
    for (const [x, width] of [[HERO_X, 70], [MONSTER_X, monster.battleSize * 0.7]]) this.add.ellipse(x, GROUND - 2, width, 18, 0x181615, 0.3);
    const size = monster.battleSize;
    this.hero = this.add.sprite(HERO_X, GROUND, "battle-hero", POSE.stance).setOrigin(0.5, (128 - FOOT) / 128);
    this.foe = this.add.sprite(MONSTER_X, GROUND, `battle-${monster.sprite}`, 0).setOrigin(0.5, (size - FOOT) / size).setFlipX(true);
    this.friends = this.setup.friends.map((friend, i) => {
      const x = FRIEND_X - i * FRIEND_GAP;
      this.add.ellipse(x, GROUND - 2, 80, 16, 0x181615, 0.3);
      const body = this.add.sprite(x, GROUND, `battle-${friend.sprite}`, 0).setOrigin(0.5, (128 - FOOT) / 128);
      return { ...friend, x, body };
    });
    this.foeMiddle = GROUND - size * 0.42;
    this.sway = this.tweens.add({ targets: this.foe, y: GROUND - 3, duration: 700, yoyo: true, repeat: -1, ease: "Stepped", easeParams: [2] });

    const words = adventure.battleWords();
    this.setup.sound.prepareWords(words.map((w) => w.id));
    const armor = monster.wordArmor ? config.wordArmor : undefined;
    this.battle = createBattle({
      words,
      allWords: this.setup.allWords,
      hero: { hp: adventure.fullHp(), currentHp: adventure.hero.hp, damage: adventure.damage() },
      monster, matchups: config.matchups, wordArmor: armor, friendShare: config.friends.damageShare,
    });
    panel.open({ heroName, monster });
    this.showHp();
    this.play().catch((problem) => { this.setup.onProblem(problem); });
  }

  showHp() {
    const { panel, adventure, monster } = this.setup, { state } = this.battle;
    panel.setHero(state.heroHp, adventure.fullHp(), adventure.hero.level);
    panel.setMonster(state.monsterHp, monster.hp, state.armorWords.length);
  }

  async play() {
    const { monster, panel, config } = this.setup;
    if (monster.intro) { panel.say(monster.intro); await panel.pause(0.5, 3); }
    let outcome = null;
    while (!outcome) outcome = (await this.heroTurn()) ?? (await this.monsterTurn());
    panel.clearChoices();
    this.setup.adventure.hero.hp = this.battle.state.heroHp;
    await (outcome === "win" ? this.won(config) : this.lost());
    panel.close();
    this.setup.onEnd(outcome);
  }

  async heroTurn() {
    const { panel, adventure, config, monster, sound } = this.setup;
    const spell = await panel.chooseSpell(this.battle.offerSpells());
    const question = this.battle.castSpell(spell);
    const chosen = await panel.ask(question);
    const result = this.battle.answer(chosen);
    adventure.remember(result.word, result.correct);
    panel.reveal(result.word, chosen);

    const times = config.readSeconds;
    const reading = panel.pause(times.tapAfter, result.correct ? times.right : times.missed);
    this.hero.setFrame(POSE.cast);
    if (result.correct) await Promise.race([sound.speak(result.word.id), wait(times.voice)]); // Khang calls the word, then the spell flies
    await this.throwSpell(spell, { hits: result.correct });
    if (result.correct) await this.hitFoe(result);
    this.hero.setFrame(POSE.stance);
    this.showHp();
    await reading;

    const names = [config.elements[spell].name, config.elements[monster.element].name];
    const effect = result.multiplier > 1 ? strings.strong(...names) : result.multiplier < 1 ? strings.weak(...names) : strings.hit;
    panel.clearChoices();
    panel.say(!result.correct ? strings.missed : result.armorBroken ? strings.armorBroken : effect);
    await panel.pause(0.3, 1.3);
    return result.outcome ?? (result.correct ? this.friendsTurn() : null);
  }

  /** Khang said the right word: his friends join in. */
  async friendsTurn() {
    for (const friend of this.friends) {
      this.setup.panel.say(friend.attackLine);
      await this.hop(friend, 24);
      await this.throwSpell(friend.element, { from: friend.x + 56, height: 40, size: 0.6 });
      const result = this.battle.friendAttack(friend);
      await this.hitFoe(result);
      if (result.outcome) return result.outcome;
    }
    return null;
  }

  hop({ body }, height, repeat = 0) {
    return this.tween({ targets: body, y: GROUND - height, duration: 130, yoyo: true, repeat, ease: "Quad.easeOut" });
  }

  async monsterTurn() {
    const { panel, monster } = this.setup;
    panel.say(strings.monsterTurn(monster.name));
    await wait(0.35);
    const { damage, outcome } = this.battle.monsterAttack();
    await this.tween({ targets: this.foe, x: HERO_X + 100, duration: 230, ease: "Quad.easeIn" });
    this.hero.setFrame(POSE.hurt);
    this.setup.sound.play("hurt");
    this.cameras.main.shake(160, 0.006);
    this.burst(HERO_X + 10, GROUND - 60, [0xfbf7e0, 0xd7160e], 10, 0, 160);
    this.number(HERO_X, GROUND - 130, damage, "#ff9a8a");
    this.showHp();
    await Promise.all([
      this.tween({ targets: this.foe, x: MONSTER_X, duration: 320, ease: "Quad.easeOut" }),
      this.tween({ targets: this.hero, x: HERO_X - 14, duration: 110, yoyo: true }),
    ]);
    await wait(0.35);
    if (!outcome) this.hero.setFrame(POSE.stance);
    return outcome;
  }

  /** A cloud of sparks flies to the monster, or over its head when the word was wrong. */
  async throwSpell(element, { hits = true, from = HERO_X + 74, height = 84, size = 1 }) {
    const { colors, gravity, spread } = this.setup.config.elements[element];
    const spell = this.add.image(from, GROUND - height, `spell-${element}`).setScale(size / 2).setDepth(6);
    const trail = this.add.particles(0, 0, "spark", {
      speed: { min: 20, max: spread * 0.6 }, lifespan: { min: 250, max: 600 }, scale: { start: 2.5, end: 0.5 },
      gravityY: gravity * 0.4, tint: colors.map(toColor), frequency: 12, quantity: 3, maxAliveParticles: 100,
    }).setDepth(5);
    trail.startFollow(spell);
    this.setup.sound.play(`cast-${element}`);
    await this.tween({ targets: spell, scale: size, duration: 260 });
    await this.tween({ targets: spell, x: hits ? MONSTER_X - 20 : MONSTER_X + 360, y: GROUND - 84, duration: hits ? 360 : 560, ease: "Quad.easeIn" });
    trail.stop();
    if (!hits) this.setup.sound.play("miss");
    spell.setVisible(false);
    setTimeout(() => trail.scene && trail.destroy(), 700);
    this.spellLook = { colors: colors.map(toColor), gravity, spread };
  }

  async hitFoe({ damage, multiplier, armorBroken }) {
    const { colors, gravity, spread } = this.spellLook;
    this.foe.setFrame(1);
    this.setup.sound.play(armorBroken ? "armor-break" : multiplier > 1 ? "strong-hit" : "hit");
    this.burst(MONSTER_X, this.foeMiddle, colors, multiplier > 1 ? 60 : 28, gravity, spread * (multiplier > 1 ? 1.5 : 1));
    if (armorBroken) this.burst(MONSTER_X, this.foeMiddle, [0xfbf7e0, 0xfcdb6f], 40, 700, 320);
    if (multiplier > 1) this.cameras.main.shake(180, 0.008);
    this.number(MONSTER_X, GROUND - this.setup.monster.battleSize, damage, multiplier > 1 ? "#fcdb6f" : "#fbf7e0", multiplier > 1);
    this.showHp();
    await this.tween({ targets: this.foe, x: MONSTER_X + 18, duration: 90, yoyo: true, repeat: 1 });
    await wait(0.25);
    this.foe.setFrame(0);
  }

  burst(x, y, colors, count, gravity, speed) {
    const sparks = this.add.particles(x, y, "spark", {
      speed: { min: speed * 0.15, max: speed }, lifespan: { min: 350, max: 800 }, scale: { start: 3.5, end: 0.7 },
      gravityY: gravity, tint: colors, emitting: false,
    }).setDepth(6);
    sparks.explode(count);
    setTimeout(() => sparks.scene && sparks.destroy(), 900);
  }

  number(x, y, amount, color, big = false) {
    const text = this.add.text(x, y, `-${amount}`, { fontFamily: "Avenir Next, system-ui, sans-serif", fontStyle: "bold", fontSize: big ? 52 : 36, color, stroke: "#262426", strokeThickness: 8 }).setOrigin(0.5).setDepth(8);
    this.tweens.add({ targets: text, y: y - 44, alpha: { from: 1, to: 0, delay: 500 }, duration: 900, onComplete: () => text.destroy() });
  }

  async won(config) {
    const { panel, monster, adventure, sound } = this.setup;
    sound.music(null);
    sound.play("win");
    this.sway.stop();
    this.foe.setFrame(0);
    this.hero.setFrame(POSE.victory);
    for (const friend of this.friends) this.hop(friend, 30, 2);
    // The fog leaves the animal: it is itself again and walks off.
    this.burst(MONSTER_X, this.foeMiddle, [0x8fa3a8, 0xc9d6d8, 0xe2f6e4], 70, -260, 150);
    if (monster.win) { panel.say(monster.win); await panel.pause(0.8, 3); }
    this.foe.setFlipX(false);
    this.tween({ targets: this.foe, x: 1024 + monster.battleSize, duration: 900, ease: "Quad.easeIn" });
    const levels = adventure.win(monster.xp);
    const lines = [{ text: strings.xp(monster.xp) }];
    if (levels) {
      sound.play("level-up");
      this.burst(HERO_X, GROUND - 60, [0xfcdb6f, 0xfbf7e0, 0xfcbf1c], 60, -200, 260);
      panel.setHero(adventure.fullHp(), adventure.fullHp(), adventure.hero.level);
      lines.push({ text: strings.levelUp(adventure.hero.level), className: "level-up" }, { text: strings.levelUpGain(config.levels.hp * levels, config.levels.damage * levels) });
    }
    await panel.finish({ title: strings.won, lines, button: strings.goOn });
  }

  async lost() {
    this.setup.sound.music(null);
    this.setup.sound.play("lose");
    this.tweens.add({ targets: this.hero, alpha: 0.5, duration: 500 });
    await wait(0.6);
    this.setup.adventure.rest();
    await this.setup.panel.finish({ title: strings.lost, lines: [{ text: strings.lostText }], button: strings.wakeUp });
  }

  /** A tween as a promise. The timer is a safety net, so a battle can never get stuck. */
  tween(options) {
    const repeats = (options.repeat ?? 0) + 1, total = options.duration * (options.yoyo ? 2 : 1) * repeats;
    return Promise.race([new Promise((done) => this.tweens.add({ ...options, onComplete: done })), wait((total / 1000) * 3 + 0.3)]);
  }
}
