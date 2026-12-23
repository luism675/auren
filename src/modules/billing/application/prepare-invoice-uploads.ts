import type { Actor } from "@/shared/application/actor";
import type { SubidaDirectaStorage } from "@/shared/application/file-storage";
import type { PrepararFacturasDto, SubidasFacturaDto } from "../contracts";
import type { CobroRepository } from "../domain/charge-repository";
import { buscarCobroParaFactura } from "./find-charge-for-invoice";

/** Entrega URLs firmadas para que el navegador suba las facturas directo al almacenamiento. */
export class PrepararSubidaFacturas {
  constructor(
    private readonly repo: CobroRepository,
    private readonly storage: SubidaDirectaStorage,
  ) {}

  async ejecutar(id: string, dto: PrepararFacturasDto, actor: Actor): Promise<SubidasFacturaDto> {
    await buscarCobroParaFactura(this.repo, id, actor);

    const subidas = await Promise.all(
      dto.tipos.map((tipo) => this.storage.prepararSubida("facturas", tipo)),
    );
    const directas = subidas.filter((subida) => subida !== null);
    return { subidas: directas.length === subidas.length ? directas : null };
  }
}
