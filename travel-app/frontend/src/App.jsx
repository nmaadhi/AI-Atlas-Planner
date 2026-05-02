import { useState, useEffect, useMemo } from 'react';
import { Sun, Moon, Search, User, ChevronLeft, LogOut, Filter } from 'lucide-react';
import PlaceCard from './components/PlaceCard';
import TripBuilder from './components/TripBuilder';
import LoginModal from './components/LoginModal';
import TripDetailsModal from './components/TripDetailsModal';

const budgetRates = {
  Budget: { stay: 1200, food: 550, transport: 500, activity: 600, flightFactor: 0.85 },
  'Mid-range': { stay: 2800, food: 950, transport: 900, activity: 1200, flightFactor: 1 },
  Luxury: { stay: 6500, food: 1800, transport: 1800, activity: 2600, flightFactor: 1.45 },
};

const destinationPlans = {
  P001: {
    costMultiplier: 1.05,
    airport: 'Delhi airport',
    flight: { depart: '07:40 AM', airportArrival: '05:40 AM', arrive: '10:15 AM', returnDepart: '06:10 PM' },
    activities: ['Sunrise Taj Mahal visit', 'Agra Fort and Mehtab Bagh', 'Marble craft market and food walk', 'Fatehpur Sikri half-day trip'],
  },
  P010: {
    costMultiplier: 1.25,
    airport: 'Goa Mopa airport',
    flight: { depart: '09:20 AM', airportArrival: '07:20 AM', arrive: '11:05 AM', returnDepart: '07:30 PM' },
    activities: ['Baga beach sunset and cafe crawl', 'North Goa beaches and forts', 'Water sports and flea market', 'Old Goa churches and river cruise'],
  },
  P035: {
    costMultiplier: 1.75,
    airport: 'Leh airport',
    flight: { depart: '05:55 AM', airportArrival: '03:55 AM', arrive: '08:30 AM', returnDepart: '09:45 AM' },
    activities: ['Acclimatization and Leh Palace', 'Shanti Stupa and local market', 'Nubra Valley drive', 'Pangong lake day plan'],
  },
  P040: {
    costMultiplier: 1.15,
    airport: 'Kochi airport',
    flight: { depart: '08:10 AM', airportArrival: '06:10 AM', arrive: '09:35 AM', returnDepart: '05:50 PM' },
    activities: ['Tea garden viewpoints', 'Eravikulam National Park', 'Waterfalls and spice garden', 'Slow cafe morning and valley drive'],
  },
  P055: {
    costMultiplier: 0.95,
    airport: 'Amritsar airport',
    flight: { depart: '10:05 AM', airportArrival: '08:05 AM', arrive: '12:25 PM', returnDepart: '08:20 PM' },
    activities: ['Golden Temple evening visit', 'Partition Museum and old city food walk', 'Wagah border ceremony', 'Heritage street and local shopping'],
  },
  P070: {
    costMultiplier: 1.1,
    airport: 'Hubballi airport',
    flight: { depart: '06:30 AM', airportArrival: '04:30 AM', arrive: '08:15 AM', returnDepart: '06:45 PM' },
    activities: ['Virupaksha Temple and bazaar walk', 'Royal Enclosure and Lotus Mahal', 'Boulder sunset point', 'Coracle ride and cycling route'],
  },
};

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  const [view, setView] = useState('feed');
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    return savedUser && token ? JSON.parse(savedUser) : null;
  });
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [allPlaces, setAllPlaces] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [isTripDetailsOpen, setIsTripDetailsOpen] = useState(false);

  const categories = ['All', 'Adventure', 'Heritage', 'Nature', 'Beach', 'Religious'];

  useEffect(() => {
    const fetchPlaces = async () => {
      const mockPlaces = [
        {
          id: 'P001',
          name: 'Taj Mahal',
          city: 'Agra',
          state: 'Uttar Pradesh',
          category: 'Heritage',
          rating: 4.8,
          best_season: 'Winter',
          image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80',
          description: 'A classic heritage trip with sunrise views, Mughal gardens, and easy food stops.',
        },
        {
          id: 'P010',
          name: 'Baga Beach',
          city: 'Goa',
          state: 'Goa',
          category: 'Beach',
          rating: 4.5,
          best_season: 'Winter',
          image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80',
          description: 'Beach clubs, seafood, markets, and a relaxed coastal plan for couples or friends.',
        },
        {
          id: 'P035',
          name: 'Leh Palace',
          city: 'Leh',
          state: 'Ladakh',
          category: 'Adventure',
          rating: 4.9,
          best_season: 'Summer',
          image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=900&q=80',
          description: 'High-altitude views, monasteries, road trips, and active adventure days.',
        },
        {
          id: 'P040',
          name: 'Munnar Tea Gardens',
          city: 'Munnar',
          state: 'Kerala',
          category: 'Nature',
          rating: 4.7,
          best_season: 'Winter',
          image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80',
          description: 'Tea estates, misty hills, waterfalls, and slower scenic travel days.',
        },
        {
          id: 'P055',
          name: 'Golden Temple',
          city: 'Amritsar',
          state: 'Punjab',
          category: 'Religious',
          rating: 4.9,
          best_season: 'Winter',
          image: 'https://images.unsplash.com/photo-1588096344356-9f2f64f8f697?auto=format&fit=crop&w=900&q=80',
          description: 'Spiritual calm, Punjabi food, heritage walks, and border ceremony options.',
        },
        {
          id: 'P070',
          name: 'Hampi Ruins',
          city: 'Hampi',
          state: 'Karnataka',
          category: 'Heritage',
          rating: 4.8,
          best_season: 'Winter',
          image: 'https://images.unsplash.com/photo-1620766182966-c6eb5ed2b788?auto=format&fit=crop&w=900&q=80',
          description: 'Ancient ruins, boulder landscapes, cycling routes, and dramatic sunset points.',
        },
      ];
      setAllPlaces(mockPlaces);
    };
    fetchPlaces();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const filteredPlaces = useMemo(() => {
    let filtered = allPlaces;
    if (activeCategory !== 'All') {
      filtered = filtered.filter(p => p.category === activeCategory);
    }
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.state.toLowerCase().includes(query) ||
        p.city.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      );
    }
    return filtered;
  }, [searchQuery, activeCategory, allPlaces]);

  const searchAnswer = useMemo(() => {
    if (searchQuery.trim() !== '') {
      const topPlace = filteredPlaces[0];
      if (topPlace) {
        return `Based on your question, ${topPlace.name} in ${topPlace.city} is the best match. ${topPlace.description}`;
      }
      return 'I could not find a matching destination yet. Try asking about beach, heritage, nature, religious places, food, or adventure.';
    }
    return '';
  }, [searchQuery, filteredPlaces]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setView('feed');
  };

  const openTripDetails = (place) => {
    setSelectedPlace(place);
    setIsTripDetailsOpen(true);
  };

  const buildTripPlan = (place, tripDetails) => {
    const plan = destinationPlans[place.id] || destinationPlans.P001;
    const rates = budgetRates[tripDetails.budget] || budgetRates['Mid-range'];
    const days = tripDetails.days;
    const travelers = tripDetails.travelers;
    const dailyBase = rates.stay + rates.food + rates.transport + rates.activity;
    const flightCostPerPerson = Math.round(4200 * plan.costMultiplier * rates.flightFactor);
    const transferCost = Math.round(1100 * plan.costMultiplier * travelers);
    const itinerary = Array.from({ length: days }, (_, index) => {
      const day = index + 1;
      const activity = plan.activities[index % plan.activities.length];
      const dayCost = Math.round(dailyBase * plan.costMultiplier * travelers);
      const firstDayDetail = `Catch your flight from ${tripDetails.startCity} at ${plan.flight.depart}. Reach the airport by ${plan.flight.airportArrival}. Arrive at ${plan.airport} around ${plan.flight.arrive}, then transfer to ${place.city}.`;
      const lastDayDetail = `Keep checkout light and reach ${plan.airport} at least 2 hours before the return flight at ${plan.flight.returnDepart}.`;

      return {
        day,
        activity: day === 1 ? `${firstDayDetail} Evening: ${activity}.` : day === days ? `${activity}. ${lastDayDetail}` : activity,
        hotel: day === days ? 'Checkout day' : `${place.name} ${tripDetails.budget} Stay`,
        cost: day === 1 ? dayCost + transferCost + (flightCostPerPerson * travelers) : dayCost,
      };
    });
    const subtotal = itinerary.reduce((sum, day) => sum + day.cost, 0);
    const platformFee = Math.round(subtotal * 0.1);

    return {
      destination: `${place.name}, ${place.city}`,
      place,
      tripDetails,
      flight: {
        airport: plan.airport,
        depart: plan.flight.depart,
        airportArrival: plan.flight.airportArrival,
        arrive: plan.flight.arrive,
        returnDepart: plan.flight.returnDepart,
        note: `For the outbound flight, reach the airport by ${plan.flight.airportArrival} to comfortably catch the ${plan.flight.depart} flight.`,
      },
      subtotal,
      platform_fee: platformFee,
      total: subtotal + platformFee,
      itinerary,
    };
  };

  const handlePlanTrip = async (place, tripDetails) => {
    setIsTripDetailsOpen(false);
    setLoading(true);
    setTimeout(() => {
      setItinerary(buildTripPlan(place, tripDetails));
      setView('builder');
      setLoading(false);
    }, 1500);
  };

  if (!user) {
    return (
      <LoginModal
        isOpen
        required
        onClose={() => {}}
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setView('feed');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-white dark:bg-slate-950 transition-colors duration-500 overflow-x-hidden">
      {/* Top Banner (Abu Dhabi Style) */}
      <div className="bg-primary-600 text-white py-2.5 px-8 flex justify-between items-center text-[10px] font-bold tracking-[0.2em] uppercase z-[100] relative">
        <div className="flex items-center space-x-4">
          <span className="bg-white/20 px-2 py-0.5 rounded">Alert</span>
          <span className="hidden sm:inline">Monsoon advisory for Western Ghats - Check your route safety</span>
        </div>
        <div className="flex items-center space-x-6">
          <button className="hover:text-primary-200 transition-colors">EN | ₹ INR</button>
          <button className="hover:text-primary-200 transition-colors">Safety Portal</button>
        </div>
      </div>

      {/* Premium Header */}
      <nav className="sticky top-0 w-full z-[90] glass border-b border-white/5 px-8 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-4 cursor-pointer" onClick={() => setView('feed')}>
          <div className="w-12 h-12 bg-gradient-to-tr from-primary-600 to-primary-400 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-primary-500/30">A</div>
          <div className="hidden md:block">
            <span className="text-2xl font-black tracking-tighter dark:text-white uppercase">ATLAS <span className="text-primary-500">PLANNER</span></span>
            <p className="text-[10px] text-slate-500 font-bold tracking-[0.2em] uppercase">AI Travel Ecosystem</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4 md:space-x-8">
          <button onClick={() => setDarkMode(!darkMode)} className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-all text-slate-600 dark:text-yellow-400">
            {darkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
          </button>
          
          {user ? (
            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-slate-400 uppercase">Explorer</div>
                <div className="font-bold dark:text-white">{user.email.split('@')[0]}</div>
              </div>
              <button onClick={handleLogout} className="p-3 rounded-2xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all">
                <LogOut className="w-6 h-6" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsLoginOpen(true)}
              className="flex items-center space-x-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-2xl font-black hover:scale-[1.02] transition-all shadow-2xl active:scale-95"
            >
              <User className="w-5 h-5" />
              <span>Login</span>
            </button>
          )}
        </div>
      </nav>

      <main className="pt-20 px-8 max-w-7xl mx-auto">
        {view === 'feed' && (
          <div className="animate-fade-in space-y-12 pb-20">
            {/* Search & Filter Section (Abu Dhabi Inspired) */}
            <div className="space-y-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="relative flex-1 max-w-2xl">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                  <input 
                    type="text"
                    placeholder="Ask about beaches, heritage, food, budget, or destinations..."
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 rounded-3xl py-6 pl-16 pr-6 text-lg shadow-xl focus:ring-4 focus:ring-primary-500/20 outline-none transition-all dark:text-white"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex items-center space-x-3 overflow-x-auto pb-2 no-scrollbar">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-6 py-4 rounded-2xl font-bold whitespace-nowrap transition-all ${
                        activeCategory === cat 
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' 
                        : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              {searchAnswer && (
                <div className="rounded-3xl border border-primary-500/20 bg-primary-50 px-6 py-5 font-bold text-slate-700 shadow-lg dark:bg-primary-500/10 dark:text-slate-100">
                  {searchAnswer}
                </div>
              )}
            </div>

            {/* Results Grid */}
            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black dark:text-white">
                  {searchQuery || activeCategory !== 'All' ? 'Matched Destinations' : 'Trending Highlights'}
                </h2>
                <div className="flex items-center space-x-2 text-slate-400">
                  <Filter className="w-4 h-4" />
                  <span className="text-sm font-bold uppercase tracking-widest">{filteredPlaces.length} Results</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {filteredPlaces.map(place => (
                  <div key={place.id} onClick={() => openTripDetails(place)}>
                    <PlaceCard place={place} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {view === 'builder' && (
          <div className="space-y-8 pb-20">
            <button onClick={() => setView('feed')} className="flex items-center space-x-2 text-slate-500 hover:text-primary-500 transition-all font-black uppercase tracking-widest">
              <ChevronLeft className="w-6 h-6" />
              <span>Back to Discovery</span>
            </button>
            <TripBuilder itineraryData={itinerary} />
          </div>
        )}
      </main>

      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onLoginSuccess={(u) => { setUser(u); setIsLoginOpen(false); setView('feed'); }}
      />

      <TripDetailsModal
        place={selectedPlace}
        isOpen={isTripDetailsOpen}
        onClose={() => setIsTripDetailsOpen(false)}
        onGenerate={handlePlanTrip}
      />

      {loading && (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-xl flex items-center justify-center">
          <div className="text-center space-y-8">
            <div className="w-24 h-24 border-8 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto shadow-2xl shadow-primary-500/50" />
            <div className="space-y-2">
              <h3 className="text-3xl font-black text-white">Atlas AI is working</h3>
              <p className="text-primary-400 font-bold uppercase tracking-[0.3em]">Crafting Itinerary...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
