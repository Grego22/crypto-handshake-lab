export const LEFT_ENDPOINTS = [
  {
    id: 'browser',
    name: 'Web Browser',
    shortName: 'Browser',
    icon: '🌐',
    roleTag: 'User Application (Layer 7)',
    ip: '192.168.1.42',
    ephemeralPort: '54321',
    innerSubnet: '192.168.1.42/32',
    hardwareNote: 'Desktop/Laptop CPU with AES-NI hardware acceleration',
    description: 'Chrome, Firefox, or Safari initiating an HTTPS web connection.',
    bestProtocols: ['tls13'],
    isService: false,
    isRouter: false,
    prefersChaCha: false,
  },
  {
    id: 'mobile',
    name: 'Smartphone App',
    shortName: 'Smartphone',
    icon: '📱',
    roleTag: 'Mobile Client (Cellular / Wi-Fi)',
    ip: '100.64.12.8',
    ephemeralPort: '49102',
    innerSubnet: '10.66.66.2/32',
    hardwareNote: 'ARM mobile chip — loves battery-friendly ChaCha20 or ARMv8 AES',
    description: 'iOS or Android device roaming between Wi-Fi and 5G networks.',
    bestProtocols: ['tls13', 'wireguard', 'ipsec'],
    isService: false,
    isRouter: false,
    prefersChaCha: true,
  },
  {
    id: 'laptop',
    name: 'Remote Laptop',
    shortName: 'Remote Laptop',
    icon: '💻',
    roleTag: 'Road-Warrior OS Client',
    ip: '203.0.113.55',
    ephemeralPort: '51820',
    innerSubnet: '10.8.0.14/32',
    hardwareNote: 'Full OS network stack with AES-NI hardware crypto',
    description: 'Employee or student laptop on untrusted coffee-shop Wi-Fi.',
    bestProtocols: ['ipsec', 'wireguard', 'tls13'],
    isService: false,
    isRouter: false,
    prefersChaCha: false,
  },
  {
    id: 'branch_router',
    name: 'Branch Office Router',
    shortName: 'Branch Router',
    icon: '📡',
    roleTag: 'Site-to-Site Edge Gateway (L3)',
    ip: '192.0.2.10',
    ephemeralPort: '500',
    innerSubnet: '10.1.0.0/24',
    hardwareNote: 'Dedicated IPsec / WireGuard routing appliance',
    description: 'Connects an entire remote office subnet (10.1.0.0/24) over the internet.',
    bestProtocols: ['ipsec', 'wireguard'],
    isService: false,
    isRouter: true,
    prefersChaCha: false,
  },
  {
    id: 'microservice_a',
    name: 'Microservice A (Payments)',
    shortName: 'Payments Svc',
    icon: '⚙️',
    roleTag: 'Internal Cloud Workload',
    ip: '10.20.1.14',
    ephemeralPort: '38810',
    innerSubnet: '10.20.1.14/32',
    hardwareNote: 'Data-center server with AES-NI & zero-trust service mesh',
    description: 'Backend container authenticating to another internal service (often mTLS).',
    bestProtocols: ['tls13', 'wireguard'],
    isService: true,
    isRouter: false,
    prefersChaCha: false,
  },
  {
    id: 'iot_hub',
    name: 'IoT Sensor Hub',
    shortName: 'IoT Hub',
    icon: '📟',
    roleTag: 'Constrained Edge Device',
    ip: '172.16.4.22',
    ephemeralPort: '41204',
    innerSubnet: '172.16.4.0/24',
    hardwareNote: 'Low-power CPU without AES hardware — ChaCha20-Poly1305 shines here!',
    description: 'Smart campus or industrial sensor sending telemetry to the cloud.',
    bestProtocols: ['tls13', 'wireguard'],
    isService: false,
    isRouter: false,
    prefersChaCha: true,
  },
];

