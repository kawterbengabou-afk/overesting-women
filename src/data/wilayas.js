// ============================================================
//  data/wilayas.js
//  Les 58 wilayas d'Algérie avec tarifs de livraison en DZD
//  Tarifs : À domicile (home) | Stop Desk / Bureau (desk)
// ============================================================

export const WILAYAS = [
  { code: "01", name: "Adrar",           home: 650, desk: 450 },
  { code: "02", name: "Chlef",           home: 450, desk: 300 },
  { code: "03", name: "Laghouat",        home: 550, desk: 380 },
  { code: "04", name: "Oum El Bouaghi",  home: 450, desk: 300 },
  { code: "05", name: "Batna",           home: 450, desk: 300 },
  { code: "06", name: "Béjaïa",          home: 450, desk: 300 },
  { code: "07", name: "Biskra",          home: 500, desk: 350 },
  { code: "08", name: "Béchar",          home: 650, desk: 450 },
  { code: "09", name: "Blida",           home: 400, desk: 280 },
  { code: "10", name: "Bouira",          home: 400, desk: 280 },
  { code: "11", name: "Tamanrasset",     home: 750, desk: 550 },
  { code: "12", name: "Tébessa",         home: 500, desk: 350 },
  { code: "13", name: "Tlemcen",         home: 500, desk: 350 },
  { code: "14", name: "Tiaret",          home: 450, desk: 300 },
  { code: "15", name: "Tizi Ouzou",      home: 400, desk: 280 },
  { code: "16", name: "Alger",           home: 350, desk: 250 },
  { code: "17", name: "Djelfa",          home: 500, desk: 350 },
  { code: "18", name: "Jijel",           home: 450, desk: 300 },
  { code: "19", name: "Sétif",           home: 450, desk: 300 },
  { code: "20", name: "Saïda",           home: 500, desk: 350 },
  { code: "21", name: "Skikda",          home: 450, desk: 300 },
  { code: "22", name: "Sidi Bel Abbès",  home: 500, desk: 350 },
  { code: "23", name: "Annaba",          home: 450, desk: 300 },
  { code: "24", name: "Guelma",          home: 450, desk: 300 },
  { code: "25", name: "Constantine",     home: 400, desk: 280 },
  { code: "26", name: "Médéa",           home: 400, desk: 280 },
  { code: "27", name: "Mostaganem",      home: 450, desk: 300 },
  { code: "28", name: "M'Sila",          home: 450, desk: 300 },
  { code: "29", name: "Mascara",         home: 450, desk: 300 },
  { code: "30", name: "Ouargla",         home: 600, desk: 420 },
  { code: "31", name: "Oran",            home: 400, desk: 280 },
  { code: "32", name: "El Bayadh",       home: 600, desk: 420 },
  { code: "33", name: "Illizi",          home: 750, desk: 550 },
  { code: "34", name: "Bordj Bou Arréridj", home: 400, desk: 280 },
  { code: "35", name: "Boumerdès",       home: 400, desk: 280 },
  { code: "36", name: "El Tarf",         home: 450, desk: 300 },
  { code: "37", name: "Tindouf",         home: 750, desk: 550 },
  { code: "38", name: "Tissemsilt",      home: 450, desk: 300 },
  { code: "39", name: "El Oued",         home: 600, desk: 420 },
  { code: "40", name: "Khenchela",       home: 500, desk: 350 },
  { code: "41", name: "Souk Ahras",      home: 450, desk: 300 },
  { code: "42", name: "Tipaza",          home: 400, desk: 280 },
  { code: "43", name: "Mila",            home: 450, desk: 300 },
  { code: "44", name: "Aïn Defla",       home: 450, desk: 300 },
  { code: "45", name: "Naâma",           home: 600, desk: 420 },
  { code: "46", name: "Aïn Témouchent",  home: 450, desk: 300 },
  { code: "47", name: "Ghardaïa",        home: 600, desk: 420 },
  { code: "48", name: "Relizane",        home: 450, desk: 300 },
  { code: "49", name: "Timimoun",        home: 700, desk: 500 },
  { code: "50", name: "Bordj Badji Mokhtar", home: 750, desk: 550 },
  { code: "51", name: "Ouled Djellal",   home: 600, desk: 420 },
  { code: "52", name: "Béni Abbès",      home: 650, desk: 450 },
  { code: "53", name: "In Salah",        home: 700, desk: 500 },
  { code: "54", name: "In Guezzam",      home: 750, desk: 550 },
  { code: "55", name: "Touggourt",       home: 600, desk: 420 },
  { code: "56", name: "Djanet",          home: 750, desk: 550 },
  { code: "57", name: "El M'Ghair",      home: 600, desk: 420 },
  { code: "58", name: "El Menia",        home: 650, desk: 450 },
];

/**
 * Retourne les frais de livraison selon la wilaya et le mode
 * @param {string} wilayaCode - code wilaya (ex: "16")
 * @param {string} mode - "home" ou "desk"
 * @returns {number} tarif en DZD
 */
export function getShippingCost(wilayaCode, mode = "home") {
  const wilaya = WILAYAS.find(w => w.code === wilayaCode);
  if (!wilaya) return 0;
  return mode === "desk" ? wilaya.desk : wilaya.home;
}

/**
 * Formate un prix en DZD
 * @param {number} amount
 * @returns {string}
 */
export function formatPrice(amount) {
  return new Intl.NumberFormat('fr-DZ', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(amount) + ' DA';
}
