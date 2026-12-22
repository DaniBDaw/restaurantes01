/** Datos de un alojamiento rural (Open Data Euskadi). Solo los campos que se usan. */
export interface Alojamiento {
  signatura: string;
  documentName: string;
  documentDescription: string;
  lodgingType?: string;
  municipality?: string;
  territory?: string;
  capacity?: string;
  phone?: string;
  web?: string;
}
