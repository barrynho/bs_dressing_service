'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { CreditCard, DollarSign, Phone, MapPin, CheckCircle, ArrowLeft, Printer, ShoppingBag, ShieldCheck, Download, Smartphone, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, cartSubtotal, cartShipping, cartTax, cartTotal, clearCart, isInitialized } = useCart();
  const { user, refreshOrders } = useAuth();

  // Shipping Form State
  const [shippingForm, setShippingForm] = useState({
    fullName: '',
    phone: '+241 ',
    city: 'Libreville',
    address: ''
  });

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card', 'paypal', 'momo'
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvc: '' });
  const [momoProvider, setMomoProvider] = useState('airtel'); // 'airtel', 'moov'
  const [momoNumber, setMomoNumber] = useState('+241 ');
  
  // Checkout Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null); // Will hold the created order data

  // Fill in user details if logged in
  useEffect(() => {
    if (user) {
      setShippingForm(prev => ({
        ...prev,
        fullName: user.name,
      }));
    }
  }, [user]);

  // Redirect if cart is empty on mount and order not successful yet
  useEffect(() => {
    if (isInitialized && cartItems.length === 0 && !orderSuccess) {
      router.push('/panier');
    }
  }, [cartItems, isInitialized, orderSuccess, router]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingForm(prev => ({ ...prev, [name]: value }));
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR').format(Math.round(price)) + ' FCFA';
  };


  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    
    setIsSubmitting(true);
    
    // Prepare payment detail metadata for mock check
    let paymentDetail = paymentMethod;
    if (paymentMethod === 'card') {
      paymentDetail = `Carte bancaire (...${cardDetails.number.slice(-4) || '4242'})`;
    } else if (paymentMethod === 'momo') {
      paymentDetail = `Mobile Money (${momoProvider.toUpperCase()}: ${momoNumber})`;
    } else if (paymentMethod === 'whatsapp') {
      paymentDetail = 'WhatsApp Direct';
    } else {
      paymentDetail = 'PayPal (Portefeuille simulé)';
    }

    const orderPayload = {
      userEmail: user ? user.email : 'client-invite@bsdressing.com',
      items: cartItems,
      subtotal: cartSubtotal,
      shipping: cartShipping,
      tax: cartTax,
      total: cartTotal,
      paymentMethod: paymentDetail,
      shippingAddress: shippingForm
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      if (response.ok) {
        const data = await response.json();
        setOrderSuccess(data.order);
        clearCart(); // Empty the cart
        if (user) {
          refreshOrders(); // Refresh user orders history in AuthContext
        }

        // WhatsApp redirection trigger
        if (paymentMethod === 'whatsapp') {
          const order = data.order;
          const phone = order.shippingAddress.phone;
          const fullName = order.shippingAddress.fullName;
          const address = order.shippingAddress.address;
          const city = order.shippingAddress.city;
          
          let itemsText = '';
          order.items.forEach((item) => {
            const itemPrice = new Intl.NumberFormat('fr-FR').format(item.price * item.quantity) + ' FCFA';
            itemsText += `- ${item.name} (${item.selectedColor}) x${item.quantity} : ${itemPrice}\n`;
          });
          
          const totalFormatted = new Intl.NumberFormat('fr-FR').format(order.total) + ' FCFA';
          
          const whatsappText = `Bonjour BS Dressing Service,\nJe souhaite valider ma commande via WhatsApp Direct !\n\n*Référence :* ${order.id}\n*Client :* ${fullName}\n*Téléphone :* ${phone}\n*Adresse :* ${address}, ${city}\n\n*Articles commandés :*\n${itemsText}\n*Montant Total :* ${totalFormatted}\n*Mode :* WhatsApp Direct (Validation & Prise de mesures gratuites à domicile)\n\nMerci de me recontacter sous 24h pour valider mon projet !`;
          
          const whatsappNumber = '24176471085'; // Gabon WhatsApp
          const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`;
          
          window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        }
      } else {
        alert("Erreur lors de l'enregistrement de votre commande. Veuillez réessayer.");
      }
    } catch (err) {
      console.error("Erreur serveur lors de la commande :", err);
      alert("Erreur de connexion réseau.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS SCREEN INVOICE VIEW
  if (orderSuccess) {
    return (
      <div className="py-16 px-6 max-w-3xl mx-auto space-y-8 font-sans">
        
        {/* SUCCESS ICON BLOCK */}
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-4"
        >
          <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center text-gold mx-auto border border-gold">
            <CheckCircle size={32} className="animate-pulse" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-white">Commande Enregistrée !</h1>
          <p className="text-xs text-foreground-muted font-light max-w-sm mx-auto leading-relaxed">
            Votre paiement a été validé avec succès. Un conseiller BS Dressing prendra contact avec vous sous 24h pour valider la prise des mesures à votre domicile.
          </p>
        </motion.div>

        {/* INVOICE CARD */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="border border-border rounded-xl p-8 bg-surface space-y-6 shadow-2xl relative overflow-hidden"
          id="invoice-capture"
        >
          {/* Gold banner lines */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gold"></div>

          {/* Invoice Header */}
          <div className="flex justify-between items-start border-b border-border/50 pb-6">
            <div className="space-y-1">
              <span className="font-serif text-lg font-bold text-gold uppercase tracking-wider">BS DRESSING SERVICE</span>
              <p className="text-[9px] text-foreground-muted uppercase tracking-widest font-light">Artisanat d'excellence</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">Reçu de Facturation</span>
              <span className="text-[10px] text-gold font-mono font-bold block mt-1">{orderSuccess.id}</span>
            </div>
          </div>

          {/* Details Section */}
          <div className="grid grid-cols-2 gap-6 text-xs border-b border-border/50 pb-6">
            <div className="space-y-1">
              <span className="text-foreground-muted font-light block">Adresse de Livraison :</span>
              <p className="font-semibold text-white">{orderSuccess.shippingAddress.fullName}</p>
              <p className="text-neutral-400 font-light leading-relaxed">
                {orderSuccess.shippingAddress.address}, {orderSuccess.shippingAddress.city}
              </p>
              <p className="text-neutral-400 font-light">{orderSuccess.shippingAddress.phone}</p>
            </div>
            <div className="text-right space-y-1">
              <span className="text-foreground-muted font-light block">Date de Transaction :</span>
              <p className="font-semibold text-white">{new Date(orderSuccess.date).toLocaleDateString('fr-FR')}</p>
              <span className="text-foreground-muted font-light block mt-2">Mode de Paiement :</span>
              <p className="font-semibold text-gold">{orderSuccess.paymentMethod}</p>
            </div>
          </div>

          {/* Invoice Items Table */}
          <div className="space-y-3">
            <span className="text-xs uppercase tracking-wider text-foreground font-semibold block">Détails des meubles commandés</span>
            <div className="space-y-2">
              {orderSuccess.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs text-neutral-400 py-1">
                  <span>{item.name} <strong className="text-gold font-mono">({item.selectedColor})</strong> x{item.quantity}</span>
                  <span className="font-mono text-white">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Invoice Totals */}
          <div className="border-t border-border/50 pt-4 flex flex-col items-end space-y-2 text-xs">
            <div className="w-64 flex justify-between">
              <span className="text-foreground-muted font-light">Sous-total :</span>
              <span className="font-semibold text-white">{formatPrice(orderSuccess.subtotal)}</span>
            </div>
            <div className="w-64 flex justify-between">
              <span className="text-foreground-muted font-light">Livraison &amp; Pose :</span>
              <span className="font-semibold text-white">
                {orderSuccess.shipping === 0 ? 'Gratuit' : formatPrice(orderSuccess.shipping)}
              </span>
            </div>
            <div className="w-64 flex justify-between">
              <span className="text-foreground-muted font-light">TVA (18%) :</span>
              <span className="font-semibold text-white">{formatPrice(orderSuccess.tax)}</span>
            </div>
            <div className="w-64 flex justify-between pt-3 border-t border-border/50 text-sm font-bold text-gold">
              <span>Montant Payé :</span>
              <span className="font-mono">{formatPrice(orderSuccess.total)}</span>
            </div>
          </div>

        </motion.div>

        {/* PRINT / REDIRECT ACTION BUTTONS */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center">
          <button
            onClick={() => window.print()}
            className="px-6 py-3 bg-neutral-900 border border-border hover:border-gold hover:text-gold text-foreground text-xs font-bold uppercase tracking-widest rounded flex items-center justify-center space-x-2 transition-all cursor-pointer"
          >
            <Printer size={14} />
            <span>Imprimer le reçu</span>
          </button>
          
          <button
            onClick={() => router.push('/login')}
            className="px-6 py-3 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-widest rounded flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg active:scale-98"
          >
            <span>Suivre Ma Commande</span>
          </button>
        </div>

      </div>
    );
  }

  // CORE CHECKOUT LAYOUT
  return (
    <div className="py-12 px-6 max-w-7xl mx-auto space-y-10">
      
      {/* HEADER */}
      <div className="border-b border-border pb-6">
        <Link 
          href="/panier"
          className="inline-flex items-center space-x-1 text-xs uppercase tracking-widest text-foreground-muted hover:text-gold transition-colors mb-3"
        >
          <ArrowLeft size={12} />
          <span>Retour au Panier</span>
        </Link>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">Validation Commande</h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* CHECKOUT FORMS (LEFT - 7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* DELIVERY SECTION */}
          <div className="border border-border rounded-xl p-6 bg-surface space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider pb-3 border-b border-border/50 flex items-center gap-2">
              <MapPin size={16} className="text-gold" /> Adresse de Livraison &amp; Pose
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2 sm:col-span-2">
                <label className="text-foreground-muted font-light block">Nom &amp; Prénom du Client *</label>
                <input
                  type="text"
                  name="fullName"
                  value={shippingForm.fullName}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white"
                  placeholder="Marc Ondo"
                />
              </div>

              <div className="space-y-2">
                <label className="text-foreground-muted font-light block">Téléphone de Contact *</label>
                <input
                  type="text"
                  name="phone"
                  value={shippingForm.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white font-mono"
                  placeholder="+241 77 12 34 56"
                />
              </div>

              <div className="space-y-2">
                <label className="text-foreground-muted font-light block">Ville (Gabon) *</label>
                <select
                  name="city"
                  value={shippingForm.city}
                  onChange={handleInputChange}
                  className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white cursor-pointer"
                >
                  <option value="Libreville">Libreville</option>
                  <option value="Port-Gentil">Port-Gentil</option>
                  <option value="Oyem">Oyem</option>
                  <option value="Franceville">Franceville</option>
                  <option value="Moanda">Moanda</option>
                </select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="text-foreground-muted font-light block">Adresse Précise (Quartier, Villa, Repères) *</label>
                <textarea
                  name="address"
                  value={shippingForm.address}
                  onChange={handleInputChange}
                  required
                  rows="3"
                  className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white resize-none"
                  placeholder="Ex: Quartier Sablière, Villa 42, en face de la pharmacie"
                />
              </div>
            </div>
          </div>

          {/* PAYMENT METHOD SELECTION */}
          <div className="border border-border rounded-xl p-6 bg-surface space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider pb-3 border-b border-border/50 flex items-center gap-2">
              <CreditCard size={16} className="text-gold" /> Moyen de Paiement Sécurisé
            </h3>

            {/* TAB SELECTORS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`py-3.5 border rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  paymentMethod === 'card' 
                    ? 'border-gold text-gold bg-gold/5' 
                    : 'border-border text-foreground-muted hover:text-white'
                }`}
              >
                <CreditCard size={18} />
                <span>Carte Bancaire</span>
              </button>
              
              <button
                type="button"
                onClick={() => setPaymentMethod('momo')}
                className={`py-3.5 border rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  paymentMethod === 'momo' 
                    ? 'border-gold text-gold bg-gold/5' 
                    : 'border-border text-foreground-muted hover:text-white'
                }`}
              >
                <Smartphone size={18} />
                <span>Mobile Money</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('paypal')}
                className={`py-3.5 border rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  paymentMethod === 'paypal' 
                    ? 'border-gold text-gold bg-gold/5' 
                    : 'border-border text-foreground-muted hover:text-white'
                }`}
              >
                <DollarSign size={18} />
                <span>PayPal</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('whatsapp')}
                className={`py-3.5 border rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  paymentMethod === 'whatsapp' 
                    ? 'border-green-500 text-green-500 bg-green-500/5' 
                    : 'border-border text-foreground-muted hover:text-white'
                }`}
              >
                <MessageSquare size={18} />
                <span>WhatsApp Direct</span>
              </button>
            </div>

            {/* PAYMENT FORMS VIEW */}
            <div className="pt-4 text-xs">
              
              {/* STRIPE CARD FORM */}
              {paymentMethod === 'card' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-foreground-muted font-light block">Numéro de Carte *</label>
                    <input
                      type="text"
                      maxLength="19"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails(prev => ({ ...prev, number: e.target.value }))}
                      required={paymentMethod === 'card'}
                      className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white font-mono"
                      placeholder="4242 4242 4242 4242"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-foreground-muted font-light block">Date d'Expiration *</label>
                      <input
                        type="text"
                        placeholder="MM/AA"
                        maxLength="5"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails(prev => ({ ...prev, expiry: e.target.value }))}
                        required={paymentMethod === 'card'}
                        className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white font-mono text-center"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-foreground-muted font-light block">Cryptogramme (CVC) *</label>
                      <input
                        type="text"
                        placeholder="123"
                        maxLength="3"
                        value={cardDetails.cvc}
                        onChange={(e) => setCardDetails(prev => ({ ...prev, cvc: e.target.value }))}
                        required={paymentMethod === 'card'}
                        className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white font-mono text-center"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* MOBILE MONEY FORM */}
              {paymentMethod === 'momo' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-foreground-muted font-light block">Sélectionner l'Opérateur *</label>
                    <div className="flex space-x-3">
                      <button
                        type="button"
                        onClick={() => setMomoProvider('airtel')}
                        className={`flex-grow py-3 border rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                          momoProvider === 'airtel' 
                            ? 'border-red-500 text-red-500 bg-red-500/5' 
                            : 'border-border text-foreground-muted hover:text-white'
                        }`}
                      >
                        Airtel Money
                      </button>
                      <button
                        type="button"
                        onClick={() => setMomoProvider('moov')}
                        className={`flex-grow py-3 border rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                          momoProvider === 'moov' 
                            ? 'border-blue-500 text-blue-500 bg-blue-500/5' 
                            : 'border-border text-foreground-muted hover:text-white'
                        }`}
                      >
                        Moov Money
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-foreground-muted font-light block">Numéro Mobile Money *</label>
                    <input
                      type="text"
                      value={momoNumber}
                      onChange={(e) => setMomoNumber(e.target.value)}
                      required={paymentMethod === 'momo'}
                      className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white font-mono"
                      placeholder="+241 77 12 34 56"
                    />
                  </div>
                  <p className="text-[10px] text-foreground-muted leading-relaxed">
                    * Après validation, vous recevrez une invite USSD de confirmation de paiement sur votre téléphone. Veuillez y introduire votre code PIN secret de portefeuille pour finaliser.
                  </p>
                </div>
              )}
              {/* PAYPAL COMPONENT */}
              {paymentMethod === 'paypal' && (
                <div className="text-center py-6 border border-border border-dashed rounded-lg bg-neutral-950/20 space-y-3">
                  <DollarSign className="text-gold mx-auto" size={24} />
                  <p className="text-foreground-muted">Redirection vers l'interface de connexion PayPal...</p>
                  <p className="text-[10px] text-neutral-500 font-light">Le paiement s'effectuera en toute sécurité via le serveur PayPal.</p>
                </div>
              )}

              {/* WHATSAPP DIRECT COMPONENT */}
              {paymentMethod === 'whatsapp' && (
                <div className="text-center py-6 border border-green-500/25 border-dashed rounded-lg bg-green-500/5 space-y-3">
                  <MessageSquare className="text-green-500 mx-auto animate-pulse" size={24} />
                  <p className="text-foreground-muted font-medium">Validation &amp; Redirection WhatsApp</p>
                  <p className="text-[10px] text-neutral-400 font-light max-w-sm mx-auto leading-relaxed">
                    Votre commande sera enregistrée en toute sécurité. Après validation, vous serez automatiquement redirigé vers l'application WhatsApp pour transmettre le reçu à un conseiller BS Dressing et planifier la prise de mesures gratuites à domicile.
                  </p>
                </div>
              )}

            </div>
          </div>

        </div>

        {/* ORDER SUMMARY PREVIEW (RIGHT - 5 Cols) */}
        <div className="lg:col-span-5">
          <div className="border border-border rounded-xl p-6 bg-surface space-y-6 luxury-shadow sticky top-28">
            <h3 className="text-sm font-bold uppercase tracking-wider pb-3 border-b border-border/50">Votre Commande</h3>
            
            {/* MINI LIST OF ITEMS */}
            <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
              {cartItems.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs gap-4 border-b border-border/30 pb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded overflow-hidden bg-neutral-900 border border-border shrink-0">
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-white line-clamp-1">{item.name}</h4>
                      <span className="text-[9px] text-gold uppercase tracking-wider mt-0.5 block">{item.selectedColor} &bull; x{item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-white shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            {/* BREAKOUT CHARGES */}
            <div className="space-y-3 text-xs pt-4 border-t border-border/50">
              <div className="flex justify-between">
                <span className="text-foreground-muted font-light">Sous-total :</span>
                <span className="font-semibold text-white">{formatPrice(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-muted font-light">Frais de livraison :</span>
                <span className="font-semibold text-white">
                  {cartShipping === 0 ? 'Gratuit' : formatPrice(cartShipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-muted font-light">TVA (18%) :</span>
                <span className="font-semibold text-white">{formatPrice(cartTax)}</span>
              </div>
              
              <div className="flex justify-between pt-4 border-t border-border/50 text-sm font-bold">
                <span className="text-white">Montant Total :</span>
                <span className="text-gold font-mono">{formatPrice(cartTotal)}</span>
              </div>
            </div>

            {/* BUTTON SUBMIT */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 text-black text-xs font-bold uppercase tracking-widest transition-all rounded flex items-center justify-center space-x-2 active:scale-98 cursor-pointer shadow-lg ${
                paymentMethod === 'whatsapp' 
                  ? 'bg-green-500 hover:bg-green-400 text-white shadow-green-500/10' 
                  : 'bg-gold hover:bg-gold-light text-black shadow-gold/10'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  {paymentMethod === 'whatsapp' ? (
                    <>
                      <MessageSquare size={14} />
                      <span>Commander via WhatsApp ({formatPrice(cartTotal)})</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={14} />
                      <span>Confirmer &amp; Régler {formatPrice(cartTotal)}</span>
                    </>
                  )}
                </>
              )}
            </button>

            {/* SECURITY LOGO */}
            <div className="flex items-center justify-center space-x-2 text-[9px] text-foreground-muted uppercase tracking-widest font-light">
              <ShieldCheck size={14} className="text-gold" />
              <span>Garantie de sécurité BS Dressing</span>
            </div>

          </div>
        </div>

      </form>
    </div>
  );
}
