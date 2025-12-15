import Positions from "./Positions";

export default class DragAndDrop {
  positions: Positions;
  selectedPiece: HTMLDivElement | null;
  points: { correct: number; incorrect: number };

  constructor() {
    this.positions = new Positions();
    this.selectedPiece = null;
    this.points = { correct: 0, incorrect: 0 };
    this.init();
  }

  private init() {
    this.dragAndDrop();
    this.uploadImage();
  }

  private dragAndDrop() {
    const {
      draggablePieces,
      puzzlePieces,
      draggableCount,
      modal,
      attempts,
      modalScore,
    } = this.positions.elements;
    if (draggablePieces.length === 0) {
      throw new Error("Draggable pieces not found");
    }
    if (puzzlePieces.length === 0) {
      throw new Error("Puzzle pieces not found");
    }
    if (!draggableCount) {
      throw new Error("Draggable count not found");
    }
    if (!modal) {
      throw new Error("Modal not found");
    }
    if (!attempts) {
      throw new Error("Attempts not found");
    }
    if (!modalScore) {
      throw new Error("Modal score not found");
    }

    draggablePieces.forEach((draggablePiece: HTMLElement, index: number) => {
      draggablePiece.addEventListener("dragstart", (e) => {
        this.selectedPiece = e.currentTarget as HTMLDivElement;
      });
      puzzlePieces[index].addEventListener("dragover", (e) => {
        e.preventDefault();
      });
      puzzlePieces[index].addEventListener("drop", () => {
        this.handleDrop(
          puzzlePieces,
          index,
          draggableCount,
          modal,
          attempts,
          modalScore
        );
      });
      puzzlePieces[index].addEventListener("dragenter", () => {
        puzzlePieces[index].classList.add("active");
      });
      puzzlePieces[index].addEventListener("dragleave", () => {
        puzzlePieces[index].classList.remove("active");
      });
    });
  }

  private handleDrop(
    puzzlePieces: HTMLDivElement[],
    index: number,
    draggableCount: number,
    modal: HTMLDivElement,
    attempts: HTMLElement,
    modalScore: HTMLElement
  ) {
    if (this.selectedPiece && puzzlePieces[index].children.length === 0) {
      try {
        this.applyPieceStyles(puzzlePieces, index);
        if (this.points.correct === draggableCount) {
          modal.classList.add("visible");
          attempts.innerHTML = String(this.points.incorrect);
          this.handlePlayAgain();
        }
        //evaluates to true if the piece has no children elements, it's "empty" placeholder puzzle piece that might be the correct drop target in a drag-and-drop scenario, assuming pieces with children are already filled.
        const emptyPuzzlePiece = puzzlePieces.find(
          (piece) => !piece.children.length
        );
        if (!emptyPuzzlePiece && this.points.correct < draggableCount) {
          modal.classList.add("visibble");
          modalScore.innerHTML = "You lost! Please try again";
          attempts.innerHTML = String(this.points.incorrect);
          this.handlePlayAgain();
        }
      } catch (err) {
        console.error("Error handling drop", err);
      }
    }
  }

  private applyPieceStyles(puzzlePieces: HTMLDivElement[], index: number) {
    if (!this.selectedPiece) {
      throw new Error("Selected piece not found");
    }
    try {
      this.selectedPiece.style.top = "0";
      this.selectedPiece.style.left = "0";
      this.selectedPiece.style.border = "none";
      puzzlePieces[index].appendChild(this.selectedPiece);
      this.updateScore(puzzlePieces, index);
    } catch (err) {
      console.error("Error applying piece styles", err);
    }
  }

  private updateScore(puzzlePieces: HTMLDivElement[], index: number) {
    if (
      this.selectedPiece &&
      this.selectedPiece.dataset.index === puzzlePieces[index].dataset.index
    ) {
      this.points.correct++;
    } else {
      this.points.incorrect++;
    }
  }

  private handlePlayAgain() {
    const { playAgainBtn } = this.positions.elements;
    const { handlePageReload } = this.positions;
    if (!playAgainBtn) {
      throw new Error("Play again button not found");
    }
    if (!handlePageReload) {
      throw new Error("Page reload not foun");
    }
    playAgainBtn.addEventListener("click", () => handlePageReload());
  }

  private uploadImage() {
    const { fileInput, modelImage, draggablePieces } = this.positions.elements;
    if (!fileInput) {
      throw new Error("File input not found");
    }
    let prevUrl: string | null = null;

    fileInput.addEventListener("change", () => {
      if (!fileInput.files || fileInput.files.length === 0) {
        throw new Error("No file selected");
      }
      if (prevUrl) {
        URL.revokeObjectURL(prevUrl);
      }
      const url = URL.createObjectURL(fileInput.files[0]);
      if (!url) {
        throw new Error("Failed to create object URL");
      }
      prevUrl = url;
      modelImage.style.backgroundImage = `url(${url})`;
      draggablePieces.forEach((piece: HTMLDivElement) => {
        piece.style.backgroundImage = `url(${url})`;
      });
    });
    this.resetGameState();
  }

  private resetGameState() {
    this.points = { correct: 0, incorrect: 0 };
  }
}
