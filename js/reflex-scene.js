// The quick battle on the screen (rules in reflex-battle.js): the same place, Khang and spells as any battle, but he only answers, and fast.
import { BattleScene } from "./battle-scene.js";
import { createReflexBattle } from "./reflex-battle.js";
import { strings } from "./strings.js";

const HERO = { x: 330, y: 380 }; // over his head
const CAST = 1, STANCE = 0;

export class ReflexScene extends BattleScene {
  constructor() { super("reflex"); }

  startRules() {
    const { adventure, config, gearData, allWords, monster, sound } = this.setup;
    const words = adventure.memory.quickWords(config.fogLantern.words);
    sound.prepareWords(words.map((w) => w.id));
    this.reflex = createReflexBattle({
      words, allWords, hero: adventure.fighter(), monster, moves: config.moves, matchups: config.matchups, armorRules: gearData.armor, echoes: config.echoes, rules: config.fogLantern,
    });
    this.setup.monster = this.reflex.foe;
    this.battle = this.reflex.battle;
  }

  /** Practice: his real HP and mana stay as they were. */
  showHp() {
    const { panel, adventure, monster } = this.setup, { state } = this.battle;
    panel.setHero(state.heroHp, adventure.fullHp(), adventure.hero.level, { now: adventure.hero.mana, most: adventure.mostMana() });
    panel.setMonster(state.monsterHp, monster.hp, 0);
  }

  async play() {
    const { panel, config } = this.setup;
    panel.say(strings.quickReady);
    await panel.pause(0.6, 2.5);
    let outcome = null;
    while (!outcome) outcome = await this.round();
    panel.clearChoices();
    this.brag = [{ text: strings.quickBest(this.reflex.best()), className: "learned" }];
    await (outcome === "win" ? this.won(config) : this.lost());
    panel.close();
    this.setup.onEnd(outcome);
  }

  /** One question: a spell when he is right, a blow when he is wrong or late. */
  async round() {
    const { panel, config, sound, adventure } = this.setup, turn = this.reflex.next(), { word } = turn.question;
    const chosen = await panel.askFast({ ...turn, ladder: this.reflex.ladder });
    const result = this.reflex.answer(chosen);
    adventure.memory.review(word, result.correct, result.stage);
    if (result.correct) {
      sound.speak(word.id);
      panel.markWord(word, chosen);
      if (turn.streak) this.label(HERO.x, HERO.y, strings.quickStreak(turn.streak + 1));
      this.hero.setFrame(CAST);
      this.spellLook = this.sparksOf(result.element);
      await (turn.echo ? this.castEcho(turn.echo, result) : this.castMove(turn.move, result));
      if (turn.move && config.moves[turn.move].guard) this.protect(result.element);
      this.hero.setFrame(STANCE);
      this.showHp();
      return result.outcome;
    }
    sound.play("miss");
    panel.reveal(word, chosen);
    if (chosen === null) this.label(HERO.x, HERO.y, strings.quickLate);
    const reading = panel.pause(config.readSeconds.tapAfter, config.fogLantern.missedSeconds);
    const outcome = await this.takeHit(this.reflex.strike());
    await reading;
    return outcome;
  }
}
