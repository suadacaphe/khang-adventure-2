// Draws one zone and lets Khang walk in it. The rules of the ground are in world.js.
import { isClothes, loadOutfit, paintOutfit, drawOutfit } from "./outfit.js";
import { addMonster, Roamers } from "./roamers.js";
import { strings } from "./strings.js";
import { createWorld } from "./world.js";

const DIRECTIONS = ["down", "left", "right", "up"]; // rows of a walking sheet
const PERSON = { cell: 64, base: 58 }; // ART-CONTRACT.md section D
const DEPTH = { ground: -20, flat: -10, light: 1e5, fog: 1e5 + 1, shade: 1e5 + 2 }; // everything standing uses its ground line

export class MapScene extends Phaser.Scene {
  constructor() { super("map"); }

  /** data = { config, gearData, objectTypes, zone, map, characters, controls, adventure, story, hud, sound, director, saved, from, foes, debug, onReady, onError }
   *  saved = { at, rest } in this zone; from = the zone he comes from; foes = monsters made elsewhere (a tower floor), each with x, y. Starts again for every zone; pictures stay loaded. */
  init(data) { this.setup = data; }

  preload() {
    const { zone, objectTypes, map, adventure, characters, config, story } = this.setup;
    const picture = (key, file) => { if (!this.textures.exists(key)) this.load.image(key, `assets/${file}.png`); };
    const sheet = (key, file, size) => { if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/${file}.png`, { frameWidth: size, frameHeight: size }); };
    for (const kind of ["map", "battle"]) loadOutfit(this, kind, adventure.gear);
    for (const id of [...this.peopleHere(), ...zone.guards.flatMap(({ looks }) => looks ?? [])]) picture(`npc-${id}`, `characters/npc/${id}`);
    for (const type of new Set([...Object.keys(map.objects), ...(map.changing ?? []).map((thing) => thing.type)])) sheet(objectTypes[type].sheet, `tilesets/${objectTypes[type].sheet}`, objectTypes[type].cell);
    for (const name of Object.values(map.look.grounds)) picture(name, `tilesets/${name}`);
    picture(`background-${map.look.background}`, `backgrounds/${map.look.background}`);
    const kinds = new Set([...Object.keys(map.monsters), ...zone.guards.map((g) => g.monster)]);
    const friends = story.followers().map((id) => adventure.looksLike(characters[id].overworld)); // a friend who joins here was a guard of this zone
    for (const { walk } of Object.values(characters)) if (walk) sheet(`friend-${walk}`, `characters/friends/${walk}`, PERSON.cell); // friends who walk in four directions
    for (const { sprite, mapSize, battleSize } of [...[...kinds].map(adventure.monster), ...friends, ...(this.setup.foes ?? [])]) {
      sheet(`map-${sprite}`, `monsters/overworld/${sprite}`, mapSize);
      sheet(`battle-${sprite}`, `monsters/battle/${sprite}`, battleSize);
    }
    this.load.on("loaderror", (file) => { if (!isClothes(file.key)) this.setup.onError(file.src); });
  }

  create() {
    this.lanternFog = [];
    const { config, zone, map, objectTypes, adventure, saved, from, onReady } = this.setup;
    const { tileSize } = config.world;
    this.walking = config.walking;
    this.speed = config.world.heroSpeed;
    this.still = true; // true while he talks or fights: nobody moves
    this.people = this.peopleHere().map((id) => ({ id, x: map.spots[id][0], y: map.spots[id][1] }));
    this.world = createWorld({ map, objectTypes, tileSize, people: this.people, personBlock: this.walking.personFeet });

    this.drawGround(tileSize);
    this.drawObjects(objectTypes);
    for (const person of this.people) {
      this.addPerson(`npc-${person.id}`, person.x, person.y);
      person.mark = this.add.text(person.x, person.y - 60, "!", { fontFamily: "Avenir Next, system-ui, sans-serif", fontStyle: "bold", fontSize: 34, color: "#fcdb6f", stroke: "#262426", strokeThickness: 8 }).setOrigin(0.5, 1).setDepth(DEPTH.light);
    }
    this.tweens.add({ targets: this.people.map((p) => p.mark), y: "-=8", duration: 450, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const free = saved && this.world.isFree(saved.at.x, saved.at.y, this.walking.heroFeet);
    const door = zone.exits.find((exit) => exit.to === from)?.spot;
    // A door or saved place that a wall touches would hold him fast: he stands at the nearest free place instead.
    this.addHero(...this.world.freeNear(...(free ? [saved.at.x, saved.at.y] : map.spots[door ?? "hero-start"]), this.walking.heroFeet));
    const homes = Object.entries(map.monsters).flatMap(([id, places]) => places.map(([x, y]) => ({ ...adventure.monster(id), x, y })));
    this.roamers = new Roamers(this, { homes: [...homes, ...(this.setup.foes ?? [])], world: this.world, config });
    for (const { home, body } of this.roamers.all) body.sprite.setScale(home.scale ?? 1);
    this.restPlaces = zone.restSpots.map((spot) => ({ spot, x: map.spots[spot][0], y: map.spots[spot][1] }));
    this.lastRest = this.restPlaces.find((p) => p.spot === saved?.rest) ?? this.restPlaces[0] ?? null; // none in the tower
    this.drawMood({ ...config.mood, ...map.look.mood });
    this.addGuards(zone.guards, map.spots);
    this.followers = new Map(); // character id -> { body }
    this.trail = []; // Khang's last steps, for his friends to follow
    const standing = zone.exits.find(({ spot }) => Math.hypot(map.spots[spot][0] - this.heroAt.x, map.spots[spot][1] - this.heroAt.y) < this.walking.exitReach);
    this.inside = door ?? standing?.spot ?? null; // the gate or exit he is standing at (saved there too), so it speaks only once
    this.followStory();

    const camera = this.cameras.main;
    camera.setRoundPixels(true);
    this.floor = null;
    this.showFloor();
    camera.startFollow(this.hero, true, this.walking.cameraFollow, this.walking.cameraFollow);
    if (this.setup.debug) this.drawBlocks();
    onReady(this);
  }

  /** Who stands in this zone now: zone.people, and zone.laterPeople ({ id: flag }) once the story has their flag. */
  peopleHere() {
    const { zone, story } = this.setup;
    return [...zone.people, ...Object.entries(zone.laterPeople ?? {}).filter(([, flag]) => story.has(flag)).map(([id]) => id)];
  }

  drawGround(tileSize) {
    const map = this.make.tilemap({ data: this.world.tiles, tileWidth: tileSize, tileHeight: tileSize });
    const { grounds } = this.setup.map.look;
    const sets = this.world.groundKinds.map((kind, i) => grounds[kind] && map.addTilesetImage(`${kind} ${grounds[kind]}`, grounds[kind], tileSize, tileSize, 0, 0, i * 16)).filter(Boolean);
    map.createLayer(0, sets, 0, 0).setDepth(DEPTH.ground);
  }

  /** One thing standing (or lying) on the map. Gives its pictures. */
  addThing(types, { type, x, y }) {
    const { sheet, cell, frame, base, block, flat } = types[type];
    const shadow = flat ? [] : [this.addShadow(x, y, Math.round((block?.[0] ?? 30) * 1.15))];
    return [this.add.image(x, y, sheet, frame).setOrigin(0.5, (base + 1) / cell).setDepth(flat ? DEPTH.flat : y), ...shadow];
  }

  drawObjects(types) {
    this.changing = (this.setup.map.changing ?? []).map((thing) => ({ ...thing, pictures: this.addThing(types, thing) })); // only there with (or without) some flags: followStory
    this.hiders = []; // tall things that turn see-through when Khang is behind them
    this.glows = [];
    this.chimneys = []; // where smoke comes out, once the story allows it (map.look.smokeAfter)
    for (const { type, x, y } of this.world.objects) {
      const { base, block, flat, low, glow, smoke } = types[type];
      const [sprite] = this.addThing(types, { type, x, y });
      if (!flat && !low && block) this.hiders.push({ sprite, reach: block[0] / 2 + 14, tall: base * 0.8 });
      if (smoke) this.chimneys.push({ x: x + smoke[0], y: y + smoke[1] });
      if (glow) this.glows.push({ x: x + glow[0], y: y + glow[1], size: glow[2], color: glow[3] ?? "255,190,90", foot: { x, y } });
    }
  }

  addShadow(x, y, width) {
    return this.add.ellipse(x, y - 2, width, Math.max(10, width * 0.28), 0x181615, 0.28).setDepth(DEPTH.flat + 1);
  }

  addPerson(key, x, y) { return this.addStander(key, x, y).sprite; }

  /** A person with the shadow, who can be hidden. */
  addStander(key, x, y) {
    const shadow = this.addShadow(x, y, 34), sprite = this.add.sprite(x, y, key).setOrigin(0.5, (PERSON.base + 1) / PERSON.cell).setDepth(y);
    return { shadow, sprite, setVisible(on) { sprite.setVisible(on); shadow.setVisible(on); } };
  }

  /** A friend with a walking sheet (characters/friends/<walk>.png, rows as Khang's): looks where it goes, stands still when he does. */
  addFriend(walk, x, y) {
    const key = `friend-${walk}`;
    if (!this.anims.exists(`${key}-down`)) DIRECTIONS.forEach((direction, row) => this.anims.create({
      key: `${key}-${direction}`, frameRate: this.walking.walkFps, repeat: -1,
      frames: this.anims.generateFrameNumbers(key, { start: row * 4, end: row * 4 + 3 }),
    }));
    const shadow = this.addShadow(x, y, 30);
    const sprite = this.add.sprite(x, y, key, 0).setOrigin(0.5, (PERSON.base + 1) / PERSON.cell).setDepth(y);
    let facing = "down";
    return {
      shadow, sprite,
      place(px, py) { sprite.setPosition(Math.round(px), Math.round(py)).setDepth(Math.round(py)); shadow.setPosition(Math.round(px), Math.round(py) - 2); },
      setVisible(on) { sprite.setVisible(on); shadow.setVisible(on); },
      face(dx, dy) {
        if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) { sprite.anims.stop(); sprite.setFrame(DIRECTIONS.indexOf(facing) * 4); return; }
        facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down");
        sprite.anims.play(`${key}-${facing}`, true);
      },
    };
  }

  addHero(x, y) {
    const { adventure, gearData } = this.setup;
    const look = paintOutfit(this, "map", adventure.gear, gearData.outfit);
    if (!this.anims.exists("walk-down")) DIRECTIONS.forEach((direction, row) => this.anims.create({
      key: `walk-${direction}`, frameRate: this.walking.walkFps, repeat: -1,
      frames: this.anims.generateFrameNumbers(look, { start: row * 4, end: row * 4 + 3 }),
    }));
    this.heroAt = { x, y };
    this.facing = "down";
    this.heroShadow = this.addShadow(x, y, 34);
    this.hero = this.add.sprite(x, y, look, 0).setOrigin(0.5, (PERSON.base + 1) / PERSON.cell);
  }

  /** Khang in what he wears now. */
  dressHero() {
    const { adventure, gearData } = this.setup;
    return drawOutfit(this, "map", adventure.gear, gearData.outfit);
  }

  /** Soft light and fog: cheap pictures made here, so they can be see-through (the art files cannot). */
  drawMood({ fog, glow, shade, dark, snow }) {
    const { width, height } = this.scale;
    for (const { color } of this.glows) this.softSpot(`light-${color}`, 128, color);
    this.softSpot("soft-fog", 256, "226,246,228");
    this.lights = this.glows.map(({ x, y, size, color }) => this.add.image(x, y, `light-${color}`)
      .setDisplaySize(size, size).setAlpha(glow).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.light));
    if (this.lights.length) this.tweens.add({ targets: this.lights, alpha: glow * 0.75, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    // Fog hangs over the screen and slides past slowly, a little faster than the ground.
    this.fogSpeed = fog.speed;
    this.fog = Array.from({ length: fog.count }, (_, i) => ({
      x: (i * 397) % 1600, y: (i * 263) % 1100, pace: 0.6 + (i % 4) * 0.25,
      image: this.add.image(0, 0, "soft-fog").setScale(2.2 + (i % 3) * 0.5, 1 + (i % 2) * 0.3).setAlpha(fog.alpha).setScrollFactor(0).setDepth(DEPTH.fog),
    }));

    // Snowflakes over the screen (map.look.mood.snow = { count, speed }; speed below 0: they rise).
    this.snowSpeed = snow?.speed ?? 0;
    if (snow) this.softSpot("snowflake", 16, "255,255,255");
    this.snow = Array.from({ length: snow?.count ?? 0 }, (_, i) => ({
      x: (i * 397) % 1100, y: (i * 263) % 850, pace: 0.6 + (i % 5) * 0.2, sway: i,
      image: this.add.image(0, 0, "snowflake").setScale(0.6 + (i % 3) * 0.3).setAlpha(0.9).setScrollFactor(0).setDepth(DEPTH.fog),
    }));

    // Darkness over a part of the map, until the story lights it (map.dark = [{ area: [left, top, width, height], flags, notFlags }]).
    this.darkness = (this.setup.map.dark ?? []).map(({ area: [left, top, w, h], ...when }) => ({ ...when, cover: this.add.rectangle(left, top, w, h, 0x04070f, 0.88).setOrigin(0).setDepth(DEPTH.light - 2), there: true }));

    if (this.textures.exists("vignette")) this.textures.remove("vignette"); // every zone has its own darkness
    const vignette = this.textures.createCanvas("vignette", width / 4, height / 4);
    const ink = vignette.getContext();
    const ring = ink.createRadialGradient(width / 8, height / 8, height / 12, width / 8, height / 8, width / 6);
    ring.addColorStop(0, `rgba(8,51,83,${dark})`); ring.addColorStop(1, `rgba(8,30,50,${shade})`);
    ink.fillStyle = ring; ink.fillRect(0, 0, width / 4, height / 4);
    vignette.refresh();
    vignette.setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.add.image(width / 2, height / 2, "vignette").setDisplaySize(width, height).setScrollFactor(0).setDepth(DEPTH.shade);
  }

  /** Fog on a memory lantern, its light out (js/fog-lantern.js); null = no fog here. */
  setFoggy(spot) {
    for (const cloud of this.lanternFog ?? []) { this.tweens.killTweensOf(cloud); cloud.destroy(); }
    this.lanternFog = [];
    for (const light of this.lights) light.setVisible(true);
    if (!spot) return;
    const [restX, restY] = this.setup.map.spots[spot], far = ({ foot }) => Math.hypot(foot.x - restX, foot.y - restY);
    const lamp = this.glows.reduce((best, one, i) => (far(one) < far(this.glows[best]) ? i : best), 0), { x, y } = this.glows[lamp];
    this.lights[lamp].setVisible(false);
    this.lanternFog = [[-44, -20], [14, 0], [-26, 24], [4, 44]].map(([dx, dy], i) => {
      const cloud = this.add.image(x + dx, y + dy, "soft-fog").setScale(0.75, 0.5).setAlpha(0.95).setDepth(DEPTH.light - 1);
      this.tweens.add({ targets: cloud, x: cloud.x + (i % 2 ? -22 : 22), duration: 1900 + i * 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      return cloud;
    });
  }

  softSpot(key, size, rgb) {
    if (this.textures.exists(key)) return;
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
    this.driftFog(seconds);
    this.walk(this.still ? 0 : seconds);
    if (!this.still) this.lookAround(seconds);
    const { x, y } = this.heroAt;
    for (const { sprite, reach, tall } of this.hiders) {
      const behind = y < sprite.y && y > sprite.y - tall && Math.abs(x - sprite.x) < reach + 16;
      sprite.alpha += ((behind ? this.setup.config.mood.behindAlpha : 1) - sprite.alpha) * Math.min(1, seconds * 10);
    }
  }

  walk(seconds) {
    const direction = this.setup.controls.direction();
    if (direction && seconds) {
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
    this.followAll();
    this.showFloor();
  }

  /** A map may hold several floors side by side (map.floors = [{ area: [left, top, width, height], indoors }]): the camera shows only the one he is on. Indoors: no snow, no fog. */
  showFloor() {
    const { x, y } = this.heroAt, floors = this.setup.map.floors ?? [{ area: [0, 0, this.world.width, this.world.height] }];
    const floor = floors.find(({ area: [left, top, w, h] }) => x >= left && x < left + w && y >= top && y < top + h) ?? floors[0];
    if (floor === this.floor) return;
    this.floor = floor;
    this.cameras.main.setBounds(...floor.area).centerOn(x, y);
    for (const { image } of [...this.fog, ...this.snow]) image.setVisible(!floor.indoors);
  }

  /** The other end of the stairs (or cave) he walks into, or null. map.stairs = [[[x, y], [x, y]]]: the feet of the two pictures. */
  stairsAt({ x, y }) {
    const [aside, below] = this.walking.stairReach;
    for (const ends of this.setup.map.stairs ?? []) for (const k of [0, 1]) if (Math.abs(x - ends[k][0]) < aside && y >= ends[k][1] && y < ends[k][1] + below) return ends[1 - k];
    return null;
  }

  /** Khang comes out in front of the stairs. */
  climbTo([x, y]) {
    this.heroAt = { x, y: y + this.walking.stairLanding };
    this.facing = "down";
    this.inside = null;
    this.climbed = true; // until he lets go: holding "up" must not take him straight back
    this.showFloor();
    this.cameras.main.centerOn(x, y);
    this.roamers.calm();
  }

  /** Friends step where Khang stepped, one after the other in a line (each followGap further back), never on top of each other. */
  followAll() {
    const trail = this.trail, { x, y } = this.heroAt, last = trail[trail.length - 1];
    const step = last ? Math.abs(x - last.x) + Math.abs(y - last.y) : 0;
    if (!last || step > 200) { // he arrived or woke up somewhere: his friends line up below him, where there is room
      trail.length = 0;
      for (let d = 8; d <= this.walking.followGap * (this.followers.size + 1) && this.world.isFree(x, y + d, this.walking.heroFeet); d += 8) trail.unshift({ x, y: y + d });
      trail.push({ x, y });
    }
    else if (step) trail.push({ x, y });
    const gap = this.walking.followGap, bodies = [...this.followers.values()].map((f) => f.body);
    const spots = []; // where each friend stands: friend k is gap × k back along his steps
    let behind = 0, j = trail.length - 1;
    for (let k = 1; k <= bodies.length; k++) {
      while (j > 0 && behind < gap * k) { behind += Math.abs(trail[j].x - trail[j - 1].x) + Math.abs(trail[j].y - trail[j - 1].y); j--; }
      spots.push(trail[j]);
    }
    trail.splice(0, Math.max(0, j - 1)); // older steps are not needed
    bodies.forEach((body, k) => {
      const at = spots[k];
      if (body.face) body.face(at.x - body.sprite.x, at.y - 1 - body.sprite.y);
      else if (Math.abs(at.x - body.sprite.x) > 0.6) body.sprite.setFlipX(at.x < body.sprite.x);
      body.place(at.x, at.y - 1);
    });
  }

  /** What is near him: a lantern, a person, a gate, the way out, a monster. Tells the director. */
  lookAround(seconds) {
    const { director, zone, map } = this.setup, { x, y } = this.heroAt;
    const lantern = this.restByLantern();
    const far = (p) => Math.hypot(p.x - x, p.y - y);
    const nearest = this.people.reduce((a, b) => (a && far(a) <= far(b) ? a : b), null);
    const board = map.spots["job-board"], atBoard = Boolean(board) && Math.hypot(board[0] - x, board[1] - y) < this.walking.talkReach;
    director.onNear(nearest && far(nearest) < this.walking.talkReach ? nearest.id : null, lantern?.spot ?? null, atBoard);

    const edge = this.walking.gateReach;
    const gate = Object.entries(this.world.gates).find(([, b]) => x > b.left - edge && x < b.right + edge && y > b.top - edge && y < b.bottom + edge);
    const exit = zone.exits.find(({ spot }) => Math.hypot(map.spots[spot][0] - x, map.spots[spot][1] - y) < this.walking.exitReach);
    const now = gate?.[0] ?? exit?.spot ?? null;
    if (now !== this.inside) {
      this.inside = now;
      if (gate && this.closed.has(gate[0])) { director.onTouch(gate[0]); return; }
      if (exit) { director.onExit(exit); return; }
    }
    if (!this.setup.controls.direction()) this.climbed = false;
    const stairs = !this.climbed && this.stairsAt(this.heroAt);
    if (stairs) { director.onStairs(stairs); return; }
    const met = this.roamers.update(seconds, this.heroAt);
    if (met) director.onMeet(met);
  }

  addGuards(guards, spots) {
    this.guards = guards.map(({ monster, spot, looks }) => { // looks = someone (a picture in characters/npc) stands there instead of the monster, until the battle
      const body = looks ? this.addStander(`npc-${looks}`, ...spots[spot]) : addMonster(this, this.setup.adventure.monster(monster), ...spots[spot]);
      if (!looks) body.sprite.setFlipX(true);
      const [x, y] = spots[spot];
      const fog = [-60, -10, 45].map((dy) => this.add.image(x, y + dy, "soft-fog").setScale(0.8, 0.6).setDepth(DEPTH.light - 1));
      return { monster, spot, body, fog };
    });
  }

  /** Call when something happened in the story: who stands where, which way is closed, who has news. */
  /** Puffs rise from every chimney, slowly, one after another. */
  startSmoke() {
    if (this.smoking || !this.chimneys.length) return;
    this.smoking = true;
    this.softSpot("soft-smoke", 64, "84,80,92");
    this.chimneys.forEach(({ x, y }, i) => {
      for (let k = 0; k < 3; k++) {
        const puff = this.add.image(x, y, "soft-smoke").setDepth(DEPTH.light - 1).setAlpha(0);
        this.tweens.add({
          targets: puff, delay: i * 170 + k * 900, duration: 2700, repeat: -1, repeatDelay: 0,
          props: { y: { from: y, to: y - 110 }, x: { from: x, to: x + 30 }, scale: { from: 0.7, to: 2.2 }, alpha: { from: 0.95, to: 0 } },
        });
      }
    });
  }

  followStory() {
    const { story, zone, characters, adventure } = this.setup;
    if (this.setup.map.look.smokeAfter && story.has(this.setup.map.look.smokeAfter)) this.startSmoke();
    for (const { flags = [], notFlags = [], pictures } of this.changing) {
      const there = flags.every(story.has) && !notFlags.some(story.has);
      for (const picture of pictures) picture.setVisible(there);
    }
    for (const dark of this.darkness) {
      const there = (dark.flags ?? []).every(story.has) && !(dark.notFlags ?? []).some(story.has);
      if (there === dark.there) continue;
      dark.there = there;
      this.tweens.add({ targets: dark.cover, fillAlpha: there ? 0.88 : 0, duration: 900 });
    }
    this.closed = new Set();
    for (const spot of Object.keys(this.world.gates)) { // a gate is closed while the story has a scene there (a guard, or a door like the lamp room)
      const scene = story.find({ type: "touch", spot, zone: zone.id });
      if (scene) this.closed.add(spot);
      this.world.setGate(spot, Boolean(scene));
    }
    for (const { monster, spot, body, fog } of this.guards) {
      const scene = story.find({ type: "touch", spot, zone: zone.id });
      body.setVisible(scene?.battle === monster);
      for (const cloud of fog) cloud.setVisible(Boolean(scene) && !scene.battle);
    }
    for (const { id, mark } of this.people) {
      const scene = story.find({ type: "talk", who: id, zone: zone.id });
      mark.setVisible((Boolean(scene) && !scene.repeat) || this.setup.director.isWanted(id, zone.id));
    }
    for (const id of story.followers()) {
      if (this.followers.has(id)) continue;
      const { walk, overworld } = characters[id];
      this.followers.set(id, { body: walk && this.textures.exists(`friend-${walk}`) ? this.addFriend(walk, this.heroAt.x, this.heroAt.y) : addMonster(this, adventure.looksLike(overworld), this.heroAt.x, this.heroAt.y) });
    }
  }

  /** Standing by a memory lantern: full HP, and the place to wake up after losing. Gives the lantern, or nothing. */
  restByLantern() {
    const { adventure, config, hud, sound } = this.setup;
    const reach = config.healing.restRadius * config.world.tileSize;
    const near = this.restPlaces.find((p) => Math.hypot(p.x - this.heroAt.x, p.y - this.heroAt.y) < reach);
    if (!near) return null;
    if (this.lastRest !== near) { this.lastRest = near; this.setup.director.onRest(near.spot); }
    if (adventure.hero.hp === adventure.fullHp()) return near;
    adventure.rest();
    sound.play("rest");
    hud.toast(strings.rested);
    return near;
  }

  /** Puts Khang beside a lantern of this zone (flying there). */
  jumpTo(spot) {
    const [x, y] = this.setup.map.spots[spot], feet = this.walking.heroFeet;
    const [dx, dy] = [[0, 48], [48, 0], [-48, 0], [0, -48], [0, 0]].find(([a, b]) => this.world.isFree(x + a, y + b, feet));
    this.heroAt = { x: x + dx, y: y + dy };
    this.facing = "down";
    this.inside = null;
    this.lastRest = this.restPlaces.find((p) => p.spot === spot) ?? this.lastRest;
    this.cameras.main.centerOn(this.heroAt.x, this.heroAt.y);
    this.roamers.calm();
  }

  /** Back from a battle. */
  afterBattle(outcome, met) {
    if (outcome === "win") { if (met) this.roamers.beaten(met); } else {
      this.heroAt = { x: this.lastRest.x, y: this.lastRest.y };
      this.facing = "down";
      this.inside = null;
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
    for (const flake of this.snow) {
      flake.y += this.snowSpeed * flake.pace * seconds;
      flake.sway += seconds;
      flake.image.setPosition(Phaser.Math.Wrap(flake.x + Math.sin(flake.sway) * 18 - scrollX, 0, this.scale.width + 40) - 20, Phaser.Math.Wrap(flake.y - scrollY, 0, this.scale.height + 40) - 20);
    }
  }
}
