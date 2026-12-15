// Draws one zone and lets Khang walk in it. The rules of the ground are in world.js.
import { Roamers } from "./roamers.js";
import { strings } from "./strings.js";
import { createWorld } from "./world.js";

const DIRECTIONS = ["down", "left", "right", "up"]; // rows of a walking sheet
const PERSON = { cell: 64, base: 58 }; // ART-CONTRACT.md section D
const DEPTH = { ground: -20, flat: -10, light: 1e5, fog: 1e5 + 1, shade: 1e5 + 2 }; // everything standing uses its ground line

export class MapScene extends Phaser.Scene {
  constructor() { super("map"); }

  /** data = { config, objectTypes, zone, map, controls, adventure, hud, debug, onReady, onError, onMeet } */
  init(data) { this.setup = data; }

  preload() {
    const { zone, objectTypes, map, adventure } = this.setup;
    this.load.spritesheet("hero", "assets/characters/hero/overworld/hero.png", { frameWidth: PERSON.cell, frameHeight: PERSON.cell });
    for (const id of zone.people) this.load.image(`npc-${id}`, `assets/characters/npc/${id}.png`);
    for (const { sheet, cell } of Object.values(objectTypes)) {
      this.load.spritesheet(sheet, `assets/tilesets/${sheet}.png`, { frameWidth: cell, frameHeight: cell });
    }
    this.load.image("battle-bg", "assets/backgrounds/battle-forest.png");
    for (const element of Object.keys(this.setup.config.elements)) this.load.image(`spell-${element}`, `assets/icons/skills/${element}.png`);
    this.load.spritesheet("battle-hero", "assets/characters/hero/battle/hero.png", { frameWidth: 128, frameHeight: 128 });
    const kinds = [...Object.keys(map.monsters), ...zone.guards.map((g) => g.monster)].map(adventure.monster);
    for (const { sprite, mapSize, battleSize } of kinds) {
      this.load.spritesheet(`map-${sprite}`, `assets/monsters/overworld/${sprite}.png`, { frameWidth: mapSize, frameHeight: mapSize });
      this.load.spritesheet(`battle-${sprite}`, `assets/monsters/battle/${sprite}.png`, { frameWidth: battleSize, frameHeight: battleSize });
    }
    this.load.image("ground-path", "assets/tilesets/forest-path.png");
    this.load.image("ground-water", "assets/tilesets/forest-water.png");
    this.load.once("loaderror", (file) => this.setup.onError(file.src));
  }

  create() {
    const { config, zone, map, objectTypes, onReady } = this.setup;
    const { tileSize } = config.world;
    this.walking = config.walking;
    this.speed = config.world.heroSpeed;
    const people = zone.people.map((id) => ({ id, x: map.spots[id][0], y: map.spots[id][1] }));
    this.world = createWorld({ map, objectTypes, tileSize, people, personBlock: this.walking.personFeet });

    this.drawGround(tileSize);
    this.drawObjects(objectTypes);
    for (const person of people) this.addPerson(`npc-${person.id}`, person.x, person.y);
    this.addHero(...map.spots["hero-start"]);
    const homes = Object.entries(map.monsters).flatMap(([id, places]) => places.map(([x, y]) => ({ ...this.setup.adventure.monster(id), x, y })));
    this.roamers = new Roamers(this, { homes, world: this.world, config });
    this.restPlaces = zone.restSpots.map((spot) => ({ spot, x: map.spots[spot][0], y: map.spots[spot][1] }));
    this.lastRest = this.restPlaces[0];
    this.drawMood(config.mood);

    const camera = this.cameras.main;
    camera.setBounds(0, 0, this.world.width, this.world.height).setRoundPixels(true);
    camera.startFollow(this.hero, true, this.walking.cameraFollow, this.walking.cameraFollow);
    if (this.setup.debug) this.drawBlocks();
    onReady(this);
  }

