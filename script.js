const homePage =
    document.getElementById("homePage");

const gamePage =
    document.getElementById("gamePage");

const winnerPage =
    document.getElementById("winnerPage");


const player1Input =
    document.getElementById("player1");

const player2Input =
    document.getElementById("player2");

const nameError =
    document.getElementById("nameError");


const startGameButton =
    document.getElementById("startGame");

const resetButton =
    document.getElementById("reset");

const playAgainButton =
    document.getElementById("playAgain");


const boardElement =
    document.getElementById("board");

const turnElement =
    document.getElementById("turn");


const whitePlayerNameElement =
    document.getElementById("whitePlayerName");

const blackPlayerNameElement =
    document.getElementById("blackPlayerName");


const whiteCapturedElement =
    document.getElementById("whiteCaptured");

const blackCapturedElement =
    document.getElementById("blackCaptured");


const winnerText =
    document.getElementById("winnerText");


/* =========================================
   CHESS SYMBOLS
========================================= */

const symbols = {

    white: {

        king: "♔",

        queen: "♕",

        rook: "♖",

        bishop: "♗",

        knight: "♘",

        pawn: "♙"
    },


    black: {

        king: "♚",

        queen: "♛",

        rook: "♜",

        bishop: "♝",

        knight: "♞",

        pawn: "♟"
    }
};


/* =========================================
   STARTING BOARD
========================================= */

const startingBoard = [

    [
        { type: "rook", color: "black" },
        { type: "knight", color: "black" },
        { type: "bishop", color: "black" },
        { type: "queen", color: "black" },
        { type: "king", color: "black" },
        { type: "bishop", color: "black" },
        { type: "knight", color: "black" },
        { type: "rook", color: "black" }
    ],


    [
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" }
    ],


    [null, null, null, null, null, null, null, null],


    [null, null, null, null, null, null, null, null],


    [null, null, null, null, null, null, null, null],


    [null, null, null, null, null, null, null, null],


    [
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" }
    ],


    [
        { type: "rook", color: "white" },
        { type: "knight", color: "white" },
        { type: "bishop", color: "white" },
        { type: "queen", color: "white" },
        { type: "king", color: "white" },
        { type: "bishop", color: "white" },
        { type: "knight", color: "white" },
        { type: "rook", color: "white" }
    ]
];


/* =========================================
   GAME VARIABLES
========================================= */

let gameBoard;

let currentPlayer = "white";

let selected = null;

let whiteCaptured = [];

let blackCaptured = [];


/*
   Player names are stored here.
*/

let players = {

    white: "",

    black: ""
};


/* =========================================
   START BUTTON
========================================= */

startGameButton.addEventListener(
    "click",
    startNewGame
);


function startNewGame() {

    const player1 =
        player1Input.value.trim();

    const player2 =
        player2Input.value.trim();


    /*
       Check names
    */

    if (!player1 || !player2) {

        nameError.textContent =
            "Please enter both player names.";

        return;
    }


    /*
       Don't allow same name
    */

    if (
        player1.toLowerCase() ===
        player2.toLowerCase()
    ) {

        nameError.textContent =
            "Please enter different names.";

        return;
    }


    /*
       Store player names
    */

    players.white = player1;

    players.black = player2;


    /*
       Display player names
    */

    whitePlayerNameElement.textContent =
        players.white;

    blackPlayerNameElement.textContent =
        players.black;


    /*
       Hide home page
       Show game page
    */

    homePage.classList.add("hidden");

    winnerPage.classList.add("hidden");

    gamePage.classList.remove("hidden");


    initializeGame();
}


/* =========================================
   INITIALIZE GAME
========================================= */

function initializeGame() {

    gameBoard =
        startingBoard.map(row =>
            row.map(piece =>
                piece
                    ? { ...piece }
                    : null
            )
        );


    currentPlayer = "white";

    selected = null;

    whiteCaptured = [];

    blackCaptured = [];


    updateTurn();

    drawBoard();

    drawCapturedPieces();
}


/* =========================================
   DRAW BOARD
========================================= */

function drawBoard() {

    boardElement.innerHTML = "";


    for (
        let row = 0;
        row < 8;
        row++
    ) {

        for (
            let col = 0;
            col < 8;
            col++
        ) {

            const square =
                document.createElement("div");


            square.classList.add("square");


            /*
               Board colours
            */

            if (
                (row + col) % 2 === 0
            ) {

                square.classList.add(
                    "light"
                );

            } else {

                square.classList.add(
                    "dark"
                );
            }


            square.dataset.row = row;

            square.dataset.col = col;


            /*
               Put piece on square
            */

            const piece =
                gameBoard[row][col];


            if (piece) {

                square.textContent =
                    symbols[
                        piece.color
                    ][
                        piece.type
                    ];


                square.classList.add(
                    piece.color === "white"
                        ? "white-piece"
                        : "black-piece"
                );
            }


            /*
               Selected square
            */

            if (
                selected &&
                selected.row === row &&
                selected.col === col
            ) {

                square.classList.add(
                    "selected"
                );
            }


            square.addEventListener(
                "click",
                handleSquareClick
            );


            boardElement.appendChild(
                square
            );
        }
    }


    /*
       Show possible moves
    */

    if (selected) {

        showLegalMoves(
            selected.row,
            selected.col
        );
    }
}


