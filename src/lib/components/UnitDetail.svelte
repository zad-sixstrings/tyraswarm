<script lang="ts">
  import { buyUnit, buyUnitMax, getGame, ui } from '../store.svelte';
  import { fmt, fmtDuration, fmtInt } from '../engine/format';
  import { describeUnit } from '../describe';
  import { title } from '../view';
  import UpgradeCard from './UpgradeCard.svelte';
  import Ascension from './Ascension.svelte';

  let custom = $state('');

  let v = $derived.by(() => {
    ui.t;
    ui.gen;
    const g = getGame();
    const u = ui.selected ? g.units[ui.selected] : undefined;
    if (!u || !u.isVisible()) return null;
    const each = Object.entries(u.eachProduction()).map(([name, val]) => ({
      val: fmt(val),
      target: g.unit(name).plural,
      total: fmt(u.totalProduction()[name]),
    }));
    const costs = u.eachCost().map((c) => ({
      label: c.val.equals(1) ? c.unit.label : c.unit.plural,
      val: fmt(c.val),
      met: c.unit.count().greaterThanOrEqualTo(c.val),
    }));
    const buyable = u.isBuyButtonVisible();
    const max = buyable ? u.maxCostMet() : null;
    const twin = u.twinMult();
    let eta = '';
    if (buyable && max!.isZero()) {
      const secs = Math.max(...u.eachCost().map((c) => c.unit.estimateSecsUntilEarned(c.val).toNumber()));
      eta = fmtDuration(secs);
    }
    const cap = u.capValue();
    return {
      unit: u,
      title: title(u),
      count: fmtInt(u.count()),
      lol: u.type.l.lol,
      lines: describeUnit(u),
      each,
      gaining: u.velocity().isZero() ? '' : fmt(u.velocity()),
      cap: cap ? fmt(cap) : '',
      capFull: cap ? fmtDuration(u.capDurationSeconds()) : '',
      costs,
      buyable,
      max,
      quarter: max ? max.dividedBy(4).floor() : null,
      half: max ? max.dividedBy(2).floor() : null,
      twin: twin.greaterThan(1) ? fmt(twin) : '',
      verb: u.type.l.verb || 'spawn',
      eta,
      upgrades: u.visibleUpgrades(),
      isMutagen: u.name === 'mutagen',
    };
  });

  function buyCustom(e: SubmitEvent) {
    e.preventDefault();
    if (!v) return;
    const n = Number(custom.replace(/,/g, ''));
    if (n > 0) buyUnit(v.unit, Math.floor(n));
    custom = '';
  }
</script>

