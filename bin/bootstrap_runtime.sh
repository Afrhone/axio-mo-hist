#!/usr/bin/env bash
set -euo pipefail
base=/srv/axiomohist
install -d -m 0750 $base/{data,logs,promotions,profiles,graph,ceph}
getent group provapi >/dev/null || groupadd --system provapi
getent group promote >/dev/null || groupadd --system promote
id -u provapi >/dev/null 2>&1 || useradd --system --gid provapi --home-dir $base --shell /usr/sbin/nologin provapi
id -u promote >/dev/null 2>&1 || useradd --system --gid promote --home-dir $base --shell /usr/sbin/nologin promote
chown -R provapi:provapi $base/logs $base/profiles
chown -R promote:promote $base/promotions $base/graph
setfacl -m g:provapi:rwx $base/logs $base/profiles
setfacl -m g:promote:rwx $base/promotions $base/graph
setfacl -m u:provapi:r-x $base/graph
setfacl -m u:promote:r-x $base/logs
printf 'runtime initialized at %s
' "$base"