export const RIGHT_ENDPOINTS = [
  {
    id: 'web_server',
    name: 'Web Server (Nginx / CDN)',
    shortName: 'Web Server',
    icon: '🖥️',
    roleTag: 'Public HTTPS Origin (Port 443)',
    ip: '93.184.216.34',
    servicePort: '443',
    innerSubnet: '93.184.216.34/32',
    hostname: 'portal.university.edu',
    description: 'Public website serving pages over HTTPS with a CA-signed X.509 cert.',
    bestProtocols: ['tls13'],
    isService: false,
    isGateway: false,
  },
  {
    id: 'api_gateway',
    name: 'Cloud API Gateway',
    shortName: 'API Gateway',
    icon: '☁️',
    roleTag: 'REST / gRPC Ingress (Port 443)',
    ip: '198.51.100.10',
    servicePort: '443',
    innerSubnet: '10.50.0.0/16',
    hostname: 'api.campuscloud.edu',
    description: 'Terminates TLS 1.3 for mobile apps, IoT hubs, and external clients.',
    bestProtocols: ['tls13'],
    isService: false,
    isGateway: false,
  },
  {
    id: 'corp_vpn',
    name: 'Corporate VPN Gateway',
    shortName: 'Corp VPN GW',
    icon: '🛡️',
    roleTag: 'Enterprise L3 VPN Concentrator',
    ip: '198.51.100.1',
    servicePort: '500/4500',
    innerSubnet: '10.0.0.0/16',
    hostname: 'vpn.university.edu',
    description: 'Terminates IPsec IKEv2 or WireGuard tunnels into the private campus LAN.',
    bestProtocols: ['ipsec', 'wireguard'],
    isService: false,
    isGateway: true,
  },
  {
    id: 'hq_firewall',
    name: 'HQ Data Center Firewall',
    shortName: 'HQ Firewall',
    icon: '🏢',
    roleTag: 'Perimeter Security Appliance',
    ip: '198.51.100.2',
    servicePort: '500/4500',
    innerSubnet: '10.2.0.0/24',
    hostname: 'fw-hq.corp.internal',
    description: 'Bridges branch office subnets to headquarters over encrypted Layer-3 tunnels.',
    bestProtocols: ['ipsec', 'wireguard'],
    isService: false,
    isGateway: true,
  },
  {
    id: 'microservice_b',
    name: 'Microservice B (Ledger)',
    shortName: 'Ledger Svc',
    icon: '🗄️',
    roleTag: 'Zero-Trust Internal Service (mTLS)',
    ip: '10.20.4.9',
    servicePort: '8443',
    innerSubnet: '10.20.4.9/32',
    hostname: 'ledger.svc.cluster.local',
    description: 'Requires mutual authentication (mTLS) or mesh encryption from callers.',
    bestProtocols: ['tls13', 'wireguard'],
    isService: true,
    isGateway: false,
  },
  {
    id: 'home_wg',
    name: 'Home VPN Server',
    shortName: 'Home Server',
    icon: '🏠',
    roleTag: 'Personal WireGuard / L3 Node',
    ip: '198.51.100.88',
    servicePort: '51820',
    innerSubnet: '10.66.66.0/24',
    hostname: 'home-vpn.duckdns.org',
    description: 'Lightweight Linux / Raspberry Pi server providing private home LAN access.',
    bestProtocols: ['wireguard', 'ipsec'],
    isService: false,
    isGateway: true,
  },
];

