const boardElement = document.getElementById("chessboard");
const turnText = document.getElementById("turn");

let currentTurn = "white";
let selectedSquare = null;

const initialBoard = [
    ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"],
    ["♟", "♟", "♟", "♟", "♟", "♟", "♟", "♟"],
    ["", "", "", "", "", "", ""],
    ["", "", "", "", "", "", ""],
    ["", "", "", "", "", "", ""],
    ["", "", "", "", "", "", ""],
    ["♙", "♙", "♙", "♙", "♙", "♙", "♙", "♙"],
    ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"]
];

let chessBoard = JSON.parse(JSON.stringify(initialBoard));

const whitePieces = ["♙", "♖", "♘", "♗", "♕", "♔"];
const blackPieces = ["♟", "♜", "♞", "♝", "♛", "♚"];

// ===============================
// DRAW BOARD
// ===============================

function drawBoard() {

    boardElement.innerHTML = "";

    for (let row = 0; row < 8; row++) {

        for (let col = 0; col < 8; col++) {

            const square = document.createElement("div");

            square.classList.add("square");

            if ((row + col) % 2 === 0) {
                square.classList.add("light");
            } else {
                square.classList.add("dark");
            }

            square.dataset.row = row;
            square.dataset.col = col;

            square.textContent = chessBoard[row][col];

            square.addEventListener("click", function () {
                handleSquareClick(row, col);
            });

            boardElement.appendChild(square);
        }
    }

    updateTurnText();
}


// ===============================
// CLICK SQUARE
// ===============================

function handleSquareClick(row, col) {

    const clickedPiece = chessBoard[row][col];

    // No piece selected
    if (selectedSquare === null) {

        if (clickedPiece === "") {
            return;
        }

        if (!isCorrectTurn(clickedPiece)) {

            turnText.textContent =
                "Wrong piece! " +
                capitalize(currentTurn) +
                " must move.";

            return;
        }

        selectedSquare = {
            row: row,
            col: col
        };

        highlightSelected(row, col);
        showPossibleMoves(row, col);

        return;
    }


    // A piece is already selected
    const oldRow = selectedSquare.row;
    const oldCol = selectedSquare.col;

    const movingPiece = chessBoard[oldRow][oldCol];


    // Click the same square
    if (oldRow === row && oldCol === col) {

        selectedSquare = null;
        drawBoard();

        return;
    }


    // Click another piece of same color
    if (
        clickedPiece !== "" &&
        isSameColor(movingPiece, clickedPiece)
    ) {

        selectedSquare = {
            row: row,
            col: col
        };

        drawBoard();

        highlightSelected(row, col);
        showPossibleMoves(row, col);

        return;
    }


    // Check if move is legal
    if (isLegalMove(oldRow, oldCol, row, col)) {

        // Capture or normal move
        chessBoard[row][col] = movingPiece;
        chessBoard[oldRow][oldCol] = "";

        // Pawn promotion
        promotePawn(row, col);

        selectedSquare = null;

        switchTurn();

        drawBoard();

    } else {

        turnText.textContent = "❌ Invalid move!";
    }
}


// ===============================
// TURN
// ===============================

function isCorrectTurn(piece) {

    if (currentTurn === "white") {
        return whitePieces.includes(piece);
    }

    return blackPieces.includes(piece);
}


function switchTurn() {

    if (currentTurn === "white") {
        currentTurn = "black";
    } else {
        currentTurn = "white";
    }
}


function updateTurnText() {

    turnText.textContent =
        capitalize(currentTurn) + "'s Turn";
}


function capitalize(text) {

    return text.charAt(0).toUpperCase() + text.slice(1);
}


// ===============================
// COLOR
// ===============================

function isSameColor(piece1, piece2) {

    const piece1White = whitePieces.includes(piece1);
    const piece2White = whitePieces.includes(piece2);

    const piece1Black = blackPieces.includes(piece1);
    const piece2Black = blackPieces.includes(piece2);

    return (
        (piece1White && piece2White) ||
        (piece1Black && piece2Black)
    );
}


// ===============================
// LEGAL MOVE
// ===============================

