<script lang="ts">
import { onMount } from "svelte";
import {
	filterAndSortGames,
	GAME_STATUSES,
	type Game,
	type GameSort,
	type GameStatusFilter,
} from "../lib/game-list";

const summaryStatuses = GAME_STATUSES.toReversed();
let { games }: { games: readonly Game[] } = $props();
let status = $state<GameStatusFilter>("すべて");
let platform = $state("すべて");
let sort = $state<GameSort>("added-desc");
let ready = $state(false);
let statusSelect: HTMLSelectElement;

const platforms = $derived(
	Array.from(new Set(games.map((game) => game.platform))).sort((a, b) =>
		a.localeCompare(b, "ja"),
	),
);
const counts = $derived.by(() => {
	const counts = new Map<string, number>();
	for (const game of games) {
		counts.set(game.status, (counts.get(game.status) ?? 0) + 1);
	}
	return counts;
});
const visibleGames = $derived(
	filterAndSortGames(games, status, platform, sort),
);

onMount(() => {
	ready = true;
});

/** 絞り込みだけを解除し、消えるボタンからステータス選択欄にフォーカスを戻す。 */
function resetFilters(): void {
	status = "すべて";
	platform = "すべて";
	statusSelect.focus();
}
</script>

<dl aria-label="ゲームの集計" class="grid grid-cols-2 gap-3 sm:grid-cols-4">
	<div class="rounded-lg border border-neutral-300 p-3 dark:border-neutral-600">
		<dt>総ゲーム数</dt>
		<dd class="m-0 text-2xl font-bold">{games.length}</dd>
	</div>
	{#each summaryStatuses as item (item)}
		<div
			class="rounded-lg border border-neutral-300 p-3 dark:border-neutral-600"
		>
			<dt>{item}</dt>
			<dd class="m-0 text-2xl font-bold">{counts.get(item) ?? 0}</dd>
		</div>
	{/each}
</dl>

<fieldset
	disabled={!ready}
	class="mx-0 mt-6 min-w-0 rounded-lg border border-neutral-300 p-3 dark:border-neutral-600"
>
	<legend class="px-2 font-semibold">絞り込みと並び替え</legend>
	<div class="grid gap-3 sm:grid-cols-3">
		<label class="grid min-w-0 gap-1">
			ステータス
			<select
				bind:this={statusSelect}
				bind:value={status}
				class="w-full rounded border border-neutral-400 bg-white p-2 dark:bg-neutral-800"
			>
				<option value="すべて">すべて</option>
				{#each GAME_STATUSES as item (item)}
					<option value={item}>{item}</option>
				{/each}
			</select>
		</label>
		<label class="grid min-w-0 gap-1">
			プラットフォーム
			<select
				bind:value={platform}
				class="w-full rounded border border-neutral-400 bg-white p-2 dark:bg-neutral-800"
			>
				<option value="すべて">すべて</option>
				{#each platforms as item (item)}
					<option value={item}>{item}</option>
				{/each}
			</select>
		</label>
		<label class="grid min-w-0 gap-1">
			並び順
			<select
				bind:value={sort}
				class="w-full rounded border border-neutral-400 bg-white p-2 dark:bg-neutral-800"
			>
				<option value="added-desc">追加日順</option>
				<option value="last-played-desc">最終プレイ日順</option>
				<option value="rating-desc">評価が高い順</option>
				<option value="title-asc">タイトル順</option>
			</select>
		</label>
	</div>
</fieldset>

<output aria-live="polite" class="mt-3 block text-right"
	>{visibleGames.length} / {games.length} 件</output
>
{#if visibleGames.length === 0}
	<p>条件に一致するゲームがありません。</p>
	<button
		type="button"
		disabled={!ready}
		onclick={resetFilters}
		class="rounded border border-neutral-400 px-3 py-2"
	>
		絞り込みをリセット
	</button>
{/if}
<ul
	id="owned-game-list"
	aria-label="ゲーム一覧"
	class="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3"
>
	{#each visibleGames as game (game.id)}
		<li
			class="min-w-0 break-words rounded-lg border border-neutral-300 bg-white p-4 dark:border-neutral-600 dark:bg-neutral-800"
		>
			<h2 class="m-0 text-left text-lg font-bold">{game.title}</h2>
			<p class="my-2">{game.platform} · {game.status}</p>
			<dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
				<dt>評価</dt>
				<dd class="m-0">
					{game.rating === null ? "未評価" : `${game.rating} / 10`}
				</dd>
				<dt>最終プレイ</dt>
				<dd class="m-0">
					{#if game.lastPlayedDate}
						<time datetime={game.lastPlayedDate}>{game.lastPlayedDate}</time>
					{:else}
						プレイ未記録
					{/if}
				</dd>
				{#if game.publisher}
					<dt>発売元</dt>
					<dd class="m-0">{game.publisher}</dd>
				{/if}
			</dl>
			{#if game.memo}
				<p
					class="mb-0 mt-3 whitespace-pre-wrap border-t border-neutral-200 pt-3 text-sm dark:border-neutral-600"
				>
					{game.memo}
				</p>
			{/if}
		</li>
	{/each}
</ul>
