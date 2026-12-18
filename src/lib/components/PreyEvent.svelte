<script lang="ts">
  import { claim, getGame, ui } from '../store.svelte';
  import { activeEvent } from '../mechanics';
  import { fmt } from '../engine/format';

  let v = $derived.by(() => {
    ui.t;
    ui.gen;
    const g = getGame();
    const e = activeEvent(g);
    if (!e) return null;
    return {
      ...e,
      unit: g.unit(e.kind.unit).plural,
      reward: fmt(e.reward),
      secs: Math.ceil(e.remainingMs / 1000),
      fraction: e.remainingMs / 45_000,
    };
  });
</script>

{#if v}
  <section class="event" aria-live="assertive" aria-label="Opportunity">
    <h3>{v.kind.name}</h3>
    <p>{v.kind.text}</p>
    <div class="row">
      <button class="btn primary" onclick={claim}>{v.kind.action}</button>
      <span class="reward num">+{v.reward} {v.unit}</span>
    </div>
    <div class="timer" style:--f={v.fraction} role="timer" aria-label="{v.secs} seconds left"></div>
  </section>
{/if}

<style>
  .event {
    position: relative;
    padding: 0.9rem 1rem 1.1rem;
    border-radius: var(--plate);
    border: 1px solid var(--bone-dim);
    background:
      radial-gradient(320px 160px at 100% 0%, rgba(224, 74, 114, 0.38), transparent 70%),
      linear-gradient(160deg, var(--chitin-raised), var(--flesh));
    box-shadow:
      var(--carapace-edge),
      0 0 30px -12px var(--sinew-bright);
    overflow: clip;
    animation: rise 400ms cubic-bezier(0.2, 1.2, 0.4, 1);
  }
  h3 {
    font-size: var(--step-1);
  }
  p {
    color: var(--bone-dim);
    font-size: var(--step--1);
    margin: 0.3rem 0 0.75rem;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }
  .reward {
    font-weight: 700;
  }
  .timer {
    position: absolute;
    left: 0;
    bottom: 0;
    height: 3px;
    width: calc(var(--f) * 100%);
    background: var(--sinew-bright);
    box-shadow: 0 0 8px var(--sinew-bright);
    transition: width 100ms linear;
  }
  @keyframes rise {
    from {
      transform: translateY(8px);
      opacity: 0;
    }
  }
</style>
