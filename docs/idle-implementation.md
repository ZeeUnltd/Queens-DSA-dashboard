# Ten-minute idle sign-out

## Summary

Warn after **9 minutes** without activity and sign out at **10 minutes total**. Share activity and sign-out across dashboard tabs for the same user in the same browser.

Use a persisted deadline based on `Date.now()`, rather than counting timer ticks. Background timers can be throttled; on resume, recalculate the remaining time. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)

## Implementation

- Add a centralized idle-session controller integrated with `AuthProvider`.
- Keep authentication tokens in existing `sessionStorage`. Store only user-scoped idle metadata in `localStorage`: session generation, last activity time, and revocation state. Synchronize tabs through storage events.
- Successful login initializes or joins an active idle-session generation. Token refresh preserves it and never resets inactivity.
- Track trusted pointer, keyboard, touch, and scroll activity in visible dashboard tabs. Throttle activity writes to once per second. Background requests, token refresh, window focus, and visibility changes do not count as activity.
- Before accepting activity, check expiry. Activity after the deadline must not revive the session.
- Check the deadline at startup, on scheduled checks, focus, visibility changes, page restoration, and before authenticated requests or token refresh.
- Returning at 9 minutes 30 seconds displays 30 seconds remaining. Returning after 10 minutes signs out immediately.
- Preserve the detail API’s currently paused state and other dashboard behavior.

## Warning and sign-out

- Display a global, accessible modal above existing customer dialogs: **“Your session is about to expire”**, an `mm:ss` countdown, **Stay signed in**, and **Sign out**.
- Once the warning starts, only **Stay signed in** resets the deadline. Mouse movement, Escape, and backdrop clicks cannot dismiss or extend it.
- Continuing in any tab resets the shared deadline and closes warnings elsewhere.
- Centralize manual and idle sign-out: revoke the shared session generation, clear local authentication and cached customer data, and redirect to `/login`.
- Ignore late API/refresh responses from revoked or replaced sessions so they cannot restore authentication or repopulate cached data.
- Use the existing design tokens and dependencies. Focus the warning appropriately and avoid announcing every countdown tick.

## Validation

- Test the 9-minute warning and exact 10-minute expiry with an injected clock.
- Cover normal activity, explicit continuation, background inactivity, sleep/resume, reload, restored tabs, and resuming after expiry.
- Verify cross-tab continuation/sign-out, different-user isolation, stale storage events, and refresh responses arriving after logout.
- Confirm expired sessions cannot send authenticated requests.
- Check keyboard behavior, stacking above existing dialogs, and mobile, tablet, and 1440px desktop layouts.
- Run build, lint, and relevant automated tests.

## Defaults and limits

- Apply to both RM and DSA users.
- Existing sessions without idle metadata require a fresh login on rollout. Missing or corrupt required metadata fails closed.
- Closing the browser may already remove its tab session. If restored, the persisted deadline still applies. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage)
- A sleeping laptop or closed browser cannot display a countdown or execute logout at that instant. The app enforces expiry immediately when execution resumes. Server-side token revocation while the browser is closed requires backend support and is outside this frontend change.
