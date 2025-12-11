var targetColor;
const defaultTime = 120;

function getDifficulty() {
    return "Лёгкая"
}

function createLevelTask() {
    const colors = document.querySelectorAll(".color-circle");
    const color = colors[Math.floor(Math.random() * colors.length)];
    targetColor = color.style.getPropertyValue("--color");
    document.querySelector(".task").innerHTML = `Оденьте куклу в ${color.dataset.color}ую одежду`
}

function countScore() {
    let correctColor = selectedDresses.every((e) => e.color == targetColor);
    console.log(isDressed(), correctColor);

    return isDressed() ? (correctColor ? 50 : 20) : 0;
}