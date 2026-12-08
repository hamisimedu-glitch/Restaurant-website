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
  Instagram,
  Mail,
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
  price: string;
  note?: string;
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

const images = {
  hero: 'https://images.pexels.com/photos/11439366/pexels-photo-11439366.jpeg?auto=compress&cs=tinysrgb&w=1800',
  dish: 'https://images.pexels.com/photos/24186303/pexels-photo-24186303.jpeg?auto=compress&cs=tinysrgb&w=1200',
  kitchen: 'https://images.pexels.com/photos/2403392/pexels-photo-2403392.jpeg?auto=compress&cs=tinysrgb&w=1200',
  salmon: 'https://images.pexels.com/photos/29168406/pexels-photo-29168406.jpeg?auto=compress&cs=tinysrgb&w=1200',
  table: 'https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg?auto=compress&cs=tinysrgb&w=1600',
  chef: 'https://images.pexels.com/photos/8477058/pexels-photo-8477058.jpeg?auto=compress&cs=tinysrgb&w=1000',
};

const navItems = [
  { label: 'Our story', target: 'story' },
  { label: 'Experience', target: 'experience' },
  { label: 'Press', target: 'press' },
  { label: 'Menu', target: 'menu' },
  { label: 'Reservations', target: 'reservations' },
  { label: 'Contact', target: 'contact' },
];

const menuPages: MenuPage[] = [
  {
    section: 'Signature starters',
    eyebrow: 'To begin',
    items: [
      { name: 'Charred Celeriac', description: 'Cultured cream, hazelnut, black garlic', price: '18' },
      { name: 'Yellowfin Crudo', description: 'Bergamot, smoked oil, finger lime', price: '24', note: 'Raw' },
      { name: 'Ember Potato', description: 'Aged comté, lovage, onion ash', price: '16' },
      { name: 'The Garden', description: 'Fermented tomato, young herbs, whey', price: '19', note: 'V' },
    ],
  },
  {
    section: 'Main courses',
    eyebrow: 'At the centre',
    items: [
      { name: 'Miso Glazed Cod', description: 'Celeriac silk, sea herbs, dashi', price: '38' },
      { name: 'Coal-Roasted Duck', description: 'Blackberry, burnt brassica, jus', price: '42' },
      { name: 'Wild Mushroom Risotto', description: 'Barley miso, parmesan, truffle', price: '32', note: 'V' },
      { name: 'Dry-Aged Ribeye', description: 'Cafe de Paris, embered shallot', price: '54', note: 'For two' },
    ],
  },
  {
    section: "Chef's specials",
    eyebrow: 'The changing plate',
    items: [
      { name: 'The Solène Tasting', description: 'Seven courses chosen by the kitchen', price: '125' },
      { name: 'Ember & Sea', description: 'Four courses, wine pairing optional', price: '82' },
      { name: 'Market Table', description: 'Vegetable-led tasting menu', price: '72', note: 'V' },
      { name: 'After Dark', description: 'A late-night menu of small plates', price: '58' },
    ],
  },
  {
    section: 'Seafood selection',
    eyebrow: 'From colder waters',
    items: [
      { name: 'Scallop & Coffee', description: 'Brown butter, caviar, chicory', price: '29' },
      { name: 'Fire-Roasted Octopus', description: 'White bean, saffron, preserved lemon', price: '31' },
      { name: 'Whole Turbot', description: 'Champagne beurre blanc, sea vegetables', price: '78', note: 'For two' },
      { name: 'Cured Trout', description: 'Juniper, rye crisp, horseradish', price: '22' },
    ],
  },
  {
    section: 'Desserts',
    eyebrow: 'A sweet finish',
    items: [
      { name: 'Burnt Honey', description: 'Milk ice, pollen, sourdough crumb', price: '15' },
      { name: 'Chocolate & Olive', description: '70% ganache, arbequina, cocoa nib', price: '16' },
      { name: 'Pear in Five Acts', description: 'Vanilla, verjus, almond, thyme', price: '15', note: 'V' },
      { name: 'Cheese Cart', description: 'A selection of affinaged French cheeses', price: '19' },
    ],
  },
  {
    section: 'Coffee & beverages',
    eyebrow: 'The final pour',
    items: [
      { name: 'House Espresso', description: 'Solène blend, cacao, orange peel', price: '6' },
      { name: 'Ember Cappuccino', description: 'Single origin, brown sugar foam', price: '8' },
      { name: 'Cascara Old Fashioned', description: 'Cascara, rye, bitters, orange', price: '16' },
      { name: 'Cellar Selection', description: 'Please ask for our current pours', price: 'MP' },
    ],
  },
  {
    section: 'Signature drinks',
    eyebrow: 'Beyond the plate',
    items: [
      { name: 'The First Light', description: 'Pear, fino sherry, saffron, tonic', price: '17' },
      { name: 'Velvet Smoke', description: 'Mezcal, coffee, cacao, sea salt', price: '18' },
      { name: 'No. 07', description: 'Grapefruit, rosemary, verjus, soda', price: '13', note: '0.0%' },
      { name: 'Night Bloom', description: 'Bourbon, black tea, cherry, spice', price: '18' },
    ],
  },
];

