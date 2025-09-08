const gridElement = document.getElementById('grid');
let currentSolution = null;
let gameMode = 'solver';
let startTime = null;
let timerInterval = null;
let moveCount = 0;
let hintCount = 3;

// Create floating particles
function createParticles() {
    const particlesContainer = document.querySelector('.floating-particles');
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.width = Math.random() * 10 + 5 + 'px';
        particle.style.height = particle.style.width;
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (Math.random() * 4 + 4) + 's';
        particlesContainer.appendChild(particle);
    }
}

function createGrid() {
    gridElement.innerHTML = '';
    for (let i = 0; i < 81; i++) {
        const input = document.createElement('input');
        input.maxLength = 1;
        input.type = 'text';
        input.id = 'cell-' + i;
        input.addEventListener('input', handleInput);
        gridElement.appendChild(input);
    }
}

function getBoard() {
    let board = [];
    let inputs = gridElement.querySelectorAll('input');
    for (let i = 0; i < 81; i += 9) {
        let row = [];
        for (let j = 0; j < 9; j++) {
            let value = parseInt(inputs[i + j].value, 10);
            row.push(isNaN(value) ? 0 : value);
        }
        board.push(row);
    }
    return board;
}

function setBoard(board) {
    let inputs = gridElement.querySelectorAll('input');
    for (let i = 0; i < 81; i++) {
        let r = Math.floor(i / 9), c = i % 9;
        inputs[i].value = board[r][c] === 0 ? '' : board[r][c];
        inputs[i].classList.remove('invalid');
        inputs[i].disabled = gameMode === 'puzzle' && board[r][c] !== 0;
    }
}

function isValid(board, row, col, num) {
    for (let x = 0; x < 9; x++) {
        if (board[row][x] === num || board[x][col] === num) return false;
    }
    let br = Math.floor(row / 3) * 3, bc = Math.floor(col / 3) * 3;
    for (let r = br; r < br + 3; r++)
        for (let c = bc; c < bc + 3; c++)
            if (board[r][c] === num) return false;
    return true;
}

function handleInput(evt) {
    let val = evt.target.value;
    if (!/^[1-9]?$/.test(val)) {
        evt.target.value = '';
        return;
    }
    
    if (val) {
        moveCount++;
        document.getElementById('movesValue').textContent = moveCount;
        
        if (!startTime && gameMode === 'puzzle') {
            startTimer();
        }
        
        let idx = Array.from(gridElement.children).indexOf(evt.target);
        let row = Math.floor(idx / 9), col = idx % 9, num = parseInt(val, 10);
        let board = getBoard();
        board[row][col] = 0;
        
        if (!isValid(board, row, col, num)) {
            evt.target.classList.add('invalid');
            setTimeout(() => {
                evt.target.classList.remove('invalid');
                evt.target.value = '';
            }, 1000);
            showNotification('❌ Invalid move! Try again', 'error');
        } else {
            evt.target.classList.remove('invalid');
            checkWin();
        }
    }
}

