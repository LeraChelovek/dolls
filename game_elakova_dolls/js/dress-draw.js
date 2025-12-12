var selectedTrapharet;
var eraserEnabled = false;

const canvasDraw = document.querySelector(".draw-area");
const ctxDraw = canvasDraw.getContext("2d", { willReadFrequently: true });

const canvasTrapharet = document.querySelector(".draw-area-back");
const ctxTrapharet = canvasTrapharet.getContext("2d", { willReadFrequently: true });


var currentBrushSize = 50; // Значение по умолчанию

function onTrapharetSelect(e) {
    document.querySelector(".dress-container").classList.add("draw-mode");
    selectedTrapharet = new Dress(e.currentTarget.dataset.id);

    onSwitchEraser(false);

    //Add trapharet to back of draw-area
    ctxTrapharet.clearRect(0, 0, canvasTrapharet.width, canvasTrapharet.height);
    clearCanvas();
    drawDress(selectedTrapharet, ctxTrapharet);

    updateCounter();
}

function onTrapharetDeselect(e) {
    document.querySelector(".dress-container").classList.remove("draw-mode");
}

function selectDrawColor(e) {
    onSwitchEraser(false);
}

function onSwitchEraser(newState) {
    eraserEnabled = newState;
    if(eraserEnabled)
    {
        document.querySelector(".draw-stroke").classList.remove("selected")
        document.querySelector(".draw-erase").classList.add("selected")
    }
    else
    {
        document.querySelector(".draw-stroke").classList.add("selected")
        document.querySelector(".draw-erase").classList.remove("selected")
    }
}

function drawConfirm() {
    const dataURL = canvasDraw.toDataURL();
    const img = new Image();
    img.src = dataURL;
    img.onload = () => {

        let newClone = selectedTrapharet.cloneNoImage();
        newClone.data.image = img;
        newClone.data.offsetY = -canvasDraw.height * 0.1;
        newClone.data.offsetX = 0;
        newClone.data.width = canvasDraw.width;
        newClone.data.height = canvasDraw.height;
        newClone.quality = countDifferentAlphaPixels();
        addDress(newClone);

        onTrapharetDeselect();

        ctxDraw.clearRect(0, 0, canvasDraw.width, canvasDraw.height);
    };
}

function clearCanvas() {
    ctxDraw.clearRect(0, 0, canvasDraw.width, canvasDraw.height);
    updateCounter();
}

function saveDress() {
    const dataURL = canvasDraw.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataURL;
    a.download = "dress.png";
    a.click();
}


function toggleSizePopup() {
    const popup = document.querySelector(".draw-slider-popup");
    if (popup) {
        const isVisible = popup.style.display === "block";
        popup.style.display = isVisible ? "none" : "block";
    }
}


function updateBrushSize(value) {
    currentBrushSize = parseInt(value);
    console.log("Размер кисти обновлен:", currentBrushSize);
    

    const sizeIndicator = document.querySelector(".draw-slider svg");
    if (sizeIndicator) {
        sizeIndicator.style.transform = `scale(${currentBrushSize / 100})`;
    }
}

function enableDrawing() {
    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;

    ctxDraw.lineJoin = "round";
    ctxDraw.lineCap = "round";

    function getMousePos(evt) {
        const rect = canvasDraw.getBoundingClientRect();
        return {
            x: (evt.clientX - rect.left) / rect.width * canvasDraw.width,
            y: (evt.clientY - rect.top) / rect.height * canvasDraw.height
        };
    }
    
    function DrawTo(pos) {
        if (eraserEnabled) {
            ctxDraw.strokeStyle = "rgba(0,0,0,1)";
            ctxDraw.globalCompositeOperation = 'destination-out';
        } else {
            ctxDraw.strokeStyle = currentColor;
        }

     
        ctxDraw.lineWidth = currentBrushSize;

        ctxDraw.beginPath();
        ctxDraw.moveTo(lastX, lastY);
        ctxDraw.lineTo(pos.x, pos.y);
        ctxDraw.stroke();

        ctxDraw.globalCompositeOperation = 'source-over';
    }

    canvasDraw.addEventListener("mousedown", (e) => {
        isDrawing = true;
        const pos = getMousePos(e);
        lastX = pos.x;
        lastY = pos.y;
        DrawTo(pos);
    });

    canvasDraw.addEventListener("mousemove", (e) => {
        if (!isDrawing) return;

        const pos = getMousePos(e);
        DrawTo(pos);

        lastX = pos.x;
        lastY = pos.y;
    });

    function stopDrawing(e) {
        if (isDrawing)
            DrawTo(getMousePos(e));
        isDrawing = false;
        updateCounter();
    }

    canvasDraw.addEventListener("mouseup", stopDrawing);
    canvasDraw.addEventListener("mouseleave", stopDrawing);
}

