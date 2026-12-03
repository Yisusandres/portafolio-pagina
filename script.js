const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const restartBtn = document.getElementById("restartBtn");

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake, food, dx, dy, score, gameLoop, changingDirection;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;
highScoreEl.textContent = highScore;

function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    dx = 1;
    dy = 0;
    score = 0;
    changingDirection = false;
    scoreEl.textContent = score;
    spawnFood();

    clearInterval(gameLoop);
    gameLoop = setInterval(update, 110);
}

function spawnFood() {
    let validPosition = false;
    while (!validPosition) {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        validPosition = !snake.some(part => part.x === food.x && part.y === food.y);
    }
}

function update() {
    changingDirection = false;
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Colisión con bordes o consigo misma
    const hitWall = head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
    const hitSelf = snake.some(part => part.x === head.x && part.y === head.y);

    if (hitWall || hitSelf) {
        clearInterval(gameLoop);
        drawGameOver();
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreEl.textContent = score;
        if (score > highScore) {
            highScore = score;
            highScoreEl.textContent = highScore;
            localStorage.setItem("snakeHighScore", highScore);
        }
        spawnFood();
    } else {
        snake.pop();
    }

    draw();
}

function draw() {
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dibujar comida
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(food.x * gridSize + 2, food.y * gridSize + 2, gridSize - 4, gridSize - 4);

    // Dibujar serpiente
    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#38bdf8" : "#0284c7";
        ctx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2);
    });
}

function drawGameOver() {
    ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 32px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("¡Game Over!", canvas.width / 2, canvas.height / 2 - 10);

    ctx.font = "16px system-ui";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Presiona Reiniciar o Espacio", canvas.width / 2, canvas.height / 2 + 25);
}

function setDirection(dir) {
    if (changingDirection) return;

    if (dir === "UP" && dy !== 1) { dx = 0; dy = -1; changingDirection = true; }
    if (dir === "DOWN" && dy !== -1) { dx = 0; dy = 1; changingDirection = true; }
    if (dir === "LEFT" && dx !== 1) { dx = -1; dy = 0; changingDirection = true; }
    if (dir === "RIGHT" && dx !== -1) { dx = 1; dy = 0; changingDirection = true; }
}

document.addEventListener("keydown", (e) => {
    const keyMap = {
        ArrowUp: "UP", w: "UP", W: "UP",
        ArrowDown: "DOWN", s: "DOWN", S: "DOWN",
        ArrowLeft: "LEFT", a: "LEFT", A: "LEFT",
        ArrowRight: "RIGHT", d: "RIGHT", D: "RIGHT"
    };

    if (keyMap[e.key]) {
        e.preventDefault();
        setDirection(keyMap[e.key]);
    } else if (e.code === "Space") {
        initGame();
    }
});

document.querySelectorAll(".mobile-controls button").forEach(btn => {
    btn.addEventListener("click", () => setDirection(btn.dataset.dir));
});

restartBtn.addEventListener("click", initGame);

initGame();
