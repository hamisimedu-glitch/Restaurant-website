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
  image: FoodPhoto;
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

type StoredMenuItem = {
  category: string;
  category_eyebrow: string;
  name: string;
  description: string;
  price: number;
  note: string | null;
  image_url: string;
  image_alt: string;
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

const unsplashPhoto = (id: string, alt: string, credit: string, slug: string): FoodPhoto => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1800&h=1350&q=88`,
  alt,
  credit,
  creditUrl: `https://unsplash.com/photos/${slug}`,
  license: 'Unsplash License',
  licenseUrl: 'https://unsplash.com/license',
});

const heroImage = 'https://images.pexels.com/photos/11439366/pexels-photo-11439366.jpeg?auto=compress&cs=tinysrgb&w=1800';
const photos = {
  coastalFish: unsplashPhoto('photo-1676471926534-d5c9771909fa', 'A finely plated fish course with vegetables, illustrating the coastal seafood menu', 'Nima Naseri', 'a-white-plate-topped-with-fish-and-vegetables-RAUGKcReU8A'),
  grilledFish: unsplashPhoto('photo-1792460238613-d01ce70cb95b', 'Grilled fish served beside a bowl of fresh chopped vegetables', 'Facundo Luca', 'grilled-fish-and-vegetable-salad--aFSJtctPiA'),
  africanRice: unsplashPhoto('photo-1665332195309-9d75071138f0', 'African jollof rice served with grilled fish and vegetables', "Keesha's Kitchen", 'jollof-rice-with-grilled-fish-dinner-PqG32DYCTM8'),
  steak: unsplashPhoto('photo-1663530761401-15eefb544889', 'A chef finishes a premium plated steak with sauce', 'Urban Gyllström', 'chef-pouring-sauce-over-plated-steak-MaWMfm-HCqQ'),
  pasta: unsplashPhoto('photo-1627042633145-b780d842ba45', 'A dramatic plate of spaghetti with herbs', 'Ati Nabaut', 'pasta-with-green-leaves-on-brown-ceramic-plate-Uiro__CkZMs'),
  sushi: unsplashPhoto('photo-1579871494447-9811cf80d66c', 'Salmon sushi rolls served on a dark platter', 'Vinicius Benedit', 'salmon-sushi-rolls-on-plate--1GEAA8q3wk'),
  vegetables: unsplashPhoto('photo-1470338950318-40320a722782', 'A refined seasonal vegetable plate with roasted carrots and chickpeas', 'Adam Jaime', 'vegetable-dish-on-white-plate-oFljzK61O1s'),
  dessert: unsplashPhoto('photo-1703849133132-98c23595b981', 'A plated fruit and ice-cream dessert with fresh berries', 'Ionela Mat', 'a-white-plate-topped-with-fruit-and-a-scoop-of-ice-cream-LU2n5UrLeFo'),
  coffee: unsplashPhoto('photo-1506372023823-741c83b836fe', 'A cup of freshly brewed coffee on a saucer', 'Dani', 'cup-of-coffee-on-saucer-ZLqxSzvVr7I'),
  spicedPotatoes: unsplashPhoto('photo-1633959639799-6d3f66e05710', 'Golden potatoes topped with fresh parsley on a white plate', 'Markus Winkler', 'a-white-plate-topped-with-potatoes-and-parsley-9DEggBoY8CY'),
  samosas: unsplashPhoto('photo-1601050690597-df0568f70950', 'Golden samosas served with green chilli and pomegranate', 'Kabir Cheema', 'samosas-with-green-chili-and-pomegranate-8T9AVksyt7s'),
  mishkaki: unsplashPhoto('photo-1603360946369-dc9bb6258143', 'Grilled meat skewers served with fries, tomato, red onion and flatbread', 'Markus Winkler', 'grilled-meat-skewers-with-fries-WHtVB-RiW2I'),
  kachumbari: unsplashPhoto('photo-1665332962395-055bc5e562bc', 'African tomato and onion salad served in bowls', "Keesha's Kitchen", 'a-couple-of-bowls-full-of-food-vI_rW7JP-0E'),
  biryani: unsplashPhoto('photo-1589302168068-964664d93dc0', 'A plate of chicken biryani with fragrant rice and spices', 'Shreyak Singh', 'cooked-food-on-white-ceramic-plate-0j4bisyPo3M'),
  pilau: unsplashPhoto('photo-1516714435131-44d6b64dc6a2', 'Steamed rice served with tender meat', 'Dragne Marius', 'steamed-rice-and-meat-dish-EdzsUFqHbaY'),
  chickenCurry: unsplashPhoto('photo-1603894584373-5ac82b2ae398', 'Butter chicken curry in a wooden bowl', 'Raman', 'brown-and-green-dish-on-brown-wooden-bowl-sqcH2q7lkvo'),
  tagliatelle: unsplashPhoto('photo-1473093226795-af9932fe5856', 'A plate of pasta with mushrooms and greens', 'Eaters Collective', 'pasta-dish-on-white-plate-ddZYOtZUnBk'),
  salmon: unsplashPhoto('photo-1539136788836-5699e78bfc75', 'Salmon with quinoa and roasted broccoli', 'Ella Olsson', 'salmon-dinner-with-quinoa-and-broccoli-mmnKI8kMxpc'),
  tomatoMozzarella: unsplashPhoto('photo-1610817153377-e54299ffdb1e', 'Tomato and mozzarella salad with basil', 'Cristiano Pinto', 'sliced-strawberries-on-white-ceramic-bowl-x8Sc8rsfx08'),
  thaiGreenCurry: unsplashPhoto('photo-1707056924965-2c687206af67', 'Thai green curry with meat and vegetables', 'B R A Y D E N', 'a-blue-bowl-filled-with-meat-and-vegetables-LFbkWC3n2QQ'),
  padThai: unsplashPhoto('photo-1637806930600-37fa8892069d', 'A plate of pad thai noodles', 'John Aledia', 'a-plate-of-food-on-a-wooden-table-_wBJ0cvKhIE'),
  cauliflower: unsplashPhoto('photo-1584638487253-d7e4ba628f73', 'Colourful cauliflower with green sauce, edible flowers and nuts', 'Tosca Olivi', 'white-and-yellow-flower-in-tilt-shift-lens-PnWDDGNJzg0'),
  risotto: unsplashPhoto('photo-1609770424775-39ec362f2d94', 'Mushroom risotto with green vegetables', 'Max Griss', 'cooked-rice-with-green-vegetable-on-white-round-plate-D9fAmtjC284'),
  gardenSalad: unsplashPhoto('photo-1512621776951-a57141f2eefd', 'A bowl of fresh mixed greens and vegetables', 'Anna Pelzer', 'bowl-of-vegetable-salads-IGfIGP5ONV0'),
  chickpeaCouscous: unsplashPhoto('photo-1582576163090-09d3b6f8a969', 'Chickpea and couscous vegan curry', 'Daniela', 'rice-with-green-leaf-vegetable-on-white-ceramic-plate-RELOvb0rrCE'),
  chocolateMousse: unsplashPhoto('photo-1602351447937-745cb720612f', 'Layered chocolate mousse cake with ganache and sugar pearls', 'Kaouther Djouada', 'chocolate-mousse-cake-with-sugar-pearls-hcEDfkiVmMI'),
  mangoCheesecake: unsplashPhoto('photo-1688458297155-228a3b1e5b49', 'Cheesecake topped with whipped cream and mango slices', 'RJ Trazona', 'a-cheesecake-topped-with-whipped-cream-and-mango-slices-IUiPtTKqWb0'),
  tiramisu: unsplashPhoto('photo-1571877227200-a0d98ea607e9', 'A tiramisu cake served on a plate', 'Marianna OLE', 'white-and-brown-ceramic-cake-4El3DUkQs2g'),
  halwa: unsplashPhoto('photo-1794125342522-c49409ed54c9', 'Carrot halwa topped with cashews and a raisin', 'Avni', 'carrot-halwa-in-white-bowl-Qmf-mOuJ7tA'),
  chai: unsplashPhoto('photo-1567922045116-2a00fae2ed03', 'A small bowl of amber tea nestled among green leaves', 'Aniketh Kanukurthi', 'bowl-of-amber-liquid-in-foliage-Qaor6nxikUM'),
  madafu: unsplashPhoto('photo-1588413336009-1f4219f2d5dd', 'A cracked coconut splashing fresh coconut water', 'Tijana Drndarski', 'brown-and-white-cake-with-white-candle-SJxDhVZR30I'),
  passionFruit: unsplashPhoto('photo-1621248472004-6f966857d368', 'A glass of passion fruit drink', 'Lottie Griffiths', 'brown-and-black-liquid-in-clear-drinking-glass-xBdaEbjcUvs'),
  orangeJuice: unsplashPhoto('photo-1600271886742-f049cd451bba', 'Orange juice in a clear drinking glass', 'ABHISHEK HAJARE', 'orange-juice-in-clear-drinking-glass-kkrXVKK-jhg'),
  watermelonDrink: unsplashPhoto('photo-1683531658992-b78c311900a3', 'Two glasses of watermelon drink with black straws', 'rohollah saberi', 'two-glasses-of-watermelon-drink-with-a-black-straw-nw7rJ98OBcE'),
  lemonSoda: unsplashPhoto('photo-1623084921164-4a8c5c37a912', 'A clear glass of lemon juice', 'Laura Chouette', 'clear-drinking-glass-with-lemon-juice-TecD-1MTMiE'),
  cola: unsplashPhoto('photo-1581636625402-29b2a704ef13', 'Cola with ice and lemon', 'David Foodphototasty', 'clear-drinking-glass-with-ice-cubes-and-lemon-h7a8RsZFzgc'),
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
    section: 'Swahili Coast',
    eyebrow: 'Mombasa · begin here',
    photo: photos.coastalFish,
    items: [
      { name: 'Viazi Karai', description: 'Golden spiced potatoes, fresh parsley, pili pili', price: 520, note: 'V', image: photos.spicedPotatoes },
      { name: 'Swahili Beef Samosa', description: 'Golden pastry, green chilli, pomegranate', price: 480, image: photos.samosas },
      { name: 'Mombasa Mishkaki', description: 'Grilled beef skewers, fries, tomato, red onion', price: 850, image: photos.mishkaki },
      { name: 'Kachumbari', description: 'Fresh tomato and red onion salad, coriander, lime', price: 420, note: 'V', image: photos.kachumbari },
    ],
  },
  {
    section: 'Africa & Indian Ocean',
    eyebrow: 'Regional favourites',
    photo: photos.africanRice,
    items: [
      { name: 'Mombasa Chicken Biryani', description: 'Fragrant basmati, slow-cooked chicken, warm spices', price: 1650, image: photos.biryani },
      { name: 'Swahili Beef Pilau', description: 'Spiced rice served with tender beef', price: 1450, image: photos.pilau },
      { name: 'Spiced Chicken Curry', description: 'Tender chicken simmered in a rich curry sauce', price: 1850, image: photos.chickenCurry },
      { name: 'West African Jollof & Grilled Fish', description: 'Tomato-seasoned rice, grilled fish, fresh vegetables', price: 2150, image: photos.africanRice },
    ],
  },
  {
    section: 'Mediterranean & European',
    eyebrow: 'Classics · carefully made',
    photo: photos.pasta,
    items: [
      { name: 'Truffle Mushroom Tagliatelle', description: 'Fresh pasta, mushrooms, greens, parmesan', price: 2250, note: 'V', image: photos.tagliatelle },
      { name: 'Charcoal-Grilled Steak', description: 'Grilled steak, pan sauce, garden herbs', price: 3450, image: photos.steak },
      { name: 'Salmon with Quinoa & Broccoli', description: 'Salmon fillet, quinoa, roasted broccoli, herbs', price: 2850, image: photos.salmon },
      { name: 'Tomato & Mozzarella Salad', description: 'Ripe tomato, mozzarella, fresh basil', price: 1950, note: 'V', image: photos.tomatoMozzarella },
    ],
  },
  {
    section: 'Asian table',
    eyebrow: 'East · South · Southeast',
    photo: photos.sushi,
    items: [
      { name: 'Salmon & Avocado Sushi', description: 'Hand-rolled salmon, ripe avocado, pickled ginger', price: 2250, image: photos.sushi },
      { name: 'Grilled Fish & Vegetable Salad', description: 'Grilled fish, fresh chopped vegetables, seasonal greens', price: 3100, image: photos.grilledFish },
      { name: 'Thai Green Curry', description: 'Green curry, coconut, beef, vegetables, jasmine rice', price: 1950, image: photos.thaiGreenCurry },
      { name: 'Pad Thai', description: 'Rice noodles, tamarind, vegetables, peanuts, lime', price: 1700, image: photos.padThai },
    ],
  },
  {
    section: 'Plant-forward',
    eyebrow: 'Garden-led · full of flavour',
    photo: photos.vegetables,
    items: [
      { name: 'Roasted Cauliflower & Herb Sauce', description: 'Colourful cauliflower, green sauce, edible flowers, nuts', price: 1550, note: 'V', image: photos.cauliflower },
      { name: 'Wild Mushroom Risotto', description: 'Mushroom risotto with green vegetables', price: 1950, note: 'V', image: photos.risotto },
      { name: 'Garden Greens Salad', description: 'Fresh mixed greens, seasonal vegetables, citrus dressing', price: 1450, note: 'V', image: photos.gardenSalad },
      { name: 'Chickpea & Couscous Curry', description: 'Chickpeas, couscous, greens, warming spices', price: 1650, note: 'V', image: photos.chickpeaCouscous },
    ],
  },
  {
    section: 'Sweet endings',
    eyebrow: 'A little something sweet',
    photo: photos.dessert,
    items: [
      { name: 'Chocolate Mousse Cake', description: 'Layered chocolate mousse, dark ganache, sugar pearls', price: 950, image: photos.chocolateMousse },
      { name: 'Mango Cheesecake', description: 'Cheesecake, whipped cream, fresh mango', price: 850, image: photos.mangoCheesecake },
      { name: 'Classic Tiramisu', description: 'Coffee-soaked sponge, mascarpone cream, cocoa', price: 900, image: photos.tiramisu },
      { name: 'Carrot Halwa & Cashew', description: 'Carrot halwa topped with cashews and raisin', price: 750, image: photos.halwa },
    ],
  },
  {
    section: 'Coffee, tea & coolers',
    eyebrow: 'From Kenya · served your way',
    photo: photos.coffee,
    items: [
      { name: 'Kenyan Chai', description: 'Black tea steeped with ginger and warming spices', price: 350, image: photos.chai },
      { name: 'Kenyan Coffee', description: 'Freshly brewed coffee, ask for today’s roast', price: 450, image: photos.coffee },
      { name: 'Fresh Madafu', description: 'Young coconut water, freshly cracked and served chilled', price: 500, image: photos.madafu },
      { name: 'Passion Fruit & Lime Soda', description: 'Passion fruit, lime, sparkling water', price: 480, image: photos.passionFruit },
    ],
  },
  {
    section: 'Juices & soft drinks',
    eyebrow: 'Freshly poured · all non-alcoholic',
    photo: photos.orangeJuice,
    items: [
      { name: 'Fresh Orange Juice', description: 'Freshly squeezed oranges, served chilled', price: 650, image: photos.orangeJuice },
      { name: 'Watermelon & Lime Cooler', description: 'Watermelon, fresh lime and crushed ice', price: 650, image: photos.watermelonDrink },
      { name: 'Sparkling Lemon & Lime', description: 'Fresh lemon, lime and chilled soda water', price: 550, image: photos.lemonSoda },
      { name: 'Cola with Lime', description: 'Chilled cola, fresh lime and ice', price: 400, image: photos.cola },
    ],
  },
];

