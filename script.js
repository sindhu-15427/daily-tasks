const searchInput = document.getElementById("searchInput");
const wordList = document.getElementById("wordList");
const typingArea = document.getElementById("typingArea");
const timeEl = document.getElementById("time");
const wpmEl = document.getElementById("wpm");
const startBtn = document.getElementById("startBtn");
const endBtn = document.getElementById("endBtn");
const resultDiv = document.getElementById("result");

let timer;
let totalTime = 60;
let timeLeft = totalTime;
let typedChars = 0;
let testRunning = false;


function debounce(fn, delay) {
    let t;
    return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => fn(...args), delay);
    };
}


async function fetchWords(query) {
    if (!query) return;
    const res = await fetch(`https://api.datamuse.com/words?sp=${query}*`);
    const data = await res.json();
    renderWords(data);
}

const debouncedSearch = debounce(fetchWords, 500);

searchInput.addEventListener("input", e => {
    debouncedSearch(e.target.value);
});


function renderWords(words) {
    wordList.innerHTML = "";
    words.slice(0, 8).forEach((w, i) => {
        const span = document.createElement("span");
        span.className = "word";
        if (i === 0) span.classList.add("active");
        span.textContent = w.word;
        wordList.appendChild(span);
    });
}


typingArea.addEventListener("input", () => {
    if (!testRunning) return;
    typedChars++;

    const active = document.querySelector(".word.active");
    if (!active) return;

    if (typingArea.value.trim() === active.textContent) {
        active.classList.remove("active");
        active.nextElementSibling?.classList.add("active");
        typingArea.value = "";
    }
});


function startTest() {
    if (testRunning) return;

    testRunning = true;
    typedChars = 0;
    timeLeft = totalTime;

    timeEl.textContent = timeLeft;
    wpmEl.textContent = 0;
    typingArea.value = "";
    typingArea.disabled = false;
    typingArea.focus();

    resultDiv.classList.add("hidden");
    startBtn.disabled = true;
    endBtn.disabled = false;

    timer = setInterval(() => {
        timeLeft--;
        timeEl.textContent = timeLeft;

        const elapsed = totalTime - timeLeft;
        const wpm = Math.round((typedChars / 5) / (elapsed / 60 || 1));
        wpmEl.textContent = wpm;

        if (timeLeft === 0) endTest();
    }, 1000);
}


function endTest() {
    clearInterval(timer);
    testRunning = false;

    typingArea.disabled = true;
    startBtn.disabled = false;
    endBtn.disabled = true;

    const timeTaken = totalTime - timeLeft;
    const finalWPM = Math.round((typedChars / 5) / (timeTaken / 60 || 1));

    resultDiv.innerHTML = `
        <h3> Test Completed</h3>
        <p>Time Taken: ${timeTaken}s</p>
        <p> Characters Typed: ${typedChars}</p>
        <p> Final WPM: <b>${finalWPM}</b></p>
    `;
    resultDiv.classList.remove("hidden");
}

startBtn.addEventListener("click", startTest);
endBtn.addEventListener("click", endTest);
