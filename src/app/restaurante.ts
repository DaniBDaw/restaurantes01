// Interfaz generada con quicktype (https://app.quicktype.io/) a partir de
// la respuesta de http://localhost:3000/locations y corregida a mano:
//  - id: lo añade json-server (no está en el archivo original).
//  - Los campos que no tienen todos los restaurantes se marcan como opcionales (?).
export interface Restaurante {
  id: string;
  documentName: string;
  documentDescription: string;
  templateType?: string;
  locality?: string;
  qualityQ?: string;
  qualityIconDescription?: string;
  accesibility?: string;
  accesibilityIconDescription?: string;
  phone?: string;
  address?: string;
  marks?: string;
  physical?: string;
  visual?: string;
  auditive?: string;
  intellectual?: string;
  organic?: string;
  qualityAssurance?: string;
  tourismEmail?: string;
  web?: string;
  importance?: string;
  room?: string;
  productClub?: string;
  visit?: string;
  capacity?: string;
  store?: string;
  gastronomical?: string;
  surfing?: string;
  postalCode?: string;
  restorationType?: string;
  recomended?: string;
  recomendedURLIcon?: string;
  recomendedIconDescription?: string;
  restaurant?: string;
  bodega?: string;
  michelinStar?: string;
  repsolSun?: string;
  latitudelongitude?: string;
  latwgs84?: string;
  lonwgs84?: string;
  placename?: string;
  municipality?: string;
  municipalitycode?: string;
  postalcode?: string;
  territory?: string;
  territorycode?: string;
  country?: string;
  countrycode?: string;
  email?: string;
  webpage?: string;
  friendlyUrl?: string;
  physicalUrl?: string;
  dataXML?: string;
  metadataXML?: string;
}
