<script lang="ts">
  import { getView } from "../../lib/stores/view.svelte";
  const view = getView();
  let nameFeedback = $state("");
  let passwordFeedback = $state("");

  function rename(event: SubmitEvent) {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    nameFeedback = view.update((store) =>
      store.rename(String(data.get("name"))),
    )
      ? "Display name updated."
      : "Enter a display name.";
  }

  function changePassword(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const changed = view.update((store) =>
      store.changePassword(
        String(data.get("current")),
        String(data.get("next")),
        String(data.get("confirmation")),
      ),
    );
    passwordFeedback = changed
      ? "Demo password changed."
      : "Check the current password and enter matching, non-blank new passwords.";
    if (changed) form.reset();
  }
</script>

<h1>Profile</h1>
<section class="card">
  <form onsubmit={rename}>
    <p>
      <label>Display name <input name="name" value={view.name ?? ""} /></label>
    </p>
    <button>Save display name</button>
    <p role="status">{nameFeedback}</p>
  </form>
</section>
<section class="card">
  <h2>Change Demo Password</h2>
  <form onsubmit={changePassword}>
    <p>
      <label
        >Current password <input
          type="password"
          name="current"
          autocomplete="current-password"
        /></label
      >
    </p>
    <p>
      <label
        >New password <input
          type="password"
          name="next"
          autocomplete="new-password"
        /></label
      >
    </p>
    <p>
      <label
        >Confirm new password <input
          type="password"
          name="confirmation"
          autocomplete="new-password"
        /></label
      >
    </p>
    <button>Change Demo Password</button>
    <p role="status">{passwordFeedback}</p>
  </form>
</section>
