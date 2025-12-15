export default class Elements {
  private static readonly DRAGGABLE_COUNT = 20;
  draggableCount: number;
  draggablePieces: HTMLDivElement[];
  puzzlePieces: HTMLDivElement[];
  draggables!: HTMLDivElement;
  puzzle!: HTMLDivElement;
  modelImage!: HTMLElement;
  loader!: HTMLDivElement;
  randomImageBtn!: HTMLButtonElement;
  modal!: HTMLDivElement;
  attempts!: HTMLElement;
  modalScore!: HTMLElement;
  playAgainBtn!: HTMLButtonElement;
  fileInput!: HTMLInputElement;

  constructor(draggableCount = Elements.DRAGGABLE_COUNT) {
    if (typeof draggableCount !== "number" || draggableCount <= 0) {
      throw new Error("Draggable count must be a non negative number");
    }
    this.draggableCount = draggableCount;
    this.draggablePieces = [];
    this.puzzlePieces = [];
    this.initializeSelectedElements();
    this.init();
  }

  private init() {
    this.createPieces();
  }

  private getSelectedElement<T extends HTMLElement>(selector: string): T {
    if (!selector) {
      throw new Error("Selector is required");
    }
    const element = document.querySelector<T>(selector);
    if (!element) {
      throw new Error(`Element with selector ${selector} not found`);
    }
    return element;
  }

  private initializeSelectedElements() {
    this.draggables = this.getSelectedElement<HTMLDivElement>(".draggables");
    this.puzzle = this.getSelectedElement<HTMLDivElement>(".puzzle");
    this.modelImage = this.getSelectedElement<HTMLElement>(".model-image");
    this.loader = this.getSelectedElement<HTMLDivElement>(".loader");
    this.randomImageBtn =
      this.getSelectedElement<HTMLButtonElement>(".random-image-btn");
    this.modal = this.getSelectedElement<HTMLDivElement>(".modal");
    this.attempts = this.getSelectedElement<HTMLElement>(".attempts");
    this.modalScore = this.getSelectedElement<HTMLElement>(".modal-score");
    this.playAgainBtn =
      this.getSelectedElement<HTMLButtonElement>(".play-again-btn");
    this.fileInput = this.getSelectedElement<HTMLInputElement>("#file-input");
  }

  private createPieces() {
    try {
      for (let i = 0; i < this.draggableCount; i++) {
        const draggablePiece = this.createDraggablePiece(i);
        if (!draggablePiece) {
          throw new Error("Failed to create draggable piece");
        }
        this.draggablePieces.push(draggablePiece);
        this.draggables.appendChild(draggablePiece);

        const puzzlePiece = this.createPuzzlePiece(i);
        if (!puzzlePiece) {
          throw new Error("Failed to create puzzle piece");
        }
        this.puzzlePieces.push(puzzlePiece);
        this.puzzle.appendChild(puzzlePiece);
      }
    } catch (err) {
      console.error("Error creating pieces", err);
    }
  }

  private createDraggablePiece(index: number) {
    const piece = document.createElement("div");
    if (!piece) {
      throw new Error("Failed to create draggable piece div");
    }
    try {
      piece.classList.add("draggable-piece");
      piece.setAttribute("draggable", "true");
      piece.setAttribute("data-index", String(index));
    } catch (err) {
      console.error("Erorr creating draggable piece", err);
    }
    return piece;
  }

  private createPuzzlePiece(index: number) {
    const piece = document.createElement("div");
    if (!piece) {
      throw new Error("Failed to create puzzle piece div");
    }
    try {
      piece.classList.add("puzzle-piece");
      piece.setAttribute("data-index", String(index));
    } catch (err) {
      console.error("Error creating puzzle piece", err);
    }
    return piece;
  }
}
