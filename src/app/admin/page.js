'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, ShoppingBag, Plus, Trash2, Edit, MessageSquare, 
  DollarSign, CheckCircle2, AlertTriangle, ShieldCheck, Mail, Clipboard, 
  X, Image as ImageIcon, ChevronRight, LogOut, Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, logout } = useAuth();

  // Admin state lists
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  
  // Navigation: 'dashboard', 'orders', 'products', 'messages'
  const [activeTab, setActiveTab] = useState('dashboard');

  // Notifications state
  const [notifications, setNotifications] = useState([]);

  // Refs for tracking known items in polling
  const knownOrderIdsRef = useRef(new Set());
  const knownMessageIdsRef = useRef(new Set());
  const hasLoadedInitialRef = useRef(false);
  
  // Modal controllers
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // Holds product details when editing
  
  // Product Form State
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Cuisine',
    price: '',
    discountPercent: '0',
    description: '',
    materials: '',
    dimensions: '',
    colors: '',
    images: ''
  });

  // Play high quality chime sound using Web Audio API
  const playChimeSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const playNote = (freq, time, duration) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(time);
        osc.stop(time + duration);
      };
      playNote(587.33, audioCtx.currentTime, 0.12); // D5
      playNote(880, audioCtx.currentTime + 0.08, 0.22); // A5
    } catch (e) {
      console.error("Audio playback failed:", e);
    }
  };

  // Fetch all database records for admin
  const fetchAdminData = async () => {
    if (!hasLoadedInitialRef.current) {
      setLoadingData(true);
    }
    try {
      const [resProducts, resOrders, resMessages] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/orders'),
        fetch('/api/messages')
      ]);

      if (resProducts.ok && resOrders.ok && resMessages.ok) {
        const prodData = await resProducts.json();
        const ordData = await resOrders.json();
        const msgData = await resMessages.json();
        
        setProducts(prodData);
        setOrders(ordData);
        setMessages(msgData);

        if (!hasLoadedInitialRef.current) {
          // Initialize known items
          ordData.forEach(o => knownOrderIdsRef.current.add(o.id));
          msgData.forEach(m => knownMessageIdsRef.current.add(m.id));
          hasLoadedInitialRef.current = true;
        } else {
          // Detect new items
          const newOrders = ordData.filter(o => !knownOrderIdsRef.current.has(o.id));
          const newMessages = msgData.filter(m => !knownMessageIdsRef.current.has(m.id));

          const newAlerts = [];
          newOrders.forEach(o => {
            knownOrderIdsRef.current.add(o.id);
            newAlerts.push({
              id: `order-${o.id}-${Date.now()}`,
              type: 'order',
              title: 'Nouvelle commande !',
              detail: `De ${o.shippingAddress.fullName} (${new Intl.NumberFormat('fr-FR').format(Math.round(o.total)) + ' FCFA'})`,
              tab: 'orders'
            });
          });
          newMessages.forEach(m => {
            knownMessageIdsRef.current.add(m.id);
            newAlerts.push({
              id: `msg-${m.id}-${Date.now()}`,
              type: 'message',
              title: 'Nouveau message !',
              detail: `De ${m.name} : "${m.subject}"`,
              tab: 'messages'
            });
          });

          if (newAlerts.length > 0) {
            playChimeSound();
            setNotifications(prev => [...prev, ...newAlerts]);
            newAlerts.forEach(alert => {
              setTimeout(() => {
                setNotifications(prev => prev.filter(n => n.id !== alert.id));
              }, 6000);
            });
          }
        }
      }
    } catch (err) {
      console.error("Erreur d'importation des données admin :", err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    // Restrict access if not logged in or not admin
    if (!user || user.role !== 'admin') {
      return;
    }
    fetchAdminData();
    
    // Periodically check for new orders & messages every 10 seconds
    const interval = setInterval(() => {
      fetchAdminData();
    }, 10000);

    return () => clearInterval(interval);
  }, [user]);

  // Handle product add or update
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      discountPercent: Number(productForm.discountPercent),
      materials: productForm.materials.split(',').map(m => m.trim()),
      colors: productForm.colors.split(',').map(c => c.trim()),
      images: productForm.images.split('\n').map(i => i.trim()).filter(Boolean)
    };

    // If no images specified, put a default luxury furniture placeholder
    if (payload.images.length === 0) {
      payload.images = ["https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80"];
    }

    try {
      const url = editingProduct 
        ? `/api/products/${editingProduct.id}`
        : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        fetchAdminData();
        setProductModalOpen(false);
        resetProductForm();
      } else {
        alert("Erreur lors de l'enregistrement du produit.");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau.");
    }
  };

  // Open modal for editing
  const handleEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      category: prod.category,
      price: String(prod.price),
      discountPercent: String(prod.discountPercent),
      description: prod.description,
      materials: prod.materials.join(', '),
      dimensions: prod.dimensions,
      colors: prod.colors.join(', '),
      images: prod.images.join('\n')
    });
    setProductModalOpen(true);
  };

  // Delete product
  const handleDeleteProduct = async (id) => {
    if (!confirm("Voulez-vous vraiment supprimer ce meuble du catalogue ?")) return;

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        fetchAdminData();
      } else {
        alert("Impossible de supprimer le produit.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update order delivery/payment status
  const handleUpdateOrderStatus = async (orderId, field, value) => {
    const orderToUpdate = orders.find(o => o.id === orderId);
    if (!orderToUpdate) return;

    const payload = {
      id: orderId,
      status: field === 'status' ? value : orderToUpdate.status,
      deliveryStatus: field === 'deliveryStatus' ? value : orderToUpdate.deliveryStatus
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: 'Cuisine',
      price: '',
      discountPercent: '0',
      description: '',
      materials: '',
      dimensions: '',
      colors: '',
      images: ''
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR').format(Math.round(price)) + ' FCFA';
  };

  // SECURITY: DENIED SCREEN (IF NOT ADMIN)
  if (!user || user.role !== 'admin') {
    return (
      <div className="py-20 px-6 max-w-md mx-auto text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500 flex items-center justify-center text-red-500 mx-auto">
          <AlertTriangle size={28} />
        </div>
        <h1 className="font-serif text-2xl font-bold text-white">Accès Refusé</h1>
        <p className="text-xs text-foreground-muted font-light leading-relaxed">
          Cette zone d'administration est strictement réservée à la direction générale de <strong>BS Dressing Service</strong>.
        </p>
        <button
          onClick={() => router.push('/login')}
          className="px-6 py-2.5 bg-gold text-black text-xs font-bold uppercase tracking-widest rounded hover:bg-gold-light transition-all cursor-pointer"
        >
          Se connecter en Admin
        </button>
      </div>
    );
  }

  // ANALYTICS CALCULATIONS
  const totalSales = orders
    .filter(o => o.status === 'Payé' || o.status === 'Payé (Simulé)')
    .reduce((sum, o) => sum + o.total, 0);

  const averageBasket = orders.length > 0 ? totalSales / orders.length : 0;

  // Chart percentage estimations (mock categories split)
  const categorySales = {
    Cuisine: 45,
    Dressing: 35,
    Salon: 12,
    Autre: 8
  };

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto space-y-10">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-white uppercase tracking-wider">Direction BS Dressing</h1>
          <p className="text-xs text-foreground-muted font-light mt-1">
            Tableau de Bord Administratif - Gestion des Ventes, Catalogue &amp; Commandes.
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => { resetProductForm(); setProductModalOpen(true); }}
            className="px-5 py-2.5 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-wider rounded-lg flex items-center space-x-2 cursor-pointer transition-all shadow-md active:scale-95"
          >
            <Plus size={14} />
            <span>Ajouter meuble</span>
          </button>
          <button
            onClick={() => { logout(); router.push('/login'); }}
            className="p-2.5 border border-border hover:bg-red-500/5 hover:text-red-500 text-foreground-muted rounded-lg transition-colors cursor-pointer"
            title="Se Déconnecter"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {/* STATS ANALYTICS BAR */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-surface border border-border rounded-xl p-6 luxury-shadow space-y-2">
          <span className="text-[10px] uppercase tracking-wider text-foreground-muted font-light block">Chiffre d'Affaires</span>
          <span className="font-mono text-lg sm:text-2xl font-bold text-gold">{formatPrice(totalSales)}</span>
        </div>
        <div className="bg-surface border border-border rounded-xl p-6 luxury-shadow space-y-2">
          <span className="text-[10px] uppercase tracking-wider text-foreground-muted font-light block">Commandes Clients</span>
          <span className="font-mono text-lg sm:text-2xl font-bold text-white">{orders.length}</span>
        </div>
        <div className="bg-surface border border-border rounded-xl p-6 luxury-shadow space-y-2">
          <span className="text-[10px] uppercase tracking-wider text-foreground-muted font-light block">Panier Moyen</span>
          <span className="font-mono text-lg sm:text-2xl font-bold text-white">{formatPrice(averageBasket)}</span>
        </div>
        <div className="bg-surface border border-border rounded-xl p-6 luxury-shadow space-y-2">
          <span className="text-[10px] uppercase tracking-wider text-foreground-muted font-light block">Messages Reçus</span>
          <span className="font-mono text-lg sm:text-2xl font-bold text-white">{messages.length}</span>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex border-b border-border/50 pb-2 overflow-x-auto gap-6 text-xs uppercase tracking-widest font-bold">
        {[
          { id: 'dashboard', label: 'Indicateurs' },
          { id: 'orders', label: `Commandes (${orders.length})` },
          { id: 'products', label: `Showroom (${products.length})` },
          { id: 'messages', label: `Messages (${messages.length})` }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 border-b-2 transition-all cursor-pointer ${
              activeTab === tab.id 
                ? 'border-gold text-gold font-bold' 
                : 'border-transparent text-foreground-muted hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MAIN TAB CONTENT DISPLAY */}
      {loadingData ? (
        <div className="text-center py-16">
          <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xs text-foreground-muted uppercase tracking-widest">Chargement des données admin...</p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* TAB 1: DASHBOARD ANALYTICS */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Category distribution */}
              <div className="lg:col-span-5 bg-surface border border-border rounded-xl p-6 space-y-6">
                <h3 className="text-sm font-bold uppercase tracking-wider border-b border-border/50 pb-3 text-white">Ventes par Univers</h3>
                
                <div className="space-y-4 text-xs">
                  {Object.entries(categorySales).map(([cat, pct]) => (
                    <div key={cat} className="space-y-2">
                      <div className="flex justify-between font-medium">
                        <span>{cat}s</span>
                        <span className="font-mono text-gold font-bold">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-neutral-900 rounded-full overflow-hidden border border-border">
                        <div style={{ width: `${pct}%` }} className="h-full bg-gold rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Latest activity logs */}
              <div className="lg:col-span-7 bg-surface border border-border rounded-xl p-6 space-y-6">
                <h3 className="text-sm font-bold uppercase tracking-wider border-b border-border/50 pb-3 text-white">Dernières Activités</h3>
                
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                  {orders.slice(0, 5).map((ord, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs border-b border-border/30 pb-3 last:border-b-0">
                      <div className="space-y-1">
                        <p className="text-white font-bold">Commande reçue de {ord.shippingAddress.fullName}</p>
                        <p className="text-foreground-muted font-light text-[10px]">{new Date(ord.date).toLocaleString('fr-FR')}</p>
                      </div>
                      <span className="font-mono text-gold font-bold">{formatPrice(ord.total)}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: ORDERS MANAGER */}
          {activeTab === 'orders' && (
            <div className="bg-surface border border-border rounded-xl overflow-x-auto luxury-shadow">
              <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-neutral-950 text-white uppercase tracking-wider border-b border-border/50">
                    <th className="p-4 font-bold">CMD ID</th>
                    <th className="p-4 font-bold">Client</th>
                    <th className="p-4 font-bold">Date</th>
                    <th className="p-4 font-bold">Total</th>
                    <th className="p-4 font-bold">Règlement</th>
                    <th className="p-4 font-bold">Fabrication / Suivi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-surface-hover transition-colors">
                      <td className="p-4 font-mono text-gold font-bold">{order.id}</td>
                      <td className="p-4 font-semibold text-white">
                        {order.shippingAddress.fullName}
                        <span className="block text-[10px] text-foreground-muted font-normal mt-0.5">{order.shippingAddress.phone}</span>
                      </td>
                      <td className="p-4 text-neutral-400">{new Date(order.date).toLocaleDateString('fr-FR')}</td>
                      <td className="p-4 font-mono font-bold text-white">{formatPrice(order.total)}</td>
                      <td className="p-4">
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, 'status', e.target.value)}
                          className="bg-neutral-900 border border-border px-2.5 py-1.5 rounded focus:outline-none focus:border-gold text-white font-medium cursor-pointer"
                        >
                          <option value="Payé">Payé</option>
                          <option value="En attente">En attente</option>
                          <option value="Annulé">Annulé</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <select
                          value={order.deliveryStatus}
                          onChange={(e) => handleUpdateOrderStatus(order.id, 'deliveryStatus', e.target.value)}
                          className="bg-neutral-900 border border-border px-2.5 py-1.5 rounded focus:outline-none focus:border-gold text-gold font-semibold cursor-pointer"
                        >
                          <option value="Reçue">Reçue</option>
                          <option value="En fabrication">En fabrication</option>
                          <option value="En cours de livraison">En livraison</option>
                          <option value="Posé chez vous">Posé chez vous</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: PRODUCTS CATALOG EDITOR */}
          {activeTab === 'products' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((prod) => (
                <div key={prod.id} className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between space-y-4 hover:border-border/80 transition-all">
                  <div className="flex space-x-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-neutral-900 border border-border shrink-0">
                      <img src={prod.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <span className="text-[9px] tracking-widest text-gold uppercase font-bold">{prod.category}</span>
                      <h4 className="font-serif font-bold text-white mt-0.5 line-clamp-1">{prod.name}</h4>
                      <p className="text-xs font-semibold text-white mt-1">{formatPrice(prod.price)}</p>
                    </div>
                  </div>

                  <div className="flex space-x-2 border-t border-border/50 pt-4 mt-auto">
                    <button
                      onClick={() => handleEditProduct(prod)}
                      className="flex-grow py-2 bg-neutral-900 border border-border hover:border-gold hover:text-gold text-white text-xs font-semibold rounded flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                    >
                      <Edit size={12} />
                      <span>Modifier</span>
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(prod.id)}
                      className="p-2 border border-border hover:border-red-500/20 hover:bg-red-500/5 text-red-500 rounded transition-colors cursor-pointer"
                      title="Supprimer le produit"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: RECEIVED INBOX MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-4">
              {messages.length === 0 ? (
                <p className="text-xs text-foreground-muted font-light italic">Aucun message de contact dans la boîte de réception.</p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="bg-surface border border-border p-6 rounded-xl space-y-4 hover:border-border/80 transition-all">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-border/50 pb-3 text-xs">
                      <div>
                        <span className="font-bold text-white">{msg.name}</span>
                        <span className="text-foreground-muted font-light ml-2">({msg.email} &bull; {msg.phone})</span>
                      </div>
                      <span className="text-foreground-muted text-[10px] font-mono">{new Date(msg.date).toLocaleString('fr-FR')}</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <span className="text-gold font-bold uppercase tracking-wider text-[10px] block">Objet : {msg.subject}</span>
                      <p className="text-neutral-300 font-light leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <a 
                        href={`mailto:${msg.email}?subject=Réponse BS Dressing: ${encodeURIComponent(msg.subject)}`}
                        className="px-4 py-1.5 bg-neutral-900 border border-border hover:border-gold hover:text-gold text-white text-[10px] uppercase font-bold tracking-wider rounded transition-colors"
                      >
                        Répondre par email
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </div>
      )}

      {/* PRODUCT FORM MODAL DRAWER */}
      <AnimatePresence>
        {productModalOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => { setProductModalOpen(false); resetProductForm(); }}
              className="fixed inset-0 bg-black z-[999] backdrop-blur-xs"
            ></motion.div>

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-2xl bg-neutral-950 border border-border p-8 rounded-2xl shadow-2xl z-[1000] overflow-y-auto max-h-[85vh] space-y-6"
            >
              {/* Header */}
              <div className="flex justify-between items-center border-b border-border/50 pb-4">
                <h3 className="font-serif text-lg font-bold text-white uppercase tracking-wider">
                  {editingProduct ? 'Modifier le meuble' : 'Ajouter une création au Showroom'}
                </h3>
                <button 
                  onClick={() => { setProductModalOpen(false); resetProductForm(); }} 
                  className="p-1 text-foreground-muted hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form body */}
              <form onSubmit={handleProductSubmit} className="space-y-4 text-xs">
                
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-foreground-muted font-light block">Nom du Modèle *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-neutral-900 border border-border px-4 py-2.5 rounded-lg focus:outline-none focus:border-gold text-white"
                    placeholder="Dressing Walk-in Royal"
                  />
                </div>

                {/* Category & Pricing */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-foreground-muted font-light block">Catégorie *</label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-neutral-900 border border-border px-4 py-2.5 rounded-lg focus:outline-none focus:border-gold text-white cursor-pointer"
                    >
                      <option value="Cuisine">Cuisine</option>
                      <option value="Dressing">Dressing</option>
                      <option value="Meuble TV">Meuble TV</option>
                      <option value="Chambre">Chambre</option>
                      <option value="Salon">Salon</option>
                      <option value="Bureau">Bureau</option>
                      <option value="Rangement">Rangement</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-foreground-muted font-light block">Prix (FCFA) *</label>
                    <input
                      type="number"
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                      className="w-full bg-neutral-900 border border-border px-4 py-2.5 rounded-lg focus:outline-none focus:border-gold text-white"
                      placeholder="1800000"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-foreground-muted font-light block">Réduction (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="90"
                      value={productForm.discountPercent}
                      onChange={(e) => setProductForm(prev => ({ ...prev, discountPercent: e.target.value }))}
                      className="w-full bg-neutral-900 border border-border px-4 py-2.5 rounded-lg focus:outline-none focus:border-gold text-white"
                      placeholder="0"
                    />
                  </div>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-foreground-muted font-light block">Dimensions (L x l x H cm)</label>
                    <input
                      type="text"
                      value={productForm.dimensions}
                      onChange={(e) => setProductForm(prev => ({ ...prev, dimensions: e.target.value }))}
                      className="w-full bg-neutral-900 border border-border px-4 py-2.5 rounded-lg focus:outline-none focus:border-gold text-white"
                      placeholder="360 x 220 x 250 cm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-foreground-muted font-light block">Couleurs disponibles (séparées par des virgules)</label>
                    <input
                      type="text"
                      value={productForm.colors}
                      onChange={(e) => setProductForm(prev => ({ ...prev, colors: e.target.value }))}
                      className="w-full bg-neutral-900 border border-border px-4 py-2.5 rounded-lg focus:outline-none focus:border-gold text-white"
                      placeholder="Chêne Naturel, Noir Anthracite"
                    />
                  </div>
                </div>

                {/* Materials */}
                <div className="space-y-1">
                  <label className="text-foreground-muted font-light block">Matériaux principaux (séparés par des virgules)</label>
                  <input
                    type="text"
                    value={productForm.materials}
                    onChange={(e) => setProductForm(prev => ({ ...prev, materials: e.target.value }))}
                    className="w-full bg-neutral-900 border border-border px-4 py-2.5 rounded-lg focus:outline-none focus:border-gold text-white"
                    placeholder="Chêne massif, Verre fumé, Laiton"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="text-foreground-muted font-light block">Description détaillée *</label>
                  <textarea
                    required
                    rows="3"
                    value={productForm.description}
                    onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-neutral-900 border border-border px-4 py-2.5 rounded-lg focus:outline-none focus:border-gold text-white resize-none"
                    placeholder="Description complète des finitions..."
                  />
                </div>

                {/* Images */}
                <div className="space-y-1">
                  <label className="text-foreground-muted font-light block">Lien des Images HD (un lien Unsplash par ligne)</label>
                  <textarea
                    rows="2"
                    value={productForm.images}
                    onChange={(e) => setProductForm(prev => ({ ...prev, images: e.target.value }))}
                    className="w-full bg-neutral-900 border border-border px-4 py-2.5 rounded-lg focus:outline-none focus:border-gold text-white font-mono resize-none"
                    placeholder="https://images.unsplash.com/photo-...\nhttps://images.unsplash.com/photo-..."
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full py-4 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-widest transition-all rounded cursor-pointer shadow-lg"
                >
                  {editingProduct ? 'Sauvegarder les modifications' : 'Ajouter au catalogue'}
                </button>

              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FLOATING TOAST NOTIFICATIONS */}
      <div className="fixed top-6 right-6 z-[200] flex flex-col space-y-3 pointer-events-none w-80">
        <AnimatePresence>
          {notifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="pointer-events-auto w-full p-4 rounded-xl border border-gold/35 bg-neutral-950/90 backdrop-blur-md luxury-shadow flex items-start space-x-3 cursor-pointer hover:border-gold transition-colors"
              onClick={() => {
                setActiveTab(notif.tab);
                setNotifications(prev => prev.filter(n => n.id !== notif.id));
              }}
            >
              <div className="p-2 bg-gold/10 border border-gold/30 rounded-lg text-gold shrink-0">
                {notif.type === 'order' ? <ShoppingBag size={16} /> : <MessageSquare size={16} />}
              </div>
              <div className="flex-grow space-y-1">
                <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">{notif.title}</h4>
                <p className="text-[10px] text-foreground-muted font-light leading-relaxed">{notif.detail}</p>
                <span className="text-[8px] text-gold uppercase tracking-widest block font-bold pt-1">Cliquez pour voir &rarr;</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setNotifications(prev => prev.filter(n => n.id !== notif.id));
                }}
                className="text-neutral-500 hover:text-white p-0.5 cursor-pointer"
              >
                <X size={12} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
