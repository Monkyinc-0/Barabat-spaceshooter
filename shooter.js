const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 500;
canvas.height = window.innerHeight;

const shipImage = new Image();
shipImage.src = "ship.webp";

const bulletImage = new Image();
bulletImage.src = "bullet.webp";

const bgImage = new Image();
bgImage.src = "background.png"; 

let score = 0;
let playerHealth = 1000;
let gameStarted = false;
let bestScore = localStorage.getItem("bestScore") || 0;

const enemyImages = {
  weak: new Image(),
  medium: new Image(),
  strong: new Image()
};

enemyImages.weak.src = "enemy1.png";
enemyImages.medium.src = "enemy2.png";
enemyImages.strong.src = "enemy3.png";

let bullets = [];
let enemies = [];

const enemyTypes = [
  { type: "weak", health: 20, speed: 3.5, color: "green" },
  { type: "medium", health: 50, speed: 2.7, color: "orange" },
  { type: "strong", health: 100, speed: 2, color: "red" }
];

shipImage.onload = () => {

  const player = {
    x: 150,
    y: 630,
    width: 80,
    height: 80,
    speed: 6    
  };

  let keys = {};

  document.addEventListener("keydown", (e) => {
    keys[e.key] = true;

    if (e.key === " ") {
      bullets.push({
        x: player.x + player.width / 2 - 6,
        y: player.y,
        width: 24,  
        height: 30,           
        speed: 5 
      });
    }
  });

  canvas.addEventListener("mousedown", (e) => {
    if (e.button === 0) {
      bullets.push({
        x: player.x + player.width / 2 - 11,
        y: player.y,
        width: 24,
        height: 30,
        speed: 5
      });
    }
  });

  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
  });

  canvas.addEventListener("click", (e) => {
    if (gameStarted) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const btnX = canvas.width / 2 - 90;
    const btnY = 360;
    const btnW = 180;
    const btnH = 55;

    if (
      clickX >= btnX && clickX <= btnX + btnW &&
      clickY >= btnY && clickY <= btnY + btnH
    ) {
      gameStarted = true;
      setInterval(spawnEnemy, 1200);
      gameLoop();
    }
  });

  document.addEventListener("keyup", (e) => {
    keys[e.key] = false;
  });

  function movePlayer() {
    if (keys["a"]) player.x -= player.speed;
    if (keys["d"]) player.x += player.speed;
  }

  function moveEnemies() {
    for (let i = 0; i < enemies.length; i++) {
      enemies[i].y += enemies[i].speed;

      if (enemies[i].y > canvas.height) {
        if (enemies[i].type === "weak") playerHealth -= 40;
        else if (enemies[i].type === "medium") playerHealth -= 80;
        else if (enemies[i].type === "strong") playerHealth -= 150;
        enemies.splice(i, 1);
        i--;

        if (playerHealth <= 0) {
          playerHealth = 0;
          if (score > bestScore) {
            bestScore = score;
            localStorage.setItem("bestScore", bestScore);
          }
          showGameOver();
          canvas.addEventListener("click", handleGameOverClick);
          return;
        }
      }
    }
  }

  function moveBullets() {
    for (let i = 0; i < bullets.length; i++) {
      bullets[i].y -= bullets[i].speed;

      if (bullets[i].y < 0) {
        bullets.splice(i, 1);
        i--;
      }
    }
  }

  function spawnEnemy() {
    const randomType =
      enemyTypes[Math.floor(Math.random() * enemyTypes.length)];

    enemies.push({
      x: Math.random() * (canvas.width - 50),
      y: -50,
      width: 50,
      height: 50,
      speed: randomType.speed,
      health: randomType.health,
      type: randomType.type,
      image: enemyImages[randomType.type]
    });
  }

  function drawBullets() {
    for (let bullet of bullets) {
      ctx.drawImage(
        bulletImage,
        bullet.x,
        bullet.y,
        bullet.width,
        bullet.height
      );
    }
  }

  function drawEnemies() {
    for (let enemy of enemies) {
      ctx.drawImage(
        enemy.image,
        enemy.x,
        enemy.y,
        enemy.width,
        enemy.height
      );
    }
  }

  function drawBoundary() {
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(0, 605);
    ctx.lineTo(canvas.width, 605);
    ctx.stroke();
  }

  function drawScore() {
    ctx.font = "bold 36px Impact";
    ctx.fillStyle = "#ffcc00";
    ctx.textAlign = "right";
    ctx.shadowColor = "black";
    ctx.shadowBlur = 6;
    ctx.fillText("SCORE: " + score, canvas.width - 15, 45);
    ctx.shadowBlur = 0;
  }

  function drawHealthBar() {
    const barX = 20;
    const barY = canvas.height - 30;
    const barWidth = canvas.width - 40;
    const barHeight = 18;
    const healthPercent = playerHealth / 1000;

    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(barX, barY, barWidth, barHeight);

    ctx.fillStyle = healthPercent > 0.5 ? "lime" : healthPercent > 0.25 ? "orange" : "red";
    ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

    ctx.strokeStyle = "white";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    ctx.font = "12px Arial";
    ctx.fillStyle = "white";
    ctx.textAlign = "left";
    ctx.fillText("HP: " + playerHealth, barX + 5, barY + 13);
  }

  function checkCollisions() {
    for (let i = 0; i < bullets.length; i++) {
      for (let j = 0; j < enemies.length; j++) {

        let b = bullets[i];
        let e = enemies[j];

        if (
          b.x < e.x + e.width &&
          b.x + b.width > e.x &&
          b.y < e.y + e.height &&
          b.y + b.height > e.y
        ) {
          e.health -= 10;

          bullets.splice(i, 1);
          i--;

          if (e.health <= 0) {
            if (e.type === "weak") score += 1;
            else if (e.type === "medium") score += 5;
            else if (e.type === "strong") score += 10;
            enemies.splice(j, 1);
          }

          break;
        }
      }
    }
  }

  function showStartScreen() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);

    ctx.save();

    ctx.font = "bold 60px 'Press Start 2P', cursive";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#2a2a2a";
    ctx.lineWidth = 18;
    ctx.strokeText("BARABAT", canvas.width / 2, 100);

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 8;
    ctx.strokeText("BARABAT", canvas.width / 2, 100);

    const gradient = ctx.createLinearGradient(0, 130, 0, 210);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.3, "#f5ff3e");
    gradient.addColorStop(0.6, "#ffffff");
    gradient.addColorStop(1, "#ffdf3c");
    ctx.fillStyle = gradient;
    ctx.fillText("BARABAT", canvas.width / 2, 100);

    ctx.restore();

    // Subtitle
    ctx.save();
    ctx.font = "15px 'Press Start 2P', cursive";
    ctx.textAlign = "center";

    ctx.strokeStyle = "#121212";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.strokeText("Monster Hunter", canvas.width / 2, 120);

    ctx.strokeStyle = "#626389";
    ctx.lineWidth = 2;
    ctx.strokeText("Monster Hunter", canvas.width / 2, 120);

    const subGradient = ctx.createLinearGradient(0, 225, 0, 248);
    subGradient.addColorStop(0, "#fff5a0");
    subGradient.addColorStop(0.5, "#ffd700");
    subGradient.addColorStop(1, "#b8860b");
    ctx.fillStyle = subGradient;
    ctx.fillText("Monster Hunter", canvas.width / 2, 120);

    ctx.restore();

    // Start button
    const btnX = canvas.width / 2 - 90;
    const btnY = 360;
    const btnW = 180;
    const btnH = 55;

    ctx.save();

    ctx.shadowColor = "#9e3d3d";
    ctx.shadowBlur = 15;

    const btnBg = ctx.createLinearGradient(btnX, btnY, btnX, btnY + btnH);
    btnBg.addColorStop(0, "#ffe761");
    btnBg.addColorStop(0.5, "#eb9a9a");
    btnBg.addColorStop(1, "#f3ff49");
    ctx.fillStyle = btnBg;
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 6);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = "bold 20px 'Press Start 2P', cursive";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 6;
    ctx.strokeText("START", canvas.width / 2, btnY + 36);

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 3;
    ctx.strokeText("START", canvas.width / 2, btnY + 36);

    const btnTextGrad = ctx.createLinearGradient(0, btnY, 0, btnY + btnH);
    btnTextGrad.addColorStop(0, "#fff5a0");
    btnTextGrad.addColorStop(0.5, "#ffd700");
    btnTextGrad.addColorStop(1, "#b8860b");
    ctx.fillStyle = btnTextGrad;
    ctx.fillText("START", canvas.width / 2, btnY + 36);

    ctx.restore();

    // Best Score
    ctx.save();
    ctx.font = "20px 'Press Start 2P', cursive";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#2a2a2a";
    ctx.lineWidth = 6;
    ctx.strokeText("🏆 Best: " + bestScore, canvas.width / 2, 700);

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 2;
    ctx.strokeText("🏆 Best: " + bestScore, canvas.width / 2, 700);

    const bestGrad = ctx.createLinearGradient(0, 400, 0, 425);
    bestGrad.addColorStop(0, "#fff5a0");
    bestGrad.addColorStop(0.5, "#ffd700");
    bestGrad.addColorStop(1, "#ffd364");
    ctx.fillStyle = bestGrad;
    ctx.fillText("🏆 Best: " + bestScore, canvas.width / 2, 700);

    ctx.restore();
  }

  function showGameOver() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();

    ctx.font = "bold 42px 'Press Start 2P', cursive";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#2a2a2a";
    ctx.lineWidth = 18;
    ctx.strokeText("GAME OVER", canvas.width / 2, 240);

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 8;
    ctx.strokeText("GAME OVER", canvas.width / 2, 240);

    const gradient = ctx.createLinearGradient(0, 100, 0, 170);
    gradient.addColorStop(0, "#fff5a0");
    gradient.addColorStop(0.3, "#ffd700");
    gradient.addColorStop(0.6, "#b8860b");
    gradient.addColorStop(1, "#ffd700");
    ctx.fillStyle = gradient;
    ctx.fillText("GAME OVER", canvas.width / 2, 240);

    ctx.restore();

    // Replay button
    const btnX = canvas.width / 2 - 90;
    const btnY = 300;
    const btnW = 180;
    const btnH = 55;

    ctx.save();

    ctx.shadowColor = "#cc0000";
    ctx.shadowBlur = 15;

    const btnBg = ctx.createLinearGradient(btnX, btnY, btnX, btnY + btnH);
    btnBg.addColorStop(0, "#020202");
    btnBg.addColorStop(0.5, "#5c4f4f");
    btnBg.addColorStop(1, "#000000");
    ctx.fillStyle = btnBg;
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 6);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = "bold 16px 'Press Start 2P', cursive";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 6;
    ctx.strokeText("🔄 REPLAY", canvas.width / 2, btnY + 36);

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 3;
    ctx.strokeText("🔄 REPLAY", canvas.width / 2, btnY + 36);

    const btnTextGrad = ctx.createLinearGradient(0, btnY, 0, btnY + btnH);
    btnTextGrad.addColorStop(0, "#fff5a0");
    btnTextGrad.addColorStop(0.5, "#ffd700");
    btnTextGrad.addColorStop(1, "#b8860b");
    ctx.fillStyle = btnTextGrad;
    ctx.fillText("🔄 REPLAY", canvas.width / 2, btnY + 36);

    ctx.restore();

    // Your Score
    ctx.save();
    ctx.font = "14px 'Press Start 2P', cursive";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#2a2a2a";
    ctx.lineWidth = 6;
    ctx.strokeText("🎯 Score: " + score, canvas.width / 2, 400);

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 2;
    ctx.strokeText("🎯 Score: " + score, canvas.width / 2, 400);

    const scoreGrad = ctx.createLinearGradient(0, 310, 0, 335);
    scoreGrad.addColorStop(0, "#fff5a0");
    scoreGrad.addColorStop(0.5, "#ffd700");
    scoreGrad.addColorStop(1, "#b8860b");
    ctx.fillStyle = scoreGrad;
    ctx.fillText("🎯 Score: " + score, canvas.width / 2, 400);

    ctx.restore();

    // Best Score
    ctx.save();
    ctx.font = "14px 'Press Start 2P', cursive";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#2a2a2a";
    ctx.lineWidth = 6;
    ctx.strokeText("🏆 Best: " + bestScore, canvas.width / 2, 450);

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 2;
    ctx.strokeText("🏆 Best: " + bestScore, canvas.width / 2, 450);

    const bestGrad = ctx.createLinearGradient(0, 370, 0, 395);
    bestGrad.addColorStop(0, "#fff5a0");
    bestGrad.addColorStop(0.5, "#ffd700");
    bestGrad.addColorStop(1, "#b8860b");
    ctx.fillStyle = bestGrad;
    ctx.fillText("🏆 Best: " + bestScore, canvas.width / 2, 450);

    ctx.restore();
  }

  function handleGameOverClick(e) {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const btnX = canvas.width / 2 - 90;
    const btnY = 300;
    const btnW = 180;
    const btnH = 55;

    if (
      clickX >= btnX && clickX <= btnX + btnW &&
      clickY >= btnY && clickY <= btnY + btnH
    ) {
      score = 0;
      playerHealth = 1000;
      bullets = [];
      enemies = [];
      canvas.removeEventListener("click", handleGameOverClick);
      gameLoop();
    }
  }

  function gameLoop() {
    if (playerHealth <= 0) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);

    drawBoundary();

    movePlayer();
    moveBullets();
    moveEnemies();

    checkCollisions();

    ctx.drawImage(
      shipImage,
      player.x,
      player.y,
      player.width,
      player.height
    );

    drawBullets();
    drawEnemies();
    drawScore();
    drawHealthBar();

    requestAnimationFrame(gameLoop);
  }

  bgImage.onload = () => {
    document.fonts.ready.then(() => {
      showStartScreen();
    });
  }

};