function isLegalMove(fromRow, fromCol, toRow, toCol) {

    const piece = chessBoard[fromRow][fromCol];

    if (piece === "") {
        return false;
    }

    const target = chessBoard[toRow][toCol];

    // Cannot capture your own piece
    if (target !== "" && isSameColor(piece, target)) {
        return false;
    }

    const rowDifference = toRow - fromRow;
    const colDifference = toCol - fromCol;

    const absRow = Math.abs(rowDifference);
    const absCol = Math.abs(colDifference);


    // ===========================
    // PAWN
    // ===========================

    if (piece === "♙") {

        // White moves UP
        if (colDifference === 0 && rowDifference === -1 && target === "") {
            return true;
        }

        // White first double move
        if (
            colDifference === 0 &&
            fromRow === 6 &&
            rowDifference === -2 &&
            target === "" &&
            chessBoard[5][fromCol] === ""
        ) {
            return true;
        }

        // White capture
        if (
            absCol === 1 &&
            rowDifference === -1 &&
            target !== "" &&
            blackPieces.includes(target)
        ) {
            return true;
        }

        return false;
    }


    if (piece === "♟") {

        // Black moves DOWN
        if (colDifference === 0 && rowDifference === 1 && target === "") {
            return true;
        }

        // Black first double move
        if (
            colDifference === 0 &&
            fromRow === 1 &&
            rowDifference === 2 &&
            target === "" &&
            chessBoard[2][fromCol] === ""
        ) {
            return true;
        }

        // Black capture
        if (
            absCol === 1 &&
            rowDifference === 1 &&
            target !== "" &&
            whitePieces.includes(target)
        ) {
            return true;
        }

        return false;
    }


    // ===========================
    // KNIGHT
    // ===========================

    if (piece === "♘" || piece === "♞") {

        return (
            (absRow === 2 && absCol === 1) ||
            (absRow === 1 && absCol === 2)
        );
    }


    // ===========================
    // KING
    // ===========================

    if (piece === "♔" || piece === "♚") {

        return absRow <= 1 && absCol <= 1;
    }


    // ===========================
    // ROOK
    // ===========================

    if (piece === "♖" || piece === "♜") {

        if (fromRow === toRow || fromCol === toCol) {

            return isPathClear(
                fromRow,
                fromCol,
                toRow,
                toCol
            );
        }

        return false;
    }


    // ===========================
    // BISHOP
    // ===========================

    if (piece === "♗" || piece === "♝") {

        if (absRow === absCol) {

            return isPathClear(
                fromRow,
                fromCol,
                toRow,
                toCol
            );
        }

        return false;
    }


    // ===========================
    // QUEEN
    // ===========================

    if (piece === "♕" || piece === "♛") {

        // Straight
        if (fromRow === toRow || fromCol === toCol) {

            return isPathClear(
                fromRow,
                fromCol,
                toRow,
                toCol
            );
        }

        // Diagonal
        if (absRow === absCol) {

            return isPathClear(
                fromRow,
                fromCol,
                toRow,
                toCol
            );
        }

        return false;
    }

    return false;
}


// ===============================
// PATH CHECK
// ===============================

function isPathClear(fromRow, fromCol, toRow, toCol) {

    const rowStep =
        Math.sign(toRow - fromRow);

    const colStep =
        Math.sign(toCol - fromCol);

    let row = fromRow + rowStep;
    let col = fromCol + colStep;

    while (row !== toRow || col !== toCol) {

        if (chessBoard[row][col] !== "") {
            return false;
        }

        row += rowStep;
        col += colStep;
    }

    return true;
}


// ===============================
// HIGHLIGHT SELECTED PIECE
// ===============================

function highlightSelected(row, col) {

    const squares =
        document.querySelectorAll(".square");

    const index = row * 8 + col;

    squares[index].classList.add("selected");
}


// ===============================
// SHOW POSSIBLE MOVES
// ===============================

function showPossibleMoves(row, col) {

    const squares =
        document.querySelectorAll(".square");

    for (let targetRow = 0; targetRow < 8; targetRow++) {

        for (let targetCol = 0; targetCol < 8; targetCol++) {

            if (
                isLegalMove(
                    row,
                    col,
                    targetRow,
                    targetCol
                )
            ) {

                const index =
                    targetRow * 8 + targetCol;

                squares[index].classList.add("possible");
            }
        }
    }
}


// ===============================
// PAWN PROMOTION
// ===============================

function promotePawn(row, col) {

    const piece = chessBoard[row][col];

    // White reaches black's side
    if (piece === "♙" && row === 0) {

        chessBoard[row][col] = "♕";
    }

    // Black reaches white's side
    if (piece === "♟" && row === 7) {

        chessBoard[row][col] = "♛";
    }
}


// ===============================
// RESTART GAME
// ===============================

function restartGame() {

    chessBoard =
        JSON.parse(JSON.stringify(initialBoard));

    currentTurn = "white";
    selectedSquare = null;

    drawBoard();
}


// ===============================
// START GAME
// ===============================

drawBoard();