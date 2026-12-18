<script lang="ts">
  import { onMount } from 'svelte';
  import { buyAllUpgrades, getGame, setWorldView, start, ui } from './lib/store.svelte';
  import { setNumberStyle, fmtDuration, type NumberStyle } from './lib/engine/format';
  import { MILESTONE_ENERGY, RECLAMATION, activeEvent, consumedAt, currentFleet, currentWorld, describeModifier, milestonesPassed, worldName, worldProgress, worldStage } from './lib/mechanics';
  import Planet from './lib/components/Planet.svelte';
  import ResourceBar from './lib/components/ResourceBar.svelte';
  import TabNav from './lib/components/TabNav.svelte';
  import UnitList from './lib/components/UnitList.svelte';
  import UnitDetail from './lib/components/UnitDetail.svelte';
  import HiveLog from './lib/components/HiveLog.svelte';
  import Achievements from './lib/components/Achievements.svelte';
  import Options from './lib/components/Options.svelte';
  import Toasts from './lib/components/Toasts.svelte';
  import Modal from './lib/components/Modal.svelte';
  import Codex from './lib/components/Codex.svelte';
  import PreyEvent from './lib/components/PreyEvent.svelte';

  onMount(() => {
    setNumberStyle((localStorage.getItem('tyraswarm-numbers') as NumberStyle) ?? 'short');
    start();
  });

  const log10 = (n: { plus(x: number): { log(): { toNumber(): number } } }) => n.plus(1).log().toNumber();

  let world = $derived.by(() => {
    ui.t;
    ui.gen;
    const g = getGame();
    const progress = worldProgress(g);
    const army = ['swarmling', 'stinger', 'spider', 'mosquito', 'locust', 'roach', 'giantspider', 'centipede', 'wasp', 'devourer', 'goon']
      .map((n) => g.unit(n).count())
      .reduce((a, b) => a.plus(b));
    return {
      seed: g.state.date.restarted,
      progress,
      stage: worldStage(progress),
      ...worldName(g.state.date.restarted),
      swarm: log10(g.unit('drone').count()) + log10(army) * 0.8,
      towers: Math.min(9, Math.ceil(log10(g.unit('hive').count()) * 1.5)),
      ships: Math.min(7, Math.ceil(log10(g.unit('empress').count()) * 1.2)),
      synapse: g.unit('nexus').count().greaterThan(0),
      upgrades: g.availableAutobuyUpgrades().length,
      trait: currentWorld(g),
      fleet: currentFleet(g),
      milestones: milestonesPassed(g),
      devouring: g.unit('nexus').count().greaterThan(0),
      worlds: g.unit('ascension').count().toNumber(),
      beacon: activeEvent(g) !== null,
    };
  });

  // The world's Imperial name is eaten away as the world is: noise below the
  // threshold is cut out of the letters. Nothing is lost until the swarm lands,
  // and even a husk keeps enough of its name to be read.
  let erosion = $derived(world.progress < 0.02 ? 0 : Math.min(0.46, 0.25 + world.progress * 0.22));

  // Where the world-stage boundaries fall on the consumption track
  const STAGE_MARKS = [0.12, 0.35, 0.6];
</script>

<ResourceBar />

