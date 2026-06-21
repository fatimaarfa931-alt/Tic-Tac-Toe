document.addEventListener('DOMContentLoaded', () => {
    const cells = document.querySelectorAll('.cell');
    const statusDisplay = document.getElementById('status-display');
    const modeSelector = document.getElementById('game-mode');
    const resetBtn = document.getElementById('reset-btn');
    
    const scoreXDisplay = document.getElementById('score-x');
    const scoreODisplay = document.getElementById('score-o');
    const scoreDrawDisplay = document.getElementById('score-draw');

    let board = ["", "", "", "", "", "", "", "", ""];
    let currentPlayer = "X";
    let gameActive = true;
    let scores = { X: 0, O: 0, Draw: 0 };

    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    function handleCellPlayed(clickedCell, clickedCellIndex) {
        board[clickedCellIndex] = currentPlayer;
        clickedCell.innerText = currentPlayer;
        clickedCell.classList.add(currentPlayer.toLowerCase());
    }

    function handlePlayerChange() {
        currentPlayer = currentPlayer === "X" ? "O" : "X";
        updateStatusDisplay(`Turn: ${currentPlayer}`, `turn-${currentPlayer.toLowerCase()}`);
    }

    function updateStatusDisplay(message, className) {
        statusDisplay.innerText = message;
        statusDisplay.className = `status-display ${className}`;
    }

    function checkWin(currentBoard) {
        let roundWon = false;
        let winner = null;
        for (let i = 0; i < winningConditions.length; i++) {
            const winCondition = winningConditions[i];
            let a = currentBoard[winCondition[0]];
            let b = currentBoard[winCondition[1]];
            let c = currentBoard[winCondition[2]];
            
            if (a === '' || b === '' || c === '') {
                continue;
            }
            if (a === b && b === c) {
                roundWon = true;
                winner = a;
                break;
            }
        }
        
        if (roundWon) {
            return winner;
        }
        
        let roundDraw = !currentBoard.includes("");
        if (roundDraw) {
            return "Tie";
        }
        return null;
    }

    function handleResultValidation() {
        const result = checkWin(board);
        if (result === "X" || result === "O") {
            updateStatusDisplay(`Player ${result} Wins!`, 'win');
            scores[result]++;
            updateScoreboard();
            gameActive = false;
            return true;
        } else if (result === "Tie") {
            updateStatusDisplay('Game Ended in a Draw!', 'turn-x');
            scores.Draw++;
            updateScoreboard();
            gameActive = false;
            return true;
        }
        return false;
    }

    function updateScoreboard() {
        scoreXDisplay.innerText = scores.X;
        scoreODisplay.innerText = scores.O;
        scoreDrawDisplay.innerText = scores.Draw;
    }

    function makeAIMove() {
        if (!gameActive) return;
        
        // Indicate AI is thinking
        updateStatusDisplay('AI is thinking...', 'turn-o');
        
        fetch('/api/move', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ board: board, player: currentPlayer })
        })
        .then(response => response.json())
        .then(data => {
            if (data.move !== -1) {
                const cell = document.querySelector(`[data-index="${data.move}"]`);
                handleCellPlayed(cell, data.move);
                let gameEnded = handleResultValidation();
                if (!gameEnded) {
                    handlePlayerChange();
                }
            }
        })
        .catch(error => {
            console.error('Error:', error);
            updateStatusDisplay('Error communicating with AI', 'turn-x');
        });
    }

    function handleCellClick(clickedCellEvent) {
        const clickedCell = clickedCellEvent.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

        if (board[clickedCellIndex] !== "" || !gameActive) {
            return;
        }

        const mode = modeSelector.value;

        // Player move
        handleCellPlayed(clickedCell, clickedCellIndex);
        let gameEnded = handleResultValidation();

        if (!gameEnded) {
            handlePlayerChange();
            
            // If AI mode and it's O's turn
            if (mode === 'pvai' && currentPlayer === "O") {
                makeAIMove();
            }
        }
    }

    function handleRestartGame() {
        gameActive = true;
        currentPlayer = "X";
        board = ["", "", "", "", "", "", "", "", ""];
        updateStatusDisplay(`Your Turn (X)`, 'turn-x');
        document.querySelectorAll('.cell').forEach(cell => {
            cell.innerText = "";
            cell.className = "cell";
        });
        
        // If it was AI's turn somehow on reset, switch back to Player X.
        // The above ensures it starts with X.
    }

    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    resetBtn.addEventListener('click', handleRestartGame);
    modeSelector.addEventListener('change', handleRestartGame);
});
