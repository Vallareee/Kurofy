// home.js — handles navigation to artist page with URL params

const artistCards = document.querySelectorAll(".artist-card");

artistCards.forEach(card => {
  card.addEventListener("click", () => {
    const artistKey = card.dataset.artist;

    if (!artistKey) return;

    // Optional: click cursor feedback
    document.body.style.cursor =
      "url('assets/cursors/click.png') 24 24, auto";

    // Navigate WITH artist info in URL
    setTimeout(() => {
      window.location.href = `artist.html?artist=${artistKey}`;
    }, 200);
  });
});
