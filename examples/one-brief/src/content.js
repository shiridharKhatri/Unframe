// What all three sites say. Only the design differs. Bato is an invented company; heights are rounded.
export const treks = [
  { id: 'mardi', name: 'Mardi Himal', days: 5, high: 4500, sleep: 3580, start: 'Kande', months: ['March', 'April', 'October', 'November'], price: 620, line: 'One ridge, straight up, with the fishtail peak in front of you the whole way.', profile: [1770, 2100, 2600, 2990, 3580, 4500, 3580, 1770] },
  { id: 'langtang', name: 'Langtang', days: 8, high: 4984, sleep: 3870, start: 'Syabrubesi', months: ['April', 'May', 'October', 'November'], price: 940, line: 'A river valley that opens into yak pasture, with cheese at the top.', profile: [1460, 2380, 3430, 3870, 4984, 3870, 2380, 1460] },
  { id: 'manaslu', name: 'Manaslu', days: 14, high: 5106, sleep: 4460, start: 'Soti Khola', months: ['April', 'October', 'November'], price: 1880, line: 'All the way around the eighth highest mountain, over one pass.', profile: [700, 870, 1340, 1860, 2630, 3530, 3875, 4460, 5106, 3590, 1960] },
];
export const metres = (n) => `${Math.round(n).toLocaleString('en-GB')} m`;
export const euros = (n) => `€${n.toLocaleString('en-GB')}`;

/** The same request, whichever page it was put together on. */
export const letter = ({ trek, month, people }) => {
  const t = treks.find((x) => x.id === trek);
  return `Hello Bato, ${people === 1 ? 'one person' : `${people} people`} would like to walk ${t.name} (${t.days} days, up to ${metres(t.high)}) in ${month}. That comes to ${euros(t.price * people)}. Which dates still have room?`;
};
