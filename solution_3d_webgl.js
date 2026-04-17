/*
  global createCanvas windowWidth windowHeight
  colorMode HSB random width height background 
  fill noStroke circle resizeCanvas abs color
  createVector p5 orbitControl texture WEBGL rotateY sphere
loadImage push pop translate plane camera
  mouseX, mouseY, pmouseX pmouseY pointLight ambientLight
  rotateX, rotateY, rotateZ
*/

const sqrt = Math.sqrt;
const add = p5.Vector.add;
const sub = p5.Vector.sub;
const mult = p5.Vector.mult;
const div = p5.Vector.div;

const kNumDots = 20;

const kAverageRadius = 80;
const kRadiusSpan = 4;
const kMinRadius = kAverageRadius / sqrt(kRadiusSpan);
const kMaxRadius = kAverageRadius * sqrt(kRadiusSpan);

const kAverageSpeed = 15;
const kSpeedSpan = 2;
const kMinSpeed = kAverageSpeed / sqrt(kSpeedSpan);
const kMaxSpeed = kAverageSpeed * sqrt(kSpeedSpan);

const kGravityConstant = 0.003;
const kCollisionConstant = 2;

const kBackgroundColor = 5;
const kAlpha = 20;
const kLockMouseToFirstDot = false;

let kBoxMin;
let kBoxMax;
let kBoxSpan;
let kBoxMidpoints;
let kEyeball;

function translateVec(vec) {
  translate(vec.x, vec.y, vec.z);
}

let dots, time;

let marsTexture,
  moonTexture,
  earthTexture,
  grassTexture,
  skyTexture,
  wallTexture;

function preload() {
  moonTexture = loadImage(
    "assets/moon.jpg"
  );
  grassTexture = loadImage(
    "assets/grass.avif"
  );
  skyTexture = loadImage(
    "assets/sky.webp"
  );
  wallTexture = loadImage(
    "assets/wall.webp"
  );
  earthTexture = loadImage(
    "assets/earth.jpg"
  );
  marsTexture = loadImage(
    "assets/mars.webp"
  );
}

function setup() {
  time = 0;
  kBoxMin = createVector(-1000, -1000, 0);
  kBoxMax = createVector(1000, 1000, 1000);
  kBoxSpan = sub(kBoxMax, kBoxMin);
  kBoxMidpoints = div(add(kBoxMin, kBoxMax), 2);
  kEyeball = createVector(0, 0, -1500);

  createCanvas(windowWidth-20, windowHeight-20, WEBGL);
  background(kBackgroundColor);

  colorMode(HSB, 360, 100, 100, 100);
  noStroke();

  dots = [];
  while (dots.length < kNumDots) {
    dots.push(new Dot());
  }
}

function windowResized() {
  resizeCanvas(windowWidth-20, windowHeight-20);
  background(kBackgroundColor);
}

function draw() {
  time += 1;
  updateVelocities();
  updatePositions();

  if (kLockMouseToFirstDot) {
    lockDotToMouse(dots[0]);
  }
  background(kBackgroundColor, kAlpha);
  ambientLight((time / 10) % 360, 20, 50 + Math.sin(time / 500) * 40);

  camera(
    kEyeball.x,
    (kBoxSpan.y * Math.cos(time / 130)) * .4,
    kEyeball.z,
    (kBoxSpan.x * Math.sin(time / 100)) / 5,
    0,
    0
  );
  drawWalls();

  for (let i = 0; i < 5; i++) {
    pointLight(color(i * 72, 100, 100), dots[i].position);
  }

  drawDots();
}

function updateVelocities() {
  applyInteractionForces();
  for (let dot of dots) {
    dot.collideWalls();
  }
}

function updatePositions() {
  for (let dot of dots) {
    dot.move();
  }
}

function lockDotToMouse(dot) {
  dot.position = createVector(mouseX, mouseY, kBoxMidpoints.z);
  dot.velocity = createVector(mouseX - pmouseX, mouseY - pmouseY, 0);
}

function drawDots() {
  for (let dot of dots) {
    dot.draw();
  }
}

