<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep local progress in `src/progress`, using versioned, validated localStorage only after hydration; no accounts or server persistence, as explicitly required.
- The root provides progress across routes; `/progreso` and `/explorar` are independent sections, while the original game provider remains scoped to the home route to preserve its phase flow.
- Exploration derives relationships from canonical card IDs and existing historical datasets, never infers historical links from matching text or sources.
