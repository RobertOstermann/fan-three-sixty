#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/438a3ed361b93d3372dc781c0440d56962a7b14a322427acdc65edda1caeb041/contract';
import startContract from '../../snapshots/438a3ed361b93d3372dc781c0440d56962a7b14a322427acdc65edda1caeb041/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/cd68efa564f10ae9941e3e834d78eb72ba2c8e6c61a3fe30bd7f8677bec7be63/contract';
import endContract from '../../snapshots/cd68efa564f10ae9941e3e834d78eb72ba2c8e6c61a3fe30bd7f8677bec7be63/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'MenuItem',
        column: col('image', 'text', {
          notNull: true,
          default: lit('popcorn'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
