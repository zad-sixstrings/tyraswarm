<script lang="ts">
  import { getGame, ui } from '../store.svelte';
  import { fmtInt } from '../engine/format';
  import { TAB_NAMES, defaultSelection, visibleTabs, visibleUnits } from '../view';

  const lastSelected: Record<string, string> = {};

  let tabs = $derived.by(() => {
    ui.t;
    ui.gen;
    return visibleTabs(getGame()).map((t) => ({
      tab: t,
      name: t.name,
      label: TAB_NAMES[t.name] ?? t.name,
      count: fmtInt(t.leadunit.count()),
      ready: t.isNewlyUpgradable(),
      fresh: visibleUnits(t).some((u) => ui.fresh[u.name]),
    }));
  });

  function open(name: string) {
    if (ui.selected) lastSelected[ui.tab] = ui.selected;
    ui.tab = name;
    const tab = getGame().tabsByName[name];
    ui.selected = lastSelected[name] ?? defaultSelection(tab)?.name ?? null;
  }
</script>

<nav aria-label="Brood">
  <ul>
    {#each tabs as t (t.name)}
      <li>
        <button class:active={ui.tab === t.name} aria-current={ui.tab === t.name} onclick={() => open(t.name)}>
          <span class="label">{t.label}{#if t.fresh}<span class="fresh">new</span>{/if}</span>
          <span class="count num">{t.count}</span>
          {#if t.ready}<span class="ready" title="Adaptations ready"></span>{/if}
        </button>
      </li>
    {/each}
  </ul>
</nav>

<style>
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }
  button {
    width: 100%;
    display: flex;
    align-items: baseline;
    gap: 0.6rem;
    padding: 0.55rem 0.9rem;
    border: 0;
    border-left: 3px solid transparent;
    background: none;
    text-align: left;
    color: var(--bone-dim);
    border-radius: 0 var(--plate-sm) var(--plate-sm) 0;
  }
  button:hover {
    color: var(--bone);
    background: rgba(54, 25, 61, 0.45);
  }
  button.active {
    color: var(--bone);
    border-left-color: var(--sinew-bright);
    background: linear-gradient(90deg, rgba(168, 41, 75, 0.28), rgba(54, 25, 61, 0.7) 45%, rgba(54, 25, 61, 0.35));
    box-shadow: -6px 0 14px -8px var(--sinew-bright);
  }
  button.active .count {
    color: var(--bone-dim);
  }
  .label {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-0);
  }
  .count {
    margin-left: auto;
    font-family: var(--font-display);
    font-weight: 600;
    font-size: var(--step--1);
    color: var(--bone-faint);
  }
  .ready {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--synapse);
    box-shadow: 0 0 8px var(--synapse);
    align-self: center;
  }
  @media (max-width: 900px) {
    ul {
      display: flex;
      overflow-x: auto;
      gap: 0.25rem;
    }
    button {
      border-left: 0;
      border-bottom: 3px solid transparent;
      border-radius: var(--plate-sm) var(--plate-sm) 0 0;
      white-space: nowrap;
    }
    button.active {
      border-bottom-color: var(--sinew-bright);
    }
  }
  .fresh {
    margin-left: 0.4rem;
    padding: 0.05rem 0.35rem;
    border-radius: 6px 2px 6px 2px;
    background: var(--sinew);
    color: var(--bone);
    font-family: var(--font-body);
    font-size: var(--step--1);
    font-weight: 600;
  }
</style>
