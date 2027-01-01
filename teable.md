# Teable integration status
Disabled, including when provider environment variables are present. The original
dashboard lacked authenticated identity or task ownership authorization. The
local review mode never reads or writes Teable. Do not re-enable provider calls
until server-side identity, membership/owner scoping, field validation, limits,
audit and provider failure handling are tested. Store future provider credentials
in server-only runtime environment variables, never in code or client bundles.
A previously committed development credential must be revoked/rotated with the
provider; this source cleanup does not erase repository history or revoke it.
