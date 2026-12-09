import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChefHat, CircleAlert, ClipboardList, LogOut, Plus, RefreshCw, UtensilsCrossed, X } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type OrderStatus = 'new' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'cancelled';
type ReservationStatus = 'new' | 'confirmed' | 'cancelled';
type OrderLine = { name: string; quantity: number; unit_price?: number };
type OrderRequest = {
  id: string;
  customer_name: string;
  email: string;
  phone: string;
  order_items: unknown;
  special_requests: string | null;
  status: OrderStatus;
  created_at: string;
};
type Reservation = {
  id: string;
  name: string;
  email: string;
  phone: string;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  special_requests: string | null;
  status: ReservationStatus;
  created_at: string;
};
type MenuRecord = {
  id: string;
  category: string;
  category_eyebrow: string;
  name: string;
  description: string;
  price: number;
  note: string | null;
  image_url: string;
  image_alt: string;
  sort_order: number;
  available: boolean;
};
type MenuForm = Omit<MenuRecord, 'id' | 'available' | 'note'> & { note: string; available: boolean };
type Section = 'orders' | 'kitchen' | 'menu' | 'reservations';

const emptyMenuForm: MenuForm = {
  category: '',
  category_eyebrow: '',
  name: '',
  description: '',
  price: 0,
  note: '',
  image_url: '',
  image_alt: '',
  sort_order: 0,
  available: true,
};

const orderStatuses: OrderStatus[] = ['new', 'confirmed', 'preparing', 'ready', 'served', 'cancelled'];
const menuImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const menuImageMaxBytes = 5 * 1024 * 1024;

function parseOrderLines(value: unknown): OrderLine[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((line): OrderLine[] => {
    if (typeof line !== 'object' || line === null) return [];
    const item = line as Record<string, unknown>;
    if (typeof item.name !== 'string' || typeof item.quantity !== 'number') return [];
    return [{
      name: item.name,
      quantity: item.quantity,
      ...(typeof item.unit_price === 'number' ? { unit_price: item.unit_price } : {}),
    }];
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Nairobi',
  });
}

function getErrorText(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}

