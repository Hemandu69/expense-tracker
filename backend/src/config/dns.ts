import dns from 'node:dns'

/**
 * Configures DNS resolution for Node.js.
 * 
 * On some local environments (e.g., Windows without a local DNS proxy),
 * Node default DNS resolver returns only ['127.0.0.1'], causing querySrv to fail
 * with ECONNREFUSED when resolving MongoDB Atlas mongodb+srv:// URIs.
 * 
 * Strategy:
 * 1. If custom DNS_SERVERS env var is provided, use it.
 * 2. If system resolver is only loopback (127.0.0.1) and would fail on SRV queries,
 *    safely fallback to standard public DNS resolvers (8.8.8.8, 1.1.1.1).
 * 3. In standard Linux/cloud production environments (e.g., Render, Docker, AWS),
 *    the valid platform DNS servers are preserved untouched.
 */
export function configureDns(): void {
  try {
    const customDns = process.env.DNS_SERVERS?.split(',').map((s) => s.trim()).filter(Boolean)

    if (customDns && customDns.length > 0) {
      dns.setServers(customDns)
      return
    }

    const currentServers = dns.getServers()
    const isOnlyLoopback = currentServers.length === 1 && (currentServers[0] === '127.0.0.1' || currentServers[0] === '::1')

    if (isOnlyLoopback) {
      dns.setServers(['8.8.8.8', '1.1.1.1'])
    }
  } catch (error) {
    console.warn('[DNS Config] Could not configure custom DNS servers, using system defaults.', error)
  }
}