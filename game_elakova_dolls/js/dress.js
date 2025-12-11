var currentDoll = document.querySelector(".doll");
var currentColor;
var selectedDresses = [];

function drawDress(dress, ctx, move) {
    const data = dress.getData();

    if (dress.color === undefined) {
        ctx.drawImage(data.image, data.offsetX, data.offsetY + data.height * 0.1, data.width, data.height);
        return;
    }

    // 1) Create offscreen canvas same size as image
    const off = document.createElement('canvas');
    off.width = data.image.width;
    off.height = data.image.height;
    const offCtx = off.getContext('2d');

    // 2) Draw original image on offscreen
    offCtx.clearRect(0, 0, off.width, off.height);
    offCtx.drawImage(data.image, 0, 0);

    // 3) Multiply with a color on OFFSCREEN canvas
    offCtx.globalCompositeOperation = 'multiply';
    offCtx.fillStyle = dress.color; // dress tint
    offCtx.fillRect(0, 0, off.width, off.height);

    // 4) Keep image alpha as mask
    offCtx.globalCompositeOperation = 'destination-in';
    offCtx.drawImage(data.image, 0, 0);

    // 5) Reset to normal (for future ops on offscreen if needed)
    offCtx.globalCompositeOperation = 'source-over';

    // 6) Draw to main context
    ctx.drawImage(off, data.offsetX, data.offsetY + data.height * 0.1, data.width, data.height);

}

function redrawCanvas(ctx) {
    if (ctx.canvas.dataset.id != null) {
        const img = new Image();
        img.src = DressRawData.dollData[ctx.canvas.dataset.id];
        img.onload = () => {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

            ctx.drawImage(img, 0, img.height * 0.1)

            selectedDresses.forEach((e) => {
                drawDress(e, ctx);
            })
        }
    }
    else {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        selectedDresses.forEach((e) => {
            drawDress(e, ctx);
        })
    }

}


function selectColorEvent(e) {
    selectColor(e.currentTarget);
}

function selectColor(e) {
    //Unselect all buttons
    document.querySelectorAll(".color-circle").forEach((k) => {
        k.classList.remove("selected");
    })
    const color = e.style.getPropertyValue("--color");
    document.querySelector(".dress-wrapper").style.setProperty("--color", color);
    currentColor = color;

    //Select correct one
    e.classList.add("selected");
}

function prepareDress(dress, id) {
    const dressElement = document.createElement("div");
    dressElement.className = "dress";
    dressElement.dataset.id = id;
    dressElement.style.maskImage = `url("${dress.src}")`;
    dressElement.style.backgroundImage = `url("${dress.src}"), 
        linear-gradient(var(--color), var(--color))`;

    return dressElement;
}

function buildDresses() {
    Object.entries(DressRawData.clothData.reduce((acc, item) => {
        (acc[item.category] ??= []).push(item);
        return acc;
    }, {})).forEach((group, id) => {
        const category = group[0];
        
        const page = document.createElement("div");
        page.className = "dress-page";
        page.dataset.category = category;
        page.dataset.originalId = id; // Сохраняем оригинальный ID

        //Create dresses of one category
        group[1].forEach((dress) => {
            const elem = prepareDress(dress, dress.id);
            page.append(elem);
        });
        document.querySelector(".dress-wrapper").append(page);

        const button = document.createElement("button");
        button.dataset.originalId = id; // Тот же ID
        button.dataset.category = category;
        button.className = "dress-button";
        
        // Добавляем эмодзи
        const emojiMap = {
            "up": "👕",
            "down": "👖", 
            "hat": "🧢",
            "full": "👗"
        };
        button.textContent = emojiMap[category] || "👕";
        
        button.addEventListener("click", function() {
            // Находим вкладку с таким же originalId
            const targetPage = document.querySelector(`.dress-page[data-original-id="${this.dataset.originalId}"]`);
            if (targetPage) {
                // Определяем текущий order вкладки
                const order = parseInt(targetPage.style.order) || 0;
                document.querySelector(".dress-wrapper").style.setProperty("--translate", `-${order}00%`);
            }
        });
        
        document.querySelector(".dress-buttons").append(button);
    });
}

function switchPage(e) {
    const id = e.currentTarget.dataset.id;

    document.querySelector(".dress-wrapper").style.setProperty("--translate", `-${id}00%`);
}

function addDress(dress) {
    selectedDresses = selectedDresses.filter(x => x.getData().isCompatible(dress.getData()));
    selectedDresses.push(dress);

    redrawCanvas(currentDoll.querySelector("canvas").getContext("2d"));
}

function selectDollById(id) {
    currentDoll = document.querySelector(`.doll:nth-child(${id + 1})`);
    document.querySelector(".doll-container").style.setProperty("--translate", `-${id}00%`);
}

buildDresses();
selectColor(document.querySelector(".color-circle.selected"));

document.querySelectorAll(".doll").forEach((elem) => {
    redrawCanvas(elem.querySelector("canvas").getContext("2d"));
});

document.addEventListener("DOMContentLoaded", () => {

    //Add Event listeners for color-circles
    for (const button of document.querySelectorAll(".color-circle")) {
        button.addEventListener("click", selectColorEvent);
    }
});