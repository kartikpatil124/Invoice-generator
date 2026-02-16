const canvas = document.getElementById('bg-animation');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
let candles = [];

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// BACKGROUND GRID
function drawGrid() {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;

  const step = 50;
  for (let x = 0; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

// CANDLESTICKS (Simplified)
class Candle {
  constructor() {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.width = Math.random() * 5 + 2;
    this.height = Math.random() * 40 + 10;
    this.speed = Math.random() * 0.5 + 0.1;
    this.color = Math.random() > 0.5 ? '#00ff94' : '#ff0055'; // Green or Red
    this.alpha = Math.random() * 0.5 + 0.1;
  }

  update() {
    this.y -= this.speed;
    if (this.y + this.height < 0) {
      this.y = height + this.height;
      this.x = Math.random() * width;
    }
  }

  draw() {
    ctx.fillStyle = this.color;
    ctx.globalAlpha = this.alpha;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    // Wick
    ctx.beginPath();
    ctx.moveTo(this.x + this.width / 2, this.y - 5);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height + 5);
    ctx.strokeStyle = this.color;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

// LINE CHART
let chartPoints = [];
let chartSpeed = 2;

function initChart() {
  chartPoints = [];
  let y = height / 2;
  for (let x = 0; x < width; x += 10) {
    y += (Math.random() - 0.5) * 50;
    if (y < 0) y = 0;
    if (y > height) y = height;
    chartPoints.push(y);
  }
}

function updateChart() {
  chartPoints.shift();
  let lastY = chartPoints[chartPoints.length - 1];
  let newY = lastY + (Math.random() - 0.5) * 50;
  
  // Keep within bounds
  if (newY < 100) newY = 100;
  if (newY > height - 100) newY = height - 100;
  
  chartPoints.push(newY);
}

function drawChart() {
  ctx.beginPath();
  ctx.moveTo(0, chartPoints[0]);
  
  for (let i = 1; i < chartPoints.length; i++) {
    // Smooth curve
    // ctx.lineTo(i * 10, chartPoints[i]);
    // Bezier for smoother look
    const val = chartPoints[i];
    const prevVal = chartPoints[i-1];
    const x = i * 10;
    const prevX = (i-1) * 10;
    const cpX = (x + prevX) / 2;
    ctx.quadraticCurveTo(cpX, prevVal, x, val);
  }
  
  ctx.strokeStyle = '#00d4ff';
  ctx.lineWidth = 2;
  ctx.shadowBlur = 10;
  ctx.shadowColor = '#00d4ff';
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Fill under
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.fillStyle = 'rgba(0, 212, 255, 0.05)';
  ctx.fill();
}

// INIT
for (let i = 0; i < 50; i++) {
  candles.push(new Candle());
}
initChart();

// LOOP
function animate() {
  ctx.clearRect(0, 0, width, height);
  
  drawGrid();
  
  candles.forEach(c => {
    c.update();
    c.draw();
  });

  if (Math.random() > 0.5) { // Slow down chart update
    updateChart();
  }
  drawChart();

  requestAnimationFrame(animate);
}

animate();