const pressReviews: PressReview[] = [
  {
    publication: 'Monocle',
    year: '2024',
    quote: 'A dinner that feels less like a reservation and more like being let in on a secret.',
    author: 'Sofia Lind',
    context: 'Guest review · Copenhagen',
  },
  {
    publication: 'The World of Fine Wine',
    year: '2024',
    quote: 'Solène understands that hospitality is an ingredient. The room, the pour, the pause — all perfectly seasoned.',
    author: 'Matthias Krug',
    context: 'Restaurant review · 93 points',
  },
  {
    publication: 'Kinfolk',
    year: '2023',
    quote: 'The kind of place that makes an ordinary Tuesday feel like an occasion worth dressing for.',
    author: 'Amelia Hart',
    context: 'Guest review · A long table',
  },
];

const dishExperiences: Record<string, { image: string; story: string; technique: string; pairing: string }> = {
  'Charred Celeriac': { image: images.dish, story: 'A whole celeriac is buried in embers until its edges take on a deep, almost coffee-like bitterness. Cultured cream and toasted hazelnut bring it back into balance.', technique: 'Ember-roasted · 6 hours', pairing: 'Aged white Burgundy' },
  'Miso Glazed Cod': { image: images.salmon, story: 'Line-caught cod is brushed with our house miso glaze, then finished over flame. Sea herbs and a clear dashi keep the plate bright, mineral and precise.', technique: 'Binchotan grilled · 8 minutes', pairing: 'Junmai sake · chilled' },
  'Coal-Roasted Duck': { image: images.kitchen, story: 'The breast is aged, coal-roasted and rested before its skin is lacquered with blackberry jus. Burnt brassica gives the dish a quiet, savoury depth.', technique: 'Coal-roasted · 2 days aged', pairing: 'Northern Rhône Syrah' },
  'Wild Mushroom Risotto': { image: images.dish, story: 'A slow, almost meditative risotto built from barley miso, wild mushrooms and a final fold of aged parmesan. Earthy, glossy and quietly generous.', technique: 'Slow stirred · 22 minutes', pairing: 'Etna Rosso · 2022' },
  'Burnt Honey': { image: images.dish, story: 'Honey is taken just past the point of sweetness, then layered with milk ice, pollen and sourdough crumb for a finish that is floral, smoky and familiar.', technique: 'Caramelised · served tableside', pairing: 'Late harvest Riesling' },
};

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
  const [newsletterEmail, setNewsletterEmail] = useState('');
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

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNewsletterEmail('');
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
  const cartTotal = cart.reduce((total, item) => total + (Number.parseFloat(item.price) || 0) * item.quantity, 0);
  const selectedExperience = selectedDish ? dishExperiences[selectedDish.name] ?? {
    image: selectedDish.name.toLowerCase().includes('drink') || selectedDish.name.toLowerCase().includes('coffee') ? images.hero : images.dish,
    story: `${selectedDish.name} is a composed expression of the season, built around ${selectedDish.description.toLowerCase()}. Every element is finished to order and served at its most expressive moment.`,
    technique: 'Finished to order · from the kitchen',
    pairing: 'Ask your host for tonight’s pairing',
  } : null;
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
          <div className="hero-image" style={{ backgroundImage: `url(${images.hero})` }} />
          <div className="hero-overlay" />
          <div className="hero-grain" />
          <div className="hero-copy">
            <p className="eyebrow light"><span /> Est. 2014 · Copenhagen</p>
            <h1>Where taste<br /><i>becomes</i> an experience.</h1>
            <p className="hero-intro">An extraordinary meeting of flavour, atmosphere and artistry, poured slowly into every evening.</p>
            <div className="hero-actions">
              <button className="button button-gold" onClick={() => scrollTo('experience')}>Explore the experience <ArrowDown size={16} /></button>
              <button className="text-button light" onClick={() => scrollTo('menu')}>Discover our menu <ArrowUpRight size={16} /></button>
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
          <div className="hero-meta"><span>Scroll to pour</span><ArrowDown size={14} /></div>
          <div className="hero-index">01 <span>/</span> 05</div>
        </section>

        <section className="story section-cream" id="story">
          <div className="story-stamp">The<br />pour<br /><span>01</span></div>
          <div className="story-heading">
            <p className="eyebrow dark"><span /> A place for the unhurried</p>
            <h2>The night begins<br />with <i>a little</i> wonder.</h2>
          </div>
          <div className="story-image image-reveal"><img src={images.dish} alt="Artfully plated dish with herbs on a dark plate" /></div>
          <div className="story-copy">
            <p className="large-copy">We believe the most memorable meals are not rushed. They unfold — a first pour, a flicker of candlelight, a plate arriving exactly when the conversation finds its rhythm.</p>
            <p>At Maison Solène, our kitchen follows the seasons and our dining room follows your pace. Every element is considered, from the warmth of the room to the last note in the glass.</p>
            <button className="text-button dark" onClick={() => scrollTo('chef')}>Meet the people behind the table <ArrowUpRight size={16} /></button>
          </div>
          <div className="story-aside"><span>01</span><div /> <span>05</span></div>
        </section>

        <section className="experience section-espresso" id="experience">
          <div className="section-topline"><p className="eyebrow light"><span /> The Maison experience</p><span className="section-count">02 / 05</span></div>
          <div className="experience-heading"><h2>A menu of<br /><i>moments.</i></h2><p>Our kitchen is a conversation between fire, earth and time. This is the part where you stop looking at the clock.</p></div>
          <div className="experience-gallery">
            <article className="experience-card card-tall">
              <img src={images.kitchen} alt="Chef plating a dish in a dim kitchen" />
              <div className="card-shade" /><div className="card-label"><span>01</span><h3>Craft,<br /><i>in motion.</i></h3><ArrowUpRight size={18} /></div>
            </article>
            <article className="experience-card card-wide">
              <img src={images.table} alt="Warm candlelit restaurant table setting" />
              <div className="card-shade" /><div className="card-label"><span>02</span><h3>Stay for<br /><i>the atmosphere.</i></h3><ArrowUpRight size={18} /></div>
            </article>
            <article className="experience-note"><Sparkles size={19} /><p>“A dinner that feels less like a reservation and more like being let in on a secret.”</p><span>— Monocle, 2024</span></article>
          </div>
          <div className="experience-footer"><span>Move through the evening <ArrowRight size={15} /></span><span className="scroll-arrows"><ArrowLeft size={15} /><ArrowRight size={15} /></span></div>
        </section>

        <section className="press-section section-cream" id="press">
          <div className="press-orbit press-orbit-one" /><div className="press-orbit press-orbit-two" />
          <div className="section-topline"><p className="eyebrow dark"><span /> What they are saying</p><span className="section-count press-count">03 / 06</span></div>
          <div className="press-heading"><p className="eyebrow gold">The guest book</p><h2>Not just<br /><i>our word.</i></h2><p>From critics who notice the details to guests who stay for one more pour, the table has been kind to us.</p></div>
          <div className="press-feature"><div className="press-publication"><span className="press-mark">M</span><strong>{pressReviews[reviewIndex].publication}</strong><span>{pressReviews[reviewIndex].year}</span></div><blockquote>“{pressReviews[reviewIndex].quote}”</blockquote><div className="press-attribution"><span>{pressReviews[reviewIndex].author}</span><span>{pressReviews[reviewIndex].context}</span></div><div className="press-controls"><div>{pressReviews.map((review, index) => <button key={review.publication} className={index === reviewIndex ? 'is-active' : ''} onClick={() => setReviewIndex(index)} aria-label={`Show review ${index + 1}`} />)}</div><span><button onClick={() => setReviewIndex((index) => (index - 1 + pressReviews.length) % pressReviews.length)} aria-label="Previous review"><ArrowLeft size={16} /></button><button onClick={() => setReviewIndex((index) => (index + 1) % pressReviews.length)} aria-label="Next review"><ArrowRight size={16} /></button></span></div></div>
          <div className="press-notes"><div><span>01</span><p>Michelin Guide<br /><strong>Recommended</strong></p></div><div><span>02</span><p>World's 50 Best<br /><strong>New discovery</strong></p></div><div><span>03</span><p>La Liste<br /><strong>94 / 100</strong></p></div></div>
        </section>

        <section className="menu-section section-burgundy" id="menu">
          <div className="menu-spark" aria-hidden="true">✦</div>
          <div className="section-topline"><p className="eyebrow light"><span /> A considered selection</p><span className="section-count">04 / 06</span></div>
          <div className="menu-intro"><div><p className="eyebrow gold">The Maison menu</p><h2>Turn the<br /><i>page.</i></h2></div><div className="menu-intro-copy"><p>Our menu changes with the light. Open a little window into what is being poured, plated and shared tonight.</p><button className="button button-outline" onClick={() => { setMenuPage(0); setMenuOpen(true); }}>Open the menu <ArrowUpRight size={16} /></button></div></div>
          <div className="menu-preview" onClick={() => { setMenuPage(0); setMenuOpen(true); }} role="button" tabIndex={0} aria-label="Open the Maison Solène menu" onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              setMenuPage(0);
              setMenuOpen(true);
            }
          }}>
            <div className="preview-cover"><span className="preview-crest">✦</span><span className="preview-name">Maison<br /><i>Solène</i></span><span className="preview-rule" /><span className="preview-detail">A world of tastes awaits</span></div>
            <div className="preview-page"><p>Tonight's offering</p><strong>Fire · Field · Sea</strong><span>Turn to explore <ArrowRight size={14} /></span></div>
            <div className="preview-cover-back"><span>MS</span></div>
          </div>
        </section>

        <section className="chef-section section-cream" id="chef">
          <div className="chef-image"><img src={images.chef} alt="Chef in a warm, dramatic kitchen" /><div className="chef-image-caption">The hands behind the table <span>×</span></div></div>
          <div className="chef-copy"><p className="eyebrow dark"><span /> A conversation with the kitchen</p><h2>“I cook for<br />the <i>in-between.</i>”</h2><p className="large-copy">The moment after the first sip. The pause before a story lands. The warmth that stays long after the last plate.</p><p>Chef Elian Morel finds beauty in the unforced: deeply roasted vegetables, fish kissed by flame, sauces that take the whole afternoon. His cooking is precise, generous and always a little unexpected.</p><button className="text-button dark">Read the full story <ArrowUpRight size={16} /></button><div className="chef-signature">E. Morel <span>Executive Chef</span></div></div>
        </section>

        <section className="reservation-section" id="reservations">
          <div className="reservation-background" style={{ backgroundImage: `url(${images.salmon})` }} /><div className="reservation-overlay" />
          <div className="reservation-content"><p className="eyebrow light"><span /> Your table is waiting</p><h2>Make an evening<br /><i>of it.</i></h2><p>There are nights for a quick bite. And then there are nights you remember.</p><button className="button button-gold" onClick={openReservation}>Find a table <CalendarDays size={16} /></button><span className="reservation-note">Reservations are released 30 days ahead</span></div>
          <div className="reservation-side"><span>06</span><div /><span>06</span></div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="footer-top"><div className="footer-brand"><div className="footer-mark">MS</div><h2>Maison <i>Solène</i></h2><p>A place for the unhurried.<br />Copenhagen, Denmark.</p></div><div className="footer-address"><p className="footer-label">Find us</p><p>Havnegade 12<br />1058 København K<br /><span>+45 33 14 20 16</span></p><a href="mailto:hello@maisonsolene.dk">hello@maisonsolene.dk <ArrowUpRight size={14} /></a></div><div className="footer-hours"><p className="footer-label">Hours</p><p>Tuesday — Thursday<br /><span>17:30 — 23:00</span></p><p>Friday — Saturday<br /><span>17:30 — 00:00</span></p></div><div className="footer-newsletter"><p className="footer-label">A little something in your inbox</p><form onSubmit={handleNewsletterSubmit}><input type="email" required placeholder="Your email address" aria-label="Email address" value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} /><button aria-label="Subscribe"><ArrowRight size={17} /></button></form><div className="footer-social"><a href="#contact" aria-label="Instagram"><Instagram size={17} /></a><a href="#contact" aria-label="Email"><Mail size={17} /></a></div></div></div>
        <div className="footer-bottom"><span>© 2025 Maison Solène</span><span>Made for the long table <span className="footer-dot">●</span></span><button onClick={() => scrollTo('home')}>Back to top <ArrowUp size={14} /></button></div>
      </footer>

      {menuOpen && (
        <div className="modal-backdrop menu-modal" role="dialog" aria-modal="true" aria-label="Maison Solène menu">
          <button className="modal-close" type="button" onClick={() => { setMenuOpen(false); setSelectedDish(null); }} aria-label="Close menu"><X size={20} /></button>
          <div className={`book-shell ${turnDirection ? `is-turning turn-${turnDirection}` : ''}`} role="group" aria-label="Interactive menu pages" onTouchStart={handleMenuTouchStart} onTouchEnd={handleMenuTouchEnd}>
            <div className="book-spine" />
            {turnDirection && <div className={`book-turning-page turn-${turnDirection}`} aria-hidden="true"><span>Maison Solène</span></div>}
            <article className="book-page book-left" onClick={(event) => handleBookPageClick(event, 'prev')}>
              <p className="book-eyebrow">Maison Solène · Copenhagen</p>
              <h3>{currentPage.section}</h3>
              <span className="book-page-rule" />
              <p className="book-eyebrow">{currentPage.eyebrow}</p>
              {currentPage.items.map((item) => (
                <button className="book-item" type="button" key={item.name} aria-label={`Explore ${item.name}, ${item.price === 'MP' ? 'market price' : `€${item.price}`}`} onClick={(event) => { event.stopPropagation(); setSelectedDish(item); }}>
                  <span className="book-item-copy"><span className="book-item-title">{item.name} {item.note && <small>{item.note}</small>}</span><span className="book-item-description">{item.description}</span></span>
                  <strong>{item.price}</strong>
                </button>
              ))}
              <span className="book-number">{String(menuPage + 1).padStart(2, '0')}</span>
            </article>
            <article className="book-page book-right" onClick={(event) => handleBookPageClick(event, 'next')}>
              <p className="book-eyebrow">Tonight's pour</p>
              <div className="book-illustration"><div className="illustration-ring" /><div className="illustration-cup"><span /></div><div className="illustration-steam" /></div>
              <h3>{nextPage.section}</h3>
              <span className="book-page-rule" />
              <p className="book-eyebrow">{nextPage.eyebrow}</p>
              {nextPage.items.slice(0, 3).map((item) => (
                <button className="book-item" type="button" key={item.name} aria-label={`Explore ${item.name}, ${item.price === 'MP' ? 'market price' : `€${item.price}`}`} onClick={(event) => { event.stopPropagation(); setSelectedDish(item); }}>
                  <span className="book-item-copy"><span className="book-item-title">{item.name} {item.note && <small>{item.note}</small>}</span><span className="book-item-description">{item.description}</span></span>
                  <strong>{item.price}</strong>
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
        </div>
      )}

      {selectedDish && selectedExperience && (
        <div className="dish-detail-overlay" role="dialog" aria-modal="true" aria-label={`${selectedDish.name} details`}>
          <button className="modal-close" onClick={() => setSelectedDish(null)} aria-label="Close dish details"><X size={20} /></button>
          <div className="dish-detail-card">
            <div className="dish-detail-visual"><img src={selectedExperience.image} alt={selectedDish.name} /><div className="dish-detail-glow" /><div className="dish-detail-ring ring-one" /><div className="dish-detail-ring ring-two" /><span className="dish-detail-number">MS · {String(menuPage + 1).padStart(2, '0')}</span><span className="dish-detail-caption">A plate in progress</span></div>
            <div className="dish-detail-copy"><p className="eyebrow gold">{currentPage.section} · {selectedDish.note ?? 'Maison Solène'}</p><h2>{selectedDish.name}</h2><p className="dish-detail-lede">{selectedDish.description}</p><p className="dish-detail-story">{selectedExperience.story}</p><div className="dish-detail-specs"><div><span>Technique</span><strong>{selectedExperience.technique}</strong></div><div><span>In the glass</span><strong>{selectedExperience.pairing}</strong></div></div><div className="dish-detail-actions"><button className="button button-gold" onClick={() => addToOrder(selectedDish)}><ShoppingBag size={16} /> Add to order</button><a className="text-button light" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${selectedDish.name} fine dining preparation`)}`} target="_blank" rel="noreferrer">Watch the kitchen <ArrowUpRight size={16} /></a><button className="text-button light" onClick={() => setSelectedDish(null)}>Return to menu <ArrowLeft size={16} /></button></div><div className="dish-detail-steps"><span><b>01</b> Gather</span><span><b>02</b> Fire</span><span><b>03</b> Finish</span><span><b>04</b> Share</span></div></div>
          </div>
        </div>
      )}

      {orderOpen && (
        <div className="modal-backdrop order-modal" role="dialog" aria-modal="true" aria-label="Your order">
          <button className="modal-close" onClick={() => setOrderOpen(false)} aria-label="Close order"><X size={20} /></button>
          <div className="order-panel">
            {orderState === 'success' ? <div className="booking-success"><div className="success-icon"><Check size={24} /></div><p className="eyebrow gold">Request received</p><h2>Let it<br /><i>unfold.</i></h2><p>Your order request is with the Maison team. We will confirm availability and final pricing with you at {orderForm.email}.</p><button className="button button-gold" onClick={() => { setOrderOpen(false); setCart([]); setOrderForm(initialOrderForm); setOrderState('idle'); }}>Close <ArrowRight size={16} /></button></div> : <><div className="order-heading"><p className="eyebrow gold">A little more Solène</p><h2>Your<br /><i>order.</i></h2><p>Choose a few plates to enjoy at your table. We will prepare the final details with you when we confirm.</p></div>{cart.length === 0 ? <div className="order-empty"><ShoppingBag size={24} /><p>Your order is waiting for its first pour.</p><button className="text-button dark" onClick={() => { setOrderOpen(false); setMenuOpen(true); }}>Explore the menu <ArrowRight size={16} /></button></div> : <><div className="order-lines">{cart.map((item) => <div className="order-line" key={item.name}><div><strong>{item.name}</strong><span>{item.description}</span></div><div className="order-line-actions"><strong>{item.price === 'MP' ? 'MP' : `€${(Number.parseFloat(item.price) * item.quantity).toFixed(0)}`}</strong><div className="mini-stepper"><button type="button" onClick={() => changeOrderQuantity(item.name, -1)} aria-label={`Remove one ${item.name}`}><Minus size={12} /></button><span>{item.quantity}</span><button type="button" onClick={() => changeOrderQuantity(item.name, 1)} aria-label={`Add one ${item.name}`}><Plus size={12} /></button></div></div></div>)}</div><div className="order-total"><span>Estimated total</span><strong>{cartTotal > 0 ? `€${cartTotal.toFixed(0)}` : 'Market price'}</strong></div><form className="booking-form order-form" onSubmit={handleOrderSubmit}><label><span>Your name</span><input required type="text" placeholder="First and last name" value={orderForm.name} onChange={(event) => setOrderForm({ ...orderForm, name: event.target.value })} /></label><div className="form-row"><label><span>Email</span><input required type="email" placeholder="you@example.com" value={orderForm.email} onChange={(event) => setOrderForm({ ...orderForm, email: event.target.value })} /></label><label><span>Phone</span><input required type="tel" placeholder="+45" value={orderForm.phone} onChange={(event) => setOrderForm({ ...orderForm, phone: event.target.value })} /></label></div><label><span>Notes for the kitchen</span><textarea rows={3} placeholder="Dietary notes, timing, or a little something else..." value={orderForm.requests} onChange={(event) => setOrderForm({ ...orderForm, requests: event.target.value })} /></label>{orderState === 'error' && <p className="form-error">We could not send that order request just now. Please try again.</p>}<button className="button button-gold submit-button" disabled={orderState === 'submitting'}>{orderState === 'submitting' ? 'Sending to the kitchen...' : 'Request this order'} <ArrowRight size={16} /></button><p className="form-fineprint">This is an order request, not a payment. The Maison team will confirm availability and final pricing.</p></form></>}</>}
          </div>
        </div>
      )}

      {reservationOpen && (
        <div className="modal-backdrop reservation-modal" role="dialog" aria-modal="true" aria-label="Reserve a table">
          <button className="modal-close" onClick={() => setReservationOpen(false)} aria-label="Close reservation"><X size={20} /></button>
          <div className="reservation-panel">
            {bookingState === 'success' ? <div className="booking-success"><div className="success-icon"><Check size={24} /></div><p className="eyebrow gold">The table is yours</p><h2>See you<br /><i>soon.</i></h2><p>We've received your request for {booking.guests} on {booking.date}. A confirmation is on its way to {booking.email}.</p><button className="button button-gold" onClick={() => setReservationOpen(false)}>Close <ArrowRight size={16} /></button></div> : <><div className="reservation-panel-heading"><p className="eyebrow gold">Reservations</p><h2>Find your<br /><i>place.</i></h2><p>Tell us when you would like to join us and we will take care of the rest.</p></div><form className="booking-form" onSubmit={handleReservationSubmit}><div className="form-row"><label><span>Date</span><div className="input-wrap"><CalendarDays size={16} /><input type="date" required value={booking.date} onChange={(event) => setBooking({ ...booking, date: event.target.value })} /></div></label><label><span>Time</span><div className="input-wrap"><Clock3 size={16} /><select required value={booking.time} onChange={(event) => setBooking({ ...booking, time: event.target.value })}><option value="" disabled>Select time</option><option>17:30</option><option>18:00</option><option>19:00</option><option>19:30</option><option>20:00</option><option>21:00</option></select><ChevronDown size={15} /></div></label></div><label><span>Number of guests</span><div className="guest-stepper"><button type="button" onClick={() => { const count = Number.parseInt(booking.guests, 10); setBooking({ ...booking, guests: count <= 2 ? '1 guest' : `${count - 1} guests` }); }}><Minus size={15} /></button><span>{booking.guests}</span><button type="button" onClick={() => setBooking({ ...booking, guests: `${Math.min(12, Number.parseInt(booking.guests) + 1)} guests` })}><Plus size={15} /></button></div></label><label><span>Your name</span><input required type="text" placeholder="First and last name" value={booking.name} onChange={(event) => setBooking({ ...booking, name: event.target.value })} /></label><div className="form-row"><label><span>Email</span><input required type="email" placeholder="you@example.com" value={booking.email} onChange={(event) => setBooking({ ...booking, email: event.target.value })} /></label><label><span>Phone</span><input required type="tel" placeholder="+45" value={booking.phone} onChange={(event) => setBooking({ ...booking, phone: event.target.value })} /></label></div><label><span>Anything we should know?</span><textarea rows={3} placeholder="A birthday, dietary note, or a little something else..." value={booking.requests} onChange={(event) => setBooking({ ...booking, requests: event.target.value })} /></label>{bookingState === 'error' && <p className="form-error">We could not send that request just now. Please try again.</p>}<button className="button button-gold submit-button" disabled={bookingState === 'submitting'}>{bookingState === 'submitting' ? 'Holding your table...' : 'Request a table'} <ArrowRight size={16} /></button><p className="form-fineprint">By submitting, you agree to receive a confirmation email from Maison Solène.</p></form></>}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
