declare module 'jspdf-autotable' {
    import { jsPDF } from 'jspdf';

    export interface AutoTableOptions {
      startY?: number;
      margin?: { top?: number; left?: number; right?: number; bottom?: number };
      styles?: {
        cellPadding?: number;
        overflow?: 'line' | 'ellipses' | 'hidden';
        font?: string;
        fontStyle?: 'normal' | 'bold' | 'italic' | 'oblique';
        lineColor?: string;
        lineWidth?: number;
        minCellHeight?: number;
        halign?: 'left' | 'center' | 'right';
        valign?: 'top' | 'middle' | 'bottom';
        fillColor?: string | ((row: any, data: any) => string);
      };
      head: (string | { content: string } | { content: string; styles: any })[][];
      body: (string | { content: string } | { content: string; styles: any })[][];
    }

    export function autoTable(doc: jsPDF, options: AutoTableOptions): void;
  }