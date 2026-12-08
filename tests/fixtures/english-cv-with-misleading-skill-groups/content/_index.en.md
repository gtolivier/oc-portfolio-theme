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

[[params.background.skills]]
title = 'Mechanics'
items = ['Movement restoration', 'Gear cutting']

[[params.background.skills]]
title = 'Finishing'
items = ['Bevelling', 'Circular graining', 'Gold leaf gilding']

# Too many items for one printed line: the group wraps onto a second one,
# where its last item, 'Go', lies, while its first, 'Django', holds the same
# letters on the line of its title.
[[params.background.skills]]
title = 'Software'
cvOnly = true
items = [
  'Django',
  'Workshop inventory in PostgreSQL',
  'Movement drawings in FreeCAD',
  'Gear train calculators in Python',
  'Timing analysis in TypeScript',
  'Go',
]

# Fits on one printed line, but is titled like the languages heading the CV
# prints before the skill groups.
[[params.background.skills]]
title = 'Languages'
cvOnly = true
items = ['Latin inscriptions', 'Ancient Greek']

# cvOnly = true: the CV shows this group, the home page does not.
[[params.background.skills]]
title = 'Soft skills'
cvOnly = true
items = ['Steadiness', 'Painstaking care', 'Attentive listening', 'Eagerness to pass on the craft']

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
