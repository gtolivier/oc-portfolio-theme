+++
title = 'Accueil'

[params]
clients = [
  'Bijouterie Valmont',
  'Antiquités Roussel',
  'Château de Mirevent',
  'Galerie Aubertin',
  'Maison Delorme',
]
work = [
  'work/restauration-pendule',
  'work/montre-grande-complication',
  'work/horloge-astronomique',
  'work/regulateur-noyer',
]

[params.background]
intro = [
  'Formé à l’horlogerie ancienne dans le Jura.',
  'Atelier indépendant depuis 2004.',
  'Pendules, régulateurs et montres de poche.',
]
education = [
  'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
  'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
]

# A key figure shows its value; with since in place of value, written
# YYYY-MM-DD (since = 2009-01-01), it shows the full years elapsed since
# that date, counted when the site is built.
[[params.background.stats]]
value = '20+'
label = 'Ans de métier'

[[params.background.stats]]
value = '350'
label = 'Pendules restaurées'

[[params.background.skills]]
title = 'Mécanique'
items = ['Restauration de mouvements', 'Taillage d’engrenages']

[[params.background.skills]]
title = 'Finitions'
items = ['Anglage', 'Perlage', 'Dorure à la feuille']

# cvOnly = true: the CV shows this group, the home page does not.
[[params.background.skills]]
title = 'Savoir-être'
cvOnly = true
items = ['Patience', 'Minutie', 'Sens de l’écoute', 'Goût de la transmission']

[params.contact]
intro = 'Disponible pour de nouvelles restaurations, à l’atelier ou à domicile. Parlons de votre pendule.'

[params.hero]
title = 'Horloger indépendant'
tagline = [
  'Montres mécaniques sur mesure — 20 ans d’atelier.',
  'Conception, réparation et entretien',
  'de pendules et de montres anciennes.',
]
stack = ['Laiton', 'Acier', 'Rubis', 'Émail']

# Chaque bouton a un label et une seule destination :
# - pageRef : une page du site, dont le thème calcule l'adresse ;
# - url : une ancre (« #contact »), une adresse externe (« https://… »,
#   « mailto:… »), ou une adresse qui commence par « / ». Celle-ci s'écrit
#   depuis la racine du site, sans le sous-chemin de la baseURL : si le site
#   est servi sous /portfolio/, url = '/fr/page-longue/' mène à
#   /portfolio/fr/page-longue/ (et url = '/portfolio/…' à
#   /portfolio/portfolio/…).
[[params.hero.actions]]
label = 'Voir les réalisations'
pageRef = '/work'

[[params.hero.actions]]
label = 'Contact'
url = '#contact'
+++
