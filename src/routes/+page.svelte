<script lang="ts">
  import { demoPassword } from "../lib/stores/demo";
  import { getView } from "../lib/stores/view.svelte";
  const view = getView();
  let error = $state(false);

  function signIn(event: SubmitEvent) {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    error = !view.signIn(
      String(data.get("name")),
      String(data.get("password")),
    );
  }
</script>

<section class="card entry">
  <h1>Art Conservator</h1>
  {#if view.expired}<p role="status">
      Your session expired. Please sign in again.
    </p>{/if}
  <h2>Demo sign-in</h2>
  <form onsubmit={signIn} autocomplete="off">
    <p><label>Sign-in name <input name="name" /></label></p>
    <p>
      <label
        >Password <input
          name="password"
          type="password"
          aria-describedby="demo-password"
        /></label
      >
    </p>
    <p id="demo-password">Demo password: <code>{demoPassword}</code></p>
    <button>Sign in</button>
    {#if error}<p role="alert">
        Enter a sign-in name and the displayed demo password.
      </p>{/if}
  </form>
</section>
