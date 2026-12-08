import { FormEvent, MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Menu as MenuIcon,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type MenuItem = {
  name: string;
  description: string;
  price: number;
  note?: string;
  image?: FoodPhoto;
};

type FoodPhoto = {
  src: string;
  alt: string;
  credit: string;
  creditUrl: string;
  license: string;
  licenseUrl: string;
};

type CartItem = MenuItem & {
  quantity: number;
};

type OrderForm = {
  name: string;
  email: string;
  phone: string;
  requests: string;
};

type PressReview = {
  publication: string;
  year: string;
  quote: string;
  author: string;
  context: string;
};

type MenuPage = {
  section: string;
  eyebrow: string;
  photo: FoodPhoto;
  items: MenuItem[];
};

type ReservationForm = {
  date: string;
  time: string;
  guests: string;
  name: string;
  email: string;
  phone: string;
  requests: string;
};

const photos = {
  nyaliBeach: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Nyali_Beach_from_the_Reef_Hotel_during_high_tide_in_Mombasa%2C_Kenya_8.jpg/1280px-Nyali_Beach_from_the_Reef_Hotel_during_high_tide_in_Mombasa%2C_Kenya_8.jpg',
    alt: 'Nyali Beach and the Indian Ocean in Mombasa',
    credit: 'Christopher T Cooper',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Nyali_Beach_from_the_Reef_Hotel_during_high_tide_in_Mombasa,_Kenya_8.jpg',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  },
  mombasaPlate: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Pilau%2C_Samosa%2CFried_Mutton_and_Kachumbari_%28Mombasa_Island%29.JPG/960px-Pilau%2C_Samosa%2CFried_Mutton_and_Kachumbari_%28Mombasa_Island%29.JPG',
    alt: 'Mombasa pilau served with samosa, fried mutton and kachumbari',
    credit: 'Napendakukula',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Pilau,_Samosa,Fried_Mutton_and_Kachumbari_(Mombasa_Island).JPG',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  swahiliPilau: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Swahili_Pilau.jpg',
    alt: 'A plate of Swahili pilau',
    credit: 'Joe.wanjohi',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Swahili_Pilau.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  lamuStreet: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Lamu_Street_Cuisine.jpg/960px-Lamu_Street_Cuisine.jpg',
    alt: 'Swahili street food including viazi karai and mahamri',
    credit: 'Ahmedshayo14',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Lamu_Street_Cuisine.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  chickenCurry: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Chicken_Coconut_Curry.jpg/960px-Chicken_Coconut_Curry.jpg',
    alt: 'Chicken cooked in coconut milk with rice',
    credit: 'Rashmiwalia85',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Chicken_Coconut_Curry.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  fishCurry: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Fish_head_curry_on_banana_leaf_%2872271733%29.jpg/960px-Fish_head_curry_on_banana_leaf_%2872271733%29.jpg',
    alt: 'Fish head curry served on a banana leaf; representative photo from Singapore',
    credit: 'pelican',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Fish_head_curry_on_banana_leaf_(72271733).jpg',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
  },
  mbaazi: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Mbaazi_na_Mahamri.jpg/960px-Mbaazi_na_Mahamri.jpg',
    alt: 'Mbaazi wa nazi served with mahamri',
    credit: 'Chief kairu',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Mbaazi_na_Mahamri.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  kenyanBreakfast: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Kenyan_breakfast.jpg/960px-Kenyan_breakfast.jpg',
    alt: 'Kenyan breakfast with mahamri, groundnuts and chai',
    credit: 'Roxanne Heston',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Kenyan_breakfast.jpg',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
};

const kesNumberFormatter = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 });
const usdFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const formatKes = (amount: number) => `KSh ${kesNumberFormatter.format(amount)}`;

function getExchangeRate(payload: unknown): { usdPerKes: number; updatedAt: string } | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const data = payload as Record<string, unknown>;
  if (data.result !== 'success' || data.base_code !== 'KES' || typeof data.time_last_update_utc !== 'string') return null;
  if (typeof data.rates !== 'object' || data.rates === null) return null;

  const usdPerKes = (data.rates as Record<string, unknown>).USD;
  const updatedAt = new Date(data.time_last_update_utc);
  if (typeof usdPerKes !== 'number' || !Number.isFinite(usdPerKes) || usdPerKes <= 0 || Number.isNaN(updatedAt.getTime())) return null;

  return { usdPerKes, updatedAt: updatedAt.toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' }) };
}

const navItems = [
  { label: 'Our story', target: 'story' },
  { label: 'Experience', target: 'experience' },
  { label: 'Flavours', target: 'press' },
  { label: 'Menu', target: 'menu' },
  { label: 'Reservations', target: 'reservations' },
  { label: 'Contact', target: 'contact' },
];

