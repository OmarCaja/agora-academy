/** "/" focuses the home-page search box, whose form opens the search dialog (search-dialog.js). */
document.addEventListener("keydown", (e) => {
    const input = document.getElementById("finder-input");
    if (!input || e.key !== "/") return;
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    e.preventDefault();
    input.focus();
});
