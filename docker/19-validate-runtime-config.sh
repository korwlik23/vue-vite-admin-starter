#!/bin/sh
set -eu

valid_url() {
    [ "${#1}" -le 2048 ] && printf '%s' "$1" |
        grep -Eq '^(https://[A-Za-z0-9.-]+(:[0-9]{1,5})?|http://(localhost|127\.0\.0\.1)(:[0-9]{1,5})?)(/[-A-Za-z0-9._~%!$&()*+,;=:@/]*)?$'
}

if ! valid_url "${PUBLIC_API_BASE_URL:-}"; then
    echo "PUBLIC_API_BASE_URL is invalid" >&2
    exit 1
fi
# Optional: without it, Admin does not offer previews.
if [ -n "${PUBLIC_SITE_URL:-}" ] && ! valid_url "$PUBLIC_SITE_URL"; then
    echo "PUBLIC_SITE_URL is invalid" >&2
    exit 1
fi

mkdir -p /tmp/runtime-config
