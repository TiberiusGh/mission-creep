# Security

If you find a security problem in Mission Creep, please report it privately by email, not in a public issue:

**tiberius.gherac@gmail.com**

Say what you found, how to reproduce it and what someone could do with it.

## What's covered

- The site: the editor and the invite pages.
- The invite API (`/api/*`, the Worker in `worker/`) and how invites are stored.

Not covered: load or denial-of-service testing, and the services the site relies on (Cloudflare, OpenFreeMap, komoot's Photon). Please report problems in those to them.

## What to expect

This is a one-person project with no bug bounty. I aim to reply within a week, fix confirmed problems as soon as I can, and credit you in the fix if you'd like.
