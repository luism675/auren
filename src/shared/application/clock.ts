/** Puerto de reloj para desacoplar reglas temporales y facilitar pruebas deterministas. */
export interface Clock {
  ahora(): Date;
}

export class SystemClock implements Clock {
  ahora(): Date {
    return new Date();
  }
}
