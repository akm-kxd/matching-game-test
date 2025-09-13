import styled from 'styled-components';

export const GameWrapper = styled.div`
  padding: 20px;
  font-family: sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  user-select: none;
`;

export const MainArea = styled.div`
  position: relative;
  display: flex;
  justify-content: space-between;
  width: 100%;
  max-width: 800px;
`;

export const ColumnContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 45%;
  z-index: 1;
`;

interface ItemCardProps {
  $isConnected: boolean;
  $isPotentialTarget: boolean;
}

export const ItemCard = styled.div<ItemCardProps>`
  padding: 15px 20px;
  background-color: ${({ $isConnected }) =>
    $isConnected ? '#e8f5e9' : '#fff'};
  border: 1px solid
    ${({ $isPotentialTarget }) => ($isPotentialTarget ? '#29b6f6' : '#e0e0e0')};
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  cursor: grab;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s ease-in-out;
  position: relative;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
`;

export const ConnectionDot = styled.div`
  width: 12px;
  height: 12px;
  background-color: #4caf50;
  border-radius: 50%;
  position: absolute;
  right: -6px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;

  ${ColumnContainer}:last-child & {
    left: -6px;
    right: auto;
  }
`;

export const Controls = styled.div`
  display: flex;
  gap: 10px;
`;

export const Button = styled.button`
  padding: 10px 20px;
  font-size: 16px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  background-color: #42a5f5;
  color: white;
  transition: background-color 0.2s;

  &:hover {
    background-color: #1e88e5;
  }

  &:last-child {
    background-color: #ef5350;
    &:hover {
      background-color: #d32f2f;
    }
  }
`;

export const SvgCanvasStyled = styled.svg`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
`;
