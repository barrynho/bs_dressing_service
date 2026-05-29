-- Script SQL pour configurer la base de données BS Dressing Service sur WAMP Server
-- Base de données : bs_dressing_service

CREATE DATABASE IF NOT EXISTS `bs_dressing_service` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `bs_dressing_service`;

-- --------------------------------------------------------
-- Structure de la table `users`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(50) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) NOT NULL,
  `role` VARCHAR(50) DEFAULT 'customer',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Structure de la table `products`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `price` DECIMAL(12, 2) NOT NULL,
  `discountPercent` INT DEFAULT 0,
  `description` TEXT,
  `materials` TEXT, -- Stocké en JSON textuel
  `dimensions` VARCHAR(100),
  `colors` TEXT, -- Stocké en JSON textuel
  `stock` INT DEFAULT 0,
  `rating` DECIMAL(2,1) DEFAULT 5.0,
  `images` TEXT, -- Stocké en JSON textuel (liste d'URLs)
  `reviews` TEXT, -- Stocké en JSON textuel (liste d'avis)
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Structure de la table `orders`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(50) NOT NULL,
  `userEmail` VARCHAR(255) NOT NULL,
  `date` VARCHAR(100) NOT NULL,
  `items` TEXT NOT NULL, -- Stocké en JSON textuel (liste de produits commandés)
  `subtotal` DECIMAL(12, 2) NOT NULL,
  `shipping` DECIMAL(12, 2) NOT NULL,
  `tax` DECIMAL(12, 2) NOT NULL,
  `total` DECIMAL(12, 2) NOT NULL,
  `paymentMethod` VARCHAR(100),
  `status` VARCHAR(50) DEFAULT 'En attente',
  `deliveryStatus` VARCHAR(50) DEFAULT 'Reçue',
  `shippingAddress` TEXT NOT NULL, -- Stocké en JSON textuel (objet d'adresse)
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Structure de la table `messages`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `messages` (
  `id` VARCHAR(50) NOT NULL,
  `date` VARCHAR(100) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `subject` VARCHAR(255),
  `message` TEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Insertion des Utilisateurs (Incluant les 3 nouveaux admins)
-- --------------------------------------------------------
INSERT INTO `users` (`id`, `email`, `password`, `name`, `phone`, `role`) VALUES
('user-admin-1', 'admin1@bsdressing.com', 'adminpassword1', 'Directeur Général BS', '+241 77 11 11 11', 'admin'),
('user-admin-2', 'admin2@bsdressing.com', 'adminpassword2', 'Chef Ébéniste BS', '+241 77 22 22 22', 'admin'),
('user-admin-3', 'admin3@bsdressing.com', 'adminpassword3', 'Gestionnaire Showroom BS', '+241 77 33 33 33', 'admin'),
('user-admin-old', 'admin@bsdressing.com', 'adminpassword', 'Directeur BS', '+241 77 00 00 00', 'admin'),
('user-client-1', 'client@gmail.com', 'clientpassword', 'Marc Ondo', '+241 77 12 34 56', 'customer'),
('user-client-2', 'barrycreed9@gmail.com', 'adminpassword', 'Barry Creed', '+241 77 99 99 99', 'customer')
ON DUPLICATE KEY UPDATE `email` = VALUES(`email`);

-- --------------------------------------------------------
-- Insertion des Produits initiaux (depuis db.json)
-- --------------------------------------------------------
INSERT INTO `products` (`id`, `name`, `category`, `price`, `discountPercent`, `description`, `materials`, `dimensions`, `colors`, `stock`, `rating`, `images`, `reviews`) VALUES
('prod-1', 'Cuisine Moderne \'Onyx & Gold\'', 'Cuisine', 4500000.00, 10, 'Une cuisine haut de gamme mariant le noir onyx mat et des touches de laiton doré. Plan de travail en quartz blanc Calacatta veiné or. Équipée d\'un îlot central avec rangements motorisés, éclairage LED intégré sous les meubles et robinetterie de prestige en or brossé. Un chef-d\'œuvre de design et de technologie culinaire pour votre intérieur.', 
 '["Bois MDF hydrofuge", "Quartz Calacatta", "Laiton brossé"]', '420 x 240 x 95 cm', '["Noir Onyx", "Blanc Quartz", "Or Brossé"]', 5, 4.9, 
 '["https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1565538810844-1e119d82a221?auto=format&fit=crop&w=1200&q=80"]',
 '[{"user": "Alexandre M.", "rating": 5, "comment": "Absolument spectaculaire ! BS Dressing a transformé notre maison avec cette cuisine. Les finitions sont parfaites."}, {"user": "Sophie L.", "rating": 4.8, "comment": "La qualité du quartz est exceptionnelle, le design or brossé est sublime."}]'),

('prod-2', 'Dressing Walk-In \'Haussmann\'', 'Dressing', 3800000.00, 15, 'Dressing sur mesure de style Haussmannien. Portes vitrées fumées avec profilés métalliques noirs fins, éclairage LED intelligent par capteur de mouvement intégré dans chaque montant de penderie, tiroirs en cuir cousu main et porte-pantalons extractibles. Un espace luxueux pensé pour organiser votre garde-robe avec un raffinement sans égal.',
 '["Chêne massif", "Verre fumé", "Acier thermolaqué", "Cuir noir"]', '360 x 220 x 250 cm', '["Chêne Naturel", "Noir Anthracite"]', 3, 5.0,
 '["https://images.unsplash.com/photo-1558882224-cca166733365?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1200&q=80"]',
 '[{"user": "Camille D.", "rating": 5, "comment": "Un vrai dressing de palace. Le détecteur LED fonctionne parfaitement, les tiroirs en cuir sont un délice."}]'),

('prod-3', 'Meuble TV Mural \'Céleste\'', 'Meuble TV', 1250000.00, 0, 'Ensemble meuble TV suspendu avec panneau arrière en marbre blanc effet bookmatch, tasseaux de bois de noyer naturel disposés de façon asymétrique, et niches de rangement à portes push-pull en or métallique. Il dissimule entièrement la connectique et intègre un bandeau LED RGB commandable par smartphone.',
 '["Noyer naturel", "Effet Marbre Blanc", "MDF laqué"]', '280 x 45 x 180 cm', '["Noyer", "Marbre Blanc", "Or Satiné"]', 8, 4.7,
 '["https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80"]',
 '[{"user": "Marc T.", "rating": 4.5, "comment": "Très beau rendu, le marbre est très réaliste et le rétroéclairage LED est parfait pour les soirées cinéma."}]'),

('prod-4', 'Lit Premium \'Nuit Étoilée\'', 'Chambre', 1800000.00, 5, 'Lit king size avec tête de lit capitonnée en velours haut de gamme, encadrée de bandes en laiton doré brossé et d\'appliques liseuses intégrées. Comprend le sommier tapissier renforcé et deux tables de chevet assorties suspendues avec tiroir à fermeture amortie.',
 '["Structure Hêtre", "Velours Royal", "Laiton"]', '210 x 230 x 140 cm', '["Bleu Nuit", "Gris Quartz", "Vert Émeraude"]', 4, 4.8,
 '["https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80"]',
 '[{"user": "Patricia K.", "rating": 5, "comment": "Un confort absolu et une esthétique qui en impose. La tête de lit est majestueuse."}]'),

('prod-5', 'Bureau de Direction \'Vanguard\'', 'Bureau', 1450000.00, 12, 'Table de bureau de direction haut de gamme à la forme sculpturale. Plateau en placage de bois d\'ébène avec sous-main en cuir pleine fleur intégré, structure de support en acier doré poli miroir et bloc de tiroirs sécurisé par code numérique. Conçu pour inspirer l\'autorité et le raffinement.',
 '["Placage Ébène", "Cuir véritable", "Acier poli"]', '200 x 95 x 75 cm', '["Ébène foncé", "Laiton Poli"]', 2, 4.9,
 '["https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80"]',
 '[]'),

('prod-6', 'Bibliothèque Modulaire \'Symmetry\'', 'Rangement', 2100000.00, 0, 'Grande bibliothèque murale modulaire avec étagères fines en métal doré, montants en chêne noir et casiers fermés asymétriques laqués blanc mat. Intègre des spots LED directionnels pour mettre en valeur vos livres, objets d\'art et souvenirs précieux.',
 '["Chêne teinté noir", "Acier doré", "Verre"]', '320 x 40 x 220 cm', '["Chêne Noir", "Or", "Blanc"]', 6, 4.6,
 '["https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80"]',
 '[{"user": "Isabelle V.", "rating": 4.6, "comment": "Très belle bibliothèque modulaire, l\'éclairage LED change tout."}]'),

('prod-7', 'Table de Salon \'Orbite\'', 'Salon', 850000.00, 20, 'Ensemble de 3 tables basses gigognes circulaires aux hauteurs décalées. Plateaux en marbre noir de Marquina, marbre blanc de Carrare et chêne massif sauvage, montés sur des structures fines en acier noir mat et doré. Un design polyvalent qui apporte du rythme à votre salon.',
 '["Marbre Marquina", "Marbre Carrare", "Chêne", "Acier"]', 'Diamètres 80 / 60 / 40 cm', '["Noir Marbre", "Blanc Marbre", "Chêne"]', 12, 4.9,
 '["https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"]',
 '[{"user": "Lucas P.", "rating": 5, "comment": "Magnifique set de tables. Le rendu des trois marbres et bois différents est somptueux."}]'),

('prod-8', 'Armoire Vestiaire \'Elegance\'', 'Rangement', 1600000.00, 0, 'Meuble d\'entrée d'une élégance absolue. Intègre une penderie invisible, un banc d\'assise en velours beige pour se chausser avec tiroirs dessous, et des étagères ouvertes rétroéclairées pour la décoration. Façade laquée mate blanc chaud et détails dorés.',
 '["MDF laqué", "Velours", "Laiton"]', '180 x 50 x 230 cm', '["Blanc Chaud / Beige", "Or"]', 4, 4.8,
 '["https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80"]',
 '[]')
ON DUPLICATE KEY UPDATE `id` = VALUES(`id`);

-- --------------------------------------------------------
-- Insertion d'une Commande de démo
-- --------------------------------------------------------
INSERT INTO `orders` (`id`, `userEmail`, `date`, `items`, `subtotal`, `shipping`, `tax`, `total`, `paymentMethod`, `status`, `deliveryStatus`, `shippingAddress`) VALUES
('order-1', 'client@gmail.com', '2026-05-27T14:32:00.000Z', 
 '[{"id": "prod-3", "name": "Meuble TV Mural \'Céleste\'", "price": 1250000, "quantity": 1, "image": "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80", "selectedColor": "Noyer"}]', 
 1250000.00, 50000.00, 225000.00, 1525000.00, 'Mobile Money', 'Payé', 'En cours de livraison',
 '{"fullName": "Marc Ondo", "phone": "+241 77 12 34 56", "city": "Libreville", "address": "Quartier Sablière, Villa 42"}')
ON DUPLICATE KEY UPDATE `id` = VALUES(`id`);
