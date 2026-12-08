#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0488a527c90045794b7d1815986672be9a108b15c59998d215015b1b435f3e0f/contract';
import endContract from '../../snapshots/0488a527c90045794b7d1815986672be9a108b15c59998d215015b1b435f3e0f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f9a31a47130d403e85abe805f27801ea7b0f4b8f67aa5accd241226595f2d2e0/contract';
import startContract from '../../snapshots/f9a31a47130d403e85abe805f27801ea7b0f4b8f67aa5accd241226595f2d2e0/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('deletedAt', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
