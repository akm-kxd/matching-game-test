import { useState, useCallback, useRef, useEffect } from 'react';
import type { Item, Connection, Point, ConnectionPoint } from '../types';

const LOCAL_STORAGE_KEY = 'matchingGameState';

export const useMatchingLogic = (
  initialLeftItems: Item[],
  initialRightItems: Item[]
) => {
  const [leftItems, setLeftItems] = useState<Item[]>(initialLeftItems);
  const [rightItems, setRightItems] = useState<Item[]>(initialRightItems);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [drawingLine, setDrawingLine] = useState<{
    start: Point;
    end: Point;
  } | null>(null);
  const [linePoints, setLinePoints] = useState<ConnectionPoint[]>([]);

  const mainAreaRef = useRef<HTMLDivElement>(null);
  const itemElementsRef = useRef<Record<string, HTMLElement | null>>({});

  const getRelativePosition = useCallback((element: HTMLElement): Point => {
    const mainRect = mainAreaRef.current!.getBoundingClientRect();
    const elemRect = element.getBoundingClientRect();
    const isLeft = element.getAttribute('data-column') === 'left';

    return {
      x: isLeft
        ? elemRect.right - mainRect.left
        : elemRect.left - mainRect.left,
      y: elemRect.top - mainRect.top + elemRect.height / 2,
    };
  }, []);

  // ЭФФЕКТ ДЛЯ ОБНОВЛЕНИЯ КООРДИНАТ ЛИНИЙ (ГЛАВНЫЙ ФИКС)
  useEffect(() => {
    // Небольшая задержка, чтобы DOM успел обновиться после перемещения элементов
    const timeoutId = setTimeout(() => {
      const newPoints = connections
        .map(({ startItemId, endItemId }) => {
          const startElem = itemElementsRef.current[startItemId];
          const endElem = itemElementsRef.current[endItemId];
          if (!startElem || !endElem) return null;
          return {
            key: `${startItemId}-${endItemId}`,
            start: getRelativePosition(startElem),
            end: getRelativePosition(endElem),
          };
        })
        .filter((p): p is ConnectionPoint => p !== null);
      setLinePoints(newPoints);
    }, 50); // 50ms достаточно для плавной перерисовки

    return () => clearTimeout(timeoutId);
  }, [connections, leftItems, rightItems, getRelativePosition]);

  const updateItemPositions = useCallback(() => {
    // ... остальная часть функции updateItemPositions без изменений
    const newLeftItems = [...initialLeftItems];
    const newRightItems = [...initialRightItems];
    const connectedRightIds = new Set(connections.map((c) => c.endItemId));

    connections.forEach(({ startItemId, endItemId }) => {
      const leftIndex = newLeftItems.findIndex(
        (item) => item.id === startItemId
      );
      const rightIndex = newRightItems.findIndex(
        (item) => item.id === endItemId
      );
      if (leftIndex !== -1 && rightIndex !== -1) {
        [newRightItems[leftIndex], newRightItems[rightIndex]] = [
          newRightItems[rightIndex],
          newRightItems[leftIndex],
        ];
      }
    });

    const unconnectedRightItems = initialRightItems.filter(
      (item) => !connectedRightIds.has(item.id)
    );
    let lastIndex = newRightItems.length - 1;
    for (let i = unconnectedRightItems.length - 1; i >= 0; i--) {
      if (connectedRightIds.has(newRightItems[lastIndex]?.id)) {
        const itemToMove = unconnectedRightItems[i];
        const currentIndex = newRightItems.findIndex(
          (it) => it.id === itemToMove.id
        );
        if (currentIndex !== -1) {
          [newRightItems[currentIndex], newRightItems[lastIndex]] = [
            newRightItems[lastIndex],
            newRightItems[currentIndex],
          ];
        }
      }
      lastIndex--;
    }

    setLeftItems(newLeftItems);
    setRightItems(newRightItems);
  }, [connections, initialLeftItems, initialRightItems]);

  useEffect(() => {
    updateItemPositions();
  }, [connections, updateItemPositions]);

  const handleDragStart = useCallback(
    (e: React.MouseEvent, itemId: string, column: 'left' | 'right') => {
      // ... функция handleDragStart без изменений
      const startElem = itemElementsRef.current[itemId];
      if (!startElem) return;

      const startPoint = getRelativePosition(startElem);
      setDrawingLine({
        start: startPoint,
        end: {
          x: e.clientX - mainAreaRef.current!.getBoundingClientRect().left,
          y: e.clientY - mainAreaRef.current!.getBoundingClientRect().top,
        },
      });

      const handleMouseMove = (moveEvent: MouseEvent) => {
        setDrawingLine((prev) =>
          prev
            ? {
                ...prev,
                end: {
                  x:
                    moveEvent.clientX -
                    mainAreaRef.current!.getBoundingClientRect().left,
                  y:
                    moveEvent.clientY -
                    mainAreaRef.current!.getBoundingClientRect().top,
                },
              }
            : null
        );
      };

      const handleMouseUp = (upEvent: MouseEvent) => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        setDrawingLine(null);

        const endElem = document
          .elementFromPoint(upEvent.clientX, upEvent.clientY)
          ?.closest('[data-item-id]');
        const endItemId = endElem?.getAttribute('data-item-id');
        const endColumn = endElem?.getAttribute('data-column');

        if (endItemId && column !== endColumn) {
          const newConnection: Connection =
            column === 'left'
              ? { startItemId: itemId, endItemId }
              : { startItemId: endItemId, endItemId: itemId };

          if (
            !connections.some(
              (c) =>
                (c.startItemId === newConnection.startItemId &&
                  c.endItemId === newConnection.endItemId) ||
                c.startItemId === newConnection.startItemId ||
                c.endItemId === newConnection.endItemId
            )
          ) {
            setConnections((prev) => [...prev, newConnection]);
          }
        }
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [connections, getRelativePosition]
  );

  const removeConnection = useCallback((itemId: string) => {
    setConnections((prev) =>
      prev.filter((c) => c.startItemId !== itemId && c.endItemId !== itemId)
    );
  }, []);

  const saveState = useCallback(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(connections));
    alert('Состояние сохранено!');
  }, [connections]);

  const restoreState = useCallback(() => {
    const savedState = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedState) {
      setConnections(JSON.parse(savedState));
      alert('Состояние восстановлено!');
    } else {
      alert('Сохраненное состояние не найдено.');
    }
  }, []);

  const clearState = useCallback(() => {
    setConnections([]);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  }, []);

  return {
    leftItems,
    rightItems,
    connections,
    drawingLine,
    linePoints, // Возвращаем новое состояние
    mainAreaRef,
    itemElementsRef,
    handleDragStart,
    removeConnection,
    saveState,
    restoreState,
    clearState,
  };
};
