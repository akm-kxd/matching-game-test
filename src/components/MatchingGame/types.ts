export interface Item {
  id: string;
  text: string;
}

export interface Column {
  id: string;
  items: Item[];
}

export type Connection = {
  startItemId: string;
  endItemId: string;
};

export interface Point {
  x: number;
  y: number;
}

export interface ConnectionPoint {
  key: string;
  start: Point;
  end: Point;
}