/* =========================================
   SQUARE CLICK
========================================= */

function handleSquareClick(event) {

    const row =
        Number(
            event.currentTarget.dataset.row
        );

    const col =
        Number(
            event.currentTarget.dataset.col
        );


    const piece =
        gameBoard[row][col];


    /*
       Select a piece
    */

    if (!selected) {

        if (
            piece &&
            piece.color === currentPlayer
        ) {

            selected = {
                row: row,
                col: col
            };

            drawBoard();
        }

        return;
    }


    /*
       Select another own piece
    */

    if (
        piece &&
        piece.color === currentPlayer
    ) {

        selected = {
            row: row,
            col: col
        };

        drawBoard();

        return;
    }


    /*
       Try to move
    */

    if (
        isLegalMove(
            selected.row,
            selected.col,
            row,
            col
        )
    ) {

        movePiece(
            selected.row,
            selected.col,
            row,
            col
        );

    } else {

        selected = null;

        drawBoard();
    }
}


/* =========================================
   MOVE PIECE
========================================= */

function movePiece(
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    const movingPiece =
        gameBoard[fromRow][fromCol];


    const capturedPiece =
        gameBoard[toRow][toCol];


    /*
       KING CAPTURE
    */

    if (
        capturedPiece &&
        capturedPiece.type === "king"
    ) {

        /*
           Store captured king
        */

        if (
            movingPiece.color === "white"
        ) {

            whiteCaptured.push(
                capturedPiece
            );

        } else {

            blackCaptured.push(
                capturedPiece
            );
        }


        drawCapturedPieces();


        /*
           Move final piece
        */

        gameBoard[toRow][toCol] =
            movingPiece;

        gameBoard[fromRow][fromCol] =
            null;


        drawBoard();


        /*
           Declare winner
        */

        const winner =
            movingPiece.color === "white"
                ? players.white
                : players.black;


        showWinner(winner);

        return;
    }


    /*
       Normal capture
    */

    if (capturedPiece) {

        if (
            movingPiece.color === "white"
        ) {

            whiteCaptured.push(
                capturedPiece
            );

        } else {

            blackCaptured.push(
                capturedPiece
            );
        }
    }


    /*
       Move piece
    */

    gameBoard[toRow][toCol] =
        movingPiece;

    gameBoard[fromRow][fromCol] =
        null;


    /*
       Change turn
    */

    currentPlayer =
        currentPlayer === "white"
            ? "black"
            : "white";


    selected = null;


    updateTurn();

    drawBoard();

    drawCapturedPieces();
}


/* =========================================
   LEGAL MOVE
========================================= */

function isLegalMove(
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    if (
        fromRow === toRow &&
        fromCol === toCol
    ) {

        return false;
    }


    const piece =
        gameBoard[fromRow][fromCol];


    if (!piece) {

        return false;
    }


    const target =
        gameBoard[toRow][toCol];


    /*
       Cannot capture own piece
    */

    if (
        target &&
        target.color === piece.color
    ) {

        return false;
    }


    switch (piece.type) {

        case "pawn":

            return pawnMove(
                piece,
                fromRow,
                fromCol,
                toRow,
                toCol
            );


        case "rook":

            return rookMove(
                fromRow,
                fromCol,
                toRow,
                toCol
            );


        case "bishop":

            return bishopMove(
                fromRow,
                fromCol,
                toRow,
                toCol
            );


        case "queen":

            return queenMove(
                fromRow,
                fromCol,
                toRow,
                toCol
            );


        case "knight":

            return knightMove(
                fromRow,
                fromCol,
                toRow,
                toCol
            );


        case "king":

            return kingMove(
                fromRow,
                fromCol,
                toRow,
                toCol
            );


        default:

            return false;
    }
}


/* =========================================
   PAWN
========================================= */

function pawnMove(
    piece,
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    /*
       White moves upward.
       Black moves downward.
    */

    const direction =
        piece.color === "white"
            ? -1
            : 1;


    const startRow =
        piece.color === "white"
            ? 6
            : 1;


    const target =
        gameBoard[toRow][toCol];


    /*
       One square forward
    */

    if (
        toCol === fromCol &&
        toRow === fromRow + direction &&
        !target
    ) {

        return true;
    }


    /*
       Two squares from starting position
    */

    if (
        toCol === fromCol &&
        fromRow === startRow &&
        toRow ===
            fromRow + direction * 2 &&
        !target &&
        !gameBoard[
            fromRow + direction
        ][fromCol]
    ) {

        return true;
    }


    /*
       Diagonal capture
    */

    if (
        Math.abs(
            toCol - fromCol
        ) === 1 &&

        toRow ===
            fromRow + direction &&

        target &&

        target.color !==
            piece.color
    ) {

        return true;
    }


    return false;
}