export const CLASSROOM_PRESETS = [
  {
    id: 'https_web',
    label: 'HTTPS Website',
    badge: 'L4/7 · PQ Hybrid',
    protocolId: 'tls13',
    leftId: 'browser',
    rightId: 'web_server',
    kexId: 'x25519_mlkem768',
    cipherId: 'aes256',
  },
  {
    id: 'coffee_vpn',
    label: 'Coffee-Shop VPN',
    badge: 'L3 · IPsec',
    protocolId: 'ipsec',
    leftId: 'laptop',
    rightId: 'corp_vpn',
    kexId: 'ecp256_mlkem768',
    cipherId: 'aes256gcm',
  },
  {
    id: 'site_to_site',
    label: 'Branch ↔ HQ Tunnel',
    badge: 'L3 · Site-to-Site',
    protocolId: 'ipsec',
    leftId: 'branch_router',
    rightId: 'hq_firewall',
    kexId: 'group19',
    cipherId: 'aes256gcm',
  },
  {
    id: 'home_wireguard',
    label: 'Phone ↔ Home VPN',
    badge: 'L3 · WireGuard',
    protocolId: 'wireguard',
    leftId: 'mobile',
    rightId: 'home_wg',
    kexId: 'x25519_psk',
    cipherId: 'chacha20',
  },
  {
    id: 'zero_trust_mtls',
    label: 'Zero-Trust mTLS',
    badge: 'L4/7 · Mutual Auth',
    protocolId: 'tls13',
    leftId: 'microservice_a',
    rightId: 'microservice_b',
    kexId: 'x25519_mlkem768',
    cipherId: 'aes256',
  },
  {
    id: 'iot_telemetry',
    label: 'IoT → Cloud API',
    badge: 'L4/7 · ChaCha20',
    protocolId: 'tls13',
    leftId: 'iot_hub',
    rightId: 'api_gateway',
    kexId: 'x25519',
    cipherId: 'chacha20',
  },
];

export function getEndpointPairingNotes(left, right, protocolId, cipher) {
  const notes = [];
  const isMtls = protocolId === 'tls13' && (left.isService || right.isService);

  if (isMtls) {
    notes.push({
      tone: 'info',
      title: 'Mutual TLS (mTLS) Activated',
      text: `Because an internal microservice is involved, both ${left.shortName} and ${right.shortName} present X.509 certificates so neither trusts the other solely by IP address.`,
    });
  }

  if ((protocolId === 'ipsec' || protocolId === 'wireguard') && left.id === 'browser') {
    notes.push({
      tone: 'teach',
      title: 'Great OSI Teaching Moment!',
      text: `A Web Browser does not speak ${protocolId === 'ipsec' ? 'IPsec' : 'WireGuard'} directly — the operating system kernel creates this Layer-3 tunnel underneath the browser, so all browser tabs get protected transparently.`,
    });
  }

  if (protocolId === 'tls13' && left.isRouter && right.isGateway) {
    notes.push({
      tone: 'teach',
      title: 'Router-to-Firewall over TLS?',
      text: 'Two network routers normally connect with Layer-3 IPsec or WireGuard to route entire subnets. Over TLS 1.3, this would represent an encrypted management API (like NETCONF/RESTCONF) or an SSL-VPN tunnel.',
    });
  }

  if ((protocolId === 'ipsec' || protocolId === 'wireguard') && !right.isGateway && right.id === 'web_server') {
    notes.push({
      tone: 'teach',
      title: 'Public Web Server vs. VPN Gateway',
      text: `Public websites normally terminate TLS 1.3 on port 443 rather than exposing a Layer-3 ${protocolId === 'ipsec' ? 'IPsec' : 'WireGuard'} VPN directly to visitors. This setup would be used by sysadmins tunneling privately into the server!`,
    });
  }

  if (left.prefersChaCha && cipher.short === 'ChaCha20-Poly1305') {
    notes.push({
      tone: 'good',
      title: 'Hardware-Friendly Cipher Match',
      text: `${left.shortName} benefits from ChaCha20-Poly1305 because it runs super fast in software without needing dedicated AES silicon.`,
    });
  } else if (left.prefersChaCha && cipher.short.startsWith('AES')) {
    notes.push({
      tone: 'info',
      title: 'Classroom Tip: AES vs. ChaCha20 on Edge Devices',
      text: `${left.hardwareNote}. Try switching the Symmetric Cipher to ChaCha20-Poly1305 to discuss why mobile/IoT devices often prefer it over AES!`,
    });
  }

  if (notes.length === 0) {
    notes.push({
      tone: 'good',
      title: 'Realistic Production Topology',
      text: `${left.name} ↔ ${right.name} is a textbook real-world deployment for ${
        protocolId === 'tls13' ? 'TLS 1.3 (Layer 4/7)' : protocolId === 'ipsec' ? 'IPsec IKEv2 + ESP (Layer 3)' : 'WireGuard (Layer 3)'
      }.`,
    });
  }

  return { notes, isMtls };
}
