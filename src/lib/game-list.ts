import type { z } from "astro/zod";
import type { gameListSchema } from "./game-list-content";

export type Game = z.output<typeof gameListSchema>["games"][number];

export const GAME_STATUSES = ["未プレイ", "プレイ中", "クリア済み"] as const;

export type GameStatusFilter = "すべて" | (typeof GAME_STATUSES)[number];
export type GameSort =
	| "added-desc"
	| "last-played-desc"
	| "rating-desc"
	| "title-asc";

/**
 * 指定したステータスと機種に一致するゲームを並べ替える。
 * @param games - 元の一覧。順序は変更しない。
 * @param status - ステータス。「すべて」は絞り込まない。
 * @param platform - 機種。「すべて」は絞り込まない。
 * @param sort - 並び順。主条件が同順位なら追加日順、さらに同順位なら入力順。
 * @returns 絞り込み、並べ替え後の新しい一覧。
 */
export function filterAndSortGames(
	games: readonly Game[],
	status: GameStatusFilter,
	platform: string,
	sort: GameSort,
): Game[] {
	return games
		.filter(
			(game) =>
				(status === "すべて" || game.status === status) &&
				(platform === "すべて" || game.platform === platform),
		)
		.sort((a, b) => {
			let order = 0;
			switch (sort) {
				case "last-played-desc":
					order = (b.lastPlayedDate ?? "").localeCompare(
						a.lastPlayedDate ?? "",
					);
					break;
				case "rating-desc":
					order = (b.rating ?? 0) - (a.rating ?? 0);
					break;
				case "title-asc":
					order = a.title.localeCompare(b.title, "ja");
					break;
			}
			return order || b.createdAt.localeCompare(a.createdAt);
		});
}
