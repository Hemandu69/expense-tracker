import { describe, it, expect, afterEach } from 'vitest'
import dns from 'node:dns'
import { configureDns } from '../src/config/dns.js'

describe('configureDns', () => {
  const originalEnv = process.env.DNS_SERVERS
  const originalServers = dns.getServers()

  afterEach(() => {
    if (originalEnv !== undefined) {
      process.env.DNS_SERVERS = originalEnv
    } else {
      delete process.env.DNS_SERVERS
    }
    dns.setServers(originalServers)
  })

  it('should set custom DNS servers when DNS_SERVERS env is provided', () => {
    process.env.DNS_SERVERS = '1.1.1.1,8.8.4.4'
    configureDns()
    const servers = dns.getServers()
    expect(servers).toContain('1.1.1.1')
    expect(servers).toContain('8.8.4.4')
  })

  it('should fallback to 8.8.8.8 and 1.1.1.1 if current servers are only loopback', () => {
    delete process.env.DNS_SERVERS
    dns.setServers(['127.0.0.1'])
    configureDns()
    const servers = dns.getServers()
    expect(servers).toContain('8.8.8.8')
    expect(servers).toContain('1.1.1.1')
  })

  it('should preserve existing platform servers if not only loopback', () => {
    delete process.env.DNS_SERVERS
    dns.setServers(['10.0.0.1', '10.0.0.2'])
    configureDns()
    const servers = dns.getServers()
    expect(servers).toEqual(['10.0.0.1', '10.0.0.2'])
  })
})