function solveSudoku(board) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                for (let num = 1; num <= 9; num++) {
                    if (isValid(board, row, col, num)) {
                        board[row][col] = num;
                        if (solveSudoku(board)) return true;
                        board[row][col] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

function generateFullSolution() {
    let board = Array.from({length:9}, () => Array(9).fill(0));
    // Add some random numbers to start with for better generation
    for (let i = 0; i < 17; i++) {
        let row = Math.floor(Math.random() * 9);
        let col = Math.floor(Math.random() * 9);
        let num = Math.floor(Math.random() * 9) + 1;
        if (board[row][col] === 0 && isValid(board, row, col, num)) {
            board[row][col] = num;
        }
    }
    solveSudoku(board);
    return board;
}

function generatePuzzle() {
    let board = generateFullSolution();
    let attempts = 45; // Remove about 45 numbers to create puzzle
    while (attempts > 0) {
        let row = Math.floor(Math.random() * 9);
        let col = Math.floor(Math.random() * 9);
        if (board[row][col] !== 0) {
            board[row][col] = 0;
            attempts--;
        }
    }
    return board;
}

function newPuzzle() {
    let puzzle = generatePuzzle();
    currentSolution = JSON.parse(JSON.stringify(puzzle));
    solveSudoku(currentSolution);
    setBoard(puzzle);
    resetStats();
    gameMode = 'puzzle';
    updateModeButtons();
    showNotification('🎯 New puzzle generated!', 'success');
}

function showAnswer() {
    if (currentSolution) {
        setBoard(currentSolution);
        showNotification('🎉 Puzzle solved!', 'success');
        stopTimer();
    } else {
        let board = getBoard();
        if (solveSudoku(board)) {
            setBoard(board);
            showNotification('🎉 Puzzle solved!', 'success');
        } else {
            showNotification('❌ No solution found!', 'error');
        }
    }
}

function clearGrid() {
    let emptyBoard = Array.from({length:9}, () => Array(9).fill(0));
    setBoard(emptyBoard);
    resetStats();
    gameMode = 'solver';
    updateModeButtons();
    showNotification('🔄 Grid cleared!', 'info');
}

function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(updateTimer, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateTimer() {
    if (startTime) {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        document.getElementById('timeValue').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

function resetStats() {
    moveCount = 0;
    hintCount = 3;
    startTime = null;
    stopTimer();
    document.getElementById('timeValue').textContent = '00:00';
    document.getElementById('movesValue').textContent = '0';
    document.getElementById('hintValue').textContent = '3';
}

function updateModeButtons() {
    document.getElementById('solverMode').classList.toggle('active', gameMode === 'solver');
    document.getElementById('puzzleMode').classList.toggle('active', gameMode === 'puzzle');
}

function checkWin() {
    if (gameMode === 'puzzle') {
        const board = getBoard();
        let isFull = true;
        let isValidSolution = true;
        
        // Check if board is full
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    isFull = false;
                    break;
                }
            }
            if (!isFull) break;
        }
        
        // Check if solution is valid
        if (isFull) {
            for (let row = 0; row < 9; row++) {
                for (let col = 0; col < 9; col++) {
                    let num = board[row][col];
                    board[row][col] = 0; // Temporarily remove to check validity
                    if (!isValid(board, row, col, num)) {
                        isValidSolution = false;
                        board[row][col] = num; // Restore
                        break;
                    }
                    board[row][col] = num; // Restore
                }
                if (!isValidSolution) break;
            }
        }
        
        if (isFull && isValidSolution) {
            stopTimer();
            showSuccessAnimation();
        }
    }
}

function showSuccessAnimation() {
    const successEl = document.createElement('div');
    successEl.className = 'success-animation';
    successEl.innerHTML = '🎉 PUZZLE COMPLETED! 🎉<br><small>Amazing work!</small>';
    document.body.appendChild(successEl);
    
    setTimeout(() => {
        if (document.body.contains(successEl)) {
            document.body.removeChild(successEl);
        }
    }, 3000);
}

function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        color: white;
        font-weight: 600;
        z-index: 1000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 300px;
    `;
    
    // Set background based on type
    switch(type) {
        case 'success':
            notification.style.background = 'linear-gradient(45deg, #4ecdc4, #44a08d)';
            break;
        case 'error':
            notification.style.background = 'linear-gradient(45deg, #ff6b6b, #ee5a24)';
            break;
        default:
            notification.style.background = 'linear-gradient(45deg, #667eea, #764ba2)';
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Slide in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Slide out and remove
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Event Listeners
document.getElementById('newPuzzleBtn').onclick = newPuzzle;
document.getElementById('solveBtn').onclick = showAnswer;
document.getElementById('resetBtn').onclick = clearGrid;

document.getElementById('solverMode').onclick = () => {
    gameMode = 'solver';
    updateModeButtons();
    clearGrid();
};

document.getElementById('puzzleMode').onclick = () => {
    gameMode = 'puzzle';
    updateModeButtons();
    newPuzzle();
};

// Initialize
createGrid();
createParticles();
clearGrid();