{#if v}
  <section class="detail" aria-label="{v.title} details">
    <header>
      <h2>{v.title}</h2>
      <p class="count num">{v.count}{#if v.cap}{' '}<span class="of">of {v.cap}</span>{/if}</p>
    </header>

    {#each v.lines as line}<p class="desc">{line}</p>{/each}
    {#if v.lol}<p class="lol">{v.lol}</p>{/if}

    <dl class="facts num">
      {#each v.each as p}
        <div><dt>Each</dt><dd>{p.val} {p.target}/s</dd></div>
        <div><dt>All of yours</dt><dd>{p.total} {p.target}/s</dd></div>
      {/each}
      {#if v.gaining}<div><dt>Growing by</dt><dd>{v.gaining}/s</dd></div>{/if}
      {#if v.capFull}<div><dt>Full in</dt><dd>{v.capFull}</dd></div>{/if}
    </dl>

    {#if v.buyable}
      <div class="spawn">
        <p class="cost num">
          Each costs
          {#each v.costs as c, i}
            <span class:unmet={!c.met}>{c.val} {c.label}</span>{#if i < v.costs.length - 1}{', '}{/if}
          {/each}{#if v.twin}, and yields {v.twin}{/if}.
          {#if v.eta}<span class="eta">Affordable in {v.eta}.</span>{/if}
        </p>
        <div class="buttons">
          <button class="btn primary" disabled={v.max!.isZero()} onclick={() => buyUnit(v!.unit, 1)}>
            {v.verb.charAt(0).toUpperCase() + v.verb.slice(1)} 1
          </button>
          {#if v.quarter!.greaterThan(1)}
            <button class="btn" onclick={() => buyUnitMax(v!.unit, 0.25)}>{fmtInt(v.quarter)}</button>
          {/if}
          {#if v.half!.greaterThan(1)}
            <button class="btn" onclick={() => buyUnitMax(v!.unit, 0.5)}>{fmtInt(v.half)}</button>
          {/if}
          <button class="btn" disabled={v.max!.isZero()} onclick={() => buyUnitMax(v!.unit)}>
            All {fmtInt(v.max)}
          </button>
          <form onsubmit={buyCustom}>
            <label class="visually-hidden" for="custom-amount">Amount to {v.verb}</label>
            <input id="custom-amount" inputmode="numeric" placeholder="Amount" bind:value={custom} />
          </form>
        </div>
      </div>
    {/if}

    {#if v.isMutagen}
      <Ascension />
    {/if}

    {#if v.upgrades.length}
      <h3>{v.unit.name === 'energy' ? 'Psychic powers' : v.isMutagen ? 'Mutations' : 'Adaptations'}</h3>
      <div class="upgrades">
        {#each v.upgrades as up (up.name)}
          <UpgradeCard upgrade={up} />
        {/each}
      </div>
    {/if}
  </section>
{:else}
  <section class="detail empty">
    <p>Choose an organism to see what it does.</p>
  </section>
{/if}

<style>
  .detail {
    min-width: 0;
  }
  header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: 0.75rem;
  }
  h2 {
    font-size: var(--step-5);
    font-weight: 800;
    line-height: 0.95;
    letter-spacing: -0.025em;
    text-shadow: 0 2px 24px rgba(224, 74, 114, 0.18);
  }
  .count {
    font-family: var(--font-display);
    font-size: var(--step-3);
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .of {
    font-family: var(--font-body);
    font-size: var(--step-0);
    color: var(--bone-faint);
    font-weight: 500;
  }
  .desc {
    max-width: 62ch;
    color: var(--bone);
    margin-bottom: 0.5rem;
  }
  .lol {
    max-width: 62ch;
    color: var(--bone-faint);
    font-style: italic;
    margin-bottom: 0.5rem;
  }
  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 2rem;
    margin: 1.25rem 0 1.5rem;
  }
  .facts div {
    display: grid;
  }
  dt {
    font-size: var(--step--1);
    color: var(--bone-faint);
  }
  dd {
    margin: 0;
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-1);
    letter-spacing: -0.01em;
  }
  .facts div + div {
    padding-left: 2rem;
    border-left: 1px solid var(--chitin);
  }
  /* the spawning pool: where you spend, lit from below like a digestion pool */
  .spawn {
    padding: 1.1rem 1.25rem 1.25rem;
    margin: 0 0 1.75rem;
    border-radius: var(--plate);
    border: 1px solid var(--chitin);
    background:
      radial-gradient(120% 160% at 0% 120%, rgba(168, 41, 75, 0.24), transparent 55%),
      rgba(42, 19, 49, 0.55);
    box-shadow: var(--carapace-edge);
  }
  .cost {
    margin-bottom: 0.75rem;
    color: var(--bone-dim);
  }
  .unmet {
    color: var(--sinew-bright);
  }
  .eta {
    color: var(--bone-faint);
    margin-left: 0.25rem;
  }
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
  }
  input {
    width: 7.5rem;
    font: inherit;
    color: var(--bone);
    background: rgba(16, 7, 26, 0.7);
    border: 1px solid var(--chitin-edge);
    border-radius: var(--plate-sm);
    padding: 0.45rem 0.7rem;
  }
  input::placeholder {
    color: var(--bone-faint);
  }
  h3 {
    font-size: var(--step-2);
    font-weight: 800;
    letter-spacing: -0.01em;
    margin: 0.5rem 0 0.85rem;
  }
  .upgrades {
    display: grid;
    gap: 0.5rem;
  }
  .empty {
    color: var(--bone-faint);
  }
</style>
