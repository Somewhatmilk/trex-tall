// T-Rex Runner (p5.js + p5.play)
// Original: Feb 2022, an early game-dev exercise. Reworked Nov 2026: same stack and assets,
// cleaner code and a nicer look (sky that changes with the score, parallax hills, sounds, high score).

const W = 800;
const H = 300;
const GROUND_Y = 250;
const TREX_GROUND_Y = GROUND_Y - 15;

// Tuning constants
const GRAVITY = 0.8;
const JUMP_VELOCITY = -13;
const BASE_SPEED = 6;
const SPEED_SCORE_DIVISOR = 150;
const CHECKPOINT_INTERVAL = 500;
const DAY_CYCLE_SCORE = 2400;

const CLOUD_SPAWN_INTERVAL = 70;
const CLOUD_SPEED = -2;
const OBSTACLE_BASE_GAP = 80;
const OBSTACLE_MIN_GAP = 45;
const OBSTACLE_GAP_STEP = 5;
const OBSTACLE_GAP_SCORE_STEP = 300;
const OBSTACLE_SKIP_CHANCE = 0.25;

const STATE = { READY: "ready", PLAY: "play", OVER: "over" };
let state = STATE.READY;

let trex, ground, invisibleGround, gameOverSprite, restartSprite;
let cloudsGroup, obstaclesGroup;
let img = {}, snd = {};
let score = 0;
let best = 0;
let hills = [];

// Prevent Space and ArrowUp from scrolling the page while playing.
window.addEventListener("keydown", function (event) {
  if (
    event.code === "Space" ||
    event.code === "ArrowUp" ||
    event.key === " " ||
    event.key === "ArrowUp"
  ) {
    event.preventDefault();
  }
});

function preload() {
  img.run = loadAnimation("assets/img/trex1.png", "assets/img/trex3.png", "assets/img/trex4.png");
  img.hit = loadAnimation("assets/img/trex_collided.png");
  img.ground = loadImage("assets/img/ground2.png");
  img.cloud = loadImage("assets/img/cloud.png");
  img.gameOver = loadImage("assets/img/gameOver.png");
  img.restart = loadImage("assets/img/restart.png");
  img.obstacles = [1, 2, 3, 4, 5, 6].map(n => loadImage("assets/img/obstacle" + n + ".png"));
  snd.jump = loadSound("assets/sound/jump.mp3");
  snd.die = loadSound("assets/sound/die.mp3");
  snd.checkpoint = loadSound("assets/sound/checkpoint.mp3");
}

function setup() {
  const canvas = createCanvas(W, H);
  canvas.parent("game");

  try { best = Number(localStorage.getItem("trex-best")) || 0; } catch (e) { best = 0; }

  trex = createSprite(70, TREX_GROUND_Y, 20, 50);
  trex.addAnimation("running", img.run);
  trex.addAnimation("collided", img.hit);
  trex.scale = 0.5;
  trex.setCollider("rectangle", 0, 0, 60, 80);

  ground = createSprite(W / 2, GROUND_Y, W, 20);
  ground.addImage("ground", img.ground);

  invisibleGround = createSprite(W / 2, GROUND_Y + 10, W, 10);
  invisibleGround.visible = false;

  gameOverSprite = createSprite(W / 2, 110);
  gameOverSprite.addImage(img.gameOver);
  gameOverSprite.scale = 0.6;

  restartSprite = createSprite(W / 2, 155);
  restartSprite.addImage(img.restart);
  restartSprite.scale = 0.5;

  cloudsGroup = new Group();
  obstaclesGroup = new Group();

  // Two layers of hills for a simple parallax effect.
  for (let i = 0; i < 6; i++) {
    hills.push({ x: i * 180, w: random(160, 260), h: random(40, 80), speed: 0.4, layer: 0 });
    hills.push({ x: i * 200 + 90, w: random(120, 200), h: random(25, 50), speed: 1.0, layer: 1 });
  }

  resetGame();
  state = STATE.READY;
}

function speed() {
  return BASE_SPEED + score / SPEED_SCORE_DIVISOR;
}

function skyPhase() {
  // 0 = day, 1 = night. Uses Math.cos (radians) so p5.play's DEGREES mode
  // does not stretch the cycle period.
  return (1 - Math.cos((score / DAY_CYCLE_SCORE) * Math.PI * 2)) / 2;
}

function draw() {
  const phase = skyPhase();
  drawSky(phase);
  drawHills();

  if (state === STATE.READY) {
    ground.velocityX = 0;
    trex.y = TREX_GROUND_Y;
    trex.velocityY = 0;
    if (jumpPressed()) {
      state = STATE.PLAY;
      jump();
    }
  } else if (state === STATE.PLAY) {
    playStep();
  } else if (state === STATE.OVER && (jumpPressed() || mousePressedOver(restartSprite))) {
    resetGame();
    state = STATE.PLAY;
  }

  trex.collide(invisibleGround);
  drawSprites();
  drawHud(phase);
}

function playStep() {
  score += 1;
  if (score % CHECKPOINT_INTERVAL === 0) playSound(snd.checkpoint);

  ground.velocityX = -speed();
  if (ground.x < 0) ground.x = ground.width / 2;

  if (jumpPressed() && onGround()) jump();
  trex.velocityY += GRAVITY;

  spawnClouds();
  spawnObstacles();

  if (obstaclesGroup.isTouching(trex)) gameOver();
}

function onGround() {
  return trex.y >= TREX_GROUND_Y - 5;
}

function jump() {
  trex.velocityY = JUMP_VELOCITY;
  playSound(snd.jump);
}

function jumpPressed() {
  return keyWentDown("space") || keyWentDown(UP_ARROW) || mouseWentDown(LEFT);
}

function gameOver() {
  state = STATE.OVER;
  playSound(snd.die);
  ground.velocityX = 0;
  trex.velocityY = 0;
  trex.changeAnimation("collided", img.hit);
  obstaclesGroup.setVelocityXEach(0);
  cloudsGroup.setVelocityXEach(0);
  obstaclesGroup.setLifetimeEach(-1);
  cloudsGroup.setLifetimeEach(-1);
  if (score > best) {
    best = score;
    try { localStorage.setItem("trex-best", String(best)); } catch (e) { /* storage unavailable */ }
  }
}

function resetGame() {
  obstaclesGroup.destroyEach();
  cloudsGroup.destroyEach();
  trex.changeAnimation("running", img.run);
  trex.y = TREX_GROUND_Y;
  trex.velocityY = 0;
  score = 0;
}

function spawnClouds() {
  if (frameCount % CLOUD_SPAWN_INTERVAL !== 0) return;
  const cloud = createSprite(W + 40, random(40, 120), 40, 10);
  cloud.addImage(img.cloud);
  cloud.scale = random(0.4, 0.7);
  cloud.velocityX = CLOUD_SPEED;
  cloud.lifetime = 500;
  cloud.depth = trex.depth - 1;
  cloudsGroup.add(cloud);
}

function spawnObstacles() {
  const gap = max(
    OBSTACLE_MIN_GAP,
    OBSTACLE_BASE_GAP - floor(score / OBSTACLE_GAP_SCORE_STEP) * OBSTACLE_GAP_STEP
  );
  if (frameCount % gap !== 0 || random() < OBSTACLE_SKIP_CHANCE) return;
  const obstacle = createSprite(W + 30, GROUND_Y - 22, 10, 40);
  obstacle.addImage(random(img.obstacles));
  obstacle.scale = 0.5;
  obstacle.velocityX = -speed();
  obstacle.lifetime = 300;
  obstaclesGroup.add(obstacle);
}

// Sky colour moves from day to dusk to night and back as the score climbs.
function drawSky(phase) {
  const top = lerpColor(color(135, 206, 250), color(20, 24, 58), phase);
  const bottom = lerpColor(color(255, 236, 200), color(70, 50, 110), phase);
  for (let y = 0; y < H; y += 4) {
    noStroke();
    fill(lerpColor(top, bottom, y / H));
    rect(0, y, W, 4);
  }
  // Sun by day, moon by night.
  fill(lerpColor(color(255, 210, 80), color(240, 240, 255), phase));
  circle(W - 110, 70 + phase * 10, 46);
}

function drawHills() {
  push();
  angleMode(DEGREES);
  noStroke();
  for (const hill of hills) {
    if (state === STATE.PLAY) hill.x -= hill.speed * speed() / BASE_SPEED;
    if (hill.x + hill.w < 0) hill.x = W + random(20, 120);
    fill(hill.layer === 0 ? color(120, 150, 130, 160) : color(90, 125, 100, 200));
    arc(hill.x + hill.w / 2, GROUND_Y + 5, hill.w, hill.h * 2, 180, 360);
  }
  fill(222, 198, 150);
  rect(0, GROUND_Y + 8, W, H - GROUND_Y);
  pop();
}

function drawHud(phase) {
  gameOverSprite.visible = state === STATE.OVER;
  restartSprite.visible = state === STATE.OVER;

  fill(lerpColor(color(30, 34, 42), color(240, 244, 255), phase));
  textFont("monospace");
  textSize(16);
  textAlign(RIGHT, TOP);
  text("HI " + nf(best, 5) + "   " + nf(score, 5), W - 16, 14);

  if (state === STATE.READY) {
    textAlign(CENTER, CENTER);
    textSize(18);
    text("Press SPACE, UP or click to start", W / 2, H / 2 - 30);
  }
}

function playSound(s) {
  if (s && s.isLoaded()) s.play();
}
