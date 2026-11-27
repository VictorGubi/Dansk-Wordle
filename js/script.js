let gameOver = false;
let currentRow = 0;
const row = 6;
const column = 5
let answer;
let wordList = [];
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ";

const submitBtn = document.querySelector("#submit");

function getRandomElement(array) {
    return array[Math.floor(Math.random() * array.length)]
}

fetch("data/words.json")
    .then(response => response.json())
    .then(words => {
        wordList = words;
        answer = getRandomElement(wordList).toLowerCase();
    })
function getTile(row, col) {
    return document.getElementById(`tile-${row}-${col}`);
}

let currentStreak = parseInt(localStorage.getItem("currentStreak")) || 0;
let bestStreak = parseInt(localStorage.getItem("bestStreak")) || 0;

function updateStreaks() {
    document.getElementById("currentStreak").textContent = `${currentStreak}`;
    document.getElementById("bestStreak").textContent = `${bestStreak}`;
}

updateStreaks();

function compareWords(guess, answer) {
    const answerLetters = answer.split("");
    for (let i = 0; i < guess.length; i++) {
        const tile = getTile(currentRow, i)
        if (guess[i] === answer[i]) {
            tile.classList.add("correct");

            updateLetterTracker(guess[i], "correct");

            answerLetters[i] = null;
        }
    }
    for (let i = 0; i < guess.length; i++) {
        const tile = getTile(currentRow, i);
        if (tile.classList.contains("correct")) {
            continue;
        }
        const index = answerLetters.indexOf(guess[i]);

        if (index !== -1) {
            tile.classList.add("present");

            updateLetterTracker(guess[i], "present");

            answerLetters[index] = null;
        }
        else {
            updateLetterTracker(guess[i], "absent");
        }
    }
    for (let i = 0; i < column; i++) {
        getTile(currentRow, i).disabled = true;
    }

    currentRow++;

    const header = document.querySelector("h2")

    if (guess === answer) {
        currentStreak++;
        if (currentStreak > bestStreak) {
            bestStreak = currentStreak;
        }

        localStorage.setItem("currentStreak", currentStreak);
        localStorage.setItem("bestStreak", bestStreak);

        updateStreaks();

        header.textContent = "You guessed the word!"
        gameOver = true;

        document.querySelectorAll(".input").forEach(input => {
            input.disabled = true;

            submitBtn.textContent = "Play Again"
        });
    }
    else if (currentRow < row) {
        for (let x = 0; x < column; x++) {
            const nextTile = getTile(currentRow, x)
            nextTile.disabled = false;
        }
        getTile(currentRow, 0).focus();
    }
    else {
        currentStreak = 0;
        localStorage.setItem("currentStreak", currentStreak);
        updateStreaks();
        header.textContent = `The correct word was: ${answer.toUpperCase()}`;
        gameOver = true;
        submitBtn.textContent = "Play Again"
    }
};

for (let r = 0; r < row; r++) {
    const rowDiv = document.createElement("div");
    rowDiv.classList.add("row");

    for (let c = 0; c < column; c++) {
        const Input = document.createElement("input");
        Input.classList.add("input");
        Input.id = `tile-${r}-${c}`;
        Input.disabled = r !== 0;

        rowDiv.appendChild(Input);
    }
    document.querySelector(".answerContainer").appendChild(rowDiv);
}

document.querySelectorAll(".row").forEach((rowDiv) => {
    const inputs = rowDiv.querySelectorAll("input");

    inputs.forEach((input, index) => {
        input.addEventListener("input", () => {
            const letters = input.value
                .replace(/[^a-zA-ZæøåÆØÅ]/g, "")
                .toUpperCase();
            input.value = letters.slice(0, 1);

            if (letters.length >= 1 && inputs[index + 1]) {
                inputs[index + 1].focus();
            }
        });

        input.addEventListener("keydown", (e) => {
            if (e.key === "Backspace" && input.value === "" && inputs[index - 1]) {
                inputs[index - 1].focus();
            }
        });
    });
});

document.querySelector("#submit").addEventListener("click", () => {
    if (gameOver) {
        location.reload();
        return;
    };

    let guess = "";

    for (let y = 0; y < column; y++) {
        guess += getTile(currentRow, y).value;
    }
    guess = guess.toLowerCase();

    if (guess.length < column) {

        document.querySelector("h2").textContent =
            "Ordet skal være 5 bogstaver";

        return;
    }

    if (!wordList.includes(guess)) {

        const header = document.querySelector("h2");

        header.textContent = `"${guess.toUpperCase()}" er ikke et gyldigt ord.`;

        return;
    }

    document.querySelector("h2").textContent =
        "Gæt det skjulte ord!";

    const result = compareWords(guess, answer);
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        submitBtn.click();
    }
});

function buildLetterTracker() {

    const letterTracker =
        document.getElementById("letterTracker");

    for (const letter of alphabet) {

        const letterBox =
            document.createElement("div");

        letterBox.classList.add("letterBox");

        letterBox.id = `letter-${letter}`;

        letterBox.textContent = letter;

        letterTracker.appendChild(letterBox);
    }
}

function updateLetterTracker(letter, state) {

    const box =
        document.getElementById(`letter-${letter.toUpperCase()}`);

    if (!box) return;

    if (state === "correct") {

        box.classList.remove("present");

        box.classList.add("correct");
    }

    else if (
        state === "present" &&
        !box.classList.contains("correct")
    ) {

        box.classList.add("present");
    }

    else if (
        state === "absent" &&
        !box.classList.contains("correct") &&
        !box.classList.contains("present")
    ) {
        box.classList.add("absent");
    }

}

buildLetterTracker();

document.getElementById("message")