function updateCounter() {
    document.querySelector(".draw-result").textContent = `${Math.round(countDifferentAlphaPixels() * 100)}%`
}

function countDifferentAlphaPixels() {
    // Compare only the common area
    const width = canvasDraw.width;
    const height = canvasDraw.height;

    const dataA = ctxTrapharet.getImageData(0, 0, width, height).data;
    const dataB = ctxDraw.getImageData(0, 0, width, height).data;

    let different = 0;
    let totalTrapharet = 0;

    // Each pixel = 4 bytes: [R, G, B, A]
    for (let i = 0; i < dataA.length; i += 4) {
        const alphaA = dataA[i + 3]; // 0–255
        const alphaB = dataB[i + 3];
        if (alphaA > 0) {
            totalTrapharet++;
        }
        if (alphaA !== alphaB) {
            different++;
        }
    }

    return Math.max(0, 1 - (different) / totalTrapharet);
}

// ИНИЦИАЛИЗАЦИЯ РЕГУЛЯТОРА РАЗМЕРА
function initSizePicker() {
    const sizePicker = document.getElementById("size-picker");
    const drawSlider = document.querySelector(".draw-slider");
    
    if (!sizePicker || !drawSlider) {
        console.error("Элементы регулятора размера не найдены");
        return;
    }
    
    console.log("Инициализация регулятора размера...");
    
    // 1. Устанавливаем начальное значение
    sizePicker.value = currentBrushSize;
    
    // 2. Добавляем обработчик изменения
    sizePicker.addEventListener("input", function(e) {
        updateBrushSize(this.value);
    });
    
    // 3. Добавляем обработчик клика на иконку слайдера
    drawSlider.addEventListener("click", function(e) {
        // Не срабатывает при клике на сам попап
        if (!e.target.closest(".draw-slider-popup")) {
            toggleSizePopup();
        }
    });
    
    // 4. Закрываем попап при клике вне его
    document.addEventListener("click", function(e) {
        const popup = document.querySelector(".draw-slider-popup");
        const slider = document.querySelector(".draw-slider");
        
        if (popup && popup.style.display === "block" &&
            !popup.contains(e.target) && 
            !slider.contains(e.target)) {
            popup.style.display = "none";
        }
    });
    
    // 5. Исправляем стили для попапа
    const popup = document.querySelector(".draw-slider-popup");
    if (popup) {
        popup.style.cssText = `
            display: none;
            position: absolute;
            bottom: 100%;
            left: 50%;
            transform: translateX(-50%);
            background: white;
            margin-left: 150px;
            padding: 15px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            min-width: 200px;
            pointer-events: auto;
        `;
        
        // Исправляем стиль самого input range
        sizePicker.style.cssText = `
            width: 100%;
            height: 30px;
            pointer-events: auto;
            opacity: 1;
            cursor: pointer;
        `;
    }
    
    console.log("Регулятор размера инициализирован");
}

// Добавляем обработчики для цветов
for (const button of document.querySelectorAll(".color-circle")) {
    button.addEventListener("click", selectDrawColor);
}

// Добавляем обработчики для кнопок рисования
document.querySelector(".draw-return").addEventListener("click", onTrapharetDeselect);
document.querySelector(".draw-confirm").addEventListener("click", drawConfirm);
document.querySelector(".draw-stroke").addEventListener("click", () => onSwitchEraser(false));
document.querySelector(".draw-erase").addEventListener("click", () => onSwitchEraser(true));
document.querySelector(".draw-clear").addEventListener("click", clearCanvas);
document.querySelector(".draw-save").addEventListener("click", saveDress);

document.addEventListener("DOMContentLoaded", () => {
    // Добавляем обработчики для элементов одежды
    for (const elem of document.querySelectorAll(".dress")) {
        elem.addEventListener("click", onTrapharetSelect);
    }
    
    // Устанавливаем текущий цвет
    currentColor = document.querySelector(".color-circle.selected").style.getPropertyValue("--color");
    
    // Включаем рисование
    enableDrawing();
    
    // Инициализируем регулятор размера
    setTimeout(() => {
        initSizePicker();
    }, 100);
});