#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/0488a527c90045794b7d1815986672be9a108b15c59998d215015b1b435f3e0f/contract';
import startContract from '../../snapshots/0488a527c90045794b7d1815986672be9a108b15c59998d215015b1b435f3e0f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/438a3ed361b93d3372dc781c0440d56962a7b14a322427acdc65edda1caeb041/contract';
import endContract from '../../snapshots/438a3ed361b93d3372dc781c0440d56962a7b14a322427acdc65edda1caeb041/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropColumn({ schema: 'public', table: 'Stand', column: 'location' })];
  }
}

MigrationCLI.run(import.meta.url, M);
