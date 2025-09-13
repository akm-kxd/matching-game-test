import MatchingGame from './components/MatchingGame/MatchingGame';
import type { Item } from './components/MatchingGame/types';

// Пример данных
const initialLeftItems: Item[] = Array.from({ length: 8 }, (_, i) => ({
  id: `l${i + 1}`,
  text: `Свойство ${i + 1}`,
}));

const initialRightItems: Item[] = Array.from({ length: 8 }, (_, i) => ({
  id: `r${i + 1}`,
  text: `Описание ${i + 1}`,
}));

function App() {
  return (
    <div style={{ backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      <MatchingGame
        initialLeftItems={initialLeftItems}
        initialRightItems={initialRightItems}
      />
    </div>
  );
}

export default App;
