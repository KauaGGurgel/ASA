import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { PeopleManager } from './components/PeopleManager';
import { InventoryManager } from './components/InventoryManager';
import { BasketCalculator } from './components/BasketCalculator';
import { AiAssistant } from './components/AiAssistant';
import { ViewState, Person, InventoryItem, BasketConfig, DeliveryEvent } from './types';
import { Menu } from 'lucide-react';

// --- INITIAL MOCK DATA (Used only if no saved data exists) ---
const INITIAL_PEOPLE: Person[] = [
  { id: '1', name: 'Maria Silva', familySize: 4, address: 'Rua das Oliveiras, 123', phone: '(11) 99999-8888', notes: 'Criança com alergia a lactose', lastBasketDate: '2023-10-01' },
  { id: '2', name: 'João Santos', familySize: 2, address: 'Av. Esperança, 45', phone: '(11) 98888-7777', notes: 'Idoso, precisa de entrega', lastBasketDate: '2023-09-15' },
  { id: '3', name: 'Ana Pereira', familySize: 6, address: 'Beco da Paz, 10', phone: '(11) 97777-6666' },
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: '1', name: 'Arroz Tipo 1', quantity: 150, unit: 'kg', category: 'alimento', minThreshold: 50 },
  { id: '2', name: 'Feijão Carioca', quantity: 80, unit: 'kg', category: 'alimento', minThreshold: 30 },
  { id: '3', name: 'Óleo de Soja', quantity: 45, unit: 'unidade', category: 'alimento', minThreshold: 20 },
  { id: '4', name: 'Macarrão Espaguete', quantity: 100, unit: 'pacote', category: 'alimento', minThreshold: 40 },
  { id: '5', name: 'Sabonete', quantity: 20, unit: 'unidade', category: 'higiene', minThreshold: 50 },
  { id: '6', name: 'Açúcar Refinado', quantity: 60, unit: 'kg', category: 'alimento', minThreshold: 25 },
  { id: '7', name: 'Sal Refinado', quantity: 30, unit: 'kg', category: 'alimento', minThreshold: 10 },
];

const INITIAL_BASKET_CONFIG: BasketConfig = {
  name: 'Cesta Básica Padrão',
  items: [
    { itemId: '1', quantityRequired: 5 }, // 5kg Arroz
    { itemId: '2', quantityRequired: 2 }, // 2kg Feijão
    { itemId: '3', quantityRequired: 1 }, // 1un Óleo
    { itemId: '4', quantityRequired: 2 }, // 2pct Macarrão
    { itemId: '6', quantityRequired: 1 }, // 1kg Açúcar
    { itemId: '7', quantityRequired: 1 }, // 1kg Sal
  ]
};

const INITIAL_EVENTS: DeliveryEvent[] = [
  { id: '1', title: 'Sábado Solidário', date: '2023-11-15', description: 'Distribuição mensal regular' }
];

// Helper to load from localStorage with fallback
function loadState<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (e) {
    console.warn(`Erro ao carregar ${key}`, e);
    return fallback;
  }
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // --- STATE INITIALIZATION (Loads from DB/LocalStorage) ---
  const [people, setPeople] = useState<Person[]>(() => 
    loadState('asa_people', INITIAL_PEOPLE)
  );

  const [inventory, setInventory] = useState<InventoryItem[]>(() => 
    loadState('asa_inventory', INITIAL_INVENTORY)
  );

  const [basketConfig, setBasketConfig] = useState<BasketConfig>(() => 
    loadState('asa_basket_config', INITIAL_BASKET_CONFIG)
  );

  const [assembledBaskets, setAssembledBaskets] = useState<number>(() => 
    loadState('asa_assembled_baskets', 12)
  );

  const [events, setEvents] = useState<DeliveryEvent[]>(() => 
    loadState('asa_events', INITIAL_EVENTS)
  );

  // --- PERSISTENCE EFFECTS (Saves to DB/LocalStorage on change) ---
  useEffect(() => { localStorage.setItem('asa_people', JSON.stringify(people)); }, [people]);
  useEffect(() => { localStorage.setItem('asa_inventory', JSON.stringify(inventory)); }, [inventory]);
  useEffect(() => { localStorage.setItem('asa_basket_config', JSON.stringify(basketConfig)); }, [basketConfig]);
  useEffect(() => { localStorage.setItem('asa_assembled_baskets', JSON.stringify(assembledBaskets)); }, [assembledBaskets]);
  useEffect(() => { localStorage.setItem('asa_events', JSON.stringify(events)); }, [events]);


  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard people={people} inventory={inventory} events={events} setEvents={setEvents} />;
      case 'people':
        return <PeopleManager people={people} setPeople={setPeople} />;
      case 'inventory':
        return <InventoryManager inventory={inventory} setInventory={setInventory} />;
      case 'baskets':
        return (
          <BasketCalculator 
            inventory={inventory} 
            setInventory={setInventory}
            basketConfig={basketConfig}
            setBasketConfig={setBasketConfig}
            assembledBaskets={assembledBaskets}
            setAssembledBaskets={setAssembledBaskets}
          />
        );
      case 'ai-assistant':
        return <AiAssistant inventory={inventory} people={people} />;
      default:
        return <Dashboard people={people} inventory={inventory} events={events} setEvents={setEvents} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-900 overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-blue-900 text-white p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
             <div className="font-bold text-lg text-yellow-400">ASA</div>
             <div className="text-sm opacity-80">Gestão Assistencial</div>
          </div>
          <button onClick={() => setIsSidebarOpen(true)}>
            <Menu size={24} />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
