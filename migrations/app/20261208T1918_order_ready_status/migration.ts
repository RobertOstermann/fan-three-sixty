#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5a77bf6163b6829e52f02370e6e68646c737aa1603dc9b92be9ee3bbe260e0a4/contract';
import endContract from '../../snapshots/5a77bf6163b6829e52f02370e6e68646c737aa1603dc9b92be9ee3bbe260e0a4/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/967d78f043037552c59105ec4500b85bd13d522816170f9a4f1d962494d8e93a/contract';
import startContract from '../../snapshots/967d78f043037552c59105ec4500b85bd13d522816170f9a4f1d962494d8e93a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Order',
        constraint: 'Order_status_check_98e37476',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Order',
        constraint: 'Order_status_check_622b8baa',
        expression: sql`"status" IN ('pending', 'in_progress', 'ready', 'completed')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