<div class="shell">
  <aside class="hive">
    <div class="world" class:map={ui.worldView === 'map'}>
      <div class="render" class:globe={ui.worldView === 'globe'} class:beacon={world.beacon}>
      <Planet
        seed={world.seed}
        progress={world.progress}
        swarm={world.swarm}
        towers={world.towers}
        ships={world.ships}
        synapse={world.synapse}
        beacon={world.beacon}
        reducedMotion={ui.reducedMotion}
        view={ui.worldView}
      />
      <div class="view-toggle" role="group" aria-label="World view">
        <button aria-pressed={ui.worldView === 'map'} onclick={() => setWorldView('map')}>Flat map</button>
        <button aria-pressed={ui.worldView === 'globe'} onclick={() => setWorldView('globe')}>3D globe</button>
      </div>
      </div>
      <div class="caption">
        <svg class="defs" aria-hidden="true" width="0" height="0">
          <filter id="erode" x="-5%" y="-20%" width="110%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="2" seed={world.seed % 97} />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  9 0 0 0 {1 - 9 * erosion}" result="bite" />
            <feComposite in="SourceGraphic" in2="bite" operator="in" />
          </filter>
        </svg>
        <h2 class="name" style:filter={erosion ? 'url(#erode)' : null}>{world.name}</h2>
        <p class="kind">{world.kind.charAt(0).toUpperCase() + world.kind.slice(1)}, <span class="num">{Math.floor(world.progress * 100)}%</span> consumed</p>
        <div class="track" style:--p={world.progress} aria-hidden="true">
          <div class="consumed"></div>
          {#each STAGE_MARKS as m}<span class="mark" class:passed={world.progress >= m} style:--at={m}></span>{/each}
          {#if world.devouring}
            {#each RECLAMATION as r, i}<span class="mark minor" class:passed={i < world.milestones} style:--at={consumedAt(r.at)}></span>{/each}
          {/if}
        </div>
        <p class="stage"><strong>{world.stage.name}.</strong> {world.stage.text}</p>
        <dl class="mods">
          <div>
            <dt>{world.trait.trait}</dt>
            <dd>{world.trait.mods.map(describeModifier).join(', ')}</dd>
          </div>
          {#if world.fleet}
            <div>
              <dt>Hive fleet {world.fleet.name}</dt>
              <dd>{world.fleet.mods.map(describeModifier).join(', ')}</dd>
            </div>
          {/if}
          {#if world.devouring}
            <div>
              <dt>Reclamation, {world.milestones} of {RECLAMATION.length} stages</dt>
              <dd>
                {#if world.milestones}{describeModifier({ target: 'energy', val: MILESTONE_ENERGY ** world.milestones })}{:else}Spend energy to bring the next stage closer{/if}{#if world.milestones < RECLAMATION.length}{'. Next: '}{RECLAMATION[world.milestones].name.toLowerCase()} at {Math.round(consumedAt(RECLAMATION[world.milestones].at) * 100)}% consumed{/if}
              </dd>
            </div>
          {/if}
          {#if world.devouring || world.worlds > 0}<Codex />{/if}
        </dl>
      </div>
    </div>
    <PreyEvent />
    <TabNav />
    {#if world.upgrades > 0}
      <button class="btn psychic evolve-all" onclick={buyAllUpgrades}>
        Evolve all {world.upgrades} ready adaptation{world.upgrades === 1 ? '' : 's'}
      </button>
    {/if}
    <HiveLog />
  </aside>

  <main class="brood">
    <UnitList />
    <UnitDetail />
  </main>
</div>

<Toasts />

{#if ui.modal === 'achievements'}
  <Achievements />
{:else if ui.modal === 'options'}
  <Options />
{:else if ui.modal === 'welcome' && ui.welcome}
  <Modal title="The swarm kept feeding" onclose={() => (ui.modal = null)}>
    <p class="welcome">While you were away for {fmtDuration(ui.welcome.secs)}, your hive fleet consumed:</p>
    <ul class="gains">
      {#each ui.welcome.gains as g}
        <li><span class="num">{g.amount}</span> {g.label}</li>
      {/each}
    </ul>
  </Modal>
{/if}

<style>
  .shell {
    display: grid;
    grid-template-columns: minmax(280px, 340px) 1fr;
    gap: 2rem;
    padding: 1.5rem;
    max-width: 1600px;
    margin: 0 auto;
  }
  /* a column the height of the window: everything keeps its natural size and
     the Hive Mind log takes what is left, scrolling on its own. If even that
     is too tight, the whole column scrolls. */
  .hive {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    position: sticky;
    top: 5rem;
    height: calc(100vh - 6rem);
    overflow-y: auto;
  }
  .hive > :global(*) {
    flex: none;
  }
  .hive > :global(.log) {
    flex: 1 1 0;
    min-height: 7.5rem;
  }
  .world {
    display: grid;
    gap: 0.25rem;
  }
  .render {
    display: grid;
    min-width: 0;
    position: relative;
    isolation: isolate;
  }
  /* on short windows the globe gives up height so the Hive Mind log keeps room:
     about 580px of the window goes to the header, caption, tabs and log */
  .render.globe :global(.planet) {
    width: min(100%, max(11rem, 100vh - 580px));
    justify-self: center;
  }
  /* the globe hangs in the Shadow in the Warp: a synapse halo behind it */
  .render.globe :global(.planet)::before {
    content: '';
    position: absolute;
    inset: 2% 2% auto;
    aspect-ratio: 1;
    z-index: -1;
    border-radius: 50%;
    /* fades out well inside its box: the sidebar scrolls, and would clip a wider glow */
    background: radial-gradient(closest-side, rgba(185, 160, 255, 0.24), rgba(122, 99, 184, 0.1) 62%, transparent);
  }
  /* the map is seen through the eye of a bio-ship: a flesh vignette around its edge */
  .render:not(.globe)::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    aspect-ratio: 2;
    border-radius: var(--plate);
    pointer-events: none;
    box-shadow:
      inset 0 0 0 1px rgba(239, 226, 196, 0.14),
      inset 0 0 28px 6px rgba(23, 11, 29, 0.75);
  }
  .view-toggle {
    display: inline-flex;
    justify-self: start;
    gap: 2px;
    padding: 2px;
    margin: 0.4rem 0 0.75rem;
    border-radius: 10px 3px 10px 3px;
    background: rgba(16, 7, 26, 0.6);
    border: 1px solid var(--chitin);
  }
  .view-toggle button {
    font: inherit;
    font-size: var(--step--1);
    font-weight: 600;
    color: var(--bone-faint);
    background: none;
    border: 0;
    padding: 0.3rem 0.7rem;
    white-space: nowrap;
    border-radius: 8px 2px 8px 2px;
    cursor: pointer;
  }
  .view-toggle button:hover {
    color: var(--bone);
  }
  .view-toggle button[aria-pressed='true'] {
    background: var(--chitin);
    color: var(--bone);
  }
  .view-toggle button:focus-visible {
    outline: 2px solid var(--synapse);
    outline-offset: 1px;
  }
  .defs {
    position: absolute;
  }
  .name {
    font-family: var(--font-imperial);
    font-weight: 600;
    font-size: var(--step-4);
    line-height: 1;
    letter-spacing: 0.005em;
    color: var(--bone);
    text-shadow: 0 2px 0 rgba(16, 7, 26, 0.6);
  }
  .kind {
    margin-top: 0.3rem;
    color: var(--bone-dim);
    font-size: var(--step--1);
  }
  /* how much of the world is gone, with the world's stages marked along it */
  .track {
    position: relative;
    height: 6px;
    margin: 0.55rem 0 0.15rem;
    border-radius: 3px;
    background: rgba(16, 7, 26, 0.8);
    box-shadow: inset 0 0 0 1px var(--chitin);
  }
  .consumed {
    position: absolute;
    inset: 0 auto 0 0;
    width: calc(var(--p) * 100%);
    border-radius: inherit;
    background: linear-gradient(90deg, var(--sinew), var(--sinew-bright));
    box-shadow: 0 0 10px -1px rgba(224, 74, 114, 0.7);
    transition: width 600ms ease;
  }
  .mark {
    position: absolute;
    left: calc(var(--at) * 100%);
    top: -3px;
    bottom: -3px;
    width: 2px;
    margin-left: -1px;
    border-radius: 1px;
    background: var(--chitin-edge);
  }
  .mark.minor {
    top: 1px;
    bottom: 1px;
    width: 1px;
    background: rgba(239, 226, 196, 0.3);
  }
  .mark.passed {
    background: var(--bone);
  }
  .stage {
    margin-top: 0.6rem;
    color: var(--bone-faint);
    font-size: var(--step--1);
    max-width: 36ch;
  }
  .stage strong {
    color: var(--sinew-bright);
    font-weight: 600;
  }
  .mods {
    margin: 0.75rem 0 0;
    display: grid;
    gap: 0.35rem;
    font-size: var(--step--1);
  }
  .mods dt {
    color: var(--bone);
    font-weight: 600;
  }
  .mods dd {
    margin: 0;
    color: var(--bone-faint);
  }
  .evolve-all {
    justify-self: start;
  }
  .brood {
    display: grid;
    grid-template-columns: minmax(300px, 420px) 1fr;
    gap: 2.5rem;
    align-items: start;
    min-width: 0;
  }
  .welcome {
    color: var(--bone-dim);
    margin-bottom: 0.75rem;
  }
  .gains {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 0.25rem;
    font-size: var(--step-1);
  }
  .gains span {
    font-weight: 700;
    color: var(--bone);
  }
  @media (max-width: 1250px) {
    .brood {
      grid-template-columns: minmax(0, 1fr);
      gap: 2rem;
    }
  }
  @media (max-width: 900px) {
    .shell {
      grid-template-columns: minmax(0, 1fr);
      padding: 1rem;
      gap: 1.25rem;
    }
    .hive {
      position: static;
      height: auto;
      overflow: visible;
    }
    .world {
      grid-template-columns: 140px minmax(0, 1fr);
      align-items: center;
      gap: 1rem;
    }
    .world.map {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.25rem;
    }
    .world.map .render {
      max-width: 480px;
    }
    .view-toggle button {
      padding: 0.3rem 0.5rem;
    }
    .name {
      font-size: var(--step-3);
    }
    .hive :global(.log) {
      display: none;
    }
  }
</style>
