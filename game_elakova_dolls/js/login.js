function selectButton(e) {
    document.getElementById("startGame").disabled = false;

    //Unselect all buttons
    document.querySelectorAll(".level-button").forEach((k) => {
        k.classList.remove("selected");
    })

    //Select correct one
    e.currentTarget.classList.add("selected");
}

function startGame() {
    //Save username
    const username = document.getElementById("playerName").value;
    localStorage.setItem(userKey, username);

    //Open game
    const level = document.querySelector(".level-button.selected").dataset.level;
    window.location.assign(`level${level}.html`);
}

function checkUnlocked() {
    setButton(2, "Лёгкая");
    setButton(3, "Нормальная");
}

function setButton(id, difficulty) {
    const username = document.getElementById("playerName").value;
    
    const button = document.getElementById(`level-button-${id}`);
    const finished = Record.isDifficultyFinished(username, difficulty);
    
    button.disabled = !finished;
    if (!finished)
        button.classList.remove("selected");
}

//Add Event listeners for level-buttons
for (const button of document.querySelectorAll(".level-button")) {
    button.addEventListener("click", selectButton);
}

document.getElementById("startGame").addEventListener("click", startGame)
document.getElementById("playerName").addEventListener("input", checkUnlocked)

class FlowerAnimation {
    constructor() {
        console.log('Создаём анимацию РОЗОВЫХ цветов...');
        this.canvas = document.getElementById('flowerCanvas');
        
        if (!this.canvas) {
            console.error('❌ Canvas элемент не найден!');
            return;
        }
        
        console.log('✅ Canvas найден');
        this.ctx = this.canvas.getContext('2d');
        this.flowers = [];
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.colors = [
            '#FF69B4', '#FF1493', '#FF6EB4', 
            '#FFB6C1', '#FFC0CB', '#DB7093', 
            '#FF6BCB', '#FF91A4'
        ];
        
        this.init();
    }
    
    init() {
        console.log('🔄 Инициализация анимации с КРУПНЫМИ цветами...');
        
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
            
            if (Math.random() > 0.9) {
                this.createFlower(this.mouseX, this.mouseY);
            }
        });
        
        this.createInitialFlowers();
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createInitialFlowers() {
        for (let i = 0; i < 15; i++) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            this.createFlower(x, y);
        }
    }
    
    createFlower(x, y) {
        const flower = {
            x, y,
            size: Math.random() * 9 + 13,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            speedX: (Math.random() - 0.5) * 0.2,
            speedY: (Math.random() - 0.5) * 0.2,
            opacity: Math.random() * 0.8 + 0.2,
            life: 1,
            decay: 0.002
        };
        
        this.flowers.push(flower);
        
        if (this.flowers.length > 70) {
            this.flowers.shift();
        }
    }
    
    drawFlower(flower) {
        this.ctx.save();
        this.ctx.translate(flower.x, flower.y);
        this.ctx.globalAlpha = flower.opacity * flower.life;
        
        const numPetals = Math.floor(Math.random() * 6) + 5;
        
        for (let i = 0; i < numPetals; i++) {
            const angle = (i * 2 * Math.PI) / numPetals;
            const petalDistance = flower.size * 0.8;
            
            this.ctx.save();
            this.ctx.rotate(angle);
            this.ctx.translate(petalDistance, 0);
            
            this.ctx.beginPath();
            this.ctx.ellipse(0, 0, 
                flower.size * 0.6,
                flower.size * 0.4,
                0, 0, Math.PI * 2);
            this.ctx.fillStyle = flower.color;
            this.ctx.fill();
            
            this.ctx.restore();
        }
        
        this.ctx.beginPath();
        this.ctx.arc(0, 0, flower.size * 0.4, 0, Math.PI * 2);
        this.ctx.fillStyle = '#FFD700';
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(0, 0, flower.size * 0.4, 0, Math.PI * 2);
        this.ctx.strokeStyle = '#FFA500';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        
        this.ctx.restore();
    }
    
    updateFlowers() {
        for (let i = this.flowers.length - 1; i >= 0; i--) {
            const flower = this.flowers[i];
            
            flower.x += flower.speedX;
            flower.y += flower.speedY;
            
            flower.x += Math.sin(Date.now() * 0.0001 + i) * 0.01;
            flower.y += Math.cos(Date.now() * 0.0001 + i) * 0.01;
            
            flower.life -= flower.decay;
            
            if (flower.life <= 0) {
                this.flowers.splice(i, 1);
            }
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.updateFlowers();
        this.flowers.forEach(flower => this.drawFlower(flower));
        
        requestAnimationFrame(() => this.animate());
    }
}

const flowers = new FlowerAnimation();