function drawWalls() {
  push();
  translate(0, 0, kBoxMax.z);
  texture(skyTexture);
  plane(kBoxSpan.x, kBoxSpan.y);
  pop();

  push();
  translate(0, kBoxMax.y, 0);
  rotateX(Math.PI / 2);
  texture(grassTexture);
  plane(kBoxSpan.x, kBoxSpan.y);
  pop();

  push();
  translate(0, kBoxMin.y, 0);
  rotateX(-Math.PI / 2);
  texture(grassTexture);
  plane(kBoxSpan.x, kBoxSpan.y);
  pop();

  push();
  translate(kBoxMax.x, 0, 0);
  rotateY(Math.PI / 2);
  texture(wallTexture);
  plane(kBoxSpan.y, kBoxSpan.x);
  pop();

  push();
  translate(kBoxMin.x, 0, 0);
  rotateY(-Math.PI / 2);
  texture(wallTexture);
  plane(kBoxSpan.y, kBoxSpan.x);
  pop();
}

function applyInteractionForces() {
  let net_forces = new Array(dots.length);
  let net_torques = new Array(dots.length);
  for (let i = 0; i < dots.length; i++) {
    net_forces[i] = createVector(0, 0, 0);
    net_torques[i] = createVector(0, 0);
  }
  for (let i = 0; i < dots.length; i++) {
    for (let j = i + 1; j < dots.length; j++) {
      let [force, torque] = dots[i].interactionForceFrom(dots[j]);
      net_forces[i].add(force);
      net_forces[j].sub(force);
      net_torques[i].add(torque);
      net_torques[j].sub(torque);      
    }
  }
  for (let i = 0; i < dots.length; i++) {
    dots[i].velocity.add(div(net_forces[i], dots[i].mass));
    dots[i].angular_velocity.add(div(net_torques[i], dots[i].mass));
  }
}

class Dot {
  constructor() {
    this.position = createVector(
      random(kBoxMin.x, kBoxMax.x),
      random(kBoxMin.y, kBoxMax.y),
      random(kBoxMin.z, kBoxMax.z)
    );
    this.velocity = p5.Vector.fromAngles(
      random(0, Math.PI),
      random(0, Math.PI * 2),
      random(kMinSpeed, kMaxSpeed)
    );
    this.radius = random(kMinRadius, kMaxRadius);
    this.mass = this.radius ** 3;
    this.color = color(random(360), 80, 70);
    this.texture = random([moonTexture, earthTexture, marsTexture]);
    this.angles = createVector(0, 0);
    this.angular_velocity = createVector(random(0, 0.1), random(0, 0.1));
  }

  move() {
    this.position.add(this.velocity);
    this.angles.add(this.angular_velocity);
    this.angles.rem(2 * Math.PI);
  }

  draw() {
    push();
    fill(this.color);
    translateVec(this.position);
    rotateX(this.angles.x);
    rotateY(this.angles.y);
    texture(this.texture);
    sphere(this.radius);
    pop();
  }

  collideWalls() {
    for (let d of ["x", "y", "z"]) {
      if (this.position[d] + this.radius > kBoxMax[d]) {
        this.velocity[d] = -abs(this.velocity[d]);
      }
      if (this.position[d] - this.radius < kBoxMin[d]) {
        this.velocity[d] = abs(this.velocity[d]);
      }
    }
  }

  interactionForceFrom(other) {
    let Δposition = sub(this.position, other.position);
    let Δvelocity = sub(this.velocity, other.velocity);

    let distance = Δposition.mag();
    Δposition.normalize();
    let speed = -Δposition.dot(Δvelocity);

    let scalar_force = 0;
    let torque = createVector(0,0)

    if (distance > this.radius + other.radius) {
      // gravitational attraction
      scalar_force =
        -(kGravityConstant * (this.mass * other.mass)) / distance ** 2;
    } else if (speed > 0) {
      // collision
      scalar_force =
        (kCollisionConstant * speed * (this.mass * other.mass)) /
        (this.mass + other.mass);
      let kFriction = -2;
      let slide = sub(this.angular_velocity, other.angular_velocity);
      torque = mult(slide, kFriction * (this.mass * other.mass) /
        (this.mass + other.mass));
    }

    return [mult(Δposition, scalar_force), torque];
  }
}
