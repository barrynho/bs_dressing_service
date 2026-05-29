'use client';

import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageSquare, Send, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Projet de Cuisine',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      if (response.ok) {
        setSuccess(true);
        setForm({
          name: '',
          email: '',
          phone: '',
          subject: 'Projet de Cuisine',
          message: ''
        });
        setTimeout(() => setSuccess(false), 6000);
      } else {
        alert("Erreur lors de l'envoi de votre message. Veuillez réessayer.");
      }
    } catch (err) {
      console.error("Erreur d'envoi du message :", err);
      alert("Erreur réseau lors de l'envoi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactCards = [
    {
      icon: <Phone className="text-gold" size={18} />,
      title: "Téléphone",
      value: "+241 77 62 09 12",
      href: "tel:+24177620912",
      desc: "Appelez-nous pour planifier un rendez-vous à domicile."
    },
    {
      icon: <Mail className="text-gold" size={18} />,
      title: "Courriel Professionnel",
      value: "moustekakawi@gmail.com",
      href: "mailto:moustekakawi@gmail.com",
      desc: "Envoyez-nous vos cahiers des charges et plans."
    },
    {
      icon: <MessageSquare className="text-gold" size={18} />,
      title: "WhatsApp Direct",
      value: "Chat en direct",
      href: "https://wa.me/24176471085",
      desc: "Discutez en direct avec un conseiller technique (+241)."
    }
  ];

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto space-y-20">
      
      {/* HEADER */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Contactez-Nous</span>
        <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground">Discutons de Votre Projet</h1>
        <p className="text-xs text-foreground-muted font-light leading-relaxed">
          Notre bureau d'études est à votre écoute pour concevoir le mobilier de vos rêves.
        </p>
      </div>

      {/* THREE LAYERS DETAIL CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {contactCards.map((card, idx) => (
          <div key={idx} className="bg-surface border border-border p-6 rounded-2xl flex flex-col justify-between space-y-4 hover:border-gold/30 transition-all">
            <div className="space-y-3">
              <div className="p-3 bg-neutral-900 border border-border rounded-xl w-fit">
                {card.icon}
              </div>
              <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">{card.title}</h3>
              <p className="text-[11px] text-foreground-muted font-light leading-relaxed">{card.desc}</p>
            </div>
            <a 
              href={card.href} 
              target={card.title === "WhatsApp Direct" ? "_blank" : undefined}
              rel={card.title === "WhatsApp Direct" ? "noopener noreferrer" : undefined}
              className="text-xs font-bold text-gold hover:text-gold-light mt-4 inline-block tracking-wider"
            >
              {card.value} &rarr;
            </a>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        
        {/* CONTACT FORM (LEFT - 7 Cols) */}
        <div className="lg:col-span-7 border border-border rounded-2xl p-8 bg-surface flex flex-col justify-between">
          <div className="space-y-6">
            <h2 className="font-serif text-xl md:text-2xl font-bold text-white">Envoyer un message au bureau d'études</h2>
            
            {success && (
              <div className="p-4 bg-green-500/10 border border-green-500/30 text-green-500 rounded-lg flex items-center space-x-3 text-xs animate-fadeIn">
                <CheckCircle2 size={16} className="shrink-0" />
                <span>Votre message a été transmis avec succès. Un concepteur vous recontactera sous peu.</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-foreground-muted font-light block">Votre Nom Complet *</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white"
                    placeholder="Marc Ondo"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-foreground-muted font-light block">Adresse Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white"
                    placeholder="marc.ondo@email.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-foreground-muted font-light block">Numéro de Téléphone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white font-mono"
                    placeholder="+241 77 12 34 56"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-foreground-muted font-light block">Objet de votre demande *</label>
                  <select
                    name="subject"
                    value={form.subject}
                    onChange={handleInputChange}
                    className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white cursor-pointer"
                  >
                    <option value="Projet de Cuisine">Cuisine Moderne</option>
                    <option value="Dressing sur Mesure">Dressing sur Mesure</option>
                    <option value="Mobilier TV / Salon">Mobilier TV &amp; Salon</option>
                    <option value="Mobilier Chambre">Chambre / Suite parentale</option>
                    <option value="Bureau / Rangement">Bureau &amp; Rangements</option>
                    <option value="Autre demande">Autre aménagement</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-foreground-muted font-light block">Détails de votre projet (dimensions, matériaux souhaités...) *</label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleInputChange}
                  required
                  rows="5"
                  className="w-full bg-neutral-900 border border-border px-4 py-3 rounded-lg focus:outline-none focus:border-gold text-white resize-none"
                  placeholder="Décrivez ici vos besoins : dimensions approximatives de la pièce, type de bois ou finitions souhaitées..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-gold hover:bg-gold-light disabled:bg-gold/50 text-black text-xs font-bold uppercase tracking-widest transition-all rounded flex items-center justify-center space-x-2 active:scale-98 cursor-pointer shadow-lg"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Send size={12} />
                    <span>Envoyer ma demande</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* MAP & BUSINESS HOURS (RIGHT - 5 Cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          
          {/* MAP */}
          <div className="border border-border rounded-2xl overflow-hidden h-72 bg-neutral-900 relative">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15958.854083818318!2d9.4124976!3d0.4533036!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x10f838dbf5b9d5c1%3A0xeab3a388b86864fe!2sSabliere%2C%20Libreville!5e0!3m2!1sfr!2sgn!4v1700000000000!5m2!1sfr!2sgn" 
              className="w-full h-full border-0 grayscale invert brightness-[0.7]" 
              allowFullScreen="" 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-md px-3.5 py-2 border border-border text-[10px] uppercase text-white rounded">
              <span>Showroom Libreville</span>
            </div>
          </div>

          {/* BUSINESS HOURS */}
          <div className="border border-border rounded-2xl p-6 bg-surface space-y-4 flex-grow flex flex-col justify-center">
            <h3 className="text-sm font-bold uppercase tracking-wider pb-2 border-b border-border/50 flex items-center gap-2">
              <Clock size={16} className="text-gold" /> Horaires d'Ouverture
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-foreground-muted font-light">Lundi - Vendredi :</span>
                <span className="font-semibold text-white">08h00 - 18h30</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-foreground-muted font-light">Samedi :</span>
                <span className="font-semibold text-white">09h00 - 16h00</span>
              </div>
              <div className="flex justify-between py-1 border-t border-border/30 pt-2.5">
                <span className="text-foreground-muted font-light">Dimanche :</span>
                <span className="font-semibold text-gold uppercase tracking-wider text-[10px]">Fermé (Sur RDV urgent)</span>
              </div>
            </div>

            <div className="bg-gold-muted border border-gold/20 p-4 rounded-xl text-[10px] text-gold leading-relaxed mt-2">
              <strong>Note de Service :</strong> Pour les conceptions de cuisines de grande envergure et les dressings complexes, nous vous conseillons de réserver un rendez-vous préalable par téléphone.
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
