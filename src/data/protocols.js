export function randHex(bytes) {
  const chars = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < bytes * 2; i++) {
    out += chars[Math.floor(Math.random() * 16)];
  }
  return out;
}

export function generateEphemeralKeys() {
  return {
    cRand: randHex(8) + '…',
    sRand: randHex(8) + '…',
    cPub: '0x' + randHex(6) + '…',
    sPub: '0x' + randHex(6) + '…',
    pqEk: '0x' + randHex(6) + '… (1184 B)',
    pqCt: '0x' + randHex(6) + '… (1088 B)',
    ssClassic: randHex(8) + '…',
    ssPq: randHex(8) + '…',
    hsSecret: randHex(8) + '…',
    cHsKey: randHex(8) + '…',
    sHsKey: randHex(8) + '…',
    cAppKey: randHex(8) + '…',
    sAppKey: randHex(8) + '…',
    spiI: '0x' + randHex(4),
    spiR: '0x' + randHex(4),
    espSpi: '0x' + randHex(4),
    psk: randHex(8) + '…',
    tag: randHex(6) + '…',
  };
}

export const PROTOCOLS = {
  tls13: {
    id: 'tls13',
    name: 'TLS 1.3',
    subtitle: 'HTTPS & APIs',
    layerBadge: 'Layer 4 / 7 — Transport & App',
    kdfLabel: 'HKDF-Extract / Expand',
    rfcRef: 'RFC 8446 + draft-ietf-tls-ecdhe-mlkem',
    kexOptions: [
      {
        id: 'x25519_mlkem768',
        label: 'X25519 + ML-KEM-768 (Hybrid PQ)',
        hybrid: true,
        pq: true,
        shareBytes: '32 B + 1184 B',
        respBytes: '32 B + 1088 B',
        classicalName: 'X25519',
        pqName: 'ML-KEM-768',
      },
      {
        id: 'x25519',
        label: 'X25519 (Classical ECDHE)',
        hybrid: false,
        pq: false,
        shareBytes: '32 B',
        respBytes: '32 B',
        classicalName: 'X25519',
      },
      {
        id: 'p256',
        label: 'SecP256r1 (NIST P-256 ECDHE)',
        hybrid: false,
        pq: false,
        shareBytes: '65 B',
        respBytes: '65 B',
        classicalName: 'P-256',
      },
    ],
    cipherOptions: [
      { id: 'aes256', label: 'TLS_AES_256_GCM_SHA384 (256-bit)', short: 'AES-256-GCM', bits: 256, hash: 'SHA-384' },
      { id: 'aes128', label: 'TLS_AES_128_GCM_SHA256 (128-bit)', short: 'AES-128-GCM', bits: 128, hash: 'SHA-256' },
      { id: 'chacha20', label: 'TLS_CHACHA20_POLY1305_SHA256 (256-bit)', short: 'ChaCha20-Poly1305', bits: 256, hash: 'SHA-256' },
    ],
    buildSteps(left, right, kex, cipher, keys, { isMtls }) {
      const kexSummary = kex.hybrid ? `${kex.classicalName} + ${kex.pqName}` : kex.classicalName;
      const destPort = right.servicePort === '500/4500' || right.servicePort === '51820' ? '443' : right.servicePort;
      return [
        {
          short: '1. ClientHello',
          title: 'ClientHello + Ephemeral Key Share',
          direction: 'right',
          dirLabel: `${left.shortName}  ──▶  ${right.shortName} (TCP:${destPort})`,
          encrypted: false,
          cryptoTag: 'Plaintext Handshake',
          approxSize: kex.hybrid ? '~1,520 bytes' : '~340 bytes',
          leftStatus: `Generated fresh ${kexSummary} key pair`,
          rightStatus: `Listening on TCP:${destPort} for TLS connection`,
          plainEnglish: `${left.name} introduces itself to ${right.name} in the open. To save time, it doesn't wait to be asked — it immediately sends its list of supported symmetric ciphers and its public "paint-mix" key share(s) so both sides can create a shared secret in just one round trip.`,
          analogy: `Like walking up to a bank teller and handing them your half of a secret puzzle plus a menu of locks you know how to use, all in your very first sentence.`,
          technicalDesc: `TLS 1.3 eliminates the extra negotiation round trip of TLS 1.2 by optimistically attaching a key_share extension (${kexSummary}, ${kex.shareBytes}) directly inside ClientHello alongside ClientRandom (32 B), SNI (${right.hostname}), and AEAD cipher suites.`,
          conceptIds: ['asymmetric', 'keyExchange', ...(kex.hybrid ? ['hybridPq'] : []), 'pfs'],
          encapNote: 'Outer IP, TCP, and ClientHello are visible in plaintext on the wire',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: `IP (${left.ip} → ${right.ip})`, type: 'plain' },
            { label: `TCP (:${left.ephemeralPort} → :${destPort})`, type: 'plain' },
            { label: 'TLS Record (Plaintext ClientHello)', type: 'warn' },
          ],
          fields: [
            { name: 'Client Random', val: keys.cRand, vis: 'plain', note: '32 random bytes ensuring every session is fresh and replay-proof', conceptId: 'pfs' },
            { name: 'SNI (Hostname)', val: right.hostname, vis: 'plain', note: 'Tells the server which website/cert to present (visible unless ECH is used)', conceptId: 'osiLayers' },
            { name: 'Offered Cipher Suite', val: cipher.label, vis: 'plain', note: 'Proposes fast symmetric AEAD ciphers for bulk data later', conceptId: 'symmetric' },
            { name: `KeyShare (${kex.classicalName})`, val: keys.cPub, vis: 'plain', note: `Client ephemeral asymmetric public key (${kex.hybrid ? '32 B' : kex.shareBytes})`, conceptId: 'keyExchange' },
            ...(kex.hybrid
              ? [{ name: `KeyShare (${kex.pqName})`, val: keys.pqEk, vis: 'plain', note: 'Post-quantum ML-KEM encapsulation key concatenated into the same KeyShare', conceptId: 'hybridPq' }]
              : []),
          ],
          kdf: [
            { stage: 'Client Ephemeral Private Key', val: 'Held in RAM (never transmitted)', active: true, locked: false },
            { stage: 'Raw Shared Secret', val: 'Waiting for ServerHello KeyShare…', active: false, locked: false },
            { stage: 'Handshake Traffic Keys', val: 'Not yet derived', active: false, locked: false },
            { stage: `App Data Keys (${cipher.short})`, val: 'Not yet derived', active: false, locked: false },
          ],
        },
        {
          short: '2. ServerHello',
          title: 'ServerHello + Key Share → Shared Secret & HKDF',
          direction: 'left',
          dirLabel: `${left.shortName}  ◀──  ${right.shortName} (TCP:${destPort})`,
          encrypted: false,
          cryptoTag: 'Shared Secret Computed!',
          approxSize: kex.hybrid ? '~1,240 bytes' : '~150 bytes',
          leftStatus: `Computes shared secret → derives ${cipher.short} Handshake Keys`,
          rightStatus: `Picked ${cipher.short}; derived Handshake Keys`,
          plainEnglish: kex.hybrid
            ? `${right.name} agrees to use ${cipher.short} and sends back TWO pieces: its classical ${kex.classicalName} public key AND a post-quantum puzzle box (${kex.pqName} ciphertext) that only ${left.shortName} can unlock. Both sides glue the two resulting secrets together and feed them into HKDF to mint symmetric Handshake Keys!`
            : `${right.name} agrees to use ${cipher.short} and sends back its ephemeral ${kex.classicalName} public key. Now both devices mathematically arrive at the exact same shared secret without ever sending it over the wire, and pass it through HKDF to mint symmetric Handshake Keys!`,
          analogy: `This is the magic moment of the paint-mixing analogy: both sides stir in their private color and suddenly hold the exact same secret key — while an eavesdropper still has nothing usable.`,
          technicalDesc: `ServerHello is the final plaintext handshake message in TLS 1.3. Both peers compute ${
            kex.hybrid ? `shared_secret = ${kex.pqName}_ss || ${kex.classicalName}_ss` : `${kex.classicalName} shared_secret`
          }, run HKDF-Extract to produce the Handshake Secret, and expand it with the transcript hash into directional client/server handshake traffic keys.`,
          conceptIds: ['keyExchange', ...(kex.hybrid ? ['hybridPq'] : []), 'hkdf', 'symmetric'],
          encapNote: 'ServerHello is the last unencrypted message in TLS 1.3',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: `IP (${right.ip} → ${left.ip})`, type: 'plain' },
            { label: `TCP (:${destPort} → :${left.ephemeralPort})`, type: 'plain' },
            { label: 'TLS Record (Plaintext ServerHello)', type: 'warn' },
          ],
          fields: [
            { name: 'Server Random', val: keys.sRand, vis: 'plain', note: '32 random bytes mixed into the handshake transcript hash', conceptId: 'pfs' },
            { name: 'Chosen Cipher', val: cipher.short, vis: 'plain', note: `Commits both sides to ${cipher.bits}-bit symmetric encryption`, conceptId: 'aead' },
            { name: `KeyShare (${kex.classicalName})`, val: keys.sPub, vis: 'plain', note: 'Server ephemeral asymmetric public key', conceptId: 'keyExchange' },
            ...(kex.hybrid
              ? [{ name: `Ciphertext (${kex.pqName})`, val: keys.pqCt, vis: 'plain', note: 'Encapsulated PQ secret; only client’s ML-KEM private key can decapsulate it', conceptId: 'hybridPq' }]
              : []),
          ],
          kdf: [
            { stage: `${kex.classicalName} Shared Secret`, val: keys.ssClassic, active: true, locked: true },
            ...(kex.hybrid ? [{ stage: `${kex.pqName} Shared Secret`, val: keys.ssPq, active: true, locked: true }] : []),
            { stage: `HKDF-Extract(${kex.hybrid ? 'PQ || Classical' : 'Classical'})`, val: `HS Secret: ${keys.hsSecret}`, active: true, locked: true },
            { stage: `Handshake Keys (${cipher.short})`, val: `S→C ${keys.sHsKey} | C→S ${keys.cHsKey}`, active: true, locked: true },
            { stage: `App Data Keys (${cipher.short})`, val: 'Derived right after Server Finished', active: false, locked: false },
          ],
        },
        {
          short: '3. Server Auth',
          title: 'EncryptedExtensions, Certificate, Verify & Finished',
          direction: 'left',
          dirLabel: `${left.shortName}  ◀──  ${right.shortName} (Encrypted Handshake)`,
          encrypted: true,
          cryptoTag: `Encrypted (${cipher.short})`,
          approxSize: '~2,600 bytes',
          leftStatus: `Verifying ${right.shortName}'s X.509 certificate & signature`,
          rightStatus: 'Proved identity with private key; sent Finished MAC',
          plainEnglish: `Having a shared secret isn't enough — ${left.shortName} needs to be sure it isn't sharing that secret with an imposter! Now speaking under encryption, ${right.name} shows its digital passport (X.509 certificate) and signs the conversation so far with its private key to prove it's genuine.`,
          analogy: `Even inside a soundproof booth (encryption), you still check the other person's government-issued passport (Certificate) and watch them sign today's receipt live (CertificateVerify).`,
          technicalDesc: `Encrypted under server_handshake_traffic_secret (${cipher.short}). Sends EncryptedExtensions (ALPN), X.509 Certificate chain (hidden from passive sniffers, unlike TLS 1.2), CertificateVerify (asymmetric signature over transcript hash), and Finished (HMAC-${cipher.hash}).`,
          conceptIds: ['certificates', 'asymmetric', 'hkdf', 'aead'],
          encapNote: 'Everything from here forward is encrypted using symmetric AEAD keys!',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: 'IP Header', type: 'plain' },
            { label: 'TCP Header', type: 'plain' },
            { label: 'TLS Rec Hdr', type: 'plain' },
            { label: `🔒 Encrypted (Cert + Signature + Finished) [${cipher.short}]`, type: 'enc' },
          ],
          fields: [
            { name: 'EncryptedExtensions', val: 'ALPN: h2 (HTTP/2)', vis: 'enc', note: 'Negotiates application protocol privately', conceptId: 'aead' },
            { name: 'Certificate', val: `X.509 Cert for ${right.hostname}`, vis: 'enc', note: 'Signed by a trusted Certificate Authority; encrypted on the wire in TLS 1.3', conceptId: 'certificates' },
            { name: 'CertificateVerify', val: 'ECDSA / Ed25519 Sig(Transcript)', vis: 'auth', note: 'Proves the server actually owns the certificate’s private key', conceptId: 'certificates' },
            { name: 'Server Finished', val: `HMAC-${cipher.hash}: ${keys.tag}`, vis: 'auth', note: 'Tamper-proof seal over every single handshake byte sent so far', conceptId: 'hkdf' },
          ],
          kdf: [
            { stage: 'Combined Shared Secret', val: kex.hybrid ? `${keys.ssPq.slice(0, 8)} || ${keys.ssClassic.slice(0, 8)}` : keys.ssClassic, active: true, locked: true },
            { stage: 'Server Handshake Key (Active)', val: keys.sHsKey, active: true, locked: true },
            { stage: 'Transcript Hash', val: `${cipher.hash}(ClientHello … ServerFinished)`, active: true, locked: true },
            { stage: `HKDF → App Traffic Keys (${cipher.bits}-bit)`, val: `S→C ${keys.sAppKey} | C→S ${keys.cAppKey}`, active: true, locked: true },
          ],
        },
        {
          short: '4. Client Finished',
          title: isMtls ? 'Client Certificate + Client Finished (mTLS)' : 'Client Finished',
          direction: 'right',
          dirLabel: `${left.shortName}  ──▶  ${right.shortName} (Encrypted Handshake)`,
          encrypted: true,
          cryptoTag: isMtls ? 'Mutual Auth (mTLS)' : `Encrypted (${cipher.short})`,
          approxSize: isMtls ? '~1,450 bytes' : '~64 bytes',
          leftStatus: isMtls ? 'Presented Client Cert + switched to App Keys' : 'Verified server! Switched to App Traffic Keys',
          rightStatus: 'Verifies Client Finished → activates App Keys',
          plainEnglish: isMtls
            ? `Because this is Mutual TLS (mTLS) between services, ${left.shortName} also shows its own encrypted certificate and signature before sending its "Finished" seal. Both sides switch to their final symmetric Application Keys.`
            : `${left.shortName} finishes checking ${right.shortName}'s certificate and signature, confirms nothing was tampered with, and sends its own encrypted "Finished" seal. The entire handshake took just ONE round trip!`,
          analogy: `Both peers shake hands on the final checklist and swap out their temporary setup lock for the high-speed symmetric deadbolts they'll use for real data.`,
          technicalDesc: `Client verifies certificate chain, CertificateVerify signature, and Server Finished MAC. ${
            isMtls ? 'Sends encrypted Client Certificate + CertificateVerify for mutual authentication, then ' : ''
          }sends Client Finished encrypted under client_handshake_traffic_secret and transitions to application traffic secrets.`,
          conceptIds: ['certificates', 'hkdf', 'pfs'],
          encapNote: 'Final handshake flight before high-speed symmetric application traffic',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: 'IP Header', type: 'plain' },
            { label: 'TCP Header', type: 'plain' },
            { label: 'TLS Rec Hdr', type: 'plain' },
            { label: `🔒 Encrypted (${isMtls ? 'ClientCert + ' : ''}Finished)`, type: 'enc' },
          ],
          fields: [
            ...(isMtls
              ? [
                  { name: 'Client Certificate', val: `X.509 Workload Cert (${left.shortName})`, vis: 'enc', note: 'Proves client identity in zero-trust mTLS architecture', conceptId: 'certificates' },
                  { name: 'Client CertVerify', val: 'Sig(Transcript Hash)', vis: 'auth', note: 'Proves client holds its workload private key', conceptId: 'certificates' },
                ]
              : []),
            { name: 'Client Finished', val: `HMAC-${cipher.hash}: ${keys.tag}`, vis: 'auth', note: 'Confirms both peers derived identical keys and saw identical packets', conceptId: 'hkdf' },
          ],
          kdf: [
            { stage: 'Client Handshake Key (Final Use)', val: keys.cHsKey, active: true, locked: true },
            { stage: 'Master Secret', val: 'HKDF-Extract(Derived, 0x00…)', active: true, locked: true },
            { stage: `Client App Key (${cipher.short})`, val: keys.cAppKey, active: true, locked: true },
            { stage: `Server App Key (${cipher.short})`, val: keys.sAppKey, active: true, locked: true },
          ],
        },
        {
          short: '5. App Data',
          title: `Encrypted Application Data (${cipher.short} — Layer 7)`,
          direction: 'both',
          dirLabel: `${left.shortName}  ◀══▶  ${right.shortName} (${cipher.short})`,
          encrypted: true,
          cryptoTag: `${cipher.short} (${cipher.bits}-bit)`,
          approxSize: 'Up to 16 KB per TLS record',
          leftStatus: `Encrypting Layer-7 payloads with ${cipher.short}`,
          rightStatus: `Decrypting & checking 16-byte AEAD tags`,
          plainEnglish: `The asymmetric handshake is completely over! Now ${left.shortName} and ${right.shortName} use blazing-fast symmetric ${cipher.short} (${cipher.bits}-bit keys) to lock and tamper-seal every message. Notice on the OSI bar below: your web/API payload is encrypted, while outer IP addresses and TCP ports stay visible so routers can deliver packets.`,
          analogy: `Your letter is sealed inside an unbreakable tamper-evident briefcase (${cipher.short}), though the shipping label on the outside still shows the building IP address and door number (TCP:${destPort}).`,
          technicalDesc: `Application records are encrypted with directional ${cipher.short} keys derived from client/server_application_traffic_secret_0, using per-record XORed sequence nonces and 16-byte AEAD authentication tags. Outer L2/L3/L4 headers remain unencrypted.`,
          conceptIds: ['symmetric', 'aead', 'osiLayers'],
          encapNote: 'Compare with IPsec/WireGuard: TLS leaves IP & TCP headers plaintext!',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: `IP (${left.ip} ↔ ${right.ip})`, type: 'plain' },
            { label: `TCP (Port ${destPort} Visible)`, type: 'plain' },
            { label: 'TLS Hdr', type: 'plain' },
            { label: `🔒 Encrypted HTTP / App Data (${cipher.short})`, type: 'enc' },
            { label: 'AEAD Tag (16 B)', type: 'auth' },
          ],
          fields: [
            { name: 'TLS Record Header', val: '0x17 0x03 0x03 <length>', vis: 'plain', note: 'Framing header authenticated as Associated Data (AAD)', conceptId: 'aead' },
            { name: 'Encrypted App Payload', val: `GET /api/grades HTTP/2 (Host: ${right.hostname})`, vis: 'enc', note: `Encrypted with ${cipher.bits}-bit ${cipher.short} derived from ${kexSummary}`, conceptId: 'symmetric' },
            { name: 'AEAD Auth Tag', val: keys.tag, vis: 'auth', note: '16-byte integrity tag — flipping 1 bit causes instant rejection', conceptId: 'aead' },
          ],
          kdf: [
            { stage: 'Key Exchange Entropy', val: kex.hybrid ? `Hybrid: ${kex.classicalName} + ${kex.pqName}` : `Classical: ${kex.classicalName}`, active: true, locked: true },
            { stage: `Client → Server Key (${cipher.bits}-bit)`, val: keys.cAppKey, active: true, locked: true },
            { stage: `Server → Client Key (${cipher.bits}-bit)`, val: keys.sAppKey, active: true, locked: true },
            { stage: 'In-Band KeyUpdate', val: 'Can rotate symmetric keys mid-session', active: true, locked: true },
          ],
        },
      ];
    },
  },

  ipsec: {
    id: 'ipsec',
    name: 'IPsec (IKEv2 + ESP)',
    subtitle: 'Layer 3 VPN',
    layerBadge: 'Layer 3 — Network Tunnel',
    kdfLabel: 'IKEv2 PRF / PRF+',
    rfcRef: 'RFC 7296 (IKEv2) + RFC 4303 (ESP) + RFC 9370 (PQ)',
    kexOptions: [
      {
        id: 'ecp256_mlkem768',
        label: 'ECP-256 + ML-KEM-768 (RFC 9370 Hybrid PQ)',
        hybrid: true,
        pq: true,
        classicalName: 'DH Group 19 (ECP-256)',
        pqName: 'ML-KEM-768 (ADDKE1)',
      },
      {
        id: 'group19',
        label: 'DH Group 19 (256-bit ECP)',
        hybrid: false,
        pq: false,
        classicalName: 'DH Group 19 (ECP-256)',
      },
      {
        id: 'group14',
        label: 'DH Group 14 (2048-bit MODP)',
        hybrid: false,
        pq: false,
        classicalName: 'DH Group 14 (MODP-2048)',
      },
    ],
    cipherOptions: [
      { id: 'aes256gcm', label: 'ESP AES-256-GCM (256-bit AEAD)', short: 'AES-256-GCM', bits: 256, hash: 'PRF-HMAC-SHA384' },
      { id: 'aes128gcm', label: 'ESP AES-128-GCM (128-bit AEAD)', short: 'AES-128-GCM', bits: 128, hash: 'PRF-HMAC-SHA256' },
      { id: 'chacha20', label: 'ESP ChaCha20-Poly1305 (256-bit)', short: 'ChaCha20-Poly1305', bits: 256, hash: 'PRF-HMAC-SHA256' },
    ],
    buildSteps(left, right, kex, cipher, keys) {
      const steps = [
        {
          short: '1. IKE_SA_INIT Req',
          title: 'IKE_SA_INIT Request — Control Channel Setup',
          direction: 'right',
          dirLabel: `${left.shortName}  ──▶  ${right.shortName} (UDP:500)`,
          encrypted: false,
          cryptoTag: 'Plaintext IKEv2',
          approxSize: '~480 bytes',
          leftStatus: `Proposed ${kex.classicalName} + ${cipher.short}`,
          rightStatus: 'Listening for IKEv2 VPN peers on UDP:500',
          plainEnglish: `IPsec works in TWO layers of its own: first, IKEv2 sets up an encrypted "control room" conversation to safely negotiate keys; second, ESP carries the actual VPN packets. Here, ${left.shortName} proposes its encryption menu and sends its public Diffie-Hellman key share.`,
          analogy: `Before launching an armored truck convoy (ESP), the two security chiefs first set up a secure private walkie-talkie channel (IKE SA) to verify IDs and hand out truck keys.`,
          technicalDesc: `Initiator sends IKE_SA_INIT over UDP/500 with Initiator SPI (${keys.spiI}), SAi1 transform proposals, classical Diffie-Hellman public value KEi (${kex.classicalName}), and Nonce Ni.${
            kex.hybrid ? ' Also attaches INTERMEDIATE_EXCHANGE_SUPPORTED and ADDKE1=ML-KEM-768 per RFC 9370.' : ''
          }`,
          conceptIds: ['osiLayers', 'keyExchange', 'asymmetric', ...(kex.hybrid ? ['hybridPq'] : [])],
          encapNote: 'IKEv2 control messages travel over UDP:500 before the Layer-3 tunnel exists',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: `Outer IP (${left.ip} → ${right.ip})`, type: 'plain' },
            { label: 'UDP:500', type: 'plain' },
            { label: 'IKEv2 Hdr + SAi1 / KEi / Ni', type: 'warn' },
          ],
          fields: [
            { name: 'Initiator SPI', val: keys.spiI, vis: 'plain', note: '64-bit session ID tag for this IKE control tunnel', conceptId: 'osiLayers' },
            { name: 'SAi1 Proposal', val: `${cipher.short} + ${kex.classicalName}`, vis: 'plain', note: 'Proposed symmetric cipher, PRF, and DH group', conceptId: 'symmetric' },
            { name: 'KEi (DH Public)', val: keys.cPub, vis: 'plain', note: `Initiator ephemeral ${kex.classicalName} public share`, conceptId: 'keyExchange' },
            { name: 'Nonce (Ni)', val: keys.cRand, vis: 'plain', note: 'Random freshness value mixed into SKEYSEED', conceptId: 'pfs' },
            ...(kex.hybrid
              ? [{ name: 'Notify: RFC 9370', val: 'INTERMEDIATE + ADDKE1=ML-KEM-768', vis: 'plain', note: 'Requests a follow-up encrypted post-quantum key exchange', conceptId: 'hybridPq' }]
              : []),
          ],
          kdf: [
            { stage: 'Initiator Ephemeral DH Private', val: 'Held locally (never transmitted)', active: true, locked: false },
            { stage: 'SKEYSEED', val: 'Waiting for Responder KEr & Nr…', active: false, locked: false },
            { stage: 'IKE Control Keys (SK_e / SK_a)', val: 'Not yet derived', active: false, locked: false },
            { stage: 'ESP Data Tunnel Keys', val: 'Created during IKE_AUTH', active: false, locked: false },
          ],
        },
        {
          short: '2. IKE_SA_INIT Resp',
          title: 'IKE_SA_INIT Response → SKEYSEED & IKE Keys Derived',
          direction: 'left',
          dirLabel: `${left.shortName}  ◀──  ${right.shortName} (UDP:500)`,
          encrypted: false,
          cryptoTag: 'IKE Control Keys Ready',
          approxSize: '~460 bytes',
          leftStatus: 'Computes SKEYSEED → derives SK_ei / SK_er',
          rightStatus: 'Picked suite; derived 7 IKE SA control keys',
          plainEnglish: `${right.shortName} picks the winning encryption options and returns its own public Diffie-Hellman share. Both endpoints now compute the exact same classical shared secret and expand it into symmetric keys to encrypt the rest of their VPN setup.`,
          analogy: `The two security chiefs now have an encrypted walkie-talkie channel — nobody listening on the internet can overhear their IDs or which private office networks they're about to connect.`,
          technicalDesc: `Responder replies with SAr1, KEr, and Nr. Both sides derive SKEYSEED = PRF(Ni | Nr, g^ir) and expand via PRF+ into SK_d (seed for child keys), SK_ai/ar (integrity), SK_ei/er (encryption), and SK_pi/pr (auth).`,
          conceptIds: ['keyExchange', 'hkdf', 'symmetric'],
          encapNote: 'After this packet, all remaining IKEv2 control messages are encrypted',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: `Outer IP (${right.ip} → ${left.ip})`, type: 'plain' },
            { label: 'UDP:500', type: 'plain' },
            { label: 'IKEv2 Hdr + SAr1 / KEr / Nr', type: 'warn' },
          ],
          fields: [
            { name: 'Responder SPI', val: keys.spiR, vis: 'plain', note: 'Completes the unique SPI pair identifying this IKE SA', conceptId: 'osiLayers' },
            { name: 'SAr1 Chosen', val: `${cipher.short} + ${kex.classicalName}`, vis: 'plain', note: 'Selected crypto suite for the IKE control channel', conceptId: 'symmetric' },
            { name: 'KEr (DH Public)', val: keys.sPub, vis: 'plain', note: 'Responder ephemeral DH public key', conceptId: 'keyExchange' },
            { name: 'Nonce (Nr)', val: keys.sRand, vis: 'plain', note: 'Mixed with Ni and DH shared secret inside PRF', conceptId: 'hkdf' },
          ],
          kdf: [
            { stage: `${kex.classicalName} Shared Secret`, val: keys.ssClassic, active: true, locked: true },
            { stage: 'SKEYSEED = PRF(Ni|Nr, g^ir)', val: keys.hsSecret, active: true, locked: true },
            { stage: 'IKE Encryption Keys (SK_ei / SK_er)', val: `${keys.cHsKey} / ${keys.sHsKey}`, active: true, locked: true },
            { stage: 'SK_d (Child Tunnel Seed)', val: keys.cAppKey.slice(0, 10) + '…', active: true, locked: true },
          ],
        },
      ];

      if (kex.hybrid) {
        steps.push({
          short: '3. IKE_INTERMEDIATE',
          title: 'IKE_INTERMEDIATE — RFC 9370 Post-Quantum Mixing',
          direction: 'both',
          dirLabel: `${left.shortName}  ◀══▶  ${right.shortName} (Encrypted UDP:4500)`,
          encrypted: true,
          cryptoTag: 'Hybrid PQ Key Mix',
          approxSize: '~1,350 bytes each way',
          leftStatus: 'Exchanged ML-KEM-768 → re-keyed SKEYSEED′',
          rightStatus: 'Mixed ML-KEM secret into quantum-safe SK_d',
          plainEnglish: `Why does IPsec need an extra step for Post-Quantum keys when TLS 1.3 doesn't? Because IPsec runs over UDP, and huge PQ keys (~1,200 bytes) can get broken into messy IP fragments during packet #1. RFC 9370 runs an encrypted mini-step right here to exchange ML-KEM-768 safely and blend its secret into the existing keys!`,
          analogy: `Once the walkie-talkies are working, the chiefs exchange a second quantum-proof padlock code and stir it into their master key recipe before opening the tunnel.`,
          technicalDesc: `Encrypted IKE_INTERMEDIATE exchange (RFC 9242 / RFC 9370) supports IKE-level fragmentation for large ML-KEM-768 payloads (1184 B ek / 1088 B ct) and re-keys SKEYSEED' = PRF(SK_d, PQ_shared_secret | Ni | Nr).`,
          conceptIds: ['hybridPq', 'hkdf', 'pfs'],
          encapNote: 'Large post-quantum keys safely fragment inside encrypted IKEv2',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: 'Outer IP', type: 'plain' },
            { label: 'UDP:4500', type: 'plain' },
            { label: 'IKEv2 Hdr', type: 'plain' },
            { label: '🔒 Encrypted SK{ ML-KEM-768 ek / ct }', type: 'enc' },
          ],
          fields: [
            { name: 'KEi(1) ML-KEM-768', val: keys.pqEk, vis: 'enc', note: 'Initiator post-quantum public key inside encrypted payload', conceptId: 'hybridPq' },
            { name: 'KEr(1) ML-KEM-768', val: keys.pqCt, vis: 'enc', note: 'Responder post-quantum ciphertext decapsulated by initiator', conceptId: 'hybridPq' },
            { name: 'Re-keyed SKEYSEED′', val: 'PRF(SK_d, PQ_ss | Ni | Nr)', vis: 'auth', note: 'Binds classical DH + post-quantum ML-KEM together into new keys', conceptId: 'hkdf' },
          ],
          kdf: [
            { stage: 'Previous SK_d (Classical DH)', val: keys.hsSecret, active: true, locked: true },
            { stage: 'ML-KEM-768 Shared Secret', val: keys.ssPq, active: true, locked: true },
            { stage: 'Upgraded SKEYSEED′ (Hybrid PQ)', val: 'PRF(SK_d, PQ_ss | Ni | Nr)', active: true, locked: true },
            { stage: 'Quantum-Safe SK_d / SK_e', val: 'Ready to mint ESP keys!', active: true, locked: true },
          ],
        });
      }

      steps.push(
        {
          short: kex.hybrid ? '4. IKE_AUTH' : '3. IKE_AUTH',
          title: 'IKE_AUTH — Mutual Auth & ESP Child Tunnel Setup',
          direction: 'both',
          dirLabel: `${left.shortName}  ◀══▶  ${right.shortName} (Encrypted UDP:4500)`,
          encrypted: true,
          cryptoTag: 'Mutual Auth + Child SA',
          approxSize: '~1,600 bytes',
          leftStatus: `Authenticated ${right.shortName}; installed ESP keys`,
          rightStatus: `Authenticated ${left.shortName}; routed ${left.innerSubnet}`,
          plainEnglish: `Inside their encrypted control channel, both sides prove who they are (via certificates, login credentials, or a pre-shared secret) and agree on "Traffic Selectors" — the list of internal private IP subnets (${left.innerSubnet} ↔ ${right.innerSubnet}) that should automatically enter the VPN tunnel.`,
          analogy: `Both chiefs verify each other's badges, agree on which company buildings get armored truck service, and mint dedicated symmetric keys for the trucks (ESP Child SA).`,
          technicalDesc: `Encrypted under SK_ei/SK_er. Exchanges IDi/IDr, CERT/AUTH, Traffic Selectors (${left.innerSubnet} ↔ ${right.innerSubnet}), and Child SA2 proposals. Derives ESP data-plane KEYMAT = PRF+(SK_d, Ni | Nr).`,
          conceptIds: ['certificates', 'hkdf', 'osiLayers'],
          encapNote: 'Peer identities and private office subnet ranges stay completely hidden',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: 'Outer IP', type: 'plain' },
            { label: 'UDP:4500', type: 'plain' },
            { label: 'IKEv2 Hdr', type: 'plain' },
            { label: '🔒 Encrypted SK{ ID, CERT, AUTH, Traffic Selectors }', type: 'enc' },
          ],
          fields: [
            { name: 'IDi / IDr & AUTH', val: 'Mutual X.509 / EAP / PSK Auth', vis: 'enc', note: 'Both VPN peers authenticate each other under encryption', conceptId: 'certificates' },
            { name: 'Traffic Selectors', val: `${left.innerSubnet} ↔ ${right.innerSubnet}`, vis: 'enc', note: 'Defines which private IP ranges get routed into the Layer-3 tunnel', conceptId: 'osiLayers' },
            { name: 'ESP Child SPI', val: keys.espSpi, vis: 'enc', note: 'Label stamped on future ESP packets so the OS kernel picks the right key', conceptId: 'osiLayers' },
            { name: 'KEYMAT Derivation', val: 'PRF+(SK_d, Ni | Nr)', vis: 'auth', note: `Mints separate inbound & outbound ${cipher.short} ESP tunnel keys`, conceptId: 'hkdf' },
          ],
          kdf: [
            { stage: 'IKE Seed Key (SK_d)', val: kex.hybrid ? 'Hybrid PQ + Classical SK_d' : 'Classical DH SK_d', active: true, locked: true },
            { stage: `ESP Outbound Key (${cipher.short})`, val: keys.cAppKey, active: true, locked: true },
            { stage: `ESP Inbound Key (${cipher.short})`, val: keys.sAppKey, active: true, locked: true },
            { stage: 'OS Kernel XFRM State', val: `Active Tunnel (SPI ${keys.espSpi})`, active: true, locked: true },
          ],
        },
        {
          short: kex.hybrid ? '5. ESP Tunnel' : '4. ESP Tunnel',
          title: `Layer-3 IPsec ESP Tunnel (${cipher.short})`,
          direction: 'both',
          dirLabel: `${left.shortName}  ◀══▶  ${right.shortName} (ESP Tunnel Mode)`,
          encrypted: true,
          cryptoTag: `Layer 3 ESP (${cipher.short})`,
          approxSize: 'Original IP Packet + ~54 B overhead',
          leftStatus: `Wrapping entire IP packets in ${cipher.short} ESP`,
          rightStatus: `Unwrapping ESP → routing inner IP to ${right.innerSubnet}`,
          plainEnglish: `Look closely at the OSI bar below — this is the huge difference between Layer 3 VPNs and Layer 7 TLS! IPsec takes your ENTIRE original IP packet (including your private IP addresses, TCP/UDP port numbers, DNS lookups, SSH, or web traffic), encrypts ALL of it with ${cipher.short}, and puts a fresh Outer IP address on the outside.`,
          analogy: `Instead of just locking your briefcase (TLS), IPsec drives your entire delivery van — shipping labels and all — inside an armored truck straight to the corporate gate.`,
          technicalDesc: `ESP Tunnel Mode (IP Proto 50 or UDP/4500 NAT-T) encrypts the complete inner IPv4/IPv6 datagram with ${cipher.short} (${cipher.bits}-bit), prepends a new Outer IP + ESP header (SPI + Sequence Number), and appends a 16-byte Integrity Check Value (ICV).`,
          conceptIds: ['osiLayers', 'symmetric', 'aead', 'pfs'],
          encapNote: 'Hides inner IP addresses, TCP/UDP ports, DNS, SSH, and every app automatically!',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: `Outer IP (${left.ip} ↔ ${right.ip})`, type: 'plain' },
            { label: `ESP Hdr (SPI ${keys.espSpi})`, type: 'plain' },
            { label: `🔒 Encrypted (Inner IP | TCP/UDP | Any App Payload)`, type: 'enc' },
            { label: 'ESP ICV Tag', type: 'auth' },
          ],
          fields: [
            { name: 'Outer IP Header', val: `${left.ip} ↔ ${right.ip}`, vis: 'plain', note: 'Only the public VPN endpoints are visible to ISPs or Wi-Fi sniffers', conceptId: 'osiLayers' },
            { name: 'ESP Header', val: `SPI: ${keys.espSpi} | Seq: 1042`, vis: 'plain', note: 'Selects the decryption key and blocks replayed packets', conceptId: 'aead' },
            { name: 'Encrypted Inner IP Packet', val: `Inner (${left.innerSubnet} → ${right.innerSubnet}) + TCP/UDP + Data`, vis: 'enc', note: `Protects HTTP, SSH, DNS, ICMP, and legacy protocols with ${cipher.short}`, conceptId: 'symmetric' },
            { name: 'ESP Integrity Tag (ICV)', val: keys.tag, vis: 'auth', note: '16-byte AEAD authentication tag prevents packet tampering', conceptId: 'aead' },
          ],
          kdf: [
            { stage: 'OSI Layer Protected', val: 'Layer 3 — Full IP Packet Encapsulation', active: true, locked: true },
            { stage: `ESP Outbound (${cipher.bits}-bit)`, val: keys.cAppKey, active: true, locked: true },
            { stage: `ESP Inbound (${cipher.bits}-bit)`, val: keys.sAppKey, active: true, locked: true },
            { stage: 'Perfect Forward Secrecy', val: 'Periodic CREATE_CHILD_SA fresh DH rekey', active: true, locked: true },
          ],
        }
      );

      return steps;
    },
  },

  wireguard: {
    id: 'wireguard',
    name: 'WireGuard',
    subtitle: 'Modern L3 VPN',
    layerBadge: 'Layer 3 — Noise_IK VPN',
    kdfLabel: 'Noise HKDF (BLAKE2s)',
    rfcRef: 'Noise_IKpsk2 Framework (Donenfeld)',
    kexOptions: [
      {
        id: 'x25519_psk',
        label: 'Curve25519 + 256-bit PSK (Hybrid PQ)',
        hybrid: true,
        pq: true,
        classicalName: 'Curve25519 (4× ECDH)',
        pqName: 'Pre-Shared Key (256-bit)',
      },
      {
        id: 'x25519',
        label: 'Curve25519 Only (Noise_IK)',
        hybrid: false,
        pq: false,
        classicalName: 'Curve25519 (4× ECDH)',
      },
    ],
    cipherOptions: [
      { id: 'chacha20', label: 'ChaCha20-Poly1305 (Fixed by WireGuard Spec)', short: 'ChaCha20-Poly1305', bits: 256, hash: 'BLAKE2s' },
    ],
    buildSteps(left, right, kex, cipher, keys) {
      return [
        {
          short: '1. Initiation',
          title: 'Handshake Initiation (148 Bytes — Zero Negotiation)',
          direction: 'right',
          dirLabel: `${left.shortName}  ──▶  ${right.shortName} (UDP:51820)`,
          encrypted: false,
          cryptoTag: 'Noise_IKpsk2 Flight 1',
          approxSize: '148 bytes (fixed!)',
          leftStatus: 'Generated ephemeral key; ran 2× DH + encrypted identity',
          rightStatus: 'Checks known peer keys & timestamp (drops strangers silently)',
          plainEnglish: `Unlike TLS and IPsec, WireGuard refuses to waste time negotiating cipher menus — every WireGuard peer uses the exact same modern algorithms ("opinionated crypto"). Because both peers already exchanged static public keys beforehand (like SSH keys), ${left.shortName} packs its key exchange AND its encrypted identity into one tiny 148-byte UDP packet!`,
          analogy: `Instead of negotiating a secret language at the door, WireGuard peers already have each other's public key in their phone contacts, so they knock once with a compact coded message — and the server ignores strangers completely.`,
          technicalDesc: `148-byte UDP/51820 Initiation message (Noise_IKpsk2): sends ephemeral Curve25519 public key (e_i), computes DH(e_i, s_r) to encrypt initiator static public key (s_i), and computes DH(s_i, s_r) to encrypt a monotonic TAI64N timestamp against replays.`,
          conceptIds: ['asymmetric', 'keyExchange', 'certificates', 'pfs'],
          encapNote: 'Ultra-compact 148-byte packet; unknown peers receive zero reply (stealthy)',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: `Outer IP (${left.ip} → ${right.ip})`, type: 'plain' },
            { label: 'UDP:51820', type: 'plain' },
            { label: 'WG Type 1 + Ephemeral Pub (e_i)', type: 'warn' },
            { label: '🔒 Encrypted Static ID & Timestamp', type: 'enc' },
          ],
          fields: [
            { name: 'Ephemeral Pub (e_i)', val: keys.cPub, vis: 'plain', note: '32-byte fresh Curve25519 key giving Perfect Forward Secrecy', conceptId: 'pfs' },
            { name: 'Encrypted Static Pub', val: `AEAD(${left.shortName} static key)`, vis: 'enc', note: 'Even who is connecting stays hidden from wiretappers', conceptId: 'asymmetric' },
            { name: 'Encrypted TAI64N', val: 'Monotonic Timestamp', vis: 'enc', note: 'Prevents attackers from replaying old handshake packets', conceptId: 'aead' },
            { name: 'MAC1 / MAC2', val: keys.tag, vis: 'auth', note: 'Lightweight DoS cookie & integrity tag', conceptId: 'aead' },
          ],
          kdf: [
            { stage: 'DH #1: DH(e_i, s_r)', val: keys.ssClassic, active: true, locked: true },
            { stage: 'DH #2: DH(s_i, s_r)', val: keys.hsSecret, active: true, locked: true },
            { stage: 'Noise Chaining Key (C)', val: 'BLAKE2s-HKDF updated twice', active: true, locked: true },
            { stage: 'Transport Keys', val: 'Completed on Responder reply', active: false, locked: false },
          ],
        },
        {
          short: '2. Response',
          title: 'Handshake Response (92 Bytes → 1-RTT Keys Ready)',
          direction: 'left',
          dirLabel: `${left.shortName}  ◀──  ${right.shortName} (UDP:51820)`,
          encrypted: false,
          cryptoTag: kex.hybrid ? '4× DH + 256-bit PSK!' : '4× DH Complete',
          approxSize: '92 bytes (fixed!)',
          leftStatus: `Mixes final DH${kex.hybrid ? ' + 256-bit PSK' : ''} → 256-bit Transport Keys`,
          rightStatus: 'Derived ChaCha20-Poly1305 Send & Receive keys',
          plainEnglish: kex.hybrid
            ? `${right.shortName} sends back a tiny 92-byte reply with its fresh ephemeral key. Both sides mix in two more Curve25519 DH secrets PLUS a 256-bit symmetric Pre-Shared Key (PSK). Because symmetric keys aren't broken by quantum factoring, adding that PSK gives WireGuard post-quantum protection without giant packet sizes!`
            : `${right.shortName} sends back a tiny 92-byte reply with its fresh ephemeral key. Both sides finish two more Curve25519 DH computations and split out 256-bit ChaCha20-Poly1305 send/receive keys in just ONE round trip.`,
          analogy: `Two quick texts (240 bytes total) and both devices hold matching symmetric keys — plus an optional shared codebook (PSK) that even a future quantum computer can't crack.`,
          technicalDesc: `92-byte Response returns responder ephemeral key (e_r), completes DH(e_r, e_i) and DH(e_r, s_i), ${
            kex.hybrid ? 'mixes the 256-bit Pre-Shared Key (PSK) into the Noise chaining key via BLAKE2s-HKDF, ' : ''
          }and verifies an AEAD-encrypted empty payload before deriving directional ChaCha20-Poly1305 transport keys.`,
          conceptIds: ['keyExchange', ...(kex.hybrid ? ['hybridPq'] : []), 'hkdf', 'symmetric'],
          encapNote: 'Entire VPN handshake completes in just 2 UDP packets (240 bytes combined)',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: `Outer IP (${right.ip} → ${left.ip})`, type: 'plain' },
            { label: 'UDP:51820', type: 'plain' },
            { label: 'WG Type 2 + Ephemeral Pub (e_r)', type: 'warn' },
            { label: '🔒 Encrypted Empty + Auth Tag', type: 'auth' },
          ],
          fields: [
            { name: 'Ephemeral Pub (e_r)', val: keys.sPub, vis: 'plain', note: 'Responder’s fresh 32-byte Curve25519 public key', conceptId: 'keyExchange' },
            { name: 'DH #3 & DH #4', val: 'DH(e_r, e_i) & DH(e_r, s_i)', vis: 'auth', note: 'Binds both static identities and ephemeral forward secrecy', conceptId: 'pfs' },
            ...(kex.hybrid
              ? [{ name: 'Pre-Shared Key (PSK)', val: keys.psk, vis: 'auth', note: '256-bit out-of-band symmetric secret mixed into HKDF for PQ confidentiality', conceptId: 'hybridPq' }]
              : []),
            { name: 'Encrypted Empty + Tag', val: keys.tag, vis: 'auth', note: 'Zero-byte AEAD message proving both sides derived identical keys', conceptId: 'aead' },
          ],
          kdf: [
            { stage: '4× Curve25519 DH Mix', val: keys.ssClassic, active: true, locked: true },
            ...(kex.hybrid ? [{ stage: '256-bit Pre-Shared Key (PQ)', val: keys.psk, active: true, locked: true }] : []),
            { stage: 'Send Key (ChaCha20-256)', val: keys.cAppKey, active: true, locked: true },
            { stage: 'Recv Key (ChaCha20-256)', val: keys.sAppKey, active: true, locked: true },
          ],
        },
        {
          short: '3. L3 Tunnel Data',
          title: 'Layer-3 WireGuard Tunnel Packet (ChaCha20-Poly1305)',
          direction: 'both',
          dirLabel: `${left.shortName}  ◀══▶  ${right.shortName} (UDP:51820 Tunnel)`,
          encrypted: true,
          cryptoTag: 'Layer 3 (ChaCha20-Poly1305)',
          approxSize: 'Original IP Packet + 32 B overhead',
          leftStatus: `Routing ${left.innerSubnet} packets through wg0`,
          rightStatus: `Decrypting & verifying cryptokey AllowedIPs`,
          plainEnglish: `Just like IPsec, WireGuard encrypts entire Layer-3 IP packets — hiding private IP addresses, TCP/UDP ports, and every app running on ${left.shortName} — with only 32 bytes of overhead. Every 2 minutes it quietly generates fresh ephemeral keys automatically.`,
          analogy: `A sleek modern electric armored van: same full-packet Layer-3 protection as IPsec, with a fraction of the weight and automatic lock changes every two minutes.`,
          technicalDesc: `Full inner IPv4/IPv6 packet encrypted via 256-bit ChaCha20-Poly1305 using a 64-bit counter nonce inside UDP/51820. Cryptokey Routing binds each peer’s public key directly to its AllowedIPs table (${left.innerSubnet} ↔ ${right.innerSubnet}).`,
          conceptIds: ['osiLayers', 'symmetric', 'aead', 'pfs'],
          encapNote: 'Full Layer-3 encryption with ultra-low 32-byte header/tag overhead',
          encap: [
            { label: 'Ethernet', type: 'plain' },
            { label: `Outer IP (${left.ip} ↔ ${right.ip})`, type: 'plain' },
            { label: 'UDP:51820', type: 'plain' },
            { label: 'WG Hdr (Idx+Ctr)', type: 'plain' },
            { label: '🔒 Encrypted (Inner IP | TCP/UDP | Payload)', type: 'enc' },
            { label: 'Poly1305 Tag', type: 'auth' },
          ],
          fields: [
            { name: 'Receiver Index & Counter', val: `Idx: ${keys.espSpi} | Nonce: 42`, vis: 'plain', note: '64-bit packet counter blocks replays and acts as the ChaCha20 nonce', conceptId: 'aead' },
            { name: 'Encrypted Inner IP Packet', val: `Inner (${left.innerSubnet} → ${right.innerSubnet}) + All Traffic`, vis: 'enc', note: 'Encrypted with 256-bit ChaCha20-Poly1305 (fast on every CPU)', conceptId: 'symmetric' },
            { name: 'Poly1305 Auth Tag', val: keys.tag, vis: 'auth', note: '16-byte authentication tag verifies packet integrity', conceptId: 'aead' },
          ],
          kdf: [
            { stage: 'OSI Layer Protected', val: 'Layer 3 — Cryptokey Routing (wg0)', active: true, locked: true },
            { stage: 'Send Key (256-bit)', val: keys.cAppKey, active: true, locked: true },
            { stage: 'Recv Key (256-bit)', val: keys.sAppKey, active: true, locked: true },
            { stage: 'Auto Rekey Timer', val: 'Fresh ephemeral DH every 120 seconds', active: true, locked: true },
          ],
        },
      ];
    },
  },
};
