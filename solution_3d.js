/*
  global createCanvas windowWidth windowHeight
  colorMode HSB random width height background 
  fill noStroke circle resizeCanvas abs color
  createVector p5 
  mouseX, mouseY, pmouseX pmouseY
*/

const sqrt = Math.sqrt;
const add = p5.Vector.add;
const sub = p5.Vector.sub;
const mult = p5.Vector.mult;
const div = p5.Vector.div;

const kNumDots = 20;

const kAverageRadius = 50;
const kRadiusSpan = 2;
const kMinRadius = kAverageRadius / sqrt(kRadiusSpan);
const kMaxRadius = kAverageRadius * sqrt(kRadiusSpan);

const kAverageSpeed = 1;
const kSpeedSpan = 2;
const kMinSpeed = kAverageSpeed / sqrt(kSpeedSpan);
const kMaxSpeed = kAverageSpeed * sqrt(kSpeedSpan);

const kGravityConstant = 0.03;
const kCollisionConstant = 0;

const kBackgroundColor = 5;
const kAlpha = 20;
const kLockMouseToFirstDot = false;

const kMinZ = 0;
const kMaxZ = 1000;
const eyeballZ = -1;
const kZoom = 300;

let dots;

function setup() {
  createCanvas(windowWidth, windowHeight);
  background(kBackgroundColor);

  colorMode(HSB, 360, 100, 100, 100);

  dots = [];
  while (dots.length < kNumDots) {
    dots.push(new Dot());
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  background(kBackgroundColor);
}

function draw() {
  updateVelocities();
  updatePositions();

  if (kLockMouseToFirstDot) {
    lockDotToMouse(dots[0]);
  }

  background(kBackgroundColor, kAlpha);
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
  dot.position = createVector(mouseX, mouseY, (kMinZ + kMaxZ) / 2);
  dot.velocity = createVector(mouseX - pmouseX, mouseY - pmouseY, 0);
}

function drawDots() {
  for (let dot of dots) {
    dot.draw();
  }
}

function applyInteractionForces() {
  let net_forces = new Array(dots.length);
  for (let i = 0; i < dots.length; i++) {
    net_forces[i] = createVector(0, 0);
  }
  for (let i = 0; i < dots.length; i++) {
    for (let j = i + 1; j < dots.length; j++) {
      let force = dots[i].interactionForceFrom(dots[j]);
      net_forces[i].add(force);
      net_forces[j].sub(force);
    }
  }
  for (let i = 0; i < dots.length; i++) {
    dots[i].velocity.add(div(net_forces[i], dots[i].mass));
  }
}

class Dot {
  constructor() {
    this.position = createVector(
      random(width),
      random(height),
      random(kMinZ, kMaxZ)
    );
    this.velocity = p5.Vector.fromAngles(
      random(0, Math.PI),
      random(0, Math.PI * 2),
      random(kMinSpeed, kMaxSpeed)
    );
    this.radius = random(kMinRadius, kMaxRadius);
    this.mass = this.radius ** 3;
    this.color = color(random(360), 80, 70);
  }

  move() {
    this.position.add(this.velocity);
  }

  draw() {
    fill(this.color);
    noStroke();
    // TODO: fix the projection to get correct perspective.
    let eyeball = createVector(width / 2, height / 2, eyeballZ);
    let scale = kZoom / sub(eyeball, this.position).mag();
    circle(
      this.position.x,
      this.position.y,
      this.radius * scale
    );
  }

  collideWalls() {
    if (this.position.x + this.radius > width) {
      this.velocity.x = -abs(this.velocity.x);
    }
    if (this.position.x - this.radius < 0) {
      this.velocity.x = abs(this.velocity.x);
    }
    if (this.position.y + this.radius > height) {
      this.velocity.y = -abs(this.velocity.y);
    }
    if (this.position.y - this.radius < 0) {
      this.velocity.y = abs(this.velocity.y);
    }
    if (this.position.z - this.radius < kMinZ) {
      this.velocity.z = abs(this.velocity.z);
    }
    if (this.position.z + this.radius > kMaxZ) {
      this.velocity.z = -abs(this.velocity.z);
    }
  }

  interactionForceFrom(other) {
    let Δposition = sub(this.position, other.position);
    let Δvelocity = sub(this.velocity, other.velocity);

    let distance = Δposition.mag();
    Δposition.normalize();
    let speed = -Δposition.dot(Δvelocity);

    let scalar_force = 0;

    if (distance > this.radius + other.radius) {
      // gravitational attraction
      scalar_force =
        -(kGravityConstant * (this.mass * other.mass)) / distance ** 2;
    } else if (speed > 0) {
      // collision
      scalar_force =
        (kCollisionConstant * speed * (this.mass * other.mass)) /
        (this.mass + other.mass);
    }

    return mult(Δposition, scalar_force);
  }
}
