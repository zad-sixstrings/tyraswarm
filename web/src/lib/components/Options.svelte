<script lang="ts">
  import { exportSave, getGame, importSave, resetGame, ui } from '../store.svelte';
  import { setNumberStyle, type NumberStyle } from '../engine/format';
  import Modal from './Modal.svelte';

  let exported = $state('');
  let imported = $state('');
  let message = $state('');
  let confirmReset = $state(false);
  let numbers = $state<NumberStyle>((localStorage.getItem('tyraswarm-numbers') as NumberStyle) ?? 'short');

  function doExport() {
    exported = exportSave();
    navigator.clipboard?.writeText(exported).then(
      () => (message = 'Save copied to your clipboard.'),
      () => (message = 'Copy the save text below.'),
    );
  }
  function doImport() {
    try {
      importSave(imported);
      imported = '';
      message = 'Save imported.';
    } catch {
      message = "That text isn't a TyraSwarm save. Paste the whole exported text and try again.";
    }
  }
  function setNumbers(s: NumberStyle) {
    numbers = s;
    setNumberStyle(s);
    localStorage.setItem('tyraswarm-numbers', s);
    ui.t++;
  }
  function started() {
    return new Date(getGame().state.date.started).toLocaleDateString();
  }
</script>

<Modal title="Options" onclose={() => (ui.modal = null)}>
  <div class="sections">
    <section>
      <h3>Numbers</h3>
      <div class="row" role="group" aria-label="Number format">
        <button class="btn" class:quiet={numbers !== 'short'} onclick={() => setNumbers('short')}>1.23Qa</button>
        <button class="btn" class:quiet={numbers !== 'scientific'} onclick={() => setNumbers('scientific')}>1.23e15</button>
      </div>
    </section>

    <section>
      <h3>Your save</h3>
      <p>
        Your progress saves in this browser automatically. To move it to another computer, export it here and import it
        there.
      </p>
      <div class="row">
        <button class="btn" onclick={doExport}>Export save</button>
      </div>
      {#if exported}
        <textarea readonly rows="3" onfocus={(e) => e.currentTarget.select()}>{exported}</textarea>
      {/if}
      <label for="import">Paste a save to import it</label>
      <textarea id="import" rows="3" bind:value={imported}></textarea>
      <div class="row">
        <button class="btn" disabled={!imported.trim()} onclick={doImport}>Import save</button>
      </div>
      {#if message}<p class="message" role="status">{message}</p>{/if}
    </section>

    <section>
      <h3>Start over</h3>
      <p>This swarm first made planetfall on {started()}. Starting over erases everything, achievements included.</p>
      {#if confirmReset}
        <div class="row">
          <button class="btn danger" onclick={() => { resetGame(); confirmReset = false; ui.modal = null; }}>Erase everything</button>
          <button class="btn quiet" onclick={() => (confirmReset = false)}>Keep my swarm</button>
        </div>
      {:else}
        <button class="btn" onclick={() => (confirmReset = true)}>Start over</button>
      {/if}
    </section>

    <section class="credits">
      <h3>About</h3>
      <p>
        TyraSwarm is a fan-made reimagining of <a href="https://www.swarmsim.com" target="_blank" rel="noreferrer">Swarm Simulator</a>
        by Evan Rosson, whose game mechanics it builds on under the GPLv3. It is unofficial and not affiliated with or endorsed by
        Games Workshop. Warhammer 40,000, Tyranids and the names of their creatures are trademarks of Games Workshop Ltd.
      </p>
    </section>
  </div>
</Modal>

<style>
  .sections {
    display: grid;
    gap: 1.5rem;
  }
  h3 {
    font-size: var(--step-1);
    margin-bottom: 0.5rem;
  }
  p,
  label {
    color: var(--bone-dim);
    max-width: 62ch;
    display: block;
    margin-bottom: 0.5rem;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.5rem;
  }
  textarea {
    width: 100%;
    font: inherit;
    font-size: var(--step--1);
    color: var(--bone);
    background: var(--void-deep);
    border: 1px solid var(--chitin-edge);
    border-radius: var(--plate-sm);
    padding: 0.5rem;
    margin-bottom: 0.5rem;
    word-break: break-all;
  }
  .message {
    color: var(--bone);
  }
  .danger {
    border-color: var(--sinew-bright);
    background: var(--sinew);
  }
  .credits p {
    font-size: var(--step--1);
  }
  a {
    color: var(--synapse);
  }
</style>
