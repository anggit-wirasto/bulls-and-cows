document.addEventListener('DOMContentLoaded', () => {
    
    // --- VARIABLES ---
    let secretCode = generateSecretCode();
    let attempts = 0;
    let isGameOver = false;

    // --- DOM ELEMENTS ---
    const form = document.getElementById('game-form');
    const input = document.getElementById('user-input');
    const msgBox = document.getElementById('msg-box');
    const historyList = document.getElementById('history-list');
    const giveUpBtn = document.getElementById('btn-giveup');
    const scratchBtns = document.querySelectorAll('.btn-scratch');

    console.log("Secret Code (Debug):", secretCode); 

    // --- EVENT LISTENERS ---
    
    // 1. Handle Form Submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (isGameOver) return;

        const guess = input.value;
        const validation = validateInput(guess);

        if (!validation.isValid) {
            showAlert(validation.msg, 'danger');
            return;
        }

        // Process Valid Guess
        attempts++;
        const result = checkBullsAndCows(secretCode, guess);
        
        // Update UI
        addHistoryRow(attempts, guess, result.bulls, result.cows);
        input.value = '';
        input.focus();

        // Win Condition
        if (result.bulls === 4) {
            gameWin();
        } else {
            showAlert(`Try ${attempts}: ${result.bulls} Bulls, ${result.cows} Cows`, 'info');
        }
    });

    // 2. Handle Give Up / Restart
    giveUpBtn.addEventListener('click', () => {
        if (!isGameOver) {
            showAlert(`Game Over! Code was: ${secretCode}`, 'warning');
            disableGame();
        } else {
            location.reload();
        }
    });

    // 3. Scratchpad Logic (Toggle Colors)
    scratchBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Cycle: Gray -> Green -> Red -> Gray
            if (btn.classList.contains('btn-outline-secondary')) {
                btn.classList.replace('btn-outline-secondary', 'btn-success');
            } else if (btn.classList.contains('btn-success')) {
                btn.classList.replace('btn-success', 'btn-danger');
            } else {
                btn.classList.remove('btn-danger');
                btn.classList.add('btn-outline-secondary');
            }
        });
    });

    // --- FUNCTIONS ---

    function generateSecretCode() {
        const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        // Fisher-Yates Shuffle
        for (let i = digits.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [digits[i], digits[j]] = [digits[j], digits[i]];
        }
        return digits.slice(0, 4).join('');
    }

    function validateInput(str) {
        if (str.length !== 4) return { isValid: false, msg: "Must be 4 digits" };
        if (!/^\d+$/.test(str)) return { isValid: false, msg: "Numbers only" };
        if (new Set(str).size !== 4) return { isValid: false, msg: "Unique digits only" };
        return { isValid: true, msg: "" };
    }

    function checkBullsAndCows(secret, guess) {
        let bulls = 0;
        let cows = 0;

        for (let i = 0; i < 4; i++) {
            if (guess[i] === secret[i]) {
                bulls++;
            } else if (secret.includes(guess[i])) {
                cows++;
            }
        }
        return { bulls, cows };
    }

    function addHistoryRow(attempt, guess, bulls, cows) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${attempt}</td>
            <td>${guess}</td>
            <td class="text-success fw-bold">${bulls}</td>
            <td class="text-warning fw-bold">${cows}</td>
        `;
        historyList.prepend(row);
    }

    function showAlert(msg, type) {
        msgBox.className = `alert alert-${type} text-center`;
        msgBox.textContent = msg;
    }

    function gameWin() {
        isGameOver = true;
        showAlert(`You Won! Code: ${secretCode}`, 'success');
        giveUpBtn.textContent = "Play Again";
        giveUpBtn.classList.replace('btn-outline-danger', 'btn-success');
    }

    function disableGame() {
        isGameOver = true;
        input.disabled = true;
        giveUpBtn.textContent = "Play Again";
    }
});