const menuPages: MenuPage[] = [
  {
    section: 'Coastal starters',
    eyebrow: 'Karibu · begin here',
    photo: photos.lamuStreet,
    items: [
      { name: 'Viazi Karai', description: 'Crisp spiced potatoes, tamarind chutney', price: 520, note: 'V' },
      { name: 'Swahili Beef Samosa', description: 'Hand-folded pastry, coriander and lime', price: 480 },
      { name: 'Mombasa Mishkaki', description: 'Charcoal-grilled beef, pili pili', price: 850 },
      { name: 'Kachumbari', description: 'Tomato, red onion, coriander, fresh lime', price: 420, note: 'V' },
    ],
  },
  {
    section: 'From the kitchen',
    eyebrow: 'The Swahili table',
    photo: photos.mombasaPlate,
    items: [
      { name: 'Mombasa Chicken Biryani', description: 'Fragrant basmati, slow-cooked chicken, raita', price: 1650 },
      { name: 'Swahili Beef Pilau', description: 'Spiced rice, tender beef, kachumbari', price: 1450 },
      { name: 'Kuku wa Kupaka', description: 'Grilled chicken, rich coconut sauce', price: 1850, image: photos.chickenCurry },
      { name: 'Goat Pilau', description: 'Coastal spice blend, tender goat, lime', price: 1750 },
    ],
  },
  {
    section: 'Indian Ocean catch',
    eyebrow: 'Market-led · seasonal',
    photo: photos.fishCurry,
    items: [
      { name: 'Samaki wa Nazi', description: 'Fish in coconut, tomato and tamarind sauce', price: 2250 },
      { name: 'Grilled Whole Snapper', description: 'Pili pili, lime, coconut rice', price: 2850 },
      { name: 'Prawn Coconut Curry', description: 'Fresh prawns, coconut milk, pilau rice', price: 2650 },
      { name: 'Seafood Platter', description: 'A selection for two, subject to the daily catch', price: 6800, note: 'For two' },
    ],
  },
  {
    section: 'Plant & coconut',
    eyebrow: 'Garden · coast · table',
    photo: photos.mbaazi,
    items: [
      { name: 'Mbaazi wa Nazi & Mahamri', description: 'Pigeon peas simmered in coconut milk', price: 650, note: 'V' },
      { name: 'Viazi vya Nazi', description: 'Potatoes in a gently spiced coconut sauce', price: 900, note: 'V' },
      { name: 'Maharagwe ya Nazi', description: 'Beans, coconut, tomato and fresh herbs', price: 950, note: 'V' },
      { name: 'Coastal Vegetable Curry', description: 'Seasonal vegetables, coconut, pilau rice', price: 1100, note: 'V' },
    ],
  },
  {
    section: 'Sweet endings',
    eyebrow: 'A little something sweet',
    photo: photos.kenyanBreakfast,
    items: [
      { name: 'Mahamri & Kaimati', description: 'Swahili doughnuts, cardamom syrup', price: 650 },
      { name: 'Swahili Halwa', description: 'Cardamom, saffron and toasted cashew', price: 550 },
      { name: 'Mango & Tamarind Sorbet', description: 'Ripe mango, bright tamarind', price: 480, note: 'V' },
      { name: 'Coconut Cardamom Pudding', description: 'Coconut cream, seasonal tropical fruit', price: 620, note: 'V' },
    ],
  },
  {
    section: 'Tea, coffee & juice',
    eyebrow: 'From Kenya and the coast',
    photo: photos.kenyanBreakfast,
    items: [
      { name: 'Kenyan Chai', description: 'Black tea, milk, ginger and warming spice', price: 350 },
      { name: 'Kenyan Coffee', description: 'Freshly brewed, ask for today’s roast', price: 450 },
      { name: 'Fresh Madafu', description: 'Young coconut, served chilled', price: 500 },
      { name: 'Fresh Passion Juice', description: 'Pressed passion fruit, served chilled', price: 500 },
    ],
  },
  {
    section: 'Coastal coolers',
    eyebrow: 'Made without alcohol',
    photo: photos.kenyanBreakfast,
    items: [
      { name: 'Dawa Cooler', description: 'Honey, lime, ginger and crushed ice', price: 520, note: '0.0%' },
      { name: 'Tamarind Lime Soda', description: 'House tamarind, lime, sparkling water', price: 480, note: '0.0%' },
      { name: 'Hibiscus & Ginger', description: 'Chilled hibiscus tea, fresh ginger', price: 480, note: '0.0%' },
      { name: 'Passion Fruit Spritz', description: 'Passion fruit, lime, sparkling water', price: 520, note: '0.0%' },
    ],
  },
];

const pressReviews: PressReview[] = [
  {
    publication: 'The Indian Ocean',
    year: '01',
    quote: 'Coconut, citrus and the day’s catch bring the coast to the table.',
    author: 'A taste of place',
    context: 'Nyali · Mombasa',
  },
  {
    publication: 'Coastal spice',
    year: '02',
    quote: 'Pilau masala, fresh herbs and tamarind make each plate warm, bright and unmistakably Swahili.',
    author: 'From the kitchen',
    context: 'Kenyan coast · seasonal',
  },
  {
    publication: 'The welcome',
    year: '03',
    quote: 'A shared plate, a cool madafu and time enough to enjoy both.',
    author: 'Karibu',
    context: 'A table in Nyali',
  },
];

const initialReservation: ReservationForm = {
  date: '',
  time: '',
  guests: '2 guests',
  name: '',
  email: '',
  phone: '',
  requests: '',
};

const initialOrderForm: OrderForm = {
  name: '',
  email: '',
  phone: '',
  requests: '',
};

function App() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPage, setMenuPage] = useState(0);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [booking, setBooking] = useState<ReservationForm>(initialReservation);
  const [bookingState, setBookingState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [usdPerKes, setUsdPerKes] = useState<number | null>(null);
  const [rateUpdatedAt, setRateUpdatedAt] = useState<string | null>(null);
  const [currencyState, setCurrencyState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reviewIndex, setReviewIndex] = useState(0);
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev' | null>(null);
  const [lightMode, setLightMode] = useState(() => window.localStorage.getItem('maison-solene-theme') === 'light');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderState, setOrderState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [orderForm, setOrderForm] = useState<OrderForm>(initialOrderForm);
  const menuTouchStart = useRef<number | null>(null);

  useEffect(() => {
    window.localStorage.setItem('maison-solene-theme', lightMode ? 'light' : 'dark');
  }, [lightMode]);

  useEffect(() => {
    const controller = new AbortController();
    const loadExchangeRate = async () => {
      try {
        const response = await fetch('https://open.er-api.com/v6/latest/KES', { signal: controller.signal });
        if (!response.ok) throw new Error(`Exchange-rate request failed with status ${response.status}`);
        const rate = getExchangeRate(await response.json());
        if (!rate) throw new Error('Exchange-rate response did not contain a valid KES-to-USD rate');
        setUsdPerKes(rate.usdPerKes);
        setRateUpdatedAt(rate.updatedAt);
        setCurrencyState('ready');
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Unable to load the KES-to-USD exchange rate', error);
        setCurrencyState('error');
      }
    };

    void loadExchangeRate();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const reviewTimer = window.setInterval(() => {
      setReviewIndex((index) => (index + 1) % pressReviews.length);
    }, 6500);
    const handleScroll = () => setScrolled(window.scrollY > 32);
    const handlePointer = (event: PointerEvent) => {
      document.documentElement.style.setProperty('--cursor-x', `${event.clientX}px`);
      document.documentElement.style.setProperty('--cursor-y', `${event.clientY}px`);
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      setSelectedDish(null);
      setReservationOpen(false);
      setOrderOpen(false);
      setMobileNavOpen(false);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointer);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.clearInterval(reviewTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointer);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const scrollTo = (target: string) => {
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
    setMobileNavOpen(false);
  };

  const openReservation = () => {
    setBookingState('idle');
    setReservationOpen(true);
    setMobileNavOpen(false);
  };

  const handleReservationSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBookingState('submitting');

    if (!supabase) {
      setBookingState('error');
      return;
    }

    const { error } = await supabase.from('reservations').insert({
      reservation_date: booking.date,
      reservation_time: booking.time,
      guest_count: Number.parseInt(booking.guests, 10),
      name: booking.name,
      email: booking.email,
      phone: booking.phone,
      special_requests: booking.requests || null,
    });

    setBookingState(error ? 'error' : 'success');
  };

  const openOrder = () => {
    setOrderState('idle');
    setOrderOpen(true);
    setMobileNavOpen(false);
  };

  const addToOrder = (dish: MenuItem) => {
    setCart((items) => {
      const existing = items.find((item) => item.name === dish.name);
      if (existing) return items.map((item) => item.name === dish.name ? { ...item, quantity: item.quantity + 1 } : item);
      return [...items, { ...dish, quantity: 1 }];
    });
    setSelectedDish(null);
    setMenuOpen(false);
    setOrderState('idle');
    setOrderOpen(true);
  };

  const changeOrderQuantity = (name: string, difference: number) => {
    setCart((items) => items.flatMap((item) => {
      if (item.name !== name) return [item];
      const quantity = item.quantity + difference;
      return quantity > 0 ? [{ ...item, quantity }] : [];
    }));
  };

  const handleOrderSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOrderState('submitting');
    if (!supabase) {
      setOrderState('error');
      return;
    }

    try {
      const { error } = await supabase.from('order_requests').insert({
        customer_name: orderForm.name,
        email: orderForm.email,
        phone: orderForm.phone,
        order_items: cart.map(({ name, quantity }) => ({ name, quantity })),
        special_requests: orderForm.requests || null,
      });
      if (error) {
        console.error('Order request failed', error);
        setOrderState('error');
        return;
      }
      setOrderState('success');
    } catch (error) {
      console.error('Order request failed', error);
      setOrderState('error');
    }
  };

  const currentPage = menuPages[menuPage];
  const nextPage = menuPages[(menuPage + 1) % menuPages.length];
  const cartQuantity = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const formatUsdEstimate = (amount: number) => usdPerKes === null ? 'USD estimate unavailable' : `≈ ${usdFormatter.format(amount * usdPerKes)}`;
  const selectedPage = selectedDish ? menuPages.find((page) => page.items.some((item) => item.name === selectedDish.name)) : null;
  const selectedPhoto = selectedDish ? selectedDish.image ?? selectedPage?.photo : null;
  const selectedExperience = selectedDish && selectedPage && selectedPhoto ? {
    photo: selectedPhoto,
    section: selectedPage.section,
    story: `A taste of the Kenyan coast, served in Nyali. The kitchen builds this plate around ${selectedDish.description.toLowerCase()} and prepares it fresh to order.`,
    technique: 'Prepared fresh to order',
    pairing: 'Ask your host about today’s seasonal selection',
  } : null;
  const currencyNote = currencyState === 'ready'
    ? `USD estimates are approximate and use the rate updated ${rateUpdatedAt} (ExchangeRate-API).`
    : currencyState === 'loading'
      ? 'Loading the live KES-to-USD rate; KSh prices are shown below.'
      : 'USD conversion is unavailable right now; KSh prices remain available.';
  const flipPage = (direction: 'next' | 'prev') => {
    if (turnDirection) return;
    setTurnDirection(direction);
    window.setTimeout(() => {
      setMenuPage((page) => direction === 'next' ? (page + 1) % menuPages.length : (page - 1 + menuPages.length) % menuPages.length);
      setTurnDirection(null);
    }, 650);
  };
  const previousPage = () => flipPage('prev');
  const advancePage = () => flipPage('next');
  const handleBookPageClick = (event: ReactMouseEvent<HTMLElement>, direction: 'next' | 'prev') => {
    if (window.matchMedia('(max-width: 600px)').matches) {
      const { left, width } = event.currentTarget.getBoundingClientRect();
      flipPage(event.clientX - left >= width / 2 - 1 ? 'next' : 'prev');
      return;
    }
    flipPage(direction);
  };
  const handleMenuTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    menuTouchStart.current = event.changedTouches[0]?.clientX ?? null;
  };
  const handleMenuTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (menuTouchStart.current === null) return;
    const distance = event.changedTouches[0].clientX - menuTouchStart.current;
    menuTouchStart.current = null;
    if (Math.abs(distance) < 48) return;
    if (distance < 0) advancePage();
    else previousPage();
  };

  return (
    <div className={`app-shell ${lightMode ? 'light-mode' : ''}`}>
      <div className="cursor-orb" aria-hidden="true" />
      <div className="pour-line" aria-hidden="true"><span /></div>

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <button className="wordmark" onClick={() => scrollTo('home')} aria-label="Maison Solène home">
          <span className="wordmark-mark">MS</span>
          <span className="wordmark-text">Maison <em>Solène</em></span>
        </button>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button key={item.target} onClick={() => scrollTo(item.target)}>{item.label}</button>
          ))}
        </nav>
        <button
          className={`header-order${cartQuantity > 0 ? ' has-items' : ''}`}
          type="button"
          onClick={openOrder}
          aria-label={`Open order${cartQuantity ? `, ${cartQuantity} item${cartQuantity === 1 ? '' : 's'}` : ''}`}
          aria-haspopup="dialog"
          aria-expanded={orderOpen}
        >
          <span className="header-order-icon" aria-hidden="true"><ShoppingBag size={17} /></span>
          <span className="header-order-label">Order</span>
          {cartQuantity > 0 && <span className="header-order-count" aria-hidden="true">{cartQuantity}</span>}
        </button>
        <button className="theme-toggle" onClick={() => setLightMode((mode) => !mode)} aria-label={lightMode ? 'Switch to dark mode' : 'Switch to light mode'} title={lightMode ? 'Switch to dark mode' : 'Switch to light mode'}>{lightMode ? <Moon size={16} /> : <Sun size={16} />}</button>
        <button className="header-booking" onClick={openReservation}>Book a table <ArrowUpRight size={15} /></button>
        <button className="mobile-menu-trigger" type="button" onClick={() => setMobileNavOpen(!mobileNavOpen)} aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileNavOpen} aria-controls="mobile-nav-panel">
          {mobileNavOpen ? <X size={22} /> : <MenuIcon size={22} />}
        </button>
      </header>

      {mobileNavOpen && (
        <nav className="mobile-nav-panel" id="mobile-nav-panel" aria-label="Mobile navigation">
          {navItems.map((item, index) => (
            <button key={item.target} onClick={() => scrollTo(item.target)}>
              <span>0{index + 1}</span>{item.label}<ArrowUpRight size={18} />
            </button>
          ))}
          <button className="mobile-nav-book" type="button" onClick={openReservation}>Book a table <ArrowUpRight size={18} /></button>
          <button className="mobile-nav-order" type="button" onClick={openOrder} aria-haspopup="dialog" aria-expanded={orderOpen} aria-label={`Open order${cartQuantity ? `, ${cartQuantity} item${cartQuantity === 1 ? '' : 's'}` : ''}`}>
            <span>Your order</span>
            {cartQuantity > 0 && <span className="mobile-order-count">{cartQuantity} {cartQuantity === 1 ? 'item' : 'items'}</span>}
            <ShoppingBag size={18} aria-hidden="true" />
          </button>
          <button className="mobile-nav-theme" type="button" onClick={() => setLightMode((mode) => !mode)}><span>{lightMode ? 'Dark room' : 'Light room'}</span>{lightMode ? <Moon size={17} /> : <Sun size={17} />}</button>
        </nav>
      )}

      <main>
        <section className="hero" id="home">
          <div className="hero-image" style={{ backgroundImage: `url(${photos.nyaliBeach.src})` }} />
          <div className="hero-overlay" />
          <div className="hero-grain" />
          <div className="hero-copy">
            <p className="eyebrow light"><span /> Nyali · Mombasa · Kenya</p>
            <h1>Swahili coast<br /><i>at the table.</i></h1>
            <p className="hero-intro">A warm Mombasa welcome, coastal flavours and an unhurried table on Beach Road in Nyali.</p>
            <div className="hero-actions">
              <button className="button button-gold" onClick={() => scrollTo('experience')}>Taste the coast <ArrowDown size={16} /></button>
              <button className="text-button light" onClick={() => scrollTo('menu')}>Explore the menu <ArrowUpRight size={16} /></button>
            </div>
          </div>
          <div className="hero-object" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="cup-shadow" />
            <div className="hero-cup">
              <div className="cup-rim"><span /></div>
              <div className="cup-body" />
              <div className="cup-handle" />
              <div className="cup-saucer" />
            </div>
            <span className="ingredient ingredient-one">✦</span>
            <span className="ingredient ingredient-two">·</span>
            <span className="ingredient ingredient-three">✦</span>
          </div>
          <div className="hero-meta"><span>Beach Road · Nyali</span><ArrowDown size={14} /></div>
          <a className="photo-credit hero-photo-credit" href={photos.nyaliBeach.creditUrl} target="_blank" rel="noreferrer">
            Photo: {photos.nyaliBeach.credit} · <span>{photos.nyaliBeach.license}</span>
          </a>
          <div className="hero-index">01 <span>/</span> 05</div>
        </section>

        <section className="story section-cream" id="story">
          <div className="story-stamp">The<br />pour<br /><span>01</span></div>
          <div className="story-heading">
            <p className="eyebrow dark"><span /> The Swahili coast, in Nyali</p>
            <h2>Rooted in place,<br />made for <i>sharing.</i></h2>
          </div>
          <div className="story-image image-reveal">
            <img src={photos.mombasaPlate.src} alt={photos.mombasaPlate.alt} />
            <a className="photo-credit story-photo-credit" href={photos.mombasaPlate.creditUrl} target="_blank" rel="noreferrer">
              Photo: {photos.mombasaPlate.credit} · {photos.mombasaPlate.license}
            </a>
          </div>
          <div className="story-copy">
            <p className="large-copy">Mombasa’s table is generous: fragrant pilau, fresh-caught seafood, coconut-rich sauces and plates made to pass around.</p>
            <p>Maison Solène brings the flavours of the Kenyan coast to Beach Road, Nyali. We celebrate Swahili food traditions with local produce, warm hospitality and time to enjoy the moment.</p>
            <button className="text-button dark" onClick={() => scrollTo('chef')}>Our coastal approach <ArrowUpRight size={16} /></button>
          </div>
          <div className="story-aside"><span>01</span><div /> <span>05</span></div>
        </section>

        <section className="experience section-espresso" id="experience">
          <div className="section-topline"><p className="eyebrow light"><span /> A taste of the Kenyan coast</p><span className="section-count">02 / 05</span></div>
          <div className="experience-heading"><h2>Coastal<br /><i>traditions.</i></h2><p>Fresh ingredients, familiar Swahili flavours and a relaxed Nyali welcome, made for sharing at your own pace.</p></div>
          <div className="experience-gallery">
            <article className="experience-card card-tall">
              <img src={photos.lamuStreet.src} alt={photos.lamuStreet.alt} />
              <a className="photo-credit card-photo-credit" href={photos.lamuStreet.creditUrl} target="_blank" rel="noreferrer">Photo: {photos.lamuStreet.credit} · {photos.lamuStreet.license}</a>
              <div className="card-shade" /><div className="card-label"><span>01</span><h3>Street-food<br /><i>favourites.</i></h3><ArrowUpRight size={18} /></div>
            </article>
            <article className="experience-card card-wide">
              <img src={photos.swahiliPilau.src} alt={photos.swahiliPilau.alt} />
              <a className="photo-credit card-photo-credit" href={photos.swahiliPilau.creditUrl} target="_blank" rel="noreferrer">Photo: {photos.swahiliPilau.credit} · {photos.swahiliPilau.license}</a>
              <div className="card-shade" /><div className="card-label"><span>02</span><h3>Spice<br /><i>and sharing.</i></h3><ArrowUpRight size={18} /></div>
            </article>
            <article className="experience-note"><Sparkles size={19} /><p>“Karibu” means welcome. Come as you are and make time for one more plate.</p><span>Karibu · Welcome</span></article>
          </div>
          <div className="experience-footer"><span>Move through the evening <ArrowRight size={15} /></span><span className="scroll-arrows"><ArrowLeft size={15} /><ArrowRight size={15} /></span></div>
        </section>

        <section className="press-section section-cream" id="press">
          <div className="press-orbit press-orbit-one" /><div className="press-orbit press-orbit-two" />
          <div className="section-topline"><p className="eyebrow dark"><span /> Flavours of the coast</p><span className="section-count press-count">03 / 06</span></div>
          <div className="press-heading"><p className="eyebrow gold">A taste of place</p><h2>Coast, at<br /><i>the table.</i></h2><p>Coconut, citrus, pilau masala and the day’s catch: ingredients that tell the story of Mombasa.</p></div>
          <div className="press-feature"><div className="press-publication"><span className="press-mark">M</span><strong>{pressReviews[reviewIndex].publication}</strong><span>{pressReviews[reviewIndex].year}</span></div><blockquote>“{pressReviews[reviewIndex].quote}”</blockquote><div className="press-attribution"><span>{pressReviews[reviewIndex].author}</span><span>{pressReviews[reviewIndex].context}</span></div><div className="press-controls"><div>{pressReviews.map((review, index) => <button key={review.publication} className={index === reviewIndex ? 'is-active' : ''} onClick={() => setReviewIndex(index)} aria-label={`Show review ${index + 1}`} />)}</div><span><button onClick={() => setReviewIndex((index) => (index - 1 + pressReviews.length) % pressReviews.length)} aria-label="Previous review"><ArrowLeft size={16} /></button><button onClick={() => setReviewIndex((index) => (index + 1) % pressReviews.length)} aria-label="Next review"><ArrowRight size={16} /></button></span></div></div>
          <div className="press-notes"><div><span>01</span><p>Fresh coconut<br /><strong>Coastal staple</strong></p></div><div><span>02</span><p>Pilau masala<br /><strong>Warm spice</strong></p></div><div><span>03</span><p>Tamarind & lime<br /><strong>Sweet · sour · bright</strong></p></div></div>
        </section>

        <section className="menu-section section-burgundy" id="menu">
          <div className="menu-spark" aria-hidden="true">✦</div>
          <div className="section-topline"><p className="eyebrow light"><span /> Suggested Nyali pricing · KSh</p><span className="section-count">04 / 06</span></div>
          <div className="menu-intro"><div><p className="eyebrow gold">The Maison menu</p><h2>Turn the<br /><i>page.</i></h2></div><div className="menu-intro-copy"><p>Explore Swahili coast favourites and seasonal dishes. Prices are suggested estimates in Kenyan shillings; USD equivalents are approximate.</p><button className="button button-outline" onClick={() => { setMenuPage(0); setMenuOpen(true); }}>Open the menu <ArrowUpRight size={16} /></button></div></div>
          <div className="menu-preview" onClick={() => { setMenuPage(0); setMenuOpen(true); }} role="button" tabIndex={0} aria-label="Open the Maison Solène menu" onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              setMenuPage(0);
              setMenuOpen(true);
            }
          }}>
            <div className="preview-cover"><span className="preview-crest">✦</span><span className="preview-name">Maison<br /><i>Solène</i></span><span className="preview-rule" /><span className="preview-detail">Taste the Swahili coast</span></div>
            <div className="preview-page"><p>From the coast</p><strong>Coast · Spice · Sea</strong><span>Turn to explore <ArrowRight size={14} /></span></div>
            <div className="preview-cover-back"><span>MS</span></div>
          </div>
        </section>

        <section className="chef-section section-cream" id="chef">
          <div className="chef-image"><img src={photos.mbaazi.src} alt={photos.mbaazi.alt} /><a className="photo-credit card-photo-credit" href={photos.mbaazi.creditUrl} target="_blank" rel="noreferrer">Photo: {photos.mbaazi.credit} · {photos.mbaazi.license}</a><div className="chef-image-caption">Swahili coast · Mombasa</div></div>
          <div className="chef-copy"><p className="eyebrow dark"><span /> From the Kenyan coast</p><h2>Rooted in<br /><i>tradition.</i></h2><p className="large-copy">Coconut, spice, fresh seafood and the generous spirit of the Swahili table.</p><p>Our menu draws on the flavours of Mombasa and the wider coast, with local ingredients and familiar dishes prepared for an easy, shared meal in Nyali.</p><button className="text-button dark" onClick={() => scrollTo('menu')}>Explore the menu <ArrowUpRight size={16} /></button><div className="chef-signature">Karibu <span>Beach Road · Nyali</span></div></div>
        </section>

        <section className="reservation-section" id="reservations">
          <div className="reservation-background" style={{ backgroundImage: `url(${photos.nyaliBeach.src})` }} /><div className="reservation-overlay" />
          <div className="reservation-content"><p className="eyebrow light"><span /> Beach Road · Nyali</p><h2>Make time<br /><i>for the coast.</i></h2><p>Join us in Mombasa for coastal flavours, a relaxed welcome and a table worth sharing.</p><button className="button button-gold" onClick={openReservation}>Request a table <CalendarDays size={16} /></button><span className="reservation-note">Send a request and we’ll confirm availability</span></div>
          <div className="reservation-side"><span>06</span><div /><span>06</span></div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="footer-top">
          <div className="footer-brand"><div className="footer-mark">MS</div><h2>Maison <i>Solène</i></h2><p>Swahili coast dining.<br />Beach Road, Nyali, Mombasa.</p></div>
          <div className="footer-address"><p className="footer-label">Find us</p><p>Beach Road<br />Nyali, Mombasa<br /><span>Kenya</span></p><a href="https://www.google.com/maps/search/?api=1&query=Beach+Road+Nyali+Mombasa+Kenya" target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14} /></a></div>
          <div className="footer-hours"><p className="footer-label">Plan your visit</p><p>Request a table<br /><span>We’ll confirm availability</span></p><button className="footer-reserve-link" type="button" onClick={openReservation}>Make a reservation <ArrowRight size={16} /></button></div>
          <div className="footer-newsletter"><p className="footer-label">Price guide</p><p className="footer-currency-copy">Menu prices are suggested estimates in Kenyan shillings. USD equivalents are approximate.</p><p className="footer-currency-status" aria-live="polite">{currencyNote}</p><a href="https://www.exchangerate-api.com/docs/free" target="_blank" rel="noreferrer">Rate source: ExchangeRate-API <ArrowUpRight size={14} /></a></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Maison Solène</span><span>Made for the long table <span className="footer-dot">●</span></span><button onClick={() => scrollTo('home')}>Back to top <ArrowUp size={14} /></button></div>
      </footer>

      {menuOpen && (
        <div className="modal-backdrop menu-modal" role="dialog" aria-modal="true" aria-label="Maison Solène menu">
          <button className="modal-close" type="button" onClick={() => { setMenuOpen(false); setSelectedDish(null); }} aria-label="Close menu"><X size={20} /></button>
          <div className={`book-shell ${turnDirection ? `is-turning turn-${turnDirection}` : ''}`} role="group" aria-label="Interactive menu pages" onTouchStart={handleMenuTouchStart} onTouchEnd={handleMenuTouchEnd}>
            <div className="book-spine" />
            {turnDirection && <div className={`book-turning-page turn-${turnDirection}`} aria-hidden="true"><span>Maison Solène</span></div>}
            <article className="book-page book-left" onClick={(event) => handleBookPageClick(event, 'prev')}>
            <p className="book-eyebrow">Nyali · Mombasa · Kenya</p>
              <h3>{currentPage.section}</h3>
              <span className="book-page-rule" />
              <p className="book-eyebrow">{currentPage.eyebrow}</p>
              {currentPage.items.map((item) => (
                <button className="book-item" type="button" key={item.name} aria-label={`Explore ${item.name}, ${formatKes(item.price)}, ${formatUsdEstimate(item.price)}`} onClick={(event) => { event.stopPropagation(); setSelectedDish(item); }}>
                  <span className="book-item-copy"><span className="book-item-title">{item.name} {item.note && <small>{item.note}</small>}</span><span className="book-item-description">{item.description}</span></span>
                  <span className="book-item-price"><strong>{formatKes(item.price)}</strong><small>{formatUsdEstimate(item.price)}</small></span>
                </button>
              ))}
              <span className="book-number">{String(menuPage + 1).padStart(2, '0')}</span>
            </article>
            <article className="book-page book-right" onClick={(event) => handleBookPageClick(event, 'next')}>
              <p className="book-eyebrow">From the coast</p>
              <div className="book-illustration"><div className="illustration-ring" /><div className="illustration-cup"><span /></div><div className="illustration-steam" /></div>
              <h3>{nextPage.section}</h3>
              <span className="book-page-rule" />
              <p className="book-eyebrow">{nextPage.eyebrow}</p>
              {nextPage.items.slice(0, 3).map((item) => (
                <button className="book-item" type="button" key={item.name} aria-label={`Explore ${item.name}, ${formatKes(item.price)}, ${formatUsdEstimate(item.price)}`} onClick={(event) => { event.stopPropagation(); setSelectedDish(item); }}>
                  <span className="book-item-copy"><span className="book-item-title">{item.name} {item.note && <small>{item.note}</small>}</span><span className="book-item-description">{item.description}</span></span>
                  <span className="book-item-price"><strong>{formatKes(item.price)}</strong><small>{formatUsdEstimate(item.price)}</small></span>
                </button>
              ))}
              <span className="book-number">{String(menuPage + 2).padStart(2, '0')}</span>
            </article>
          </div>
          <div className="book-guide" aria-label="How to use the menu">
            <span><ChevronLeft size={13} /> Tap left side or swipe right to go back</span>
            <span><Sparkles size={13} /> Tap a dish to view details</span>
            <span>Tap right side or swipe left to continue <ChevronRight size={13} /></span>
          </div>
          <div className={`book-controls ${turnDirection ? 'is-disabled' : ''}`} role="group" aria-label="Menu page controls">
            <button type="button" onClick={previousPage} disabled={Boolean(turnDirection)} aria-label="Previous menu page"><ChevronLeft size={18} /> Previous</button>
            <span aria-live="polite">{menuPage + 1} / {menuPages.length}</span>
            <button type="button" onClick={advancePage} disabled={Boolean(turnDirection)} aria-label="Next menu page">Next <ChevronRight size={18} /></button>
          </div>
          <p className="menu-currency-note" role="status">{currencyNote} Prices are suggested estimates; please confirm availability when booking.</p>
        </div>
      )}

      {selectedDish && selectedExperience && (
        <div className="dish-detail-overlay" role="dialog" aria-modal="true" aria-label={`${selectedDish.name} details`}>
          <button className="modal-close" onClick={() => setSelectedDish(null)} aria-label="Close dish details"><X size={20} /></button>
          <div className="dish-detail-card">
            <div className="dish-detail-visual"><img src={selectedExperience.photo.src} alt={selectedExperience.photo.alt} /><div className="dish-detail-glow" /><div className="dish-detail-ring ring-one" /><div className="dish-detail-ring ring-two" /><span className="dish-detail-number">MS · {String(menuPage + 1).padStart(2, '0')}</span><a className="dish-photo-credit" href={selectedExperience.photo.creditUrl} target="_blank" rel="noreferrer">Representative photo · {selectedExperience.photo.credit} · <span>{selectedExperience.photo.license}</span></a></div>
            <div className="dish-detail-copy"><p className="eyebrow gold">{selectedExperience.section} · {selectedDish.note ?? 'Maison Solène'}</p><h2>{selectedDish.name}</h2><p className="dish-detail-lede">{selectedDish.description}</p><p className="dish-detail-price">{formatKes(selectedDish.price)} <small>{formatUsdEstimate(selectedDish.price)}</small></p><p className="dish-detail-story">{selectedExperience.story}</p><div className="dish-detail-specs"><div><span>Preparation</span><strong>{selectedExperience.technique}</strong></div><div><span>Seasonal note</span><strong>{selectedExperience.pairing}</strong></div></div><div className="dish-detail-actions"><button className="button button-gold" onClick={() => addToOrder(selectedDish)}><ShoppingBag size={16} /> Add to order</button><a className="text-button light" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${selectedDish.name} Swahili coast recipe`)}`} target="_blank" rel="noreferrer">Explore the dish <ArrowUpRight size={16} /></a><button className="text-button light" onClick={() => setSelectedDish(null)}>Return to menu <ArrowLeft size={16} /></button></div><div className="dish-detail-steps"><span><b>01</b> Gather</span><span><b>02</b> Spice</span><span><b>03</b> Prepare</span><span><b>04</b> Share</span></div></div>
          </div>
        </div>
      )}

      {orderOpen && (
        <div className="modal-backdrop order-modal" role="dialog" aria-modal="true" aria-label="Your order">
          <button className="modal-close" onClick={() => setOrderOpen(false)} aria-label="Close order"><X size={20} /></button>
          <div className="order-panel">
            {orderState === 'success' ? <div className="booking-success"><div className="success-icon"><Check size={24} /></div><p className="eyebrow gold">Request received</p><h2>Asante<br /><i>karibu.</i></h2><p>Your order request is with our team. We will confirm availability and final pricing with you at {orderForm.email}.</p><button className="button button-gold" onClick={() => { setOrderOpen(false); setCart([]); setOrderForm(initialOrderForm); setOrderState('idle'); }}>Close <ArrowRight size={16} /></button></div> : <><div className="order-heading"><p className="eyebrow gold">From the coast</p><h2>Your<br /><i>order.</i></h2><p>Choose a few plates to enjoy at your table. We will confirm availability and the final details with you.</p></div>{cart.length === 0 ? <div className="order-empty"><ShoppingBag size={24} /><p>Your order is waiting for its first plate.</p><button className="text-button dark" onClick={() => { setOrderOpen(false); setMenuOpen(true); }}>Explore the menu <ArrowRight size={16} /></button></div> : <><div className="order-lines">{cart.map((item) => <div className="order-line" key={item.name}><div><strong>{item.name}</strong><span>{item.description}</span></div><div className="order-line-actions"><div className="order-line-price"><strong>{formatKes(item.price * item.quantity)}</strong><small>{formatUsdEstimate(item.price * item.quantity)}</small></div><div className="mini-stepper"><button type="button" onClick={() => changeOrderQuantity(item.name, -1)} aria-label={`Remove one ${item.name}`}><Minus size={12} /></button><span>{item.quantity}</span><button type="button" onClick={() => changeOrderQuantity(item.name, 1)} aria-label={`Add one ${item.name}`}><Plus size={12} /></button></div></div></div>)}</div><div className="order-total"><span>Estimated total</span><strong>{formatKes(cartTotal)}<small>{formatUsdEstimate(cartTotal)}</small></strong></div><p className="order-currency-note">{currencyNote} Prices are suggested estimates and are not a payment quote.</p><form className="booking-form order-form" onSubmit={handleOrderSubmit}><label><span>Your name</span><input required type="text" placeholder="First and last name" value={orderForm.name} onChange={(event) => setOrderForm({ ...orderForm, name: event.target.value })} /></label><div className="form-row"><label><span>Email</span><input required type="email" placeholder="you@example.com" value={orderForm.email} onChange={(event) => setOrderForm({ ...orderForm, email: event.target.value })} /></label><label><span>Phone</span><input required type="tel" placeholder="+254 7XX XXX XXX" value={orderForm.phone} onChange={(event) => setOrderForm({ ...orderForm, phone: event.target.value })} /></label></div><label><span>Notes for the kitchen</span><textarea rows={3} placeholder="Dietary notes, timing, or a little something else..." value={orderForm.requests} onChange={(event) => setOrderForm({ ...orderForm, requests: event.target.value })} /></label>{orderState === 'error' && <p className="form-error">We could not send that order request just now. Please try again.</p>}<button className="button button-gold submit-button" disabled={orderState === 'submitting'}>{orderState === 'submitting' ? 'Sending your request...' : 'Request this order'} <ArrowRight size={16} /></button><p className="form-fineprint">This is an order request, not a payment. We will confirm availability and final pricing.</p></form></>}</>}
          </div>
        </div>
      )}

      {reservationOpen && (
        <div className="modal-backdrop reservation-modal" role="dialog" aria-modal="true" aria-label="Reserve a table">
          <button className="modal-close" onClick={() => setReservationOpen(false)} aria-label="Close reservation"><X size={20} /></button>
          <div className="reservation-panel">
            {bookingState === 'success' ? <div className="booking-success"><div className="success-icon"><Check size={24} /></div><p className="eyebrow gold">Request received</p><h2>We’ll be<br /><i>in touch.</i></h2><p>We’ve received your request for {booking.guests} on {booking.date}. Our team will confirm availability using {booking.email}.</p><button className="button button-gold" onClick={() => setReservationOpen(false)}>Close <ArrowRight size={16} /></button></div> : <><div className="reservation-panel-heading"><p className="eyebrow gold">Reservations · Nyali</p><h2>Find your<br /><i>place.</i></h2><p>Request a table at Beach Road, Nyali, Mombasa. Our team will confirm availability with you.</p></div><form className="booking-form" onSubmit={handleReservationSubmit}><div className="form-row"><label><span>Date</span><div className="input-wrap"><CalendarDays size={16} /><input type="date" required value={booking.date} onChange={(event) => setBooking({ ...booking, date: event.target.value })} /></div></label><label><span>Time</span><div className="input-wrap"><Clock3 size={16} /><select required value={booking.time} onChange={(event) => setBooking({ ...booking, time: event.target.value })}><option value="" disabled>Select time</option><option>17:30</option><option>18:00</option><option>19:00</option><option>19:30</option><option>20:00</option><option>21:00</option></select><ChevronDown size={15} /></div></label></div><label><span>Number of guests</span><div className="guest-stepper"><button type="button" onClick={() => { const count = Number.parseInt(booking.guests, 10); setBooking({ ...booking, guests: count <= 2 ? '1 guest' : `${count - 1} guests` }); }}><Minus size={15} /></button><span>{booking.guests}</span><button type="button" onClick={() => setBooking({ ...booking, guests: `${Math.min(12, Number.parseInt(booking.guests) + 1)} guests` })}><Plus size={15} /></button></div></label><label><span>Your name</span><input required type="text" placeholder="First and last name" value={booking.name} onChange={(event) => setBooking({ ...booking, name: event.target.value })} /></label><div className="form-row"><label><span>Email</span><input required type="email" placeholder="you@example.com" value={booking.email} onChange={(event) => setBooking({ ...booking, email: event.target.value })} /></label><label><span>Phone (include +254)</span><input required type="tel" placeholder="+254 7XX XXX XXX" value={booking.phone} onChange={(event) => setBooking({ ...booking, phone: event.target.value })} /></label></div><label><span>Anything we should know?</span><textarea rows={3} placeholder="A birthday, dietary note, or a little something else..." value={booking.requests} onChange={(event) => setBooking({ ...booking, requests: event.target.value })} /></label>{bookingState === 'error' && <p className="form-error">We could not send that request just now. Please try again.</p>}<button className="button button-gold submit-button" disabled={bookingState === 'submitting'}>{bookingState === 'submitting' ? 'Sending your request...' : 'Request a table'} <ArrowRight size={16} /></button><p className="form-fineprint">Your request is not a confirmed booking. We’ll use your contact details to respond.</p></form></>}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