/* =========================================
   ROOK
========================================= */

function rookMove(
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    if (
        fromRow !== toRow &&
        fromCol !== toCol
    ) {

        return false;
    }


    return pathClear(
        fromRow,
        fromCol,
        toRow,
        toCol
    );
}


/* =========================================
   BISHOP
========================================= */

function bishopMove(
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    if (
        Math.abs(
            toRow - fromRow
        ) !==
        Math.abs(
            toCol - fromCol
        )
    ) {

        return false;
    }


    return pathClear(
        fromRow,
        fromCol,
        toRow,
        toCol
    );
}


/* =========================================
   QUEEN
========================================= */

function queenMove(
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    return (
        rookMove(
            fromRow,
            fromCol,
            toRow,
            toCol
        ) ||

        bishopMove(
            fromRow,
            fromCol,
            toRow,
            toCol
        )
    );
}


/* =========================================
   KNIGHT
========================================= */

function knightMove(
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    const rowDistance =
        Math.abs(
            toRow - fromRow
        );


    const colDistance =
        Math.abs(
            toCol - fromCol
        );


    /*
       L-shaped movement
    */

    return (
        rowDistance === 2 &&
        colDistance === 1
    ) ||

    (
        rowDistance === 1 &&
        colDistance === 2
    );
}


/* =========================================
   KING
========================================= */

function kingMove(
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    const rowDistance =
        Math.abs(
            toRow - fromRow
        );


    const colDistance =
        Math.abs(
            toCol - fromCol
        );


    /*
       One square only
    */

    return (
        rowDistance <= 1 &&
        colDistance <= 1
    );
}


/* =========================================
   PATH CLEAR
========================================= */

function pathClear(
    fromRow,
    fromCol,
    toRow,
    toCol
) {

    const rowStep =
        Math.sign(
            toRow - fromRow
        );


    const colStep =
        Math.sign(
            toCol - fromCol
        );


    let row =
        fromRow + rowStep;


    let col =
        fromCol + colStep;


    while (
        row !== toRow ||
        col !== toCol
    ) {

        if (
            gameBoard[row][col]
        ) {

            return false;
        }


        row += rowStep;

        col += colStep;
    }


    return true;
}


/* =========================================
   SHOW LEGAL MOVES
========================================= */

function showLegalMoves(
    row,
    col
) {

    const squares =
        document.querySelectorAll(
            ".square"
        );


    squares.forEach(square => {

        const targetRow =
            Number(
                square.dataset.row
            );


        const targetCol =
            Number(
                square.dataset.col
            );


        if (
            isLegalMove(
                row,
                col,
                targetRow,
                targetCol
            )
        ) {

            square.classList.add(
                "possible"
            );
        }

    });
}


/* =========================================
   CAPTURED PIECES
========================================= */

function drawCapturedPieces() {

    whiteCapturedElement.innerHTML = "";

    blackCapturedElement.innerHTML = "";


    /*
       White player's captured pieces
    */

    whiteCaptured.forEach(
        piece => {

            const element =
                document.createElement(
                    "span"
                );


            element.textContent =
                symbols[
                    piece.color
                ][
                    piece.type
                ];


            element.classList.add(
                piece.color === "white"
                    ? "white-piece"
                    : "black-piece"
            );


            whiteCapturedElement
                .appendChild(element);
        }
    );


    /*
       Black player's captured pieces
    */

    blackCaptured.forEach(
        piece => {

            const element =
                document.createElement(
                    "span"
                );


            element.textContent =
                symbols[
                    piece.color
                ][
                    piece.type
                ];


            element.classList.add(
                piece.color === "white"
                    ? "white-piece"
                    : "black-piece"
            );


            blackCapturedElement
                .appendChild(element);
        }
    );
}


/* =========================================
   UPDATE TURN
========================================= */

function updateTurn() {

    if (
        currentPlayer === "white"
    ) {

        turnElement.textContent =
            players.white +
            " (White) - Your Turn";

    } else {

        turnElement.textContent =
            players.black +
            " (Black) - Your Turn";
    }
}


/* =========================================
   WINNER SCREEN
========================================= */

function showWinner(winner) {

    gamePage.classList.add(
        "hidden"
    );


    winnerPage.classList.remove(
        "hidden"
    );


    winnerText.textContent =
        winner + " Wins!";
}


/* =========================================
   RESET GAME
========================================= */

resetButton.addEventListener(
    "click",
    function () {

        initializeGame();
    }
);


/* =========================================
   PLAY AGAIN
========================================= */

playAgainButton.addEventListener(
    "click",
    function () {

        winnerPage.classList.add(
            "hidden"
        );


        homePage.classList.remove(
            "hidden"
        );


        player1Input.value = "";

        player2Input.value = "";

        nameError.textContent = "";
    }
);