const pressReviews: PressReview[] = [
  {
    publication: 'Swahili Coast',
    year: '01',
    quote: 'Coconut, citrus and the day’s catch bring a taste of the coast to an international table.',
    author: 'Local roots',
    context: 'Nyali · Mombasa',
  },
  {
    publication: 'Across continents',
    year: '02',
    quote: 'Mediterranean classics and Asian favourites sit comfortably alongside Swahili dishes.',
    author: 'A global menu',
    context: 'Europe · Asia · Africa',
  },
  {
    publication: 'The welcome',
    year: '03',
    quote: 'Come for a familiar favourite, stay to discover something new.',
    author: 'Karibu',
    context: 'Beach Road · Nyali',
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
  const [loaderState, setLoaderState] = useState<'visible' | 'fading' | 'hidden'>('visible');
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
  const [orderErrorMessage, setOrderErrorMessage] = useState('');
  const [orderForm, setOrderForm] = useState<OrderForm>(initialOrderForm);
  const [restaurantMenuPages, setRestaurantMenuPages] = useState(menuPages);
  const menuTouchStart = useRef<number | null>(null);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setLoaderState('fading'), 1300);
    const hideTimer = window.setTimeout(() => setLoaderState('hidden'), 1850);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem('maison-solene-theme', lightMode ? 'light' : 'dark');
  }, [lightMode]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.from('menu_items')
      .select('category, category_eyebrow, name, description, price, note, image_url, image_alt')
      .eq('available', true)
      .order('category')
      .order('sort_order')
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error('Unable to load the restaurant menu', error);
          return;
        }
        if (!data?.length) return;

        const categories = new Map<string, StoredMenuItem[]>();
        for (const item of data as StoredMenuItem[]) {
          const items = categories.get(item.category) ?? [];
          items.push(item);
          categories.set(item.category, items);
        }
        const categoryNames = [...categories.keys()].sort((first, second) => {
          const firstIndex = menuPages.findIndex((page) => page.section === first);
          const secondIndex = menuPages.findIndex((page) => page.section === second);
          if (firstIndex === -1) return secondIndex === -1 ? first.localeCompare(second) : 1;
          if (secondIndex === -1) return -1;
          return firstIndex - secondIndex;
        });
        setRestaurantMenuPages(categoryNames.map((category) => {
          const items = categories.get(category) ?? [];
          const originalPage = menuPages.find((page) => page.section === category);
          const mappedItems = items.map((item): MenuItem => {
            const originalItem = originalPage?.items.find((menuItem) => menuItem.name === item.name);
            const image = originalItem?.image.src === item.image_url
              ? originalItem.image
              : {
                src: item.image_url || originalPage?.photo.src || photos.coastalFish.src,
                alt: item.image_alt || item.name,
                credit: 'Maison Solène',
                creditUrl: 'https://unsplash.com',
                license: 'Restaurant image',
                licenseUrl: 'https://unsplash.com',
              };
            return {
              name: item.name,
              description: item.description,
              price: item.price,
              ...(item.note ? { note: item.note } : {}),
              image,
            };
          });
          return {
            section: category,
            eyebrow: items[0]?.category_eyebrow || originalPage?.eyebrow || '',
            photo: originalPage?.photo ?? mappedItems[0]?.image ?? photos.coastalFish,
            items: mappedItems,
          };
        }));
        setMenuPage(0);
      });
    return () => {
      active = false;
    };
  }, []);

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
    setOrderErrorMessage('');
    setOrderOpen(true);
    setMobileNavOpen(false);
  };

  const addToOrder = (dish: MenuItem) => {
    const alreadyAdded = cart.some((item) => item.name === dish.name);
    if (!alreadyAdded && cart.length >= 20) {
      setSelectedDish(null);
      setMenuOpen(false);
      setOrderState('error');
      setOrderErrorMessage('An order can include up to 20 different dishes. Remove an item to add another.');
      setOrderOpen(true);
      return;
    }
    setCart((items) => {
      const existing = items.find((item) => item.name === dish.name);
      if (existing) return items.map((item) => item.name === dish.name ? { ...item, quantity: item.quantity + 1 } : item);
      return [...items, { ...dish, quantity: 1 }];
    });
    setSelectedDish(null);
    setMenuOpen(false);
    setOrderState('idle');
    setOrderErrorMessage('');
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
    setOrderErrorMessage('');
    if (!supabase) {
      setOrderState('error');
      setOrderErrorMessage('The order service is not configured yet. Please contact the restaurant directly.');
      return;
    }

    try {
      const { error } = await supabase.from('order_requests').insert({
        customer_name: orderForm.name,
        email: orderForm.email,
        phone: orderForm.phone,
        order_items: cart.map(({ name, quantity, price }) => ({ name, quantity, unit_price: price })),
        special_requests: orderForm.requests || null,
      });
      if (error) {
        console.error('Order request failed', error);
        setOrderState('error');
        setOrderErrorMessage(error.code === '42P01' || error.code === '42501' || error.code === 'PGRST204' || error.code === 'PGRST205'
          ? 'The order service needs to be configured by the restaurant. Please contact the restaurant directly.'
          : 'We could not save your order. Please try again or contact the restaurant.');
        return;
      }
      setOrderState('success');
    } catch (error) {
      console.error('Order request failed', error);
      setOrderState('error');
      setOrderErrorMessage('We could not reach the order service. Please check your connection and try again.');
    }
  };

  const currentPage = restaurantMenuPages[menuPage] ?? restaurantMenuPages[0];
  const nextPage = restaurantMenuPages[(menuPage + 1) % restaurantMenuPages.length] ?? currentPage;
  const cartQuantity = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const formatUsdEstimate = (amount: number) => usdPerKes === null ? 'USD estimate unavailable' : `≈ ${usdFormatter.format(amount * usdPerKes)}`;
  const selectedPage = selectedDish ? restaurantMenuPages.find((page) => page.items.some((item) => item.name === selectedDish.name)) : null;
  const selectedPhoto = selectedDish?.image ?? null;
  const selectedExperience = selectedDish && selectedPage && selectedPhoto ? {
    photo: selectedPhoto,
    section: selectedPage.section,
    story: `Part of our international menu in Nyali. The kitchen builds this plate around ${selectedDish.description.toLowerCase()} and prepares it fresh to order.`,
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
      setMenuPage((page) => direction === 'next' ? (page + 1) % restaurantMenuPages.length : (page - 1 + restaurantMenuPages.length) % restaurantMenuPages.length);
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
    <>
      {loaderState !== 'hidden' && (
        <div
          className={`site-loader${loaderState === 'fading' ? ' is-fading' : ''}`}
          role="status"
          aria-live="polite"
          aria-label="Preparing your Maison Solène experience"
          aria-hidden={loaderState === 'fading'}
        >
          <div className="loader-panel">
            <p className="loader-brand">Maison <em>Solène</em></p>
            <div className="loader-art" aria-hidden="true">
              <span className="loader-steam steam-one" />
              <span className="loader-steam steam-two" />
              <span className="loader-steam steam-three" />
              <div className="loader-plate">
                <span className="loader-cloche">
                  <span className="loader-cloche-knob" />
                  <span className="loader-cloche-dome" />
                  <span className="loader-cloche-base" />
                </span>
              </div>
            </div>
            <p className="loader-kicker">Nyali · Mombasa · Kenya</p>
            <h1 className="loader-title">A table worth arriving for.</h1>
            <div className="loader-progress" aria-hidden="true"><span /></div>
            <p className="loader-caption">Preparing your experience</p>
          </div>
        </div>
      )}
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
          <div className="hero-image" style={{ backgroundImage: `url(${heroImage})` }} />
          <div className="hero-overlay" />
          <div className="hero-grain" />
          <div className="hero-copy">
            <p className="eyebrow light"><span /> Nyali · Mombasa · Kenya</p>
            <h1>A world of flavour<br /><i>at the table.</i></h1>
            <p className="hero-intro">International cooking, a warm Mombasa welcome and an unhurried table on Beach Road in Nyali.</p>
            <div className="hero-actions">
              <button className="button button-gold" onClick={() => scrollTo('experience')}>Discover the menu <ArrowDown size={16} /></button>
              <button className="text-button light" onClick={() => scrollTo('menu')}>Explore the menu <ArrowUpRight size={16} /></button>
            </div>
          </div>
          <div className="hero-object" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="cup-shadow" />
            <span className="cup-steam steam-one" />
            <span className="cup-steam steam-two" />
            <span className="cup-steam steam-three" />
            <img className="hero-coffee-photo" src={photos.coffee.src} alt="" width="1800" height="1350" decoding="async" />
            <span className="ingredient ingredient-one">✦</span>
            <span className="ingredient ingredient-two">·</span>
            <span className="ingredient ingredient-three">✦</span>
          </div>
          <div className="hero-meta"><span>Beach Road · Nyali</span><ArrowDown size={14} /></div>
          <div className="hero-index">01 <span>/</span> 05</div>
        </section>

        <section className="story section-cream" id="story">
          <div className="story-stamp">The<br />pour<br /><span>01</span></div>
          <div className="story-heading">
            <p className="eyebrow dark"><span /> Mombasa meets the world</p>
            <h2>Rooted in place,<br />open to <i>the world.</i></h2>
          </div>
          <div className="story-image image-reveal">
            <img src={photos.coastalFish.src} alt={photos.coastalFish.alt} />
            <a className="photo-credit story-photo-credit" href={photos.coastalFish.creditUrl} target="_blank" rel="noreferrer">
              Photo: {photos.coastalFish.credit} · {photos.coastalFish.license}
            </a>
          </div>
          <div className="story-copy">
            <p className="large-copy">Nyali brings the world to the Indian Ocean. Local coastal ingredients meet inspiration from kitchens across Africa, Europe and Asia.</p>
            <p>At Maison Solène, Swahili favourites share the table with global classics, prepared with seasonal produce, thoughtful technique and relaxed Mombasa hospitality.</p>
            <button className="text-button dark" onClick={() => scrollTo('chef')}>Our approach <ArrowUpRight size={16} /></button>
          </div>
          <div className="story-aside"><span>01</span><div /> <span>05</span></div>
        </section>

        <section className="experience section-espresso" id="experience">
          <div className="section-topline"><p className="eyebrow light"><span /> Many places · one table</p><span className="section-count">02 / 05</span></div>
          <div className="experience-heading"><h2>From coast<br /><i>to world.</i></h2><p>Swahili Coast favourites meet African, Mediterranean and Asian inspirations at one relaxed Nyali table.</p></div>
          <div className="experience-gallery">
            <article className="experience-card card-tall">
              <img src={photos.africanRice.src} alt={photos.africanRice.alt} width="1800" height="1350" loading="lazy" decoding="async" />
              <a className="photo-credit card-photo-credit" href={photos.africanRice.creditUrl} target="_blank" rel="noreferrer">Photo: {photos.africanRice.credit} · {photos.africanRice.license}</a>
              <div className="card-shade" /><div className="card-label"><span>01 / AFRICA</span><h3>African<br /><i>favourites.</i></h3><ArrowUpRight size={18} /></div>
            </article>
            <article className="experience-card card-wide">
              <img src={photos.sushi.src} alt={photos.sushi.alt} width="1800" height="1350" loading="lazy" decoding="async" />
              <a className="photo-credit card-photo-credit" href={photos.sushi.creditUrl} target="_blank" rel="noreferrer">Photo: {photos.sushi.credit} · {photos.sushi.license}</a>
              <div className="card-shade" /><div className="card-label"><span>02 / ASIA</span><h3>Flavours<br /><i>without borders.</i></h3><ArrowUpRight size={18} /></div>
            </article>
            <aside className="experience-note">
              <div className="experience-note-mark"><Sparkles size={18} /><span>ONE TABLE · MANY STORIES</span></div>
              <p>From a familiar favourite to something new, there’s room at the table for every kind of appetite.</p>
              <span className="experience-note-welcome">Karibu · Welcome</span>
            </aside>
          </div>
        </section>

        <section className="press-section section-cream" id="press">
          <div className="press-orbit press-orbit-one" /><div className="press-orbit press-orbit-two" />
          <div className="section-topline"><p className="eyebrow dark"><span /> Flavours without borders</p><span className="section-count press-count">03 / 06</span></div>
          <div className="press-heading">
            <div className="press-heading-title">
              <p className="eyebrow gold">A taste of everywhere</p>
              <h2>Worlds on<br /><i>one table.</i></h2>
            </div>
            <p className="press-heading-intro">Swahili spice, Mediterranean classics and Asian favourites meet in the heart of Nyali.</p>
          </div>
          <div className="press-feature">
            <div className="press-publication"><span className="press-mark">M</span><strong>{pressReviews[reviewIndex].publication}</strong><span>{pressReviews[reviewIndex].year}</span></div>
            <blockquote>“{pressReviews[reviewIndex].quote}”</blockquote>
            <div className="press-attribution"><span>{pressReviews[reviewIndex].author}</span><span>{pressReviews[reviewIndex].context}</span></div>
            <div className="press-controls">
              <div>{pressReviews.map((review, index) => <button key={review.publication} className={index === reviewIndex ? 'is-active' : ''} onClick={() => setReviewIndex(index)} aria-label={`Show review ${index + 1}`} />)}</div>
              <span><button onClick={() => setReviewIndex((index) => (index - 1 + pressReviews.length) % pressReviews.length)} aria-label="Previous review"><ArrowLeft size={16} /></button><button onClick={() => setReviewIndex((index) => (index + 1) % pressReviews.length)} aria-label="Next review"><ArrowRight size={16} /></button></span>
            </div>
          </div>
          <div className="press-notes"><div><span>01</span><p>Fresh coconut<br /><strong>Coastal staple</strong></p></div><div><span>02</span><p>Pilau masala<br /><strong>Warm spice</strong></p></div><div><span>03</span><p>Tamarind & lime<br /><strong>Sweet · sour · bright</strong></p></div></div>
        </section>

        <section className="menu-section section-burgundy" id="menu">
          <div className="menu-spark" aria-hidden="true">✦</div>
          <div className="section-topline"><p className="eyebrow light"><span /> Suggested Nyali pricing · KSh</p><span className="section-count">04 / 06</span></div>
          <div className="menu-intro"><div><p className="eyebrow gold">The Maison menu</p><h2>Turn the<br /><i>page.</i></h2></div><div className="menu-intro-copy"><p>Explore Swahili Coast classics, international plates, coffee, Kenyan chai, fresh juices, soft drinks and non-alcoholic coolers. Prices are suggested estimates in Kenyan shillings; USD equivalents are approximate. Menu photography is representative.</p><button className="button button-outline" onClick={() => { setMenuPage(0); setMenuOpen(true); }}>Open the menu <ArrowUpRight size={16} /></button></div></div>
          <div className="menu-preview" onClick={() => { setMenuPage(0); setMenuOpen(true); }} role="button" tabIndex={0} aria-label="Open the Maison Solène menu" onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              setMenuPage(0);
              setMenuOpen(true);
            }
          }}>
            <div className="preview-cover"><span className="preview-crest">✦</span><span className="preview-name">Maison<br /><i>Solène</i></span><span className="preview-rule" /><span className="preview-detail">A world at your table</span></div>
            <div className="preview-page"><p>From Nyali</p><strong>Coast · Culture · Cuisine</strong><span>Turn to explore <ArrowRight size={14} /></span></div>
            <div className="preview-cover-back"><span>MS</span></div>
          </div>
          <div className="drinks-preview">
            <div className="drinks-preview-copy">
              <p className="eyebrow gold">Coffee · coolers · soft drinks</p>
              <h3>Something to sip.</h3>
              <p>Fresh Kenyan coffee and chai, madafu, juices and sparkling favourites — all alcohol-free.</p>
              <button className="button button-outline" type="button" onClick={() => { setMenuPage(Math.max(0, restaurantMenuPages.length - 1)); setMenuOpen(true); }}>Explore non-alcoholic drinks <ArrowUpRight size={16} /></button>
            </div>
            <div className="drinks-preview-gallery">
              {[
                { name: 'Kenyan coffee', photo: photos.coffee },
                { name: 'Fresh orange juice', photo: photos.orangeJuice },
                { name: 'Watermelon cooler', photo: photos.watermelonDrink },
              ].map(({ name, photo }) => (
                <figure className="drink-highlight" key={name}>
                  <img src={photo.src} alt={photo.alt} width="1800" height="1350" loading="lazy" decoding="async" />
                  <a className="photo-credit card-photo-credit" href={photo.creditUrl} target="_blank" rel="noreferrer">Photo: {photo.credit} · {photo.license}</a>
                  <figcaption>{name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="chef-section section-cream" id="chef">
          <div className="chef-image"><img src={photos.vegetables.src} alt={photos.vegetables.alt} width="1800" height="1350" loading="lazy" decoding="async" /><a className="photo-credit card-photo-credit" href={photos.vegetables.creditUrl} target="_blank" rel="noreferrer">Photo: {photos.vegetables.credit} · {photos.vegetables.license}</a><div className="chef-image-caption">Seasonal ingredients · thoughtful technique</div></div>
          <div className="chef-copy"><p className="eyebrow dark"><span /> Inspired by the world</p><h2>Local roots,<br /><i>global table.</i></h2><p className="large-copy">Swahili warmth, thoughtful technique and a menu that travels across continents.</p><p>We celebrate Mombasa’s coastal flavours while welcoming dishes from around the world, bringing fresh ingredients and a generous spirit to every table in Nyali.</p><button className="text-button dark" onClick={() => scrollTo('menu')}>Explore the menu <ArrowUpRight size={16} /></button><div className="chef-signature">Karibu <span>Beach Road · Nyali</span></div></div>
        </section>

        <section className="reservation-section" id="reservations">
          <div className="reservation-background" style={{ backgroundImage: `url(${heroImage})` }} /><div className="reservation-overlay" />
          <div className="reservation-content"><p className="eyebrow light"><span /> Beach Road · Nyali</p><h2>Make time<br /><i>for dinner.</i></h2><p>Join us in Mombasa for coastal favourites, international flavours and a relaxed welcome.</p><button className="button button-gold" onClick={openReservation}>Request a table <CalendarDays size={16} /></button><span className="reservation-note">Send a request and we’ll confirm availability</span></div>
          <div className="reservation-side"><span>06</span><div /><span>06</span></div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="footer-top">
          <div className="footer-brand"><div className="footer-mark">MS</div><h2>Maison <i>Solène</i></h2><p>International dining.<br />Beach Road, Nyali, Mombasa.</p></div>
          <div className="footer-address"><p className="footer-label">Find us</p><p>Beach Road<br />Nyali, Mombasa<br /><span>Kenya</span></p><a href="https://www.google.com/maps/search/?api=1&query=Beach+Road+Nyali+Mombasa+Kenya" target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14} /></a></div>
          <div className="footer-hours"><p className="footer-label">Plan your visit</p><p>Request a table<br /><span>We’ll confirm availability</span></p><button className="footer-reserve-link" type="button" onClick={openReservation}>Make a reservation <ArrowRight size={16} /></button></div>
          <div className="footer-newsletter"><p className="footer-label">Price guide</p><p className="footer-currency-copy">Menu prices are suggested estimates in Kenyan shillings. USD equivalents are approximate.</p><p className="footer-currency-status" aria-live="polite">{currencyNote}</p><a href="https://www.exchangerate-api.com/docs/free" target="_blank" rel="noreferrer">Rate source: ExchangeRate-API <ArrowUpRight size={14} /></a><a href="/admin">Staff dashboard <ArrowUpRight size={14} /></a></div>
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
              <p className="book-eyebrow">Flavours across borders</p>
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
          <div className="mobile-menu-layout">
            <div className="mobile-menu-topline">
              <span>Maison Solène · menu</span>
              <span>{menuPage + 1} / {restaurantMenuPages.length}</span>
            </div>
            <nav className="mobile-menu-categories" aria-label="Menu categories">
              {restaurantMenuPages.map((page, index) => (
                <button
                  className={index === menuPage ? 'is-active' : ''}
                  type="button"
                  key={page.section}
                  aria-pressed={index === menuPage}
                  onClick={() => setMenuPage(index)}
                >
                  {page.section}
                </button>
              ))}
            </nav>
            <section className="mobile-menu-scroll" aria-label={`${currentPage.section} menu`}>
              <div className="mobile-menu-heading">
                <p>{currentPage.eyebrow}</p>
                <h2>{currentPage.section}</h2>
                <span>{currentPage.items.length} dishes</span>
              </div>
              <div className="mobile-menu-items">
                {currentPage.items.map((item) => (
                  <button
                    className="mobile-menu-item"
                    type="button"
                    key={item.name}
                    aria-label={`View ${item.name}, ${formatKes(item.price)}`}
                    onClick={() => setSelectedDish(item)}
                  >
                    <img src={item.image.src} alt="" loading="lazy" />
                    <span className="mobile-menu-item-copy">
                      <span className="mobile-menu-item-title">
                        {item.name}
                        {item.note && <small>{item.note}</small>}
                      </span>
                      <span className="mobile-menu-item-description">{item.description}</span>
                      <span className="mobile-menu-item-price">
                        <strong>{formatKes(item.price)}</strong>
                        {currencyState === 'ready' && <small>{formatUsdEstimate(item.price)}</small>}
                      </span>
                    </span>
                    <ChevronRight className="mobile-menu-item-arrow" size={17} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
            <div className="mobile-menu-footer">
              <p>Suggested prices in KSh · USD estimates are approximate.</p>
              <button type="button" onClick={openOrder}>
                <ShoppingBag size={18} aria-hidden="true" />
                <span>
                  <strong>Your order</strong>
                  <small>{cartQuantity ? `${cartQuantity} item${cartQuantity === 1 ? '' : 's'} · ${formatKes(cartTotal)}` : 'Add a dish to get started'}</small>
                </span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="book-guide" aria-label="How to use the menu">
            <span><ChevronLeft size={13} /> Tap left side or swipe right to go back</span>
            <span><Sparkles size={13} /> Tap a dish to view details</span>
            <span>Tap right side or swipe left to continue <ChevronRight size={13} /></span>
          </div>
          <div className={`book-controls ${turnDirection ? 'is-disabled' : ''}`} role="group" aria-label="Menu page controls">
            <button type="button" onClick={previousPage} disabled={Boolean(turnDirection)} aria-label="Previous menu page"><ChevronLeft size={18} /> Previous</button>
            <span aria-live="polite">{menuPage + 1} / {restaurantMenuPages.length}</span>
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
            <div className="dish-detail-copy"><p className="eyebrow gold">{selectedExperience.section} · {selectedDish.note ?? 'Maison Solène'}</p><h2>{selectedDish.name}</h2><p className="dish-detail-lede">{selectedDish.description}</p><p className="dish-detail-price">{formatKes(selectedDish.price)} <small>{formatUsdEstimate(selectedDish.price)}</small></p><p className="dish-detail-story">{selectedExperience.story}</p><div className="dish-detail-specs"><div><span>Preparation</span><strong>{selectedExperience.technique}</strong></div><div><span>Seasonal note</span><strong>{selectedExperience.pairing}</strong></div></div><div className="dish-detail-actions"><button className="button button-gold" onClick={() => addToOrder(selectedDish)}><ShoppingBag size={16} /> Add to order</button><a className="text-button light" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${selectedDish.name} recipe`)}`} target="_blank" rel="noreferrer">Explore the dish <ArrowUpRight size={16} /></a><button className="text-button light" onClick={() => setSelectedDish(null)}>Return to menu <ArrowLeft size={16} /></button></div><div className="dish-detail-steps"><span><b>01</b> Gather</span><span><b>02</b> Spice</span><span><b>03</b> Prepare</span><span><b>04</b> Share</span></div></div>
          </div>
        </div>
      )}

      {orderOpen && (
        <div className="modal-backdrop order-modal" role="dialog" aria-modal="true" aria-label="Your order">
          <button className="modal-close" onClick={() => setOrderOpen(false)} aria-label="Close order"><X size={20} /></button>
          <div className="order-panel">
            {orderState === 'success' ? <div className="booking-success"><div className="success-icon"><Check size={24} /></div><p className="eyebrow gold">Request received</p><h2>Asante<br /><i>karibu.</i></h2><p>Your order request is with our team. We will confirm availability and final pricing with you at {orderForm.email}.</p><button className="button button-gold" onClick={() => { setOrderOpen(false); setCart([]); setOrderForm(initialOrderForm); setOrderState('idle'); setOrderErrorMessage(''); }}>Close <ArrowRight size={16} /></button></div> : <>            <div className="order-heading"><p className="eyebrow gold">Across the menu</p><h2>Your<br /><i>order.</i></h2><p>Choose a few plates to enjoy at your table. We will confirm availability and the final details with you.</p></div>{cart.length === 0 ? <div className="order-empty"><ShoppingBag size={24} /><p>Your order is waiting for its first plate.</p><button className="text-button dark" onClick={() => { setOrderOpen(false); setMenuOpen(true); }}>Explore the menu <ArrowRight size={16} /></button></div> : <><div className="order-lines">{cart.map((item) => <div className="order-line" key={item.name}><div><strong>{item.name}</strong><span>{item.description}</span></div><div className="order-line-actions"><div className="order-line-price"><strong>{formatKes(item.price * item.quantity)}</strong><small>{formatUsdEstimate(item.price * item.quantity)}</small></div><div className="mini-stepper"><button type="button" onClick={() => changeOrderQuantity(item.name, -1)} aria-label={`Remove one ${item.name}`}><Minus size={12} /></button><span>{item.quantity}</span><button type="button" onClick={() => changeOrderQuantity(item.name, 1)} aria-label={`Add one ${item.name}`}><Plus size={12} /></button></div></div></div>)}</div><div className="order-total"><span>Estimated total</span><strong>{formatKes(cartTotal)}<small>{formatUsdEstimate(cartTotal)}</small></strong></div><p className="order-currency-note">{currencyNote} Prices are suggested estimates and are not a payment quote.</p><form className="booking-form order-form" onSubmit={handleOrderSubmit}><label><span>Your name</span><input required minLength={2} maxLength={120} type="text" placeholder="First and last name" value={orderForm.name} onChange={(event) => setOrderForm({ ...orderForm, name: event.target.value })} /></label><div className="form-row"><label><span>Email</span><input required maxLength={254} type="email" placeholder="you@example.com" value={orderForm.email} onChange={(event) => setOrderForm({ ...orderForm, email: event.target.value })} /></label><label><span>Phone</span><input required minLength={6} maxLength={40} type="tel" placeholder="+254 7XX XXX XXX" value={orderForm.phone} onChange={(event) => setOrderForm({ ...orderForm, phone: event.target.value })} /></label></div><label><span>Notes for the kitchen</span><textarea rows={3} maxLength={1000} placeholder="Dietary notes, timing, or a little something else..." value={orderForm.requests} onChange={(event) => setOrderForm({ ...orderForm, requests: event.target.value })} /></label>{orderState === 'error' && <p className="form-error">{orderErrorMessage}</p>}<button className="button button-gold submit-button" disabled={orderState === 'submitting'}>{orderState === 'submitting' ? 'Sending your request...' : 'Request this order'} <ArrowRight size={16} /></button><p className="form-fineprint">This is an order request, not a payment. We will confirm availability and final pricing.</p></form></>}</>}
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
    </>
  );
}

export default App;
