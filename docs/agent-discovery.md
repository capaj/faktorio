# Faktorio DNS-AID

Publish these ServiceMode SVCB records in the Cloudflare zone for `faktorio.cz`. The index points to the AI catalog, and the MCP record points to the card for the HTTP endpoint.

```dns
_index._agents.faktorio.cz. 3600 IN SVCB 1 faktorio.cz. alpn="h2,h3" port=443 key65400="https://faktorio.cz/.well-known/ai-catalog.json"
_mcp._agents.faktorio.cz.   3600 IN SVCB 1 faktorio.cz. alpn="h2,h3" port=443 key65400="https://faktorio.cz/mcp/server-card" key65402="mcp"
```

The DNS-AID reference implementation uses private-use keys `key65400` for the descriptor URL and `key65402` for the agent protocol. [DNS-AID draft](https://datatracker.ietf.org/doc/draft-mozleywilliams-dnsop-dnsaid/), [reference implementation key assignments](https://github.com/dns-aid/dns-aid-core/security#experimental-private-use-svcparamkeys)

Enable DNSSEC in Cloudflare. CZ.NIC can establish the parent delegation automatically from the authoritative CDNSKEY after a stable observation period of eight to ten days. The registrar can also configure the keyset manually using the key Cloudflare provides. [Cloudflare DNSSEC](https://developers.cloudflare.com/dns/dnssec/), [CZ.NIC automated keyset management](https://www.nic.cz/en/domains/for-holders/about-dnssec/automated-keyset-management/)

Verify the parent DS record and look for the `ad` flag on both SVCB answers from a validating resolver.

```sh
dig @1.1.1.1 +dnssec faktorio.cz DS
dig @1.1.1.1 +dnssec _index._agents.faktorio.cz SVCB
dig @1.1.1.1 +dnssec _mcp._agents.faktorio.cz SVCB
```
