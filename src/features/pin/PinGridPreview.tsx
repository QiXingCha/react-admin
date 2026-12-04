import { useEffect, useRef } from "react";
import type { PinProjectDetail } from "./model";
import styles from "./pin.module.css";

type Grid = NonNullable<PinProjectDetail["grid"]>;
const cellSize = 6;

export function PinGridPreview({ grid, name }: { grid: Grid; name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const width = grid[0].length * cellSize;
  const height = grid.length * cellSize;

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, width, height);
    grid.forEach((row, y) => {
      row.forEach((color, x) => {
        if (color === null) return;
        context.fillStyle = color;
        context.fillRect(x * cellSize, y * cellSize, cellSize - 1, cellSize - 1);
      });
    });
  }, [grid, height, width]);

  return <canvas ref={canvas} className={styles.gridPreview} width={width} height={height} role="img" aria-label={`${name}的拼豆图纸`} />;
}
