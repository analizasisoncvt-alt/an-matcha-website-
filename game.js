const gameCanvas = document.getElementById("gameCanvas");
const gameContext = gameCanvas.getContext("2d");

// Game Status Variables
let currentScore = 0;
let playerLives = 3;
let isGameOver = false;

// Whisk (Paddle) Properties
const teaWhisk = {
    positionX: gameCanvas.width / 2 - 40,
    positionY: gameCanvas.height - 40,
    width: 80,
    height: 20,
    movementSpeed: 15,
    primaryColor: "#8b5a2b" // Bamboo wood color
};

// Falling Items Setup
let activeItems = [];
const ingredientTypes = [
    { label: "Matcha Powder", itemColor: "#4c9a2a", points: 10, category: "good" },
    { label: "Fresh Milk", itemColor: "#ffffff", points: 10, category: "good" },
    { label: "Sugar", itemColor: "#e3dac9", points: 10, category: "good" },
    { label: "Coffee Bean", itemColor: "#4a2c11", points: -15, category: "bad" },
    { label: "Spoiled Milk", itemColor: "#9ca09c", points: -20, category: "bad" }
];

// Keyboard Input Controls
let isRightKeyPressed = false;
let isLeftKeyPressed = false;

document.addEventListener("keydown", (event) => {
    if (event.key === "Right" || event.key === "ArrowRight") isRightKeyPressed = true;
    if (event.key === "Left" || event.key === "ArrowLeft") isLeftKeyPressed = true;
    if (event.key === "r" || event.key === "R") {
        if (isGameOver) resetGameSession();
    }
});

document.addEventListener("keyup", (event) => {
    if (event.key === "Right" || event.key === "ArrowRight") isRightKeyPressed = false;
    if (event.key === "Left" || event.key === "ArrowLeft") isLeftKeyPressed = false;
});

// Generate Random Falling Ingredients
function generateIngredient() {
    if (isGameOver) return;
    const randomSelection = ingredientTypes[Math.floor(Math.random() * ingredientTypes.length)];
    const newItem = {
        positionX: Math.random() * (gameCanvas.width - 20),
        positionY: 0,
        itemRadius: 12,
        fallSpeed: 2 + Math.random() * 3, // Variable falling speed
        ...randomSelection
    };
    activeItems.push(newItem);
}

// Spawn an item every 1.2 seconds
let objectSpawnTimer = setInterval(generateIngredient, 1200);

// Reset game variables for a new round
function resetGameSession() {
    currentScore = 0;
    playerLives = 3;
    isGameOver = false;
    activeItems = [];
    document.getElementById("score").innerText = currentScore;
    document.getElementById("lives").innerText = playerLives;
    clearInterval(objectSpawnTimer);
    objectSpawnTimer = setInterval(generateIngredient, 1200);
    runGameEngine();
}

// Main Game Engine Loop
function runGameEngine() {
    if (isGameOver) {
        gameContext.fillStyle = "rgba(0, 0, 0, 0.8)";
        gameContext.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
        
        gameContext.fillStyle = "#ffffff";
        gameContext.font = "bold 32px Arial";
        gameContext.textAlign = "center";
        gameContext.fillText("GAME OVER", gameCanvas.width / 2, gameCanvas.height / 2 - 20);
        
        gameContext.font = "18px Arial";
        gameContext.fillText(`Your Score: ${currentScore}`, gameCanvas.width / 2, gameCanvas.height / 2 + 15);
        gameContext.fillText("Press 'R' to Restart the Game", gameCanvas.width / 2, gameCanvas.height / 2 + 55);
        return;
    }

    // Clear the canvas for the next frame animation
    gameContext.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    // 1. Update and Render Whisk (Paddle)
    if (isRightKeyPressed && teaWhisk.positionX < gameCanvas.width - teaWhisk.width) {
        teaWhisk.positionX += teaWhisk.movementSpeed;
    }
    if (isLeftKeyPressed && teaWhisk.positionX > 0) {
        teaWhisk.positionX -= teaWhisk.movementSpeed;
    }

    gameContext.fillStyle = teaWhisk.primaryColor;
    gameContext.fillRect(teaWhisk.positionX, teaWhisk.positionY, teaWhisk.width, teaWhisk.height);
    
    // Add detail line to make it look like a traditional whisk handle
    gameContext.fillStyle = "#3e2723";
    gameContext.fillRect(teaWhisk.positionX + 10, teaWhisk.positionY + 5, teaWhisk.width - 20, 5);

    // 2. Update and Render Falling Objects
    for (let i = activeItems.length - 1; i >= 0; i--) {
        let currentItem = activeItems[i];
        currentItem.positionY += currentItem.fallSpeed;

        // Render circular ingredient objects
        gameContext.beginPath();
        gameContext.arc(currentItem.positionX, currentItem.positionY, currentItem.itemRadius, 0, Math.PI * 2);
        gameContext.fillStyle = currentItem.itemColor;
        gameContext.fill();
        gameContext.closePath();

        // Detect collision with the Whisk (Paddle)
        if (
            currentItem.positionY + currentItem.itemRadius >= teaWhisk.positionY &&
            currentItem.positionX >= teaWhisk.positionX &&
            currentItem.positionX <= teaWhisk.positionX + teaWhisk.width
        ) {
            if (currentItem.category === "good") {
                currentScore += currentItem.points;
            } else {
                currentScore += currentItem.points; // Subtracts points for bad items
                playerLives--;
            }
            document.getElementById("score").innerText = currentScore;
            document.getElementById("lives").innerText = playerLives;
            activeItems.splice(i, 1);
            
            if (playerLives <= 0) isGameOver = true;
            continue;
        }

        // Check if item dropped past the floor boundary
        if (currentItem.positionY - currentItem.itemRadius > gameCanvas.height) {
            if (currentItem.category === "good") {
                playerLives--; // Lose a life if a good ingredient is missed
                document.getElementById("lives").innerText = playerLives;
                if (playerLives <= 0) isGameOver = true;
            }
            activeItems.splice(i, 1);
        }
    }

    requestAnimationFrame(runGameEngine);
}

// Start the game system
runGameEngine();