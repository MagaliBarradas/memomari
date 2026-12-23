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

# MemoMari development rules

- Work on `feature/memomari-v2`; never rewrite published history or push without explicit approval.
- The application language is Brazilian Portuguese (`pt-BR`).
- Preserve existing accounts, data, routes and production behavior.
- Never run destructive migrations or connect to/modify production during local development.
- Keep emotional and financial data private by default; sharing must always be explicit and revocable.
- Do not expose `service_role` or other private credentials to browser code.
- Treat background notifications as incomplete until validated on physical iPhone and Android devices.
- Every functional change must include proportionate tests and updates to `docs/CHANGELOG.md` and `docs/ROADMAP.md`.
- Use semantic design tokens, 44px minimum touch targets, keyboard focus, WCAG AA contrast and reduced-motion support.
- Do not replace real integrations with mock behavior or describe unverified behavior as working.
