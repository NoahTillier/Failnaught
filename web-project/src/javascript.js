let startTime = Date.now();
let disp = "00:00:00";
let intervalID = -1;

const display = document.querySelector("#time-text");

const startButton = document.querySelector(".start");
startButton.addEventListener("click", () => {
    start();
});

const stopButton = document.querySelector(".stop");
stopButton.addEventListener("click", () => {
    stop();
});

function start(){
    startTime = Date.now();
    intervalID = setInterval(() => {
        time = Date.now() - startTime;
        str = timeToString(time);
        display.textContent = str;
    }, 10);
}

function pause(){

}

function stop(){
    clearInterval(intervalID);
    intervalID = -1;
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
    disp = String(hours) + ":" + String(minutes) + ":" + String(seconds);
    return disp;
}