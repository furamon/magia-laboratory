import { describe, expect, it } from 'vitest';
import { type Game, filterAndSortGames } from '../src/lib/game-list';

/** 一覧で比較する項目を変えたゲームを作る。 */
function game(
	overrides: Partial<Omit<Game, 'memo' | 'publisher' | 'updatedAt'>>,
): Game {
	return {
		id: 'base',
		title: 'あ',
		platform: 'Steam',
		status: '未プレイ',
		rating: null,
		memo: null,
		lastPlayedDate: null,
		publisher: null,
		createdAt: '2026-07-19T00:00:00.000Z',
		updatedAt: '2026-07-19T00:00:00.000Z',
		...overrides,
	};
}

const all = 'すべて';

const older = game({ id: 'older', rating: 9, lastPlayedDate: '2025-01-01' });
const newer = game({
	id: 'newer',
	title: 'い',
	platform: 'Wii',
	status: 'プレイ中',
	rating: 10,
	lastPlayedDate: '2024-01-01',
	createdAt: '2026-07-20T00:00:00.000Z',
});
const sameTitle = game({
	id: 'same-title',
	status: 'プレイ中',
	createdAt: '2026-07-21T00:00:00.000Z',
});
const games = [older, newer, sameTitle];

describe('所持ゲーム一覧', () => {
	it('ステータスと機種を同時に絞り込み、各条件だけでも絞り込める', () => {
		expect(filterAndSortGames(games, 'プレイ中', 'Steam', 'added-desc')).toEqual([sameTitle]);
		expect(filterAndSortGames(games, 'プレイ中', all, 'added-desc')).toEqual([sameTitle, newer]);
		expect(filterAndSortGames(games, all, 'Steam', 'added-desc')).toEqual([sameTitle, older]);
		expect(filterAndSortGames(games, 'クリア済み', 'Wii', 'added-desc')).toEqual([]);
		expect(filterAndSortGames([], all, all, 'added-desc')).toEqual([]);
	});

	it('全件は追加日が新しい順で、元の並びは変わらない', () => {
		expect(filterAndSortGames(games, all, all, 'added-desc')).toEqual([sameTitle, newer, older]);
		expect(games).toEqual([older, newer, sameTitle]);
	});

	it('最終プレイ日は新しい順で、未記録は末尾に置く', () => {
		expect(filterAndSortGames(games, all, all, 'last-played-desc')).toEqual([older, newer, sameTitle]);
	});

	it('評価は数値の降順で、未評価は末尾に置く', () => {
		expect(filterAndSortGames(games, all, all, 'rating-desc')).toEqual([newer, older, sameTitle]);
	});

	it('タイトル順で同名ゲームを残し、同順位は追加日順、同日なら入力順にする', () => {
		const sameDate = game({ id: 'same-date' });
		expect(filterAndSortGames([...games, sameDate], all, all, 'title-asc')).toEqual([
			sameTitle,
			older,
			sameDate,
			newer,
		]);
	});
});
