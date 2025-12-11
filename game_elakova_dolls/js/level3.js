
var targetDresses;
const defaultTime = 200;
var currentColor = "#FFF";

function getDifficulty() {
    return "Тяжёлая"
}

function createLevelTask() {
    let taskString = "Нарисуй ";
    targetDresses = [];

    if (Math.random() > 0.5) {
        //Select Full Dress
        taskString += addDressOfCategory("full");
    }
    else {
        //Select Two - Part 
        taskString += addDressOfCategory("up") + ", ";
        taskString += addDressOfCategory("down");
    }

    if (Math.random() > 0.5) {
        //Select Hat
        taskString += " и " + addDressOfCategory("hat");
    }

    document.querySelector(".task").innerHTML = taskString + ` и надень ${targetDresses.length == 1 ? "его(её)" : "их"} на куклу`;
}


function countScore() {

    let correctDress = targetDresses.every((targetDress) =>
        selectedDresses.some(
            (e) => new Dress(e.id).getData().type == targetDress.type
        )
    );

    const qualityList = selectedDresses.map(
        (e) => e.quality
    )
    const quality = qualityList.reduce((sum, x) => sum + x, 0) / qualityList.length;

    let qualityScore = Math.round(quality * 50);

    return isDressed() ? (correctDress ? 50 + qualityScore : 30) : 0;
}