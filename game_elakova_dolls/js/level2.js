
var targetDresses;
const defaultTime = 120;

function getDifficulty() {
    return "Нормальная"
}

function createLevelTask() {
    let taskString =  "Оденьте куклу в ";
    targetDresses = [];

    if (Math.random() > 0.5) {
        //Select Full Dress
        taskString += addDressOfCategory("full");
    }
    else
    {
        //Select Two - Part 
        taskString += addDressOfCategory("up") + ", ";
        taskString += addDressOfCategory("down");
    }
    
    if (Math.random() > 0.5) {
        //Select Hat
        taskString += " и " + addDressOfCategory("hat");
    }

    document.querySelector(".task").innerHTML = taskString;
}


function countScore() {
    let correctDress = targetDresses.every((targetDress) => 
        selectedDresses.some(
            (e) => new Dress(e.id).getData().type == targetDress.type
        )
    );
    console.log(isDressed(), correctDress);

    return isDressed() ? (correctDress ? 60 : 10) : 0;
}