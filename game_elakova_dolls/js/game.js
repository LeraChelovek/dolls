var currentLevel = 0;

var score = 0;
var targetScore = 0;

var scoreTimerHandler;

var time = 0;
var timeTimerHander;

function updateTimer() {
    time -= 1;
    if (time == 0) {
        finishGame(false, "Время вышло");
    }
    document.querySelector(".stat-timer").textContent = time;
}

function startGame() {
    time = defaultTime;
    updateTimer();
    timeTimerHander = setInterval(updateTimer, 1000)
}

function isDressed() {
    let categories = [];
    selectedDresses.forEach((e) =>
        categories.push(e.getData().category)
    );
    return categories.includes("full") || (categories.includes("up") && categories.includes("down"));
}

function checkAnswer(e) {
    const score = countScore();
    addScore(score);

    if (currentLevel < 3) {
        createTask();
        return;
    }
    else {
        finishGame(true);
    }
}

function finishGame(isWin, message) {
    document.querySelector(".confirm-button").disabled = true;
    const popup = document.querySelector(".popup-finish");
    popup.classList.add("enabled");

    popup.querySelector(".popup-message").innerHTML = `Игра окончена, <br> итоговый счёт: ${targetScore}`;

    if (isWin) {
        const record = new Record(getUserName(), score, getDifficulty());
        console.log(record);
        Record.addResult(record);
    }

    clearInterval(timeTimerHander);
}

function updateScore() {
    const scoreMain = document.querySelector(".score-main");
    const scoreDetail = document.querySelector(".score-detail");
    if (score != targetScore) {

        //Intermidiate Values
        const diff = targetScore - score;
        score += Math.sign(diff) * (Math.min(5, Math.abs(diff)));
        scoreMain.textContent = score;
        scoreDetail.textContent = `+${diff}`;

        return;
    }

    //Final Value
    scoreMain.textContent = score;
    scoreDetail.textContent = "";
    clearInterval(scoreTimerHandler)
    return;
}

async function addScore(add) {
    score = targetScore;
    targetScore += add;
    clearInterval(scoreTimerHandler);
    const scoreMain = document.querySelector(".score-main");
    const scoreDetail = document.querySelector(".score-detail");

    scoreMain.textContent = score;
    scoreDetail.textContent = `+${targetScore - score}`;

    setTimeout(() => {
        scoreTimerHandler = setInterval(updateScore, 40);
    }, 500)
}

function addDressOfCategory(category) {
    const target = getRandomOfCategory(category);
    targetDresses.push(target);
    return DressRawData.getCase(target.type);
}

function getRandomOfCategory(category) {
    const dresses = DressRawData.clothData.filter(e => e.category == category);
    const dressElement = dresses[Math.floor(Math.random() * dresses.length)];
    return dressElement;
}

function createTask() {

    document.querySelector(".stat-currentLevel").textContent = `${currentLevel+1} / 3`;
    selectedDresses = [];
    
    selectDollById(currentLevel);

    createLevelTask();
    
    shuffleClothes();
    
    currentLevel++;
}

function shuffleClothes() {
    // Перемешиваем вкладки и кнопки с сохранением связи
    const pages = Array.from(document.querySelectorAll(".dress-page"));
    const buttons = Array.from(document.querySelectorAll(".dress-button"));
    
    // Создаем пары [вкладка, кнопка] по data-original-id
    const pairs = [];
    pages.forEach(page => {
        const button = buttons.find(btn => btn.dataset.originalId === page.dataset.originalId);
        if (button) {
            pairs.push({
                page: page,
                button: button,
                sortKey: Math.random()
            });
        }
    });
    
    // Сортируем пары
    pairs.sort((a, b) => a.sortKey - b.sortKey);
    
    // Применяем новый порядок
    pairs.forEach((pair, newIndex) => {
        pair.page.style.order = newIndex;
        pair.button.style.order = newIndex;
    });
    
    // Перемешиваем отдельные элементы
    document.querySelectorAll(".dress").forEach((e) => {
        e.style.order = Math.ceil(Math.random() * 100);
    });

    document.querySelectorAll(".color-circle").forEach((e) => {
        e.style.order = Math.ceil(Math.random() * 100);
    });
}

document.querySelector(".confirm-button").addEventListener("click", checkAnswer)
startGame();
createTask();