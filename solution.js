/*
  global createCanvas windowWidth windowHeight
  colorMode HSB random width height background 
  fill noStroke circle resizeCanvas abs color
  createVector p5 
  mouseX, mouseY, pmouseX pmouseY
*/

const sqrt = Math.sqrt;

const kNumDots = 10;

const kAverageRadius = 20;
const kRadiusSpan = 4;
const kMinRadius = kAverageRadius / sqrt(kRadiusSpan);
const kMaxRadius = kAverageRadius * sqrt(kRadiusSpan);

const kAverageSpeed = 3;
const kSpeedSpan = 3;
const kMinSpeed = kAverageSpeed / sqrt(kSpeedSpan);
const kMaxSpeed = kAverageSpeed * sqrt(kSpeedSpan);

const kGravityConstant = 0.01;
const kCollisionConstant = 2;

const kBackgroundColor = 95;
const kAlpha = 20;
const kLockMouseToFirstDot = false;

let dots;

function setup() {
  createCanvas(windowWidth, windowHeight);
  background(kBackgroundColor);
  colorMode(HSB, 360, 100, 100);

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
  dot.position = createVector(mouseX, mouseY);
  dot.velocity = createVector(mouseX - pmouseX, mouseY - pmouseY);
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
    dots[i].velocity.add(p5.Vector.div(net_forces[i], dots[i].mass));
  }
}

class Dot {
  constructor() {
    this.position = createVector(random(width), random(height));
    this.velocity = p5.Vector.fromAngle(
      random(0, Math.PI * 2),
      random(kMinSpeed, kMaxSpeed)
    );
    this.radius = random(kMinRadius, kMaxRadius);
    this.mass = this.radius ** 2;
    this.color = color(random(360), 80, 70);
  }

  move() {
    this.position.add(this.velocity);
  }

  draw() {
    fill(this.color);
    noStroke();
    circle(this.position.x, this.position.y, this.radius * 2);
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
  }

  interactionForceFrom(other) {
    let Δposition = p5.Vector.sub(this.position, other.position);
    let Δvelocity = p5.Vector.sub(this.velocity, other.velocity);

    let distance = Δposition.mag();
    Δposition.normalize();
    let speed = -Δposition.dot(Δvelocity);

    let force = 0;

    if (distance > this.radius + other.radius) {
      // gravitational attraction
      force = -(kGravityConstant * this.mass * other.mass) / distance;
    } else if (speed > 0) {
      // collision
      force =
        (kCollisionConstant * speed * (this.mass * other.mass)) /
        (this.mass + other.mass);
    }

    return p5.Vector.mult(Δposition, force);
  }
}
