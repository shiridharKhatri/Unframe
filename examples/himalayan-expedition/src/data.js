import route from './route.json';

const places = [
  ['Soti Khola', 700, 'Day 1', 'The road ends at the river. We shoulder our bags, share out the group kit and walk for an hour, just to begin.', 'Rice terraces, sal forest, warm evenings'],
  ['Machha Khola', 870, 'Day 2', 'The path is cut into the gorge wall, sometimes high above the water and sometimes beside it. Waterfalls cross the trail.', '14 km, about 6 hours'],
  ['Jagat', 1340, 'Day 3', 'A paved village and the first checkpoint. Permits are read, stamped and handed back.', '15 km, about 7 hours'],
  ['Deng', 1860, 'Day 4', 'The valley narrows. Bamboo and rhododendron close over the path, and the first carved prayer stones appear.', '20 km, the longest day before the pass'],
  ['Namrung', 2630, 'Day 6', 'Out of the gorge and into fir forest. The houses are stone now, and the air smells of smoke and resin.', '19 km over two days'],
  ['Samagaon', 3530, 'Days 7 and 8', 'Two nights under the mountain. The rest day is a slow walk up to the glacier lake and back for lunch, so that your body learns the height.', 'One full day without moving camp'],
  ['Samdo', 3875, 'Day 9', 'A short day on purpose. Above here there are no trees at all, only juniper, yaks and wind.', '8 km, about 3 hours'],
  ['Dharamsala', 4460, 'Day 10', 'A few stone huts below the pass. We eat early, pack in daylight and try to sleep by seven.', '12 km, about 4 hours'],
  ['Larkya La', 5106, 'Day 11', 'The high point. We leave in the dark, reach the flags in the morning and do not stay long.', '5,106 m, then a long way down'],
  ['Bimthang', 3590, 'Days 11 and 12', 'Grass again. Boots off, a wide meadow, and the back of the mountain we have walked around.', 'A day to do nothing'],
  ['Dharapani', 1960, 'Day 14', 'Two days down through forest to the road, the noise and a cold drink.', '25 km over two days'],
];

export const line = route.path;
export const stops = places.map(([name, height, day, text, note], i) => ({ name, height, day, text, note, ...route.stops[i] }));
export const metres = (n) => `${Math.round(n).toLocaleString('en-GB')} m`;

export const bag = [
  { id: 'sleep', name: 'Sleeping bag', grams: 1300, icon: 'Bed', ours: true },
  { id: 'down', name: 'Down jacket', grams: 450, icon: 'Shirt', ours: true },
  { id: 'shell', name: 'Windproof shell', grams: 400, icon: 'Wind' },
  { id: 'light', name: 'Headlamp', grams: 90, icon: 'Flashlight' },
  { id: 'water', name: 'Water, one litre', grams: 1100, icon: 'Bottle' },
  { id: 'aid', name: 'Blister kit', grams: 180, icon: 'FirstAid' },
  { id: 'camera', name: 'Camera', grams: 820, icon: 'Camera' },
  { id: 'power', name: 'Power bank', grams: 350, icon: 'BatteryCharging' },
  { id: 'socks', name: 'Dry socks', grams: 120, icon: 'Sock', ours: true },
  { id: 'glasses', name: 'Glacier glasses', grams: 60, icon: 'Glasses' },
  { id: 'flask', name: 'Tea flask', grams: 520, icon: 'Mug' },
  { id: 'book', name: 'One book', grams: 280, icon: 'Book', ours: true },
];

export const passDay = [
  { time: '02:45', icon: 'Moon', title: 'Tea in the dark', text: 'Porridge if you can face it. Most people cannot, so we carry it with us.' },
  { time: '03:30', icon: 'Flashlight', title: 'Headlamps on', text: 'One line, the slowest person in front. Nobody talks much.' },
  { time: '06:10', icon: 'Sunrise', title: 'Light on the ridge', text: 'The cold is worst in the half hour before this.' },
  { time: '09:00', icon: 'Flag', title: 'The pass', text: 'Flags, photographs, ten minutes. The wind usually arrives by eleven.' },
  { time: '15:00', icon: 'Bed', title: 'Bimthang', text: 'Fifteen hundred metres lower. Everyone sleeps.' },
];

export const departures = ['4 April 2027', '10 October 2027', '24 October 2027', '7 November 2027'];