  drawGround(tileSize) {
    const map = this.make.tilemap({ data: this.world.tiles, tileWidth: tileSize, tileHeight: tileSize });
    const sets = [map.addTilesetImage("ground-path", "ground-path", tileSize, tileSize, 0, 0, 0),
      map.addTilesetImage("ground-water", "ground-water", tileSize, tileSize, 0, 0, 16)];
    map.createLayer(0, sets, 0, 0).setDepth(DEPTH.ground);
  }

  drawObjects(types) {
    this.hiders = []; // tall things that turn see-through when Khang is behind them
    this.glows = [];
    for (const { type, x, y } of this.world.objects) {
      const { sheet, cell, frame, base, block, flat, glow } = types[type];
      if (!flat) this.addShadow(x, y, Math.round((block?.[0] ?? 30) * 1.15));
      const sprite = this.add.image(x, y, sheet, frame).setOrigin(0.5, (base + 1) / cell).setDepth(flat ? DEPTH.flat : y);
      if (!flat && cell * (base / cell) > 100 && type !== "fence" && type !== "bush") this.hiders.push({ sprite, reach: block[0] / 2 + 14, tall: base * 0.8 });
      if (glow) this.glows.push({ x: x + glow[0], y: y + glow[1], size: glow[2] });
    }
  }

  addShadow(x, y, width) {
    return this.add.ellipse(x, y - 2, width, Math.max(10, width * 0.28), 0x181615, 0.28).setDepth(DEPTH.flat + 1);
  }

  addPerson(key, x, y) {
    this.addShadow(x, y, 34);
    return this.add.sprite(x, y, key).setOrigin(0.5, (PERSON.base + 1) / PERSON.cell).setDepth(y);
  }

  addHero(x, y) {
    DIRECTIONS.forEach((direction, row) => this.anims.create({
      key: `walk-${direction}`, frameRate: this.walking.walkFps, repeat: -1,
      frames: this.anims.generateFrameNumbers("hero", { start: row * 4, end: row * 4 + 3 }),
    }));
    this.heroAt = { x, y };
    this.facing = "down";
    this.heroShadow = this.addShadow(x, y, 34);
    this.hero = this.add.sprite(x, y, "hero", 0).setOrigin(0.5, (PERSON.base + 1) / PERSON.cell);
  }

