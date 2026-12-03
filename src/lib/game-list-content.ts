import { z } from "astro/zod";
import { GAME_STATUSES } from "./game-list";

const gameSchema = z.object({
	id: z.uuid(),
	title: z.string().min(1),
	platform: z.string().min(1),
	status: z.enum(GAME_STATUSES),
	rating: z.number().min(1).max(10).nullable().default(null),
	memo: z.string().nullable().default(null),
	publisher: z.string().nullable().default(null),
	lastPlayedDate: z.iso.date().nullable().default(null),
	// 日付だけの追加も、旧データの UTC 日時と同じ形式で並べる。
	createdAt: z.union([
		z.iso.datetime({ precision: 3 }),
		z.iso.date().transform((date) => `${date}T00:00:00.000Z`),
	]),
	updatedAt: z.iso.datetime({ precision: 3 }).optional(),
});

/** Pages CMS が保存する所持ゲームリストの frontmatter。 */
export const gameListSchema = z.object({
	title: z.string().min(1),
	description: z.string().optional(),
	games: z
		.array(gameSchema)
		.refine(
			(games) => new Set(games.map(({ id }) => id)).size === games.length,
			"ゲームの ID が重複しています",
		)
		.default([]),
});
