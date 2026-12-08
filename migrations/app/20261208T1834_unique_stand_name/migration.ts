#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/967d78f043037552c59105ec4500b85bd13d522816170f9a4f1d962494d8e93a/contract';
import endContract from '../../snapshots/967d78f043037552c59105ec4500b85bd13d522816170f9a4f1d962494d8e93a/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cd68efa564f10ae9941e3e834d78eb72ba2c8e6c61a3fe30bd7f8677bec7be63/contract';
import startContract from '../../snapshots/cd68efa564f10ae9941e3e834d78eb72ba2c8e6c61a3fe30bd7f8677bec7be63/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createIndex({
        schema: 'public',
        table: 'Stand',
        index: 'stand_unique_name_1fab31b7',
        expression: sql`lower(name)`,
        extras: { where: sql`"deletedAt" IS NULL`, unique: true },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