function AdminDashboard() {
  const [session, setSession] = useState<Session | null>(null);
  const sessionUserId = session?.user.id;
  const sessionAccessToken = session?.access_token;
  const [authReady, setAuthReady] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const [section, setSection] = useState<Section>('orders');
  const [orders, setOrders] = useState<OrderRequest[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [menuItems, setMenuItems] = useState<MenuRecord[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [menuForm, setMenuForm] = useState<MenuForm>(emptyMenuForm);
  const [menuImageFile, setMenuImageFile] = useState<File | null>(null);
  const [menuFormOpen, setMenuFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!supabase) {
      setErrorMessage('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to use staff tools.');
      setAuthReady(true);
      return;
    }

    let active = true;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setErrorMessage(error.message);
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthorized(false);
      setErrorMessage('');
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadDashboard = async () => {
    if (!supabase) return;
    setBusy(true);
    setErrorMessage('');
    try {
      const [orderResult, reservationResult, menuResult] = await Promise.all([
        supabase.from('order_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('reservations').select('*').order('reservation_date', { ascending: true }),
        supabase.from('menu_items').select('*').order('category', { ascending: true }).order('sort_order', { ascending: true }),
      ]);
      const failedResult = orderResult.error ?? reservationResult.error ?? menuResult.error;
      if (failedResult) {
        setErrorMessage(`Could not load dashboard data: ${failedResult.message}`);
      } else {
        setOrders((orderResult.data ?? []) as OrderRequest[]);
        setReservations((reservationResult.data ?? []) as Reservation[]);
        setMenuItems((menuResult.data ?? []) as MenuRecord[]);
      }
    } catch (error) {
      setErrorMessage(`Could not load dashboard data: ${getErrorText(error)}`);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!sessionUserId || !supabase) return;
    if (!sessionAccessToken) {
      setErrorMessage('Your staff session is missing an access token. Sign out and sign in again.');
      setBusy(false);
      return;
    }
    const client = supabase;
    let active = true;
    let timedOut = false;
    let timeoutId = 0;
    const verificationTimeout = new Promise<never>((_resolve, reject) => {
      timeoutId = window.setTimeout(() => {
        timedOut = true;
        reject(new Error('Staff verification timed out. Check your connection and Supabase setup, then try again.'));
      }, 15000);
    });
    const verifyStaffAccess = async () => {
      setBusy(true);
      setErrorMessage('');
      try {
        await Promise.race([
          (async () => {
            const { data, error } = await client.rpc('is_restaurant_admin');
            if (error) throw new Error(`Could not verify staff access: ${error.message}`);
            if (data !== true) throw new Error('This account is not authorized for restaurant staff tools.');
            if (!active || timedOut) return;
            setAuthorized(true);
            await loadDashboard();
          })(),
          verificationTimeout,
        ]);
      } catch (error) {
        if (active) setErrorMessage(getErrorText(error));
      } finally {
        window.clearTimeout(timeoutId);
        if (active) setBusy(false);
      }
    };
    void verifyStaffAccess();
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [sessionAccessToken, sessionUserId, verificationAttempt]);

  const pendingCount = useMemo(() => orders.filter((order) => order.status === 'new').length, [orders]);
  const kitchenCount = useMemo(() => orders.filter((order) => order.status === 'preparing' || order.status === 'ready').length, [orders]);
  const kitchenOrders = useMemo(() => orders.filter((order) => order.status === 'preparing' || order.status === 'ready'), [orders]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setErrorMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErrorMessage(`Sign-in failed: ${error.message}`);
    setBusy(false);
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setErrorMessage(`Sign-out failed: ${error.message}`);
  };

  const updateOrderStatus = async (order: OrderRequest, status: OrderStatus) => {
    if (!supabase) return;
    setBusy(true);
    setErrorMessage('');
    const { error } = await supabase.from('order_requests').update({ status }).eq('id', order.id);
    if (error) {
      setErrorMessage(`Could not update order: ${error.message}`);
    } else {
      setOrders((current) => current.map((item) => item.id === order.id ? { ...item, status } : item));
      setNotice(`Order updated to ${status}.`);
    }
    setBusy(false);
  };

  const updateReservationStatus = async (reservation: Reservation, status: ReservationStatus) => {
    if (!supabase) return;
    setBusy(true);
    setErrorMessage('');
    const { error } = await supabase.from('reservations').update({ status }).eq('id', reservation.id);
    if (error) {
      setErrorMessage(`Could not update reservation: ${error.message}`);
    } else {
      setReservations((current) => current.map((item) => item.id === reservation.id ? { ...item, status } : item));
      setNotice(`Reservation updated to ${status}.`);
    }
    setBusy(false);
  };

  const saveMenuItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    if (menuImageFile && !menuImageTypes.includes(menuImageFile.type)) {
      setErrorMessage('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (menuImageFile && menuImageFile.size > menuImageMaxBytes) {
      setErrorMessage('The image must be 5 MB or smaller.');
      return;
    }

    setBusy(true);
    setErrorMessage('');
    let uploadedImagePath: string | null = null;
    let imageUrl = menuForm.image_url.trim();
    if (menuImageFile) {
      const safeFileName = menuImageFile.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      uploadedImagePath = `${crypto.randomUUID()}-${safeFileName}`;
      const { error: uploadError } = await supabase.storage
        .from('menu-images')
        .upload(uploadedImagePath, menuImageFile, {
          cacheControl: '3600',
          contentType: menuImageFile.type,
          upsert: false,
        });
      if (uploadError) {
        setErrorMessage(`Could not upload menu image: ${uploadError.message}`);
        setBusy(false);
        return;
      }
      imageUrl = supabase.storage.from('menu-images').getPublicUrl(uploadedImagePath).data.publicUrl;
    }

    const values = {
      ...menuForm,
      category: menuForm.category.trim(),
      category_eyebrow: menuForm.category_eyebrow.trim(),
      name: menuForm.name.trim(),
      description: menuForm.description.trim(),
      note: menuForm.note.trim() || null,
      image_url: imageUrl || 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
      image_alt: menuForm.image_alt.trim() || menuForm.name.trim(),
    };
    const result = editingId
      ? await supabase.from('menu_items').update(values).eq('id', editingId)
      : await supabase.from('menu_items').insert(values);
    if (result.error) {
      let cleanupMessage = '';
      if (uploadedImagePath) {
        const { error: cleanupError } = await supabase.storage.from('menu-images').remove([uploadedImagePath]);
        if (cleanupError) {
          console.error('Could not remove the unreferenced menu image', cleanupError);
          cleanupMessage = ` The uploaded image could not be removed: ${cleanupError.message}`;
        }
      }
      setErrorMessage(`Could not save menu item: ${result.error.message}${cleanupMessage}`);
    } else {
      setMenuFormOpen(false);
      setEditingId(null);
      setMenuForm(emptyMenuForm);
      setMenuImageFile(null);
      setNotice(editingId ? 'Menu item saved.' : 'Menu item added.');
      await loadDashboard();
    }
    setBusy(false);
  };

  const toggleMenuItem = async (item: MenuRecord) => {
    if (!supabase) return;
    setBusy(true);
    setErrorMessage('');
    const { error } = await supabase.from('menu_items').update({ available: !item.available }).eq('id', item.id);
    if (error) {
      setErrorMessage(`Could not update menu availability: ${error.message}`);
    } else {
      setMenuItems((current) => current.map((row) => row.id === item.id ? { ...row, available: !item.available } : row));
      setNotice(`${item.name} ${item.available ? 'hidden from' : 'shown on'} the menu.`);
    }
    setBusy(false);
  };

  const startEditing = (item: MenuRecord) => {
    setEditingId(item.id);
    setMenuForm({ ...item, note: item.note ?? '' });
    setMenuImageFile(null);
    setMenuFormOpen(true);
  };

  if (!authReady) {
    return <main className="admin-loading"><span className="admin-spinner" /> Loading staff tools…</main>;
  }

  if (!session) {
    return (
      <main className="admin-login">
        <a className="admin-back-link" href="/"><ArrowLeft size={16} /> Return to restaurant</a>
        <form className="admin-login-card" onSubmit={signIn}>
          <div className="admin-brand-mark">MS</div>
          <p className="admin-kicker">Maison Solène · Staff</p>
          <h1>Welcome<br /><i>back.</i></h1>
          <p className="admin-muted">Sign in with your restaurant staff account.</p>
          <label>Email<input autoComplete="username" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Password<input autoComplete="current-password" required type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {errorMessage && <p className="admin-alert"><CircleAlert size={16} />{errorMessage}</p>}
          <button className="admin-primary-button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p className="admin-muted admin-login-help">Staff accounts are created in Supabase; access must also be approved by a restaurant administrator.</p>
        </form>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="admin-login">
        <section className="admin-login-card">
          <div className="admin-brand-mark">MS</div>
          <p className="admin-kicker">Staff access</p>
          <h1>{errorMessage ? <>Access<br /><i>denied.</i></> : <>Checking<br /><i>access.</i></>}</h1>
          {errorMessage ? <p className="admin-alert"><CircleAlert size={16} />{errorMessage}</p> : <p className="admin-muted"><span className="admin-spinner" /> Verifying restaurant staff access…</p>}
          {errorMessage && <button className="admin-primary-button" type="button" onClick={() => setVerificationAttempt((attempt) => attempt + 1)}>Try again</button>}
          <button className="admin-primary-button" type="button" onClick={() => void signOut()}>Sign out</button>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-app">
      <header className="admin-header">
        <a className="admin-brand" href="/"><span className="admin-brand-mark">MS</span><span>Maison <i>Solène</i><small>Restaurant operations</small></span></a>
        <div className="admin-header-actions"><span>{session.user.email}</span><button type="button" onClick={() => void loadDashboard()} disabled={busy} aria-label="Refresh dashboard"><RefreshCw size={17} /></button><button type="button" onClick={() => void signOut()}><LogOut size={17} /> Sign out</button></div>
      </header>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <p className="admin-kicker">Operations</p>
          {([
            ['orders', 'Orders', ClipboardList, pendingCount],
            ['kitchen', 'Kitchen', ChefHat, kitchenCount],
            ['menu', 'Menu', UtensilsCrossed, menuItems.length],
            ['reservations', 'Reservations', ClipboardList, reservations.filter((item) => item.status === 'new').length],
          ] as const).map(([id, label, Icon, count]) => (
            <button key={id} type="button" className={section === id ? 'is-selected' : ''} onClick={() => { setSection(id); setNotice(''); }}>
              <Icon size={17} />{label}<span>{count}</span>
            </button>
          ))}
          <a className="admin-sidebar-back" href="/"><ArrowLeft size={16} /> View restaurant site</a>
        </aside>
        <section className="admin-content">
          <div className="admin-page-heading">
            <div><p className="admin-kicker">Restaurant operations · Nyali</p><h1>{section === 'kitchen' ? 'Kitchen' : section[0].toUpperCase() + section.slice(1)}<i>.</i></h1></div>
            {section === 'menu' && <button className="admin-primary-button admin-add-button" type="button" onClick={() => { setEditingId(null); setMenuForm(emptyMenuForm); setMenuImageFile(null); setMenuFormOpen(true); }}><Plus size={16} /> Add menu item</button>}
          </div>
          {(errorMessage || notice) && <div className={errorMessage ? 'admin-alert admin-banner' : 'admin-notice'}>{errorMessage ? <CircleAlert size={16} /> : null}{errorMessage || notice}<button type="button" onClick={() => { setErrorMessage(''); setNotice(''); }} aria-label="Dismiss message"><X size={15} /></button></div>}
          {busy && <div className="admin-loading-inline"><span className="admin-spinner" /> Updating…</div>}

          {section === 'orders' && (
            <div className="admin-card-list">
              {orders.length === 0 && <p className="admin-empty">No orders yet.</p>}
              {orders.map((order) => <OrderCard key={order.id} order={order} onStatusChange={updateOrderStatus} />)}
            </div>
          )}

          {section === 'kitchen' && (
            <div className="admin-card-list kitchen-list">
              {kitchenOrders.length === 0 && <p className="admin-empty">No active kitchen tickets. Send an accepted order to the kitchen to start preparation.</p>}
              {kitchenOrders.map((order) => <OrderCard key={order.id} order={order} kitchen onStatusChange={updateOrderStatus} />)}
            </div>
          )}

          {section === 'menu' && (
            <div className="admin-menu-list">
              {menuItems.length === 0 && <p className="admin-empty">No menu items found. Apply the restaurant dashboard migration to load the starter menu.</p>}
              {menuItems.map((item) => <article className={`admin-menu-row${item.available ? '' : ' is-unavailable'}`} key={item.id}>
                <img src={item.image_url} alt="" />
                <div className="admin-menu-copy"><span>{item.category}</span><h2>{item.name}</h2><p>{item.description}</p></div>
                <strong>KSh {item.price.toLocaleString('en-KE')}</strong>
                <button type="button" className="admin-text-button" onClick={() => startEditing(item)}>Edit</button>
                <button type="button" className={`admin-toggle ${item.available ? 'is-on' : ''}`} onClick={() => void toggleMenuItem(item)} disabled={busy}>{item.available ? 'Available' : 'Hidden'}</button>
              </article>)}
            </div>
          )}

          {section === 'reservations' && (
            <div className="admin-card-list">
              {reservations.length === 0 && <p className="admin-empty">No reservations yet.</p>}
              {reservations.map((reservation) => <article className="admin-record-card" key={reservation.id}>
                <div className="admin-record-heading"><div><p className="admin-kicker">{reservation.reservation_date} · {reservation.reservation_time} · {reservation.guest_count} guests</p><h2>{reservation.name}</h2></div><StatusBadge status={reservation.status} /></div>
                <p className="admin-contact"><a href={`mailto:${reservation.email}`}>{reservation.email}</a><a href={`tel:${reservation.phone}`}>{reservation.phone}</a></p>
                {reservation.special_requests && <p className="admin-special-requests">{reservation.special_requests}</p>}
                <div className="admin-record-footer"><span>Submitted {formatTime(reservation.created_at)}</span><div>
                  {reservation.status === 'new' && <button type="button" className="admin-action-button" onClick={() => void updateReservationStatus(reservation, 'confirmed')}>Confirm</button>}
                  {reservation.status !== 'cancelled' && <button type="button" className="admin-subtle-button" onClick={() => void updateReservationStatus(reservation, 'cancelled')}>Cancel</button>}
                  {reservation.status === 'cancelled' && <button type="button" className="admin-subtle-button" onClick={() => void updateReservationStatus(reservation, 'new')}>Reopen</button>}
                </div></div>
              </article>)}
            </div>
          )}
        </section>
      </div>

      {menuFormOpen && <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit menu item">
        <form className="admin-menu-form" onSubmit={saveMenuItem}>
          <div className="admin-form-heading"><div><p className="admin-kicker">Menu management</p><h2>{editingId ? 'Edit dish' : 'Add a dish'}</h2></div><button type="button" onClick={() => setMenuFormOpen(false)} aria-label="Close form"><X size={19} /></button></div>
          <div className="admin-form-grid">
            <label>Category<input required value={menuForm.category} onChange={(event) => setMenuForm({ ...menuForm, category: event.target.value })} placeholder="Swahili Coast" /></label>
            <label>Category subtitle<input required value={menuForm.category_eyebrow} onChange={(event) => setMenuForm({ ...menuForm, category_eyebrow: event.target.value })} placeholder="Mombasa · begin here" /></label>
            <label>Dish name<input required value={menuForm.name} onChange={(event) => setMenuForm({ ...menuForm, name: event.target.value })} /></label>
            <label>Price (KES)<input required min="1" step="1" type="number" value={menuForm.price} onChange={(event) => setMenuForm({ ...menuForm, price: Number(event.target.value) })} /></label>
            <label className="admin-form-wide">Description<textarea required rows={3} value={menuForm.description} onChange={(event) => setMenuForm({ ...menuForm, description: event.target.value })} /></label>
            <label>Photo URL<input type="url" value={menuForm.image_url} onChange={(event) => setMenuForm({ ...menuForm, image_url: event.target.value })} placeholder="Optional" /></label>
            <label>Photo description<input value={menuForm.image_alt} onChange={(event) => setMenuForm({ ...menuForm, image_alt: event.target.value })} placeholder="Describe the dish photo" /></label>
            <label className="admin-form-wide">Upload a photo from this device<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setMenuImageFile(event.target.files?.[0] ?? null)} /><span className="admin-file-help">{menuImageFile ? `Selected: ${menuImageFile.name}` : 'JPEG, PNG, or WebP · up to 5 MB. Uploading replaces the photo URL.'}</span></label>
            {menuForm.image_url && !menuImageFile && <img className="admin-image-preview" src={menuForm.image_url} alt={menuForm.image_alt || 'Current menu item photo'} />}
            <label>Dietary note<input value={menuForm.note ?? ''} onChange={(event) => setMenuForm({ ...menuForm, note: event.target.value })} placeholder="e.g. V" /></label>
            <label>Sort order<input min="0" step="1" type="number" value={menuForm.sort_order} onChange={(event) => setMenuForm({ ...menuForm, sort_order: Number(event.target.value) })} /></label>
            <label className="admin-checkbox-label"><input type="checkbox" checked={menuForm.available} onChange={(event) => setMenuForm({ ...menuForm, available: event.target.checked })} /> Available on public menu</label>
          </div>
          <div className="admin-form-actions"><button type="button" className="admin-subtle-button" onClick={() => setMenuFormOpen(false)}>Cancel</button><button className="admin-primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save menu item'}</button></div>
        </form>
      </div>}
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`admin-status status-${status}`}>{status}</span>;
}

function OrderCard({ order, kitchen = false, onStatusChange }: {
  order: OrderRequest;
  kitchen?: boolean;
  onStatusChange: (order: OrderRequest, status: OrderStatus) => Promise<void>;
}) {
  const lines = parseOrderLines(order.order_items);
  const total = lines.reduce((sum, line) => sum + line.quantity * (line.unit_price ?? 0), 0);
  const nextStatus: Partial<Record<OrderStatus, { label: string; status: OrderStatus }>> = {
    new: { label: 'Confirm order', status: 'confirmed' },
    confirmed: { label: 'Send to kitchen', status: 'preparing' },
    preparing: { label: 'Mark ready', status: 'ready' },
    ready: { label: 'Mark served', status: 'served' },
  };
  const action = nextStatus[order.status];

  return <article className={`admin-record-card${kitchen ? ' kitchen-ticket' : ''}`}>
    <div className="admin-record-heading"><div><p className="admin-kicker">Order · {formatTime(order.created_at)}</p><h2>{order.customer_name}</h2></div><StatusBadge status={order.status} /></div>
    <p className="admin-contact"><a href={`mailto:${order.email}`}>{order.email}</a><a href={`tel:${order.phone}`}>{order.phone}</a></p>
    <ul className="admin-order-lines">{lines.map((line, index) => <li key={`${line.name}-${index}`}><span>{line.quantity} × {line.name}</span>{line.unit_price !== undefined && <strong>KSh {(line.quantity * line.unit_price).toLocaleString('en-KE')}</strong>}</li>)}</ul>
    {total > 0 && <p className="admin-order-total">Estimated total <strong>KSh {total.toLocaleString('en-KE')}</strong></p>}
    {order.special_requests && <p className="admin-special-requests"><strong>Kitchen notes:</strong> {order.special_requests}</p>}
    <div className="admin-record-footer"><span>Ticket · {order.id.slice(0, 8).toUpperCase()}</span><div>
      {action && <button type="button" className="admin-action-button" onClick={() => void onStatusChange(order, action.status)}>{action.label}</button>}
      {order.status !== 'cancelled' && order.status !== 'served' && <button type="button" className="admin-subtle-button" onClick={() => void onStatusChange(order, 'cancelled')}>Cancel</button>}
      {order.status === 'cancelled' && <select aria-label="Reopen order" value="" onChange={(event) => { if (event.target.value) void onStatusChange(order, event.target.value as OrderStatus); }}>
        <option value="">Reopen…</option>{orderStatuses.filter((status) => status !== 'cancelled').map((status) => <option key={status} value={status}>{status}</option>)}
      </select>}
    </div></div>
  </article>;
}

export default AdminDashboard;
