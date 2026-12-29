import { PRNG } from '#lib/tetris/random.ts';
import type { Queue, Piece } from '#lib/types.ts';
import { type PieceEnum, get_piece_number } from '#lib/tetris/pieceData.ts';

// Tetris 7 bag queue generation
const BAGSIZE = 7;
export class TetrisQueue {
  // size in queue must mantain to have previews
  previewSize: number;
  queue: PieceEnum[];
  length: number;
  private pos: number;
  private fillBags: boolean;
  private random: PRNG;

  constructor(previewSize: number, random: PRNG, fillBags: boolean = true) {
    this.previewSize = previewSize;
    this.fillBags = fillBags;
    this.queue = Array<number>(this.previewSize + BAGSIZE - 1);
    this.pos = 0;
    this.length = 0;
    this.random = random;
  }

  reset(): void {
    this.pos = 0;
    this.length = 0;

    if (this.fillBags) {
      for (let i = 0; i < this.previewSize; i += BAGSIZE) {
        this.addBag();
      }
    }
  }

  private addBag(): void {
    const bag = Array.from({ length: BAGSIZE }, (_, i) => i + 1);
    for (let i = BAGSIZE - 1; i >= 0; i--) {
      const rand = this.random.randInt(0, i + 1);
      this.queue[this.pos + this.length + BAGSIZE - 1 - i] = bag[rand];
      bag[rand] = bag[i];
    }
    this.length += BAGSIZE;
  }

  poll(): PieceEnum {
    if (this.length == 0) {
      return 0;
    }

    this.length--;
    const oldPos = this.pos;
    this.pos = (this.pos + 1) % this.queue.length;

    if (this.fillBags && this.length < this.previewSize) {
      this.addBag();
    }

    return this.queue[oldPos];
  }

  enqueue(piece: PieceEnum): void {
    this.pos = (this.pos - 1 + this.queue.length) % this.queue.length;
    this.length++;
    if (this.length == this.queue.length) {
      this.queue.splice(this.pos, 0, piece);
    } else {
      this.queue[this.pos] = piece;
    }
  }

  preview(): PieceEnum[] {
    return Array.from(
      { length: Math.min(this.length, this.previewSize) },
      (_, i) => this.queue[(this.pos + i) % this.queue.length]
    );
  }

  // used to set the queue
  set(queue: Queue): void {
    this.length = queue.length;
    this.pos = 0;
    for (let i = 0; i < Math.min(queue.length, this.queue.length); i++) {
      this.queue[i] = get_piece_number(queue[i] as Piece);
    }
  }

  setFillBags(value: boolean): void {
    this.fillBags = value;
  }
}
