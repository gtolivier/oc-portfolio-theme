+++
title = 'Home'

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
  'Trained in antique clockmaking in the Jura.',
  'Independent workshop since 2004.',
  'Clocks, regulators and pocket watches.',
]
education = [
  'Federal certificate in watch repair — Porrentruy School of Watchmaking, 2001',
  'Clock restoration diploma — Lycée Victor-Bérard, Morez, 2003',
]

[[params.background.skills]]
title = 'Mechanics'
items = ['Movement restoration', 'Gear cutting']

[[params.background.skills]]
title = 'Finishing'
items = ['Bevelling', 'Circular graining', 'Gold leaf gilding']

# cvOnly = true: the CV shows this group, the home page does not.
[[params.background.skills]]
title = 'Soft skills'
cvOnly = true
items = ['Steadiness', 'Painstaking care', 'Attentive listening', 'Eagerness to pass on the craft']

# A key figure shows its value; with since in place of value, written
# YYYY-MM-DD (since = 2009-01-01), it shows the full years elapsed since
# that date, counted when the site is built.
[[params.background.stats]]
value = '20+'
label = 'Years in the trade'

[[params.background.stats]]
value = '350'
label = 'Clocks restored'

[params.contact]
intro = 'Available for new restorations, at the workshop or at your home. Let us talk about your clock.'

[params.hero]
title = 'Independent clockmaker'
tagline = [
  'Custom mechanical watches — 20 years at the bench.',
  'Design, repair and servicing',
  'of antique clocks and watches.',
]
stack = ['Brass', 'Steel', 'Ruby', 'Enamel']

[[params.hero.actions]]
label = 'View work'
pageRef = '/work'

[[params.hero.actions]]
label = 'Contact'
url = '#contact'
+++
