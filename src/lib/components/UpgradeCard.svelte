<script lang="ts">
  import type { Upgrade } from '../engine/game';
  import { buyUpgrade, buyUpgradeMax, ui } from '../store.svelte';
  import { fmt, fmtDuration, fmtInt } from '../engine/format';
  import { describeUpgrade } from '../describe';
  import { cap } from '../view';

  let { upgrade }: { upgrade: Upgrade } = $props();

  let v = $derived.by(() => {
    ui.t;
    const up = upgrade;
    const max = up.maxCostMet();
    const costs = up.totalCost().map((c) => ({
      label: c.val.equals(1) ? c.unit.label : c.unit.plural,
      val: fmt(c.val),
      met: c.unit.count().greaterThanOrEqualTo(c.val),
    }));
    const psychic = up.unit.name === 'energy';
    return {
      label: cap(up.label),
      level: up.type.maxlevel === 1 ? null : fmtInt(up.count()),
      lines: describeUpgrade(up),
      costs,
      max,
      progress: max.greaterThan(0) ? 1 : up.costMetPercent().toNumber(),
      eta: max.greaterThan(0) ? '' : fmtDuration(up.estimateSecsUntilBuyable()),
      psychic,
      verb: psychic ? 'Unleash' : up.type.maxlevel === 1 ? 'Grow' : 'Evolve',
      pulse: ui.pulse[up.name] ?? 0,
    };
  });
</script>

<article class="card" class:ready={v.max.greaterThan(0)} class:psychic={v.psychic}>
  <header>
    <h4>{v.label}</h4>
    {#if v.level !== null}
      {#key v.pulse}<span class="level num" class:throb={v.pulse > 0}>{v.level}</span>{/key}
    {/if}
  </header>
  {#each v.lines as line}<p class="desc">{line}</p>{/each}
  <div class="foot">
    <p class="cost num">
      {#each v.costs as c, i}
        <span class:unmet={!c.met}>{c.val} {c.label}</span>{#if i < v.costs.length - 1}{', '}{/if}
      {/each}
      {#if v.eta}<span class="eta">in {v.eta}</span>{/if}
    </p>
    <div class="actions">
      <button class="btn" class:psychic={v.psychic} disabled={v.max.isZero()} onclick={() => buyUpgrade(upgrade, 1)}>
        {v.verb}
      </button>
      {#if v.level !== null && v.max.greaterThan(1)}
        <button class="btn quiet" onclick={() => buyUpgradeMax(upgrade)}>×{fmtInt(v.max)}</button>
      {/if}
    </div>
  </div>
  {#if v.max.isZero()}
    <div class="meter" style:--p={v.progress} aria-hidden="true"></div>
  {/if}
</article>

<style>
  .card {
    position: relative;
    padding: 0.9rem 1.1rem 0.95rem 1.25rem;
    border-radius: var(--plate);
    background: rgba(16, 7, 26, 0.55);
    border: 1px solid var(--chitin);
    overflow: hidden;
  }
  /* a vein down the left edge: flesh while it gestates, bone when it can be grown,
     synapse for psychic powers */
  .card::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: var(--chitin-edge);
  }
  .card.ready {
    border-color: var(--chitin-edge);
    background: linear-gradient(100deg, rgba(70, 34, 79, 0.6), rgba(54, 25, 61, 0.35) 70%);
    box-shadow: var(--carapace-edge);
  }
  .card.ready::before {
    background: var(--bone);
    box-shadow: 0 0 10px rgba(239, 226, 196, 0.5);
  }
  .card.psychic.ready {
    border-color: var(--synapse-dim);
    background: linear-gradient(100deg, rgba(62, 42, 106, 0.55), rgba(44, 26, 74, 0.3) 70%);
  }
  .card.psychic.ready::before {
    background: var(--synapse);
    box-shadow: 0 0 12px var(--synapse);
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
  }
  h4 {
    margin: 0;
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-0);
  }
  .level {
    color: var(--bone-dim);
    font-weight: 700;
  }
  .desc {
    color: var(--bone-dim);
    font-size: var(--step--1);
    margin-top: 0.3rem;
    max-width: 60ch;
  }
  .foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.7rem;
    flex-wrap: wrap;
  }
  .cost {
    font-size: var(--step--1);
    color: var(--bone);
  }
  .unmet {
    color: var(--sinew-bright);
  }
  .eta {
    color: var(--bone-faint);
    margin-left: 0.5rem;
  }
  .actions {
    display: flex;
    gap: 0.25rem;
  }
  .meter {
    position: absolute;
    left: 0;
    bottom: 0;
    height: 3px;
    width: calc(var(--p) * 100%);
    background: linear-gradient(90deg, var(--sinew), var(--sinew-bright));
    box-shadow: 0 0 8px rgba(224, 74, 114, 0.6);
    transition: width 300ms linear;
  }
  .psychic .meter {
    background: linear-gradient(90deg, var(--synapse-dim), var(--synapse));
    box-shadow: 0 0 8px rgba(185, 160, 255, 0.6);
  }
  .throb {
    display: inline-block;
    animation: throb 420ms cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  @keyframes throb {
    0% {
      transform: scale(1.3);
      color: var(--bone-bright);
    }
  }
</style>
