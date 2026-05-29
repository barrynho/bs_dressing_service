

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { User, Mail, Lock, LogOut, ShoppingBag, Eye, ShieldCheck, MapPin, Truck, RefreshCw, LayoutDashboard, Smartphone, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoginPage() {
  const router = useRouter();
  const { user, login, register, loginWithGoogle, logout, orders, refreshOrders, loading, error } = useAuth();
  
  // Tabs: 'login' or 'register'
  const [activeTab, setActiveTab] = useState('login');
  
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+241 ');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  // Google Auth states
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleManualEmail, setGoogleManualEmail] = useState('');
  const [googleManualName, setGoogleManualName] = useState('');

  // Welcome modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('login'); // 'login' or 'register'
  const [modalUser, setModalUser] = useState(null);

  const triggerWelcomeModal = (userObj, type) => {
    setModalUser(userObj);
    setModalType(type);
    setShowModal(true);
    
    // Auto redirect or close after 3.2 seconds
    setTimeout(() => {
      setShowModal(false);
      if (userObj.role === 'admin') {
        router.push('/admin');
      }
    }, 3200);
  };

  // Auto redirect admin to admin panel (delayed if modal is showing)
  useEffect(() => {
    if (user && user.role === 'admin' && !showModal) {
      router.push('/admin');
    }
  }, [user, router, showModal]);

  // Refresh orders list when customer logs in
  useEffect(() => {
    if (user) {
      refreshOrders();
    }
  }, [user]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (activeTab === 'login') {
      try {
        const loggedUser = await login(email, password);
        triggerWelcomeModal(loggedUser, 'login');
      } catch (err) {
        setFormError(err.message || 'Échec de la connexion');
      }
    } else {
      if (!name) {
        setFormError("Le nom est obligatoire.");
        return;
      }
      if (!phone || phone.trim() === '+241' || phone.trim() === '') {
        setFormError("Le numéro de téléphone est obligatoire.");
        return;
      }
      try {
        const registeredUser = await register(name, email, phone, password);
        triggerWelcomeModal(registeredUser, 'register');
      } catch (err) {
        setFormError(err.message || 'Échec de l\'inscription');
      }
    }
  };

  const handleGoogleSignIn = () => {
    setFormError('');
    setShowGoogleChooser(true);
  };

  const handleSelectGoogleAccount = async (selectedName, selectedEmail) => {
    setIsGoogleLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1200));
      const loggedUser = await loginWithGoogle(selectedName, selectedEmail);
      setShowGoogleChooser(false);
      setIsGoogleLoading(false);
      triggerWelcomeModal(loggedUser, 'login');
    } catch (err) {
      setIsGoogleLoading(false);
      setFormError(err.message || "Erreur lors de l'authentification Google.");
    }
  };

  const handleManualGoogleSubmit = (e) => {
    e.preventDefault();
    if (!googleManualEmail) return;
    const namePart = googleManualName || googleManualEmail.split('@')[0];
    handleSelectGoogleAccount(namePart, googleManualEmail);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR').format(Math.round(price)) + ' FCFA';
  };

  // Helper for delivery progress bar percentage
  const getDeliveryProgress = (status) => {
    switch (status) {
      case 'Reçue': return 15;
      case 'En fabrication': return 50;
      case 'En cours de livraison': return 80;
      case 'Posé chez vous': return 100;
      default: return 0;
    }
  };

  // 1. LOADING VIEW
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xs text-foreground-muted uppercase tracking-widest">Chargement de votre profil...</p>
      </div>
    );
  }

  // 2. CLIENT DASHBOARD VIEW (IF LOGGED IN)
  if (user) {
    return (
      <div className="py-12 px-6 max-w-7xl mx-auto space-y-10">
        
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <h1 className="font-serif text-3xl font-bold text-white">Espace Client BS</h1>
            <p className="text-xs text-foreground-muted font-light mt-1">Bienvenue dans votre showroom privé de suivi de mobilier.</p>
          </div>
          
          <div className="flex items-center space-x-3">
            {user.role === 'admin' && (
              <button
                onClick={() => router.push('/admin')}
                className="px-5 py-2.5 bg-neutral-900 border border-border hover:border-gold hover:text-gold text-white text-xs font-semibold rounded-lg flex items-center space-x-2 cursor-pointer transition-all"
              >
                <LayoutDashboard size={14} />
                <span>Accès Admin</span>
              </button>
            )}
            <button
              onClick={logout}
              className="px-5 py-2.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white text-red-500 text-xs font-semibold rounded-lg flex items-center space-x-2 cursor-pointer transition-all"
            >
              <LogOut size={14} />
              <span>Se Déconnecter</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* PROFILE SUMMARY CARD (LEFT - 4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="border border-border rounded-xl p-6 bg-surface space-y-6 luxury-shadow text-center">
              
              {/* Profile Avatar mockup */}
              <div className="w-20 h-20 rounded-full bg-gold/10 border border-gold flex items-center justify-center text-gold mx-auto text-xl font-serif font-bold">
                {user.name.split(' ').map(n => n[0]).join('')}
              </div>

              <div>
                <h3 className="font-serif text-base font-bold text-white">{user.name}</h3>
                <p className="text-xs text-foreground-muted font-light mt-1">{user.email}</p>
                <span className="inline-block mt-3 px-3 py-1 bg-gold/10 border border-gold/30 text-gold text-[9px] uppercase tracking-widest rounded-full font-bold">
                  Client Privé BS
                </span>
              </div>

              <div className="border-t border-border/50 pt-6 text-xs text-left space-y-3">
                <div className="flex items-center space-x-3 text-neutral-400">
                  <ShieldCheck size={14} className="text-gold" />
                  <span>Garantie active sur vos achats</span>
                </div>
                <div className="flex items-center space-x-3 text-neutral-400">
                  <Truck size={14} className="text-gold" />
                  <span>Livraisons sous suivi ébéniste</span>
                </div>
              </div>

            </div>
          </div>

          {/* ORDER TRACKING LIST (RIGHT - 8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <h2 className="font-serif text-xl font-bold text-white">Suivi de vos commandes</h2>
            
            {orders.length === 0 ? (
              
              /* EMPTY ORDERS */
              <div className="text-center py-16 border border-border border-dashed rounded-xl bg-surface/30 space-y-4">
                <ShoppingBag size={24} className="text-gold mx-auto opacity-50" />
                <h3 className="text-sm font-bold text-foreground">Aucune commande enregistrée</h3>
                <p className="text-xs text-foreground-muted font-light max-w-xs mx-auto leading-relaxed">
                  Concevez et commandez votre premier meuble sur mesure pour commencer son suivi de fabrication en direct.
                </p>
                <button
                  onClick={() => router.push('/boutique')}
                  className="px-6 py-2.5 bg-gold text-black text-[10px] uppercase tracking-widest font-bold rounded hover:bg-gold-light transition-all cursor-pointer"
                >
                  Visiter le Showroom
                </button>
              </div>
              
            ) : (
              
              /* LIST OF ORDERS WITH STEP TRACKING */
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="border border-border rounded-xl bg-surface p-6 space-y-6 hover:border-border/80 transition-all">
                    
                    {/* Header info */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-4 text-xs">
                      <div>
                        <span className="text-[10px] text-foreground-muted uppercase tracking-widest font-light block">Référence Commande :</span>
                        <span className="font-mono font-bold text-gold text-sm">{order.id}</span>
                      </div>
                      <div className="sm:text-right">
                        <span className="text-[10px] text-foreground-muted uppercase tracking-widest font-light block">Date d'achat :</span>
                        <span className="font-semibold text-white">{new Date(order.date).toLocaleDateString('fr-FR')}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-foreground-muted uppercase tracking-widest font-light block">Paiement :</span>
                        <span className="font-semibold text-green-500">{order.status}</span>
                      </div>
                      <div className="sm:text-right">
                        <span className="text-[10px] text-foreground-muted uppercase tracking-widest font-light block">Montant Facture :</span>
                        <span className="font-mono font-bold text-white">{formatPrice(order.total)}</span>
                      </div>
                    </div>

                    {/* Ordered Items details */}
                    <div className="space-y-3">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs text-neutral-300">
                          <span>{item.name} <strong className="text-gold">({item.selectedColor})</strong> x{item.quantity}</span>
                          <span className="font-mono text-neutral-400">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    {/* DELIVERY STATUS TRACKING PROGRESS */}
                    <div className="space-y-4 pt-4 border-t border-border/50">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-foreground font-semibold">Suivi d'Aménagement :</span>
                        <span className="text-gold font-bold uppercase tracking-wider text-[10px] bg-gold/10 px-2 py-0.5 rounded">
                          {order.deliveryStatus}
                        </span>
                      </div>

                      {/* Bar container */}
                      <div className="relative h-2 w-full bg-neutral-900 rounded-full overflow-hidden border border-border">
                        <div 
                          style={{ width: `${getDeliveryProgress(order.deliveryStatus)}%` }}
                          className="absolute top-0 left-0 h-full bg-gold transition-all duration-1000"
                        />
                      </div>

                      {/* Step Labels */}
                      <div className="grid grid-cols-4 gap-1 text-[9px] uppercase tracking-wider text-center text-foreground-muted font-light">
                        <span className={order.deliveryStatus === 'Reçue' ? 'text-gold font-bold' : ''}>Reçue</span>
                        <span className={order.deliveryStatus === 'En fabrication' ? 'text-gold font-bold' : ''}>En Fabrication</span>
                        <span className={order.deliveryStatus === 'En cours de livraison' ? 'text-gold font-bold' : ''}>En Livraison</span>
                        <span className={order.deliveryStatus === 'Posé chez vous' ? 'text-gold font-bold' : ''}>Posé &amp; Fini</span>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    );
  }

  // 3. AUTHENTICATION FORMS VIEW (IF NOT LOGGED IN)
  return (
    <div className="py-16 px-6 max-w-md mx-auto space-y-8 font-sans">
      
      {/* TABS HEADER */}
      <div className="text-center space-y-2">
        <h1 className="font-serif text-3xl font-bold text-white uppercase tracking-wider">Mon Espace BS</h1>
        <p className="text-xs text-foreground-muted font-light leading-relaxed">
          Accédez à vos factures, suivez l'avancement de la fabrication de vos dressings et mettez à jour votre profil.
        </p>
      </div>

      <div className="border border-border rounded-2xl overflow-hidden bg-surface p-8 space-y-6 luxury-shadow relative">
        {/* Top Gold line */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gold"></div>

        {/* Tab triggers */}
        <div className="flex border-b border-border/50 pb-4 gap-4">
          <button
            type="button"
            onClick={() => { setActiveTab('login'); setFormError(''); }}
            className={`flex-grow text-center pb-2 text-xs uppercase tracking-widest font-bold cursor-pointer transition-colors ${
              activeTab === 'login' ? 'text-gold border-b border-gold' : 'text-foreground-muted hover:text-white'
            }`}
          >
            Se Connecter
          </button>
          
          <button
            type="button"
            onClick={() => { setActiveTab('register'); setFormError(''); }}
            className={`flex-grow text-center pb-2 text-xs uppercase tracking-widest font-bold cursor-pointer transition-colors ${
              activeTab === 'register' ? 'text-gold border-b border-gold' : 'text-foreground-muted hover:text-white'
            }`}
          >
            S'inscrire
          </button>
        </div>

        {/* Form errors */}
        {(formError || error) && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-500 rounded-lg text-xs leading-relaxed">
            {formError || error}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs">
          
          {/* Registration fields */}
          {activeTab === 'register' && (
            <>
              <div className="space-y-2">
                <label className="text-foreground-muted font-light block">Nom Complet *</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={activeTab === 'register'}
                    className="w-full bg-neutral-900 border border-border px-9 py-3 rounded-lg focus:outline-none focus:border-gold text-white"
                    placeholder="Marc Ondo"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-foreground-muted font-light block">Téléphone *</label>
                <div className="relative">
                  <Smartphone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required={activeTab === 'register'}
                    className="w-full bg-neutral-900 border border-border px-9 py-3 rounded-lg focus:outline-none focus:border-gold text-white font-mono"
                    placeholder="+241 77 12 34 56"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email */}
          <div className="space-y-2">
            <label className="text-foreground-muted font-light block">Adresse Email *</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-neutral-900 border border-border px-9 py-3 rounded-lg focus:outline-none focus:border-gold text-white"
                placeholder="marc.ondo@email.com"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label className="text-foreground-muted font-light block">Mot de Passe *</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-neutral-900 border border-border px-9 py-3 rounded-lg focus:outline-none focus:border-gold text-white font-mono"
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;"
              />
            </div>
          </div>

          {/* Button Submit */}
          <button
            type="submit"
            className="w-full py-4 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-widest transition-all rounded flex items-center justify-center space-x-2 active:scale-98 cursor-pointer shadow-lg"
          >
            <span>{activeTab === 'login' ? 'Connexion' : 'Créer un Compte'}</span>
          </button>

          {/* Divider */}
          <div className="relative my-4 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/50"></div>
            </div>
            <span className="relative bg-surface px-3 text-[10px] uppercase tracking-widest text-foreground-muted">Ou</span>
          </div>

          {/* Google Sign In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full py-3.5 bg-neutral-900 border border-border hover:border-white text-white text-xs font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-98"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                style={{ fill: '#4285F4' }}
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                style={{ fill: '#34A853' }}
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                style={{ fill: '#FBBC05' }}
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                style={{ fill: '#EA4335' }}
              />
            </svg>
            <span>{activeTab === 'login' ? 'Se connecter avec Google' : "S'inscrire avec Google"}</span>
          </button>

        </form>

      </div>

      {/* POPUP MODAL ANIMATION FOR WELCOME / WELCOME BACK */}
      <AnimatePresence>
        {showModal && modalUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="relative bg-surface border border-gold/45 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center overflow-hidden"
            >
              {/* Gold gradient top line decoration */}
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-gold to-transparent"></div>

              {/* Animated checkmark/icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 12 }}
                className="w-16 h-16 rounded-full bg-gold/10 border border-gold flex items-center justify-center text-gold mx-auto mb-6"
              >
                {modalType === 'register' ? (
                  <Sparkles size={28} className="animate-pulse" />
                ) : (
                  <ShieldCheck size={28} className="animate-pulse" />
                )}
              </motion.div>              {/* Personalized Greetings */}
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-white mb-4 leading-normal">
                {modalType === 'register' ? (
                  <>Bienvenue <span className="text-gold">{modalUser.name}</span> !</>
                ) : (
                  <>Bon retour <span className="text-gold">{modalUser.name}</span> !</>
                )}
              </h2>
              
              <p className="text-xs text-foreground-muted leading-relaxed font-light mb-6">
                {modalType === 'register' 
                  ? "Votre compte BS Dressing Service a été créé avec succès."
                  : modalUser.role === 'admin'
                    ? "Accès sécurisé au panneau d'administration."
                    : "Heureux de vous revoir dans votre showroom privé."
                }
              </p>
              {/* Little custom progress loader */}
              <div className="w-full bg-neutral-900 h-[2px] rounded-full overflow-hidden border border-border/20">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 3.0, ease: "linear" }}
                  className="h-full bg-gold"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GOOGLE ACCOUNTS CHOOSER MODAL */}
      <AnimatePresence>
        {showGoogleChooser && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-neutral-900 border border-border rounded-xl p-6 max-w-sm w-full shadow-2xl space-y-6 overflow-hidden text-xs"
            >
              {/* Google Brand Header */}
              <div className="text-center space-y-2">
                <svg className="w-8 h-8 mx-auto" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    style={{ fill: '#4285F4' }}
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    style={{ fill: '#34A853' }}
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    style={{ fill: '#FBBC05' }}
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    style={{ fill: '#EA4335' }}
                  />
                </svg>
                <h3 className="font-sans text-sm font-bold text-white">Connexion avec Google</h3>
                <p className="text-[10px] text-foreground-muted">Choisissez un compte pour continuer vers BS Dressing</p>
              </div>

              {isGoogleLoading ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-8 h-8 border-3 border-gold border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-[10px] text-gold uppercase tracking-wider animate-pulse font-bold">Authentification en cours...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Account Options */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleSelectGoogleAccount("Marc Ondo", "marc.ondo@gmail.com")}
                      className="w-full p-3 bg-neutral-950 border border-border hover:border-gold rounded-lg flex items-center space-x-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-sm">
                        MO
                      </div>
                      <div>
                        <p className="font-semibold text-white">Marc Ondo</p>
                        <p className="text-[9px] text-foreground-muted">marc.ondo@gmail.com</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectGoogleAccount("Marie Kassa", "marie.kassa@gmail.com")}
                      className="w-full p-3 bg-neutral-950 border border-border hover:border-gold rounded-lg flex items-center space-x-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold text-sm">
                        MK
                      </div>
                      <div>
                        <p className="font-semibold text-white">Marie Kassa</p>
                        <p className="text-[9px] text-foreground-muted">marie.kassa@gmail.com</p>
                      </div>
                    </button>
                  </div>

                  {/* Manual Input Divider */}
                  <div className="relative flex items-center justify-center py-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border/30"></div>
                    </div>
                    <span className="relative bg-neutral-900 px-3 text-[9px] uppercase tracking-widest text-foreground-muted">Ou saisir un autre compte</span>
                  </div>

                  {/* Manual Form */}
                  <form onSubmit={handleManualGoogleSubmit} className="space-y-2.5">
                    <input
                      type="text"
                      placeholder="Nom complet"
                      value={googleManualName}
                      onChange={(e) => setGoogleManualName(e.target.value)}
                      className="w-full bg-neutral-950 border border-border px-3 py-2 rounded focus:outline-none focus:border-gold text-white text-[11px]"
                    />
                    <input
                      type="email"
                      required
                      placeholder="adresse.email@gmail.com"
                      value={googleManualEmail}
                      onChange={(e) => setGoogleManualEmail(e.target.value)}
                      className="w-full bg-neutral-950 border border-border px-3 py-2 rounded focus:outline-none focus:border-gold text-white text-[11px] font-mono"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 bg-gold hover:bg-gold-light text-black text-[10px] font-bold uppercase tracking-wider rounded transition-colors cursor-pointer"
                    >
                      Associer &amp; Se Connecter
                    </button>
                  </form>

                  {/* Cancel Button */}
                  <button
                    type="button"
                    onClick={() => setShowGoogleChooser(false)}
                    className="w-full py-2 border border-border hover:bg-neutral-950 text-foreground-muted hover:text-white text-[10px] font-bold uppercase tracking-wider rounded transition-colors cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

