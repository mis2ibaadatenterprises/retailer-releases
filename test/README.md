# Test build

Staging copy of the party app, used to try changes before they reach
retailers. It points at the same live API, so the data is real.

Deliberately has no service worker, so a reload always gets the
newest build rather than a cached one.

The files retailers get are in the repository root, and this folder
never touches them.
