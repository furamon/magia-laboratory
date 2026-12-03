import { describe, expect, it } from 'vitest';
import { gameListSchema } from '../src/lib/game-list-content';

const title = '所持ゲームリスト';
const game = {
	id: '5c785874-11a4-4c1c-be05-ce03af781380',
	title: '同じタイトル',
	platform: 'Steam',
	status: '未プレイ',
	createdAt: '2026-12-01',
};
const otherId = '0b743f91-0730-452e-b29d-6ea9d08e1858';

describe('Pages CMS の所持ゲームリスト', () => {
	it('新規行の空欄を未記録にし、追加日を UTC 日時にそろえる', () => {
		const result = gameListSchema.parse({ title, games: [game] });
		expect(result.games).toEqual([
			{
				...game,
				createdAt: '2026-12-01T00:00:00.000Z',
				rating: null,
				memo: null,
				publisher: null,
				lastPlayedDate: null,
			},
		]);
	});

	it('既存の日時と複数行メモを維持し、同じタイトルでも別のゲームとして扱う', () => {
		const existing = {
			...game,
			rating: null,
			memo: '1行目\n2行目',
			publisher: null,
			lastPlayedDate: '2024-02-29',
			createdAt: '2026-12-01T01:02:03.456Z',
			updatedAt: '2026-12-02T01:02:03.789Z',
		};
		const result = gameListSchema.parse({ title, games: [existing, { ...game, id: otherId }] });
		expect(result.games[0]).toEqual(existing);
		expect(result.games.map(({ id }) => id)).toEqual([game.id, otherId]);
	});

	it('最後の行を削除して games が省略されても空一覧を表示できる', () => {
		expect(gameListSchema.parse({ title }).games).toEqual([]);
	});

	it('同じ ID の行は拒否する', () => {
		const result = gameListSchema.safeParse({ title, games: [game, { ...game, title: '別のタイトル' }] });
		expect(result.error?.issues).toMatchObject([{ path: ['games'], message: 'ゲームの ID が重複しています' }]);
	});

	it.each([
		['status', '未定'],
		['rating', 11],
		['lastPlayedDate', '2026-02-30'],
		['createdAt', '2026-02-30'],
	])('無効な %s の値 %s を拒否する', (field, value) => {
		const result = gameListSchema.safeParse({ title, games: [{ ...game, [field]: value }] });
		expect(result.error?.issues).toMatchObject([{ path: ['games', 0, field] }]);
	});
});
