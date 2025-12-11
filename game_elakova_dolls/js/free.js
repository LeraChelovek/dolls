// free.js - полная версия как в game.js
var currentDollNum = 0;

// Функции для кнопок
function dollSave() {
    const canvas = currentDoll.querySelector("canvas");
    const dataURL = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataURL;
    a.download = "doll.png";
    a.click();
}

function dollErase() {
    selectedDresses = [];
    redrawCanvas(currentDoll.querySelector("canvas").getContext("2d"));
}

function switchDoll() {
    currentDollNum = (currentDollNum + 1) % 3;
    selectDollById(currentDollNum);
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


function buildDressesForFreeMode() {
    console.log("Создание одежды для свободного режима");
    
    // Очищаем контейнеры
    const dressWrapper = document.querySelector(".dress-wrapper");
    const dressButtons = document.querySelector(".dress-buttons");
    
    if (!dressWrapper || !dressButtons) {
        console.error("Не найдены контейнеры для одежды!");
        return;
    }
    
    dressWrapper.innerHTML = '';
    dressButtons.innerHTML = '';
    
    // Группируем одежду по категориям как в dress.js
    const groupedData = DressRawData.clothData.reduce((acc, item) => {
        (acc[item.category] ??= []).push(item);
        return acc;
    }, {});
    
    // Создаем вкладки и кнопки для каждой категории
    Object.entries(groupedData).forEach((group, id) => {
        const category = group[0];
        
        // 1. Создаем страницу (вкладку) с одеждой
        const page = document.createElement("div");
        page.className = "dress-page";
        page.dataset.category = category;
        page.dataset.originalId = id;

        // Создаем одежду для этой категории
        group[1].forEach((dress) => {
            const elem = prepareDress(dress, dress.id);
            elem.classList.add('dress');
            elem.dataset.id = dress.id;
            elem.draggable = true;
            
            // Добавляем обработчики
            elem.addEventListener('dragstart', dragStart);
            elem.addEventListener('drag', drag);
            elem.addEventListener('dragend', dragEnd);
            elem.addEventListener('click', onTrapharetSelect);
            
            page.appendChild(elem);
        });
        
        dressWrapper.appendChild(page);
        
        // 2. Создаем кнопку для переключения вкладки
        const button = document.createElement("button");
        button.dataset.originalId = id;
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
                // Определяем current order вкладки
                const order = parseInt(targetPage.style.order) || 0;
                document.querySelector(".dress-wrapper").style.setProperty("--translate", `-${order}00%`);
            }
        });
        
        dressButtons.appendChild(button);
    });
    
    console.log(`Создано ${Object.keys(groupedData).length} вкладок с одеждой`);
}

// Функция для показа первой вкладки
function showFirstTab() {
    const firstPage = document.querySelector(".dress-page");
    if (firstPage) {
        const order = parseInt(firstPage.style.order) || 0;
        document.querySelector(".dress-wrapper").style.setProperty("--translate", `-${order}00%`);
    }
}


function initFreeMode() {
    console.log("Инициализация свободного режима (полная версия)");
    
    // Даем время на загрузку всех скриптов
    setTimeout(() => {
        // 1. Создаем одежду с вкладками (как в игровых уровнях)
        buildDressesForFreeMode();
        
        // 2. Перемешиваем одежду
        setTimeout(() => {
            shuffleClothes();
            showFirstTab();
        }, 200);
        
        // 3. Выбираем первую куклу
        selectDollById(0);
        
        // 4. Настраиваем обработчики для кукол
        document.querySelectorAll(".doll").forEach((elem) => {
            elem.addEventListener("drop", drop);
            elem.addEventListener("dragover", dragover);
        });
        
        // 5. Назначаем обработчики кнопок управления
        document.getElementById("doll-save").addEventListener("click", dollSave);
        document.getElementById("doll-erase").addEventListener("click", dollErase);
        document.getElementById("doll-switch").addEventListener("click", switchDoll);
        
        // 6. Инициализируем цвета
        if (document.querySelector(".color-circle.selected")) {
            selectColor(document.querySelector(".color-circle.selected"));
        }
        
        // 7. Добавляем обработчики для цветов
        document.querySelectorAll(".color-circle").forEach((button) => {
            button.addEventListener("click", selectColorEvent);
        });
        
        console.log("Свободный режим инициализирован (полная версия)");
    }, 300);
}

// Запускаем при загрузке страницы
document.addEventListener("DOMContentLoaded", initFreeMode);