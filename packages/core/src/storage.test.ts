import { describe, expectTypeOf, it } from 'vitest';
import type { ActiveState, DistractionEvent, Round, Settings } from './models';
import type { Backup, Storage } from './storage';

describe('Storage interface', () => {
  it('has exactly the agreed methods (no update or delete for records)', () => {
    expectTypeOf<keyof Storage>().toEqualTypeOf<
      | 'appendRound'
      | 'appendEvent'
      | 'listRounds'
      | 'getActive'
      | 'setActive'
      | 'getSettings'
      | 'setSettings'
      | 'exportAll'
      | 'wipe'
    >();
  });

  it('returns promises with the model types', () => {
    expectTypeOf<Storage['listRounds']>().returns.resolves.toEqualTypeOf<Round[]>();
    expectTypeOf<Storage['getActive']>().returns.resolves.toEqualTypeOf<ActiveState | undefined>();
    expectTypeOf<Storage['getSettings']>().returns.resolves.toEqualTypeOf<Settings | undefined>();
    expectTypeOf<Storage['exportAll']>().returns.resolves.toEqualTypeOf<Backup>();
  });

  it('backup holds the whole data set', () => {
    expectTypeOf<Backup>().toHaveProperty('rounds').toEqualTypeOf<Round[]>();
    expectTypeOf<Backup>().toHaveProperty('events').toEqualTypeOf<DistractionEvent[]>();
    expectTypeOf<Backup['app']>().toEqualTypeOf<'focus'>();
  });
});
