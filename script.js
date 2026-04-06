const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const countdownEl = document.getElementById("countdown");

const startBtn = document.getElementById("startBtn");
const startBoothBtn = document.getElementById("startBoothBtn");
const downloadBtn = document.getElementById("downloadBtn");

const ctx = canvas.getContext("2d");

let photos = [];
let currentFilter = "none";

// Start camera
startBtn.addEventListener("click", async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
  video: {
    facingMode: "user" // front camera for phones
  },
  audio: false
});
    video.srcObject = stream;
    video.style.display = "block";
    canvas.style.display = "none";

  } catch (err) {
    console.error(err);
    alert("Camera failed: " + err.message);
  }
});

// Set filter
function setFilter(filter) {
  currentFilter = filter;
  video.style.filter = filter;
}

// Countdown
function countdown(seconds) {
  return new Promise((resolve) => {
    let count = seconds;
    countdownEl.textContent = count;

    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        countdownEl.textContent = count;
      } else {
        clearInterval(interval);
        countdownEl.textContent = "";
        resolve();
      }
    }, 1000);
  });
}

// Take photo
function takePhoto() {
  const targetWidth = 400;
  const targetHeight = 300;
  const targetRatio = targetWidth / targetHeight;

  let sx, sy, sWidth, sHeight;

  const videoRatio = video.videoWidth / video.videoHeight;

  if (videoRatio > targetRatio) {
    // crop sides
    sHeight = video.videoHeight;
    sWidth = sHeight * targetRatio;
    sx = (video.videoWidth - sWidth) / 2;
    sy = 0;
  } else {
    // crop top/bottom
    sWidth = video.videoWidth;
    sHeight = sWidth / targetRatio;
    sx = 0;
    sy = (video.videoHeight - sHeight) / 2;
  }

  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = targetWidth;
  tempCanvas.height = targetHeight;

  const tempCtx = tempCanvas.getContext("2d");
  tempCtx.filter = currentFilter + " brightness(120%)";

  tempCtx.drawImage(
    video,
    sx, sy, sWidth, sHeight,
    0, 0, targetWidth, targetHeight
  );

  return tempCanvas;
}

// Start booth
startBoothBtn.addEventListener("click", async () => {
  console.log("Start Booth clicked");

  photos = [];

  for (let i = 0; i < 4; i++) {
    await countdown(3);
    photos.push(takePhoto());
  }

  createStrip();
});

// Create Korean-style strip
function createStrip() {
  const stripWidth = 500;
  const photoWidth = 400;
  const photoHeight = 300;
  const gap = 5;
  const padding = 0;

  const stripHeight = padding + photoHeight * 4 + gap;

  canvas.width = stripWidth;
  canvas.height = stripHeight;

  // White background
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, stripWidth, stripHeight);

  // Helper: rounded rectangle (works in all browsers)
  function roundRect(ctx, x, y, width, height, radius) {
    if (!radius) radius = 5;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  // Draw each photo
  photos.forEach((photo, i) => {
    const x = (stripWidth - photoWidth) / 2;
    const y = padding + i * (photoHeight + gap);

    ctx.save();

    // Clip to rounded rectangle
    roundRect(ctx, x, y, photoWidth, photoHeight, 15);
    ctx.clip();

    // Draw image
    ctx.drawImage(photo, x, y, photoWidth, photoHeight);

    ctx.restore();

    // Optional border
    ctx.strokeStyle = "#eee";
    ctx.lineWidth = 4;
    roundRect(ctx, x, y, photoWidth, photoHeight, 15);
    ctx.stroke();
  });

  // Add date at bottom
  const date = new Date().toLocaleDateString();
  ctx.fillStyle = "#888";
  ctx.font = "14px Arial";
  ctx.textAlign = "center";
  ctx.fillText(date, stripWidth / 2, stripHeight - 10);

  canvas.style.display = "block";
  video.style.display = "none";
}


// Download
downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "korean-photo-strip.png";
  link.href = canvas.toDataURL();
  link.click();
});