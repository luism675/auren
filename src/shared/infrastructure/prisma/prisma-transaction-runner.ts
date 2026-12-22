import type { TransactionRunner } from "@/shared/application/transaction-runner";
import { ejecutarEnTransaccion } from "./client";

/** Transacción de PostgreSQL compartida por todos los repositorios que se usen dentro del trabajo. */
export class PrismaTransactionRunner implements TransactionRunner {
  ejecutar<T>(trabajo: () => Promise<T>): Promise<T> {
    return ejecutarEnTransaccion(trabajo);
  }
}
