import React from 'react';
import { useMatchingLogic } from './hooks/useMatchingLogic';
import type { Item } from './types';
import {
  GameWrapper,
  MainArea,
  ColumnContainer,
  ItemCard,
  ConnectionDot,
  Controls,
  Button,
  SvgCanvasStyled,
} from './styles';

interface MatchingGameProps {
  initialLeftItems: Item[];
  initialRightItems: Item[];
}

const MatchingGame: React.FC<MatchingGameProps> = ({
  initialLeftItems,
  initialRightItems,
}) => {
  const {
    leftItems,
    rightItems,
    connections,
    drawingLine,
    linePoints, // Получаем linePoints
    mainAreaRef,
    itemElementsRef,
    handleDragStart,
    removeConnection,
    saveState,
    restoreState,
    clearState,
  } = useMatchingLogic(initialLeftItems, initialRightItems);

  const connectedIds = new Set([
    ...connections.map((c) => c.startItemId),
    ...connections.map((c) => c.endItemId),
  ]);

  return (
    <GameWrapper>
      <MainArea ref={mainAreaRef}>
        <ColumnContainer>
          {leftItems.map((item) => (
            <ItemCard
              key={item.id}
              ref={(el) => {
                itemElementsRef.current[item.id] = el;
              }}
              data-item-id={item.id}
              data-column='left'
              $isConnected={connectedIds.has(item.id)}
              $isPotentialTarget={false}
              onMouseDown={(e) => {
                if (connectedIds.has(item.id)) removeConnection(item.id);
                else handleDragStart(e, item.id, 'left');
              }}
            >
              {item.text}
              <ConnectionDot />
            </ItemCard>
          ))}
        </ColumnContainer>

        <ColumnContainer>
          {rightItems.map((item) => (
            <ItemCard
              key={item.id}
              ref={(el) => {
                itemElementsRef.current[item.id] = el;
              }}
              data-item-id={item.id}
              data-column='right'
              $isConnected={connectedIds.has(item.id)}
              $isPotentialTarget={!!drawingLine}
            >
              {item.text}
              <ConnectionDot />
            </ItemCard>
          ))}
        </ColumnContainer>

        <SvgCanvasStyled>
          {/* РИСУЕМ ЛИНИИ ИЗ НОВОГО СОСТОЯНИЯ */}
          {linePoints.map(({ key, start, end }) => (
            <line
              key={key}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke='#4caf50'
              strokeWidth='3'
            />
          ))}
          {drawingLine && (
            <line
              x1={drawingLine.start.x}
              y1={drawingLine.start.y}
              x2={drawingLine.end.x}
              y2={drawingLine.end.y}
              stroke='#29b6f6'
              strokeWidth='3'
              strokeDasharray='5,5'
            />
          )}
        </SvgCanvasStyled>
      </MainArea>

      <Controls>
        <Button onClick={saveState}>Сохранить</Button>
        <Button onClick={restoreState}>Восстановить</Button>
        <Button onClick={clearState}>Очистить</Button>
      </Controls>
    </GameWrapper>
  );
};

export default MatchingGame;
