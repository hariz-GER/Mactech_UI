export const categories = [
  { name: 'Cutting Tools', icon: '◈', description: 'Precision for every cut.', image: 'photo-1504917595217-d4dc5ebe6122' },
  { name: 'Power Tools', icon: '⌁', description: 'Power through the toughest jobs.', image: 'photo-1530124566582-a618bc2615dc' },
  { name: 'Storage Systems', icon: '▤', description: 'A place for every tool.', image: 'photo-1586864387967-d02ef85d93e8' },
  { name: 'Material Handling', icon: '↗', description: 'Keep work moving forward.', image: 'photo-1581092160562-40aa08e78837' },
  { name: 'Industrial Adhesives', icon: '◉', description: 'Bonding for demanding work.', image: 'photo-1581092334651-ddf26d9a09d0' },
  { name: 'Safety Equipment', icon: '⬡', description: 'Essentials for safer worksites.', image: 'photo-1581092921461-eab62e97a780' },
]

export const industryApplications = {
  Manufacturing: ['Cutting Tools', 'Power Tools', 'Industrial Adhesives', 'Safety Equipment'],
  Automotive: ['Cutting Tools', 'Power Tools', 'Industrial Adhesives', 'Safety Equipment'],
  Warehousing: ['Storage Systems', 'Material Handling', 'Safety Equipment'],
  Construction: ['Power Tools', 'Material Handling', 'Industrial Adhesives', 'Safety Equipment'],
  Engineering: ['Cutting Tools', 'Power Tools', 'Storage Systems'],
}

export const products = [
  { id: 1, name: 'Precision Carbide End Mill Set', category: 'Cutting Tools', brand: 'NORDEN', price: '₹4,850', code: 'CT-24018', badge: 'BESTSELLER', image: 'photo-1504917595217-d4dc5ebe6122' },
  { id: 2, name: 'Cordless Impact Driver 18V', category: 'Power Tools', brand: 'VOLTEX', price: '₹12,490', code: 'PT-18042', badge: 'POPULAR', image: 'photo-1530124566582-a618bc2615dc' },
  { id: 3, name: 'Modular Workbench Pro', category: 'Storage Systems', brand: 'FORGE', price: '₹28,750', code: 'SS-92006', badge: null, image: 'photo-1586864387967-d02ef85d93e8' },
  { id: 4, name: 'Heavy-Duty Roller Conveyor', category: 'Material Handling', brand: 'AXION', price: '₹36,200', code: 'MH-51032', badge: 'NEW ARRIVAL', image: 'photo-1581092160562-40aa08e78837' },
  { id: 5, name: 'Industrial Bonding Compound', category: 'Industrial Adhesives', brand: 'BONDWORKS', price: '₹1,240', code: 'AD-31008', badge: null, image: 'photo-1581092334651-ddf26d9a09d0' },
  { id: 6, name: 'Impact-Resistant Safety Helmet', category: 'Safety Equipment', brand: 'FORTA', price: '₹890', code: 'SE-11024', badge: null, image: 'photo-1581092921461-eab62e97a780' },
]

export const imageUrl = (id, width = 900) => {
  if (/^(data:image\/|https?:\/\/)/i.test(id || '')) return id
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`
}