  /** Soft light and fog: cheap pictures made here, so they can be see-through (the art files cannot). */
  drawMood({ fog, glow, shade }) {
    const { width, height } = this.scale;
    this.softSpot("soft-light", 128, "255,190,90");
    this.softSpot("soft-fog", 256, "226,246,228");
    this.lights = this.glows.map(({ x, y, size }) => this.add.image(x, y, "soft-light")
      .setDisplaySize(size, size).setAlpha(glow).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.light));
    if (this.lights.length) this.tweens.add({ targets: this.lights, alpha: glow * 0.75, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    // Fog hangs over the screen and slides past slowly, a little faster than the ground.
    this.fogSpeed = fog.speed;
    this.fog = Array.from({ length: fog.count }, (_, i) => ({
      x: (i * 397) % 1600, y: (i * 263) % 1100, pace: 0.6 + (i % 4) * 0.25,
      image: this.add.image(0, 0, "soft-fog").setScale(2.2 + (i % 3) * 0.5, 1 + (i % 2) * 0.3).setAlpha(fog.alpha).setScrollFactor(0).setDepth(DEPTH.fog),
    }));

    const vignette = this.textures.createCanvas("vignette", width / 4, height / 4);
    const ink = vignette.getContext();
    const ring = ink.createRadialGradient(width / 8, height / 8, height / 12, width / 8, height / 8, width / 6);
    ring.addColorStop(0, "rgba(8,51,83,0)"); ring.addColorStop(1, `rgba(8,30,50,${shade})`);
    ink.fillStyle = ring; ink.fillRect(0, 0, width / 4, height / 4);
    vignette.refresh();
    vignette.setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.add.image(width / 2, height / 2, "vignette").setDisplaySize(width, height).setScrollFactor(0).setDepth(DEPTH.shade);
  }

  softSpot(key, size, rgb) {
    const texture = this.textures.createCanvas(key, size, size);
    const ink = texture.getContext();
    const spot = ink.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [at, alpha] of [[0, 1], [0.35, 0.55], [0.7, 0.14], [1, 0]]) spot.addColorStop(at, `rgba(${rgb},${alpha})`);
    ink.fillStyle = spot; ink.fillRect(0, 0, size, size);
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  drawBlocks() {
    const pen = this.add.graphics().setDepth(DEPTH.shade + 1).lineStyle(2, 0xd7160e, 1);
    for (const b of this.world.blocks) pen.strokeRect(b.left, b.top, b.right - b.left, b.bottom - b.top);
    pen.lineStyle(2, 0xfbf7e0, 1);
    for (const b of this.world.bridges) pen.strokeRect(b.left, b.top, b.right - b.left, b.bottom - b.top);
  }

  update() {
    // Real time, not Phaser's smoothed time, so Khang is not slower on a slow screen. After a pause, do not jump.
    const seconds = Math.min(this.game.loop.rawDelta, 100) / 1000;
    this.walk(seconds);
    this.driftFog(seconds);
    const { x, y } = this.heroAt;
    this.restByLantern();
    const met = this.roamers.update(seconds, this.heroAt);
    if (met) this.setup.onMeet(met);
    for (const { sprite, reach, tall } of this.hiders) {
      const behind = y < sprite.y && y > sprite.y - tall && Math.abs(x - sprite.x) < reach + 16;
      sprite.alpha += ((behind ? this.setup.config.mood.behindAlpha : 1) - sprite.alpha) * Math.min(1, seconds * 10);
    }
  }

  walk(seconds) {
    const direction = this.setup.controls.direction();
    if (direction) {
      this.facing = direction;
      const from = this.heroAt;
      this.heroAt = this.world.move(from, direction, this.speed * seconds, this.walking.heroFeet, this.walking.cornerSlide);
      this.setup.adventure.walk(Math.abs(this.heroAt.x - from.x) + Math.abs(this.heroAt.y - from.y));
      this.hero.anims.play(`walk-${direction}`, true);
    } else {
      this.hero.anims.stop();
      this.hero.setFrame(DIRECTIONS.indexOf(this.facing) * 4);
    }
    const x = Math.round(this.heroAt.x), y = Math.round(this.heroAt.y);
    this.hero.setPosition(x, y).setDepth(y);
    this.heroShadow.setPosition(x, y - 2);
  }

  /** Standing by a memory lantern: full HP, and the place to wake up after losing. */
  restByLantern() {
    const { adventure, config, hud } = this.setup;
    const reach = config.healing.restRadius * config.world.tileSize;
    const near = this.restPlaces.find((p) => Math.hypot(p.x - this.heroAt.x, p.y - this.heroAt.y) < reach);
    if (!near) return;
    this.lastRest = near;
    if (adventure.hero.hp === adventure.fullHp()) return;
    adventure.rest();
    hud.toast(strings.rested);
  }

  /** Back from a battle. */
  afterBattle(outcome, met) {
    if (outcome === "win") this.roamers.beaten(met);
    else {
      this.heroAt = { x: this.lastRest.x, y: this.lastRest.y };
      this.facing = "down";
      this.cameras.main.centerOn(this.heroAt.x, this.heroAt.y);
    }
    this.roamers.calm();
  }

  driftFog(seconds) {
    const { scrollX, scrollY } = this.cameras.main;
    const spanX = this.scale.width + 900, spanY = this.scale.height + 500;
    for (const cloud of this.fog) {
      cloud.x += this.fogSpeed * cloud.pace * seconds;
      const x = Phaser.Math.Wrap(cloud.x - scrollX * 1.1, 0, spanX) - 450, y = Phaser.Math.Wrap(cloud.y - scrollY * 1.1, 0, spanY) - 250;
      cloud.image.setPosition(x, y);
    }
  }
}
