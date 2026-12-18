<script lang="ts">
  import { getGame, ui } from '../store.svelte';
  import { fmt } from '../engine/format';
  import Modal from './Modal.svelte';

  let filter = $state<'all' | 'earned' | 'open'>('all');

  let v = $derived.by(() => {
    ui.t;
    ui.gen;
    const g = getGame();
    const list = g.achievementList.map((a) => {
      const earned = a.isEarned();
      const masked = !earned && !a.isUnmasked();
      return {
        name: a.name,
        label: masked ? 'Unknown' : a.label,
        desc: masked ? 'The Hive Mind has not yet conceived of this.' : a.description(fmt),
        long: earned ? a.type.l.longdesc : '',
        points: a.points,
        earned,
        masked,
        progress: a.progressPercent(),
      };
    });
    return {
      list: list.filter((a) => filter === 'all' || (filter === 'earned') === a.earned),
      points: g.achievementPoints(),
      possible: g.achievementPointsPossible,
      count: list.filter((a) => a.earned).length,
      total: list.length,
    };
  });
</script>

<Modal title="Achievements" onclose={() => (ui.modal = null)}>
  <p class="summary num">
    {v.count} of {v.total} earned, {v.points} of {v.possible} points. Every point makes your hatcheries a little more fertile.
  </p>
  <div class="filters" role="group" aria-label="Show">
    <button class="btn" class:quiet={filter !== 'all'} onclick={() => (filter = 'all')}>All</button>
    <button class="btn" class:quiet={filter !== 'earned'} onclick={() => (filter = 'earned')}>Earned</button>
    <button class="btn" class:quiet={filter !== 'open'} onclick={() => (filter = 'open')}>Not yet</button>
  </div>
  <ul>
    {#each v.list as a (a.name)}
      <li class:earned={a.earned} class:masked={a.masked}>
        <div class="top">
          <strong>{a.label}</strong>
          <span class="pts num">{a.points}</span>
        </div>
        <p>{a.desc}</p>
        {#if a.long}<p class="long">{a.long}</p>{/if}
        {#if !a.earned && !a.masked && a.progress > 0}
          <div class="meter" style:--p={a.progress}></div>
        {/if}
      </li>
    {/each}
  </ul>
</Modal>

<style>
  .summary {
    color: var(--bone-dim);
    margin-bottom: 0.75rem;
  }
  .filters {
    display: flex;
    gap: 0.25rem;
    margin-bottom: 1rem;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    gap: 0.5rem;
  }
  li {
    position: relative;
    padding: 0.75rem 0.85rem;
    border-radius: var(--plate);
    border: 1px solid var(--chitin);
    background: rgba(54, 25, 61, 0.2);
    overflow: hidden;
  }
  li.earned {
    background: var(--chitin);
    border-color: var(--chitin-edge);
  }
  li.masked {
    opacity: 0.5;
  }
  .top {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
  }
  strong {
    font-family: var(--font-display);
    font-weight: 700;
  }
  .earned strong {
    color: var(--bone);
  }
  li:not(.earned) strong {
    color: var(--bone-dim);
  }
  .pts {
    color: var(--synapse);
    font-weight: 700;
  }
  li p {
    font-size: var(--step--1);
    color: var(--bone-dim);
    margin-top: 0.25rem;
  }
  .long {
    font-style: italic;
    color: var(--bone-faint) !important;
  }
  .meter {
    position: absolute;
    left: 0;
    bottom: 0;
    height: 2px;
    width: calc(var(--p) * 100%);
    background: var(--synapse-dim);
  }
</style>
