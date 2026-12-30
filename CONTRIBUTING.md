# Contributing

Thanks for helping small businesses answer faster.

## Ground rules

- Keep it zero dependency. Plain ES modules, Node 18 and browsers.
- Every behaviour change needs a test in `test/`. Run `npm test` before opening a pull request.
- No message sending code. This library prepares decisions, timing and wording. Sending and consent stay with the app using it.
- Templates must be polite, short, and contain one clear next step. No pressure tactics, no fake urgency.
- Holiday data needs a source link in the pull request.

## Easy first pull requests

- Add templates in your language. Copy the English keys in `TEMPLATES` and translate the values.
- Add urgency words for your language to the scoring list, with a test.
- Add a worked example for a trade you know: dentists, salons, plumbers, tutors.
- Improve the README with a setup you actually used.

## Pull request checklist

- [ ] Tests pass with `npm test`
- [ ] New behaviour has a test
- [ ] README updated if the API changed
- [ ] No new dependencies
