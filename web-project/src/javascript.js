let startTime = Date.now();
let pausedTime = 0;
let intervalID = -1;
let paused = false;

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

function start(){
    if(!paused){
        startTime = Date.now();
    }else{
        //Date.now() - pausedTime is the elapsed pause time.
        console.log(pausedTime - Date.now());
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

function stop(){
    clearInterval(intervalID);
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