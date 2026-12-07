export const CONCEPTS = {
  symmetric: {
    id: 'symmetric',
    title: 'Symmetric Encryption',
    shortLabel: 'Symmetric Crypto',
    category: 'Fundamentals',
    summary:
      'Both sides share the exact same secret key to lock (encrypt) and unlock (decrypt) messages. It is blazingly fast and handles virtually all bulk data on the internet.',
    analogy:
      'Think of a house deadbolt where Alice and Bob both have identical copies of the same brass key. Once they both have a copy, locking and unlocking the door is effortless — the hard part is safely getting Bob a copy across a crowded room without anyone photocopying it.',
    howItWorks: [
      'A single secret key (typically 128 or 256 bits) is used for both encryption and decryption.',
      'Modern protocols use AEAD ciphers like AES-256-GCM or ChaCha20-Poly1305, running at gigabits per second.',
      'Because symmetric encryption cannot safely establish a shared key over an untrusted network by itself, protocols pair it with an asymmetric key exchange first.',
    ],
    examples: ['AES-256-GCM', 'AES-128-GCM', 'ChaCha20-Poly1305'],
    quantumImpact:
      'Strong against quantum computers. Grover’s algorithm theoretically halves effective key search security, which is why post-quantum standards prefer 256-bit keys (AES-256 / ChaCha20) over 128-bit keys.',
    comparisonTable: {
      headers: ['Property', 'Symmetric Encryption', 'Asymmetric Encryption'],
      rows: [
        ['Keys Used', '1 shared secret key', 'Key pair: 1 public key + 1 private key'],
        ['Speed', 'Very fast (GB/s in hardware)', '100× to 1,000× slower'],
        ['Main Job in TLS/VPNs', 'Encrypting actual data traffic', 'Key exchange & proving identity (signatures)'],
        ['Examples', 'AES-256-GCM, ChaCha20-Poly1305', 'X25519, ECDH, RSA, ECDSA, ML-KEM'],
        ['Quantum Threat', 'Resilient (use 256-bit keys)', 'Classical math (RSA/ECC) broken by Shor’s algorithm'],
      ],
    },
    classQuestion: {
      q: 'If symmetric encryption is so much faster than asymmetric encryption, why don’t browsers just use AES-256 from packet #1?',
      a: 'Because the browser and server have never met before! If the browser sent an AES key in plaintext over Wi-Fi, any eavesdropper could copy it and decrypt the entire session. Asymmetric key exchange solves the key-delivery problem first.',
    },
  },

  asymmetric: {
    id: 'asymmetric',
    title: 'Asymmetric (Public-Key) Cryptography',
    shortLabel: 'Asymmetric Crypto',
    category: 'Fundamentals',
    summary:
      'Each participant has a mathematically linked key pair: a Public Key they can shout from the rooftops, and a Private Key that never leaves their device.',
    analogy:
      'Imagine an open padlock (Public Key) and its unique key (Private Key). You can mail open padlocks to strangers around the world. Anyone can snap your padlock shut on a box, or verify a wax seal you stamped with your private key, but only you can unlock it.',
    howItWorks: [
      'Used in two main ways during handshakes: (1) establishing a shared secret without transmitting it (ECDH / ML-KEM), and (2) digital signatures proving server identity (ECDSA / Ed25519 / RSA).',
      'Because public-key math is computationally heavy, protocols do NOT encrypt gigabytes of video or web pages with it.',
      'Instead, TLS, IPsec, and WireGuard use asymmetric crypto briefly during the handshake to agree on a symmetric session key ("hybrid encryption").',
    ],
    examples: ['X25519 / P-256 (ECDH)', 'ML-KEM-768 (Post-Quantum KEM)', 'ECDSA / Ed25519 / RSA'],
    quantumImpact:
      'Classical asymmetric algorithms based on factoring (RSA) or discrete logs (Diffie-Hellman / ECC) can be broken by a large fault-tolerant quantum computer running Shor’s algorithm — driving the move to post-quantum ML-KEM and ML-DSA.',
    classQuestion: {
      q: 'If everyone on the internet can see a server’s Public Key, why doesn’t that break security?',
      a: 'Public-key math is built on one-way "trapdoor" problems: deriving the public key from the private key is instant, but working backwards from the public key to the private key is astronomically hard.',
    },
  },

  keyExchange: {
    id: 'keyExchange',
    title: 'Key Exchange (Diffie-Hellman / ECDHE)',
    shortLabel: 'Key Exchange',
    category: 'Key Exchange',
    summary:
      'A mathematical protocol allowing two strangers to agree on the exact same secret number while talking completely in public — without ever sending that secret across the wire.',
    analogy:
      'The Paint-Mixing Analogy: Alice and Bob agree on a public base color (Yellow). Alice secretly adds Red and sends the Orange mix publicly. Bob secretly adds Blue and sends the Green mix publicly. Each adds their own secret color to the mix they received — both end up with the exact same Brown! An eavesdropper only sees Yellow, Orange, and Green, and cannot un-mix paint.',
    howItWorks: [
      'Both peers generate fresh, throwaway ("ephemeral") key pairs for this single connection.',
      'They exchange only their public shares over the untrusted network.',
      'Each peer combines their own private key with the other peer’s public share to compute the identical raw shared secret.',
    ],
    examples: ['X25519 (Curve25519)', 'SecP256r1 (NIST P-256)', 'DH Group 14 (MODP-2048)'],
    quantumImpact:
      'Classical Diffie-Hellman and ECDH are vulnerable to Shor’s algorithm on future quantum computers, which is why modern TLS 1.3 and IPsec pair them with ML-KEM.',
    classQuestion: {
      q: 'Does Diffie-Hellman by itself tell you WHO you are talking to?',
      a: 'No! Anonymous Diffie-Hellman stops passive eavesdroppers, but an active Man-in-the-Middle could run two separate exchanges. That is why TLS/IPsec also authenticate peers with certificates, signatures, or pre-shared keys.',
    },
  },

  hybridPq: {
    id: 'hybridPq',
    title: 'Hybrid Post-Quantum Key Exchange',
    shortLabel: 'Hybrid PQ',
    category: 'Key Exchange',
    summary:
      'Combines TWO independent key exchanges — one classical (like X25519) and one post-quantum (like ML-KEM-768) — into one combined shared secret.',
    analogy:
      'Wearing both a belt and suspenders: if a future quantum computer snaps the classical belt, the post-quantum suspenders still hold. If a mathematician discovers a clever classical shortcut in the newer post-quantum math, the battle-tested classical belt still protects you.',
    howItWorks: [
      'Both peers run classical ECDHE AND post-quantum ML-KEM (a lattice-based Key Encapsulation Mechanism) side-by-side.',
      'The two resulting shared secrets are concatenated together and fed into the protocol’s key derivation function (HKDF / PRF).',
      'Protects today’s traffic against "Harvest Now, Decrypt Later" attacks where adversaries record encrypted packets to decrypt years later with quantum hardware.',
    ],
    examples: ['X25519MLKEM768 (TLS 1.3)', 'RFC 9370 ECP-256 + ML-KEM-768 (IPsec)', 'WireGuard Curve25519 + 256-bit PSK'],
    quantumImpact:
      'Specifically engineered to defeat future quantum computers while preserving classical security guarantees.',
    classQuestion: {
      q: 'Why not switch 100% to ML-KEM right now and drop X25519?',
      a: 'Lattice-based cryptography like ML-KEM is much newer than elliptic-curve crypto. Combining both ensures that even in the worst-case scenario where an unexpected classical flaw appears in ML-KEM, the session stays at least as secure as X25519.',
    },
  },

  hkdf: {
    id: 'hkdf',
    title: 'Key Derivation Functions (HKDF / PRF)',
    shortLabel: 'HKDF / Key Derivation',
    category: 'Key Exchange',
    summary:
      'Turns raw, non-uniform shared secret bytes from a key exchange into multiple cryptographically clean, independent keys (separate keys for each direction, IVs, and handshake vs. app traffic).',
    analogy:
      'Think of HKDF like a precision key-cutting machine fed raw metal (the shared secret) plus a blueprint of the conversation so far (the transcript hash). Out come distinct, custom-cut keys: one key for Client→Server, a different key for Server→Client, and separate keys for handshake vs. data.',
    howItWorks: [
      'Extract phase: Concentrates entropy from the raw shared secret(s) (e.g., ML-KEM || X25519) using HMAC.',
      'Expand phase: Stretches that secret with context labels (like "c ap traffic" or "s ap traffic") and a hash of all handshake messages so both peers bind keys to the exact transcript.',
      'This is the exact step that creates your actual 256-bit AES or ChaCha20 session keys!',
    ],
    examples: ['HKDF-SHA256 / HKDF-SHA384 (TLS 1.3)', 'IKEv2 PRF / PRF+ (IPsec)', 'BLAKE2s-HKDF (WireGuard Noise)'],
    quantumImpact:
      'Built on symmetric hash functions (SHA-256/384, BLAKE2s), which remain strong against quantum computers.',
    classQuestion: {
      q: 'Why do TLS and IPsec derive separate keys for sending vs. receiving instead of using one shared AES key for both directions?',
      a: 'Separate directional keys prevent reflection attacks (an attacker bouncing your own encrypted packet back at you) and avoid accidental nonce/IV collisions between sender and receiver.',
    },
  },

  aead: {
    id: 'aead',
    title: 'AEAD Ciphers (AES-GCM & ChaCha20-Poly1305)',
    shortLabel: 'AEAD / AES-GCM',
    category: 'Encryption & Integrity',
    summary:
      'Authenticated Encryption with Associated Data: encrypts your payload for secrecy AND attaches a cryptographic authentication tag so even a 1-bit modification on the wire is instantly caught.',
    analogy:
      'A tamper-evident security pouch: nobody can read what is inside (confidentiality), AND if anyone tries to slit the bag or swap a single letter in the shipping label (associated data), the tamper seal breaks immediately (integrity).',
    howItWorks: [
      'Takes 4 inputs: Symmetric Key, unique Nonce/IV, Plaintext, and plaintext Associated Data (like packet headers).',
      'Outputs Ciphertext plus a 16-byte Authentication Tag (ICV/MAC).',
      'AES-GCM is ultra-fast on laptops/servers with Intel/ARM AES hardware instructions; ChaCha20-Poly1305 is blazingly fast in pure software on mobile/IoT CPUs.',
    ],
    examples: ['AES-256-GCM', 'AES-128-GCM', 'ChaCha20-Poly1305'],
    quantumImpact:
      'Symmetric AEAD ciphers are not broken by Shor’s algorithm; 256-bit variants (AES-256-GCM, ChaCha20-Poly1305) are recommended for long-term post-quantum margin.',
    classQuestion: {
      q: 'What happens if an attacker flips a single bit inside an encrypted AES-GCM packet while it crosses the internet?',
      a: 'The receiver recomputes the 16-byte GCM authentication tag, sees a mismatch, and immediately drops the packet before passing any corrupted plaintext to the application.',
    },
  },

  certificates: {
    id: 'certificates',
    title: 'Certificates, Digital Signatures & Trust',
    shortLabel: 'Auth & Certificates',
    category: 'Encryption & Integrity',
    summary:
      'Encryption keeps secrets private, while Authentication proves you are actually talking to your bank — not a laptop in the coffee shop pretending to be your bank.',
    analogy:
      'An X.509 Certificate is a passport signed by a trusted passport office (Certificate Authority). The CertificateVerify signature is the server signing today’s live handshake transcript right in front of you, proving they aren’t just showing a photocopy of someone else’s passport.',
    howItWorks: [
      'A Certificate Authority (CA) signs a server’s domain name + public key into an X.509 certificate.',
      'During TLS 1.3, the server sends its certificate (encrypted!) and signs a hash of the handshake transcript with its private key.',
      'In Mutual TLS (mTLS) or corporate IPsec VPNs, BOTH the server and the client prove their identities.',
    ],
    examples: ['X.509 Certificates + CA Chain', 'ECDSA / Ed25519 Signatures', 'WireGuard Static Public Keys', 'IPsec EAP / PSK'],
    quantumImpact:
      'Classical signatures (RSA, ECDSA) will eventually need post-quantum replacements (like ML-DSA / Dilithium) before quantum computers can forge live signatures.',
    classQuestion: {
      q: 'If an attacker steals a website’s public X.509 certificate, can they impersonate the website?',
      a: 'No! The certificate is public anyway. To pass CertificateVerify, the attacker would also need the matching Private Key to generate a valid signature over the fresh handshake transcript.',
    },
  },

  pfs: {
    id: 'pfs',
    title: 'Perfect Forward Secrecy (PFS)',
    shortLabel: 'Forward Secrecy',
    category: 'Key Exchange',
    summary:
      'Using brand-new, throwaway ("ephemeral") key-exchange keys for every session so that even if a server’s long-term private key is stolen next year, past recorded traffic cannot be decrypted.',
    analogy:
      'Even if a thief breaks into a hotel manager’s office tomorrow and steals the master ID badge, they still cannot reopen yesterday’s safe because each guest session generated a one-time combination and burned the paper afterward.',
    howItWorks: [
      'TLS 1.3 mandates ephemeral key exchange (ECDHE / ML-KEM) on every handshake — older static RSA key transport was removed completely.',
      'IPsec rekeys Child SAs periodically via fresh DH exchanges; WireGuard rotates ephemeral Curve25519 keys automatically every 120 seconds.',
      'Once the session ends, both peers erase the ephemeral private keys from RAM.',
    ],
    examples: ['TLS 1.3 Ephemeral KeyShare', 'WireGuard 2-Minute Auto-Rekey', 'IPsec PFS Child SA Rekeying'],
    quantumImpact:
      'PFS protects against future key theft, while Hybrid Post-Quantum protects against future quantum decryption of recorded ephemeral shares — you want both!',
    classQuestion: {
      q: 'Why did TLS 1.3 completely delete static RSA key exchange?',
      a: 'With static RSA, if a server’s private certificate key leaked years later, anyone who had recorded past encrypted sessions could retroactively decrypt every single one of them.',
    },
  },

  osiLayers: {
    id: 'osiLayers',
    title: 'Layer 3 Tunnels (VPNs) vs. Layer 4/7 (TLS)',
    shortLabel: 'Layer 3 vs Layer 7',
    category: 'Network Layers',
    summary:
      'Where encryption happens in the OSI network stack determines what stays visible on the wire and which applications get protected automatically.',
    analogy:
      'TLS (Layer 4/7) is putting a letter inside a locked briefcase — a postal worker can’t read the letter, but they can still see the home address and office floor on the shipping tag. IPsec / WireGuard (Layer 3) puts the ENTIRE delivery van (address tags and all) inside an armored truck driving between two headquarters.',
    howItWorks: [
      'TLS 1.3 runs on top of TCP (Layer 4) to protect one application stream (like HTTPS). Outer IP addresses and TCP port 443 stay visible.',
      'IPsec ESP (Tunnel Mode) and WireGuard operate at Layer 3 (Network): they encrypt the ENTIRE inner IP packet — hiding internal IP addresses, ports, DNS queries, SSH, and legacy apps automatically.',
      'In real life, layers stack! You very often run HTTPS (TLS 1.3) *inside* a corporate IPsec or WireGuard VPN tunnel.',
    ],
    examples: ['Layer 4/7: TLS 1.3, QUIC, SSH', 'Layer 3: IPsec ESP, WireGuard', 'Layer 2: MACsec, WPA3'],
    quantumImpact:
      'Both layers are actively adding post-quantum hybrids: TLS 1.3 uses X25519MLKEM768 directly in KeyShare, IPsec uses RFC 9370 IKE_INTERMEDIATE, and WireGuard mixes a 256-bit PSK.',
    comparisonTable: {
      headers: ['Dimension', 'TLS 1.3 (Layer 4/7)', 'IPsec IKEv2+ESP (Layer 3)', 'WireGuard (Layer 3)'],
      rows: [
        ['What It Encrypts', 'Single app stream (e.g., HTTP)', 'Entire IP packets (all apps/ports)', 'Entire IP packets (all apps/ports)'],
        ['Inner IPs & Ports', 'Visible in outer IP/TCP headers', 'Hidden inside ESP tunnel', 'Hidden inside UDP:51820 tunnel'],
        ['Handshake Speed', '1-RTT (very fast)', '2-RTT (3-RTT with RFC 9370 PQ)', '1-RTT (2 tiny fixed packets)'],
        ['Cipher Flexibility', 'Negotiated (AES-GCM, ChaCha20)', 'Highly configurable (enterprise)', 'Opinionated fixed modern suite'],
        ['Typical Use', 'Browsers, APIs, Microservices', 'Enterprise & Site-to-Site VPNs', 'Modern Road-Warrior & Mesh VPNs'],
      ],
    },
    classQuestion: {
      q: 'If you connect to a bank website (HTTPS) while connected to a WireGuard VPN, how many times is your HTTP data encrypted?',
      a: 'Twice! First at Layer 7 by TLS 1.3 (Browser ↔ Bank), and then that entire TCP/IP packet is wrapped and encrypted again at Layer 3 by WireGuard (Laptop ↔ VPN Server).',
    },
  },
};

export const CONCEPT_LIST = Object.values(CONCEPTS);
export const CONCEPT_CATEGORIES = ['All', 'Fundamentals', 'Key Exchange', 'Encryption & Integrity', 'Network Layers'];
