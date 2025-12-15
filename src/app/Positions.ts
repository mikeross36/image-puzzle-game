import Elements from "./Elements";
import { QueryClient } from "@tanstack/query-core";
import axios from "axios";

export default class Positions {
  elements: Elements;
  imageUrl?: string;
  private static readonly IMAGE_API_URL = "https://picsum.photos";
  private static readonly IMAGE_DIMENSIONS = { width: 1920, height: 1080 };
  private static readonly TOP_POSITIONS = [0, 6, 12, 18];
  private static readonly LEFT_POSITIONS = [0, 8, 16, 24, 32];
  topPositions: number[];
  leftPositions: number[];
  handlePageReload: () => void;

  constructor() {
    this.elements = new Elements();
    this.topPositions = Positions.TOP_POSITIONS;
    this.leftPositions = Positions.LEFT_POSITIONS;
    this.handlePageReload = () => location.reload();
    this.init();
  }

  private async init() {
    await this.setDraggablePieces();
  }

  private async setDraggablePieces() {
    const { draggablePieces, draggables } = this.elements;
    if (!draggablePieces) {
      throw new Error("Draggable pieces not found");
    }
    if (!draggables) {
      throw new Error("Draggables not found");
    }
    try {
      await this.setRandomImage();
      const shuffledPositions = this.shuffledPositions();
      const backgroundPositions = this.backgroundPositions();

      if (shuffledPositions.length === 0) {
        throw new Error("Shuffled positions are empty");
      }
      if (backgroundPositions.length === 0) {
        throw new Error("Background positions are empty");
      }
      draggablePieces.forEach((piece: HTMLDivElement, index: number) => {
        draggables.appendChild(piece);
        this.applyPieceStyles(
          piece,
          backgroundPositions[index],
          shuffledPositions[index]
        );
      });
      this.handleRandomImageClick();
    } catch (err) {
      console.error("Erro setting draggable pieces", err);
    }
  }

  private async setRandomImage() {
    const { loader, modelImage } = this.elements;
    if (!loader) {
      throw new Error("Loader not found");
    }
    if (!modelImage) {
      throw new Error("Model image not found");
    }
    loader.classList.add("active");
    try {
      this.imageUrl = await this.getRandomImageUrl();
      modelImage.style.backgroundImage = `url(${this.imageUrl})`;
    } catch (err) {
      console.error("Error setting random image", err);
    } finally {
      loader.classList.remove("active");
    }
  }

  private async getRandomImageUrl(
    imageApiUrl = Positions.IMAGE_API_URL,
    dimensions = Positions.IMAGE_DIMENSIONS
  ) {
    const queryClient = new QueryClient();
    try {
      const data = await queryClient.fetchQuery({
        queryKey: ["randomImage"],
        queryFn: async () => {
          const url = `${imageApiUrl}/${dimensions.width}/${
            dimensions.height
          }/?random=${Math.random()}`;
          const response = await axios.get(url);
          if (response.status !== 200) {
            throw new Error("Failed to fetch image");
          }
          return url;
        },
      });
      return data;
    } catch (err) {
      console.error("Error getting random image url", err);
    }
  }

  private shuffledPositions() {
    return this.shuffleArray(this.generatePositionsGrid());
  }

  private generatePositionsGrid() {
    return this.topPositions.flatMap((top) =>
      this.leftPositions.map((left) => [left, top])
    );
  }

  private shuffleArray<T>(array: T[]): T[] {
    if (!array || array.length === 0) {
      throw new Error("Argument array is undefined or empty");
    }
    const shuffledArray = [...array];
    for (let i = shuffledArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledArray[i], shuffledArray[j]] = [
        shuffledArray[j],
        shuffledArray[i],
      ];
    }
    return shuffledArray;
  }

  private backgroundPositions() {
    return this.generatePositionsGrid();
  }

  private applyPieceStyles(
    piece: HTMLDivElement,
    backPositions: number[],
    shuffPositions: number[]
  ): void {
    try {
      piece.style.backgroundImage = `url(${this.imageUrl})`;
      piece.style.backgroundPosition = `-${backPositions[0]}vw -${backPositions[1]}vw`;
      piece.style.left = `${shuffPositions[0]}vw`;
      piece.style.top = `${shuffPositions[1]}vw`;
    } catch (err) {
      console.error("Error setting styles for piece", err);
    }
  }

  private handleRandomImageClick() {
    const { randomImageBtn } = this.elements;
    if (!randomImageBtn) {
      throw new Error("Random image button not found");
    }
    randomImageBtn.addEventListener("click", this.handlePageReload);
  }
}
