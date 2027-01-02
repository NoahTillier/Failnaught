let startTime = Date.now();
let pausedTime = 0;
let totalTimePause = 0;
let intervalID = -1;
let paused = false;
let selections = {};

const display = document.querySelector("#time-text");

const startButton = document.querySelector(".start");
startButton.addEventListener("click", () => {
    if(intervalID < 0){
        startButton.classList.toggle("start");
        startButton.classList.toggle("pause");
        startButton.textContent = "pause";
        start();
    }
    else{
        startButton.classList.toggle("pause");
        startButton.classList.toggle("start");
        startButton.textContent = "start";
        pause();
    }
});

const stopButton = document.querySelector(".stop");
stopButton.addEventListener("click", () => {
    stop();
});

const getStartEnergy = document.querySelector("#getStartEnergy");
const getEndEnergy = document.querySelector("#getEndEnergy");

getStartEnergy.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        submitStartEnergy.click();
    }
})

getEndEnergy.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        submitStartEnergy.click();
    }
})

document.querySelectorAll(".number-wheel").forEach(wheel => {
    wheel.addEventListener("scroll", () => {
        const numbers = [...wheel.children];

        const wheelRect = wheel.getBoundingClientRect();
        const center = wheelRect.left + wheelRect.width / 2;

        let closest = numbers[0];
        let minDistance = Infinity;

        numbers.forEach(number => {
            const numberRect = number.getBoundingClientRect();
            const numberCenter = numberRect.left + numberRect.width / 2;
            const distance = Math.abs(center - numberCenter);

            if (distance < minDistance) {
                minDistance = distance;
                closest = number;
            }
        });

        numbers.forEach(number => {
            number.classList.toggle("active", number === closest);
        })
    
        selections[wheel.id] = closest.textContent;
    });

    dragging = false;

    wheel.addEventListener("pointerdown", (e) => {
        dragging = true;
        startX = e.clientX;
        startScroll = wheel.scrollLeft;

        wheel.setPointerCapture(e.pointerId);
    });

    wheel.addEventListener("pointermove", (e) => {
        if (!dragging) return;

        const distance = e.clientX - startX;
        wheel.scrollLeft = startScroll - distance;
    });

    wheel.addEventListener("pointerup", () => {
        dragging = false;
    });

    wheel.addEventListener("pointercancel", () => {
        dragging = false;
    });

    wheel.addEventListener("keydown", (e) => {
        const key = e.key.toLowerCase();
        if (!["arrowleft", "arrowright", "a", "d"].includes(key)) return;

        e.preventDefault();
 
        const numbers = [...wheel.children];
        const current = numbers.findIndex(
            number => number.textContent === selections[wheel.id]
        );
 
        const direction = ["arrowright", "d"].includes(key) ? 1 : -1;
        const next = Math.max(0, Math.min(numbers.length-1, current + direction));
 
        numbers[next].scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center"
        });
 
        selections[wheel.id] = numbers[next].textContent;
    });
})

const startWheel = document.querySelector("#startWheel");
const endWheel = document.querySelector("#endWheel");
const focusWheel = document.querySelector("#focusWheel");

function getStartEnergyFunction(){
    return new Promise((resolve) => {
        getStartEnergy.showModal();
        startWheel.focus();

        const submitStartEnergy = document.querySelector("#getStartEnergy > div.column-container > button");
        submitStartEnergy.addEventListener("click", ()=>{
            getStartEnergy.close();
            resolve(selections["startWheel"]);
        }, { once : true });
    })
}

function getEndEnergyFunction(){
    return new Promise((resolve) => {
        getEndEnergy.showModal();
        endWheel.focus();

        const submitEndEnergy = document.querySelector("#getEndEnergy > div.column-container > button");
        submitEndEnergy.addEventListener("click", ()=> {
            getEndEnergy.close();
            resolve([selections["endWheel"], selections["focusWheel"]]);
        }, { once : true});
    })
}

async function start(){
    if(!paused){
        //creates a pop-up to enter startEnergy
        const input = await getStartEnergyFunction();
        console.log(input);
        startTime = Date.now();
        const response = await fetch("http://127.0.0.1:8000/start/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                startTime: startTime,
                startEnergy: input,
                topic: "X"
            })
        });
        const data = await response.json();
        console.log(data.id);
    }else{
        //Date.now() - pausedTime is the elapsed pause time.
        console.log(pausedTime - Date.now());
        totalTimePause += Date.now() - pausedTime;
        //we need to add the elapsed pause time (increase startTime).
        startTime = startTime - pausedTime + Date.now();
        paused = false;
    }
    
    intervalID = setInterval(() => {
        time = Date.now() - startTime;
        str = timeToString(time);
        display.textContent = str;
    }, 10);
}

function pause(){
    clearInterval(intervalID);
    pausedTime = Date.now();
    paused = true;
    intervalID = -1;
}

async function stop(){
    clearInterval(intervalID);
    endTime = Date.now();
    const input = await getEndEnergyFunction();
    //used to ensure users who end their session after pausing 
    //preserve the correct time paused
    if(paused){
        totalTimePause += endTime - pausedTime; 
    }
    const response = await fetch("http://127.0.0.1:8000/stop/", {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                endTime : endTime,
                endEnergy : input[0],
                focusDepth : input[1],
                pauseTime : totalTimePause
            })
        });
    const data = await response.json();
    console.log(data.id);
    intervalID = -1;
    display.textContent = "00:00:00";
    if(!paused){
        startButton.classList.toggle("pause");
        startButton.classList.toggle("start");
        startButton.textContent = "start";
    }
    paused = false;
}

function timeToString(time){
    /*Time is stored as an int in milliseconds*/
    let hours = Math.trunc(time / (3600000));
    let minutes = Math.trunc(time / (60000)) - (hours * 60);
    let seconds = Math.trunc(time / 1000) - (hours * 3600) - (minutes * 60);
    if(hours < 10){
        hours = "0" + String(hours);
    }
    if(minutes < 10){
        minutes = "0" + String(minutes);
    }
    if(seconds < 10){
        seconds = "0" + String(seconds);
    }
    let disp = String(hours) + ":" + String(minutes) + ":" + String(seconds);
    return disp;
}