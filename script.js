/*
  global createCanvas windowWidth windowHeight
  colorMode HSB random width height background 
  fill noStroke circle resizeCanvas abs color
  createVector p5 BucketArray2D
  mouseX, mouseY, pmouseX pmouseY
*/

const sqrt = Math.sqrt;

const kNumDots = 10;

const kAverageRadius = 30;
const kRadiusSpan = 4;
const kMinRadius = kAverageRadius / sqrt(kRadiusSpan);
const kMaxRadius = kAverageRadius * sqrt(kRadiusSpan);

const kAverageSpeed = 5;
const kSpeedSpan = 1;
const kMinSpeed = kAverageSpeed / sqrt(kSpeedSpan);
const kMaxSpeed = kAverageSpeed * sqrt(kSpeedSpan);

const kGravityConstant = 0.05;
const kCollisionConstant = 2;

const kBackgroundColor = 95;
const kAlpha = 100;
const kLockMouseToFirstDot = false;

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
}

function draw() {
  updateVelocities();
  updatePositions();
  
  if (kLockMouseToFirstDot) {
    lockDotToMouse(dots[0])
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
  // An array to accumulate the net forces on each Dot
  // Nested loops to compute forces for all pairs of dots
  // A final loop to update the dots, uses the new forces.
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

  interactionForceOf(other) {
    // Returns Force, as vector
    // touching objects collide; distant objects gravitate
    // For gravity: G*m1*m2/d**2
    // For collisions: 2*speed*(m1*m2)/(m1+m2)
  }
}
