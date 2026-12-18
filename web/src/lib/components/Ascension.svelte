<script lang="ts">
  import { ascend, getGame, respec, ui } from '../store.svelte';
  import { fmt, fmtDuration, fmtInt } from '../engine/format';
  import { CODEX, codexDepths, currentWorld, nextFleet } from '../mechanics';
  import FleetChoice from './FleetChoice.svelte';

  let confirming = $state(false);

  let v = $derived.by(() => {
    ui.t;
    ui.gen;
    const g = getGame();
    const cost = g.ascendCost();
    const energy = g.unit('energy');
    const overCap = g.ascendCostCapDiff(cost);
    return {
      pending: fmtInt(g.unit('premutagen').count()),
      worlds: fmtInt(g.unit('ascension').count()),
      cost: fmt(cost),
      energy: fmt(energy.count()),
      percent: g.ascendCostPercent(cost).toNumber(),
      eta: g.ascendCostDurationSecs(cost),
      overCap: overCap.greaterThan(0) ? fmt(overCap) : '',
      spent: fmt(g.ascendEnergySpent()),
      can: g.canAscend(),
      respecRefund: fmt(g.respecSpent()),
      respecCost: fmt(g.respecCost()),
      canRespec: !g.respecSpent().isZero() && g.isRespecCostMet(),
      freeRespecs: g.unit('freeRespec').count(),
      hasSpent: !g.respecSpent().isZero(),
      fleet: nextFleet(g)?.name,
      strand: CODEX.find((s) => s.kind === currentWorld(g).id)!.name.toLowerCase(),
      deepens: (codexDepths(g)[currentWorld(g).id] ?? 0) > 0,
    };
  });
</script>

<div class="ascend">
  <h3>Devour this world</h3>
  <p>
    To activate mutagen, your hive fleet must devour this world down to its bedrock and move on. Your organisms are
    reabsorbed into the hive ships, and the stolen code is woven into the swarm seeded on the next world.
  </p>
  <p class="num">
    Devouring now activates <strong>{v.pending} mutagen</strong>. Worlds devoured so far: {v.worlds}.
  </p>
  <p class="num">
    It costs {v.cost} energy. Spending energy on psychic powers lowers this cost; you have spent {v.spent}.
  </p>

  <div class="gauge" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.floor(v.percent * 100)}>
    <div class="fill" style:width="{v.percent * 100}%"></div>
    <span class="num">
      {v.energy} of {v.cost} energy
      {#if v.overCap}: {v.overCap} more than you can store{:else if v.eta != null && v.percent < 1}, ready in {fmtDuration(v.eta)}{/if}
    </span>
  </div>

  <FleetChoice />

  {#if confirming}
    <div class="confirm">
      <p>
        Every organism, hatchery and expansion on this world will be consumed, and hive fleet {v.fleet} will seed the next.
        Mutations, achievements and your genetic codex carry over, and the {v.strand}
        {v.deepens ? 'grows deeper' : 'joins the codex'}.
      </p>
      <button class="btn primary" onclick={() => { ascend(); confirming = false; }}>Devour it</button>
      <button class="btn quiet" onclick={() => (confirming = false)}>Not yet</button>
    </div>
  {:else}
    <button class="btn primary" disabled={!v.can || !v.fleet} onclick={() => (confirming = true)}>Devour this world and move on</button>
    {#if v.can && !v.fleet}<p class="hint">Choose a hive fleet first.</p>{/if}
  {/if}

  {#if v.hasSpent}
    <details>
      <summary>Undo your mutations</summary>
      <p class="num">
        Refunds all {v.respecRefund} mutagen you've spent, but resets every mutation and raises your next world's cost
        back up. Costs {v.respecCost} energy.
      </p>
      <div class="row">
        <button class="btn" disabled={!v.canRespec} onclick={() => respec(false)}>Undo mutations</button>
        <button class="btn" disabled={v.freeRespecs.lessThanOrEqualTo(0)} onclick={() => respec(true)}>
          Undo for free ({fmtInt(v.freeRespecs)} left)
        </button>
      </div>
      <p class="hint">You earn one free undo for every three worlds devoured.</p>
    </details>
  {/if}
</div>

<style>
  .ascend {
    margin: 0 0 1.5rem;
    padding: 1.25rem;
    border-radius: var(--plate);
    border: 1px solid var(--sinew);
    background:
      radial-gradient(500px 200px at 0% 0%, rgba(163, 48, 74, 0.25), transparent 70%),
      rgba(14, 7, 16, 0.6);
    display: grid;
    gap: 0.75rem;
  }
  h3 {
    font-size: var(--step-2);
  }
  p {
    max-width: 62ch;
    color: var(--bone-dim);
  }
  strong {
    color: var(--bone);
  }
  .gauge {
    position: relative;
    height: 2rem;
    border-radius: var(--plate-sm);
    background: var(--void-deep);
    border: 1px solid var(--chitin);
    overflow: hidden;
  }
  .fill {
    position: absolute;
    inset: 0 auto 0 0;
    background: linear-gradient(to right, var(--synapse-dim), var(--synapse));
    opacity: 0.55;
  }
  .gauge span {
    position: relative;
    display: block;
    padding: 0.3rem 0.75rem;
    font-size: var(--step--1);
  }
  .confirm {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }
  .confirm p {
    flex-basis: 100%;
    color: var(--bone);
  }
  button {
    justify-self: start;
  }
  details {
    border-top: 1px solid var(--chitin);
    padding-top: 0.75rem;
  }
  summary {
    cursor: pointer;
    color: var(--bone-dim);
  }
  details p {
    margin: 0.5rem 0;
  }
  .row {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }
  .hint {
    font-size: var(--step--1);
    color: var(--bone-faint);
  }
</style>
