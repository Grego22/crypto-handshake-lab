# Crypto Handshake & Tunnel Lab

An interactive, college-classroom-friendly web application for teaching and exploring **key exchange**, **hybrid post-quantum cryptography**, **symmetric vs. asymmetric encryption**, and **OSI Layer 3 vs. Layer 4/7 network tunnels**.

## What You Can Teach & Explore

- **Point-and-Click Endpoint Builder**: Independently pick any **Left Endpoint** (Web Browser, Smartphone App, Remote Laptop, Branch Office Router, Microservice A, IoT Sensor Hub) and **Right Endpoint** (Web Server, Cloud API Gateway, Corporate VPN Gateway, HQ Firewall, Microservice B, Home VPN Server) — with automatic teaching notes (such as mTLS activation, OS-level Layer 3 tunneling beneath browsers, and ChaCha20 vs. AES hardware trade-offs).
- **Multi-Layer Protocol Comparison**:
  - **TLS 1.3** *(Layer 4 / 7)* — Classical ECDHE & Hybrid Post-Quantum (`X25519 + ML-KEM-768`), 1-RTT handshake, encrypted certificates, and AES-GCM / ChaCha20-Poly1305.
  - **IPsec IKEv2 + ESP** *(Layer 3 Tunnel)* — Full inner IP packet encapsulation, `IKE_SA_INIT`, RFC 9370 `IKE_INTERMEDIATE` post-quantum mixing, `IKE_AUTH`, and ESP Tunnel Mode.
  - **WireGuard** *(Layer 3 Noise_IK VPN)* — Fixed 2-packet handshake, Curve25519 + optional 256-bit Pre-Shared Key for post-quantum confidentiality, and cryptokey routing.
- **Classroom Mode vs. RFC Spec Mode**: Toggle plain-English explanations & lecture analogies on or off, plus a **Projector Light Mode** for bright lecture halls.
- **Clickable Concept Explainers & Study Guide**: Deep, intuitive explainers for Symmetric vs. Asymmetric Crypto, Diffie-Hellman Key Exchange, Hybrid Post-Quantum, HKDF, AEAD, Certificates & Signatures, Perfect Forward Secrecy, and Layer 3 vs. Layer 7 — complete with classroom discussion Q&A.
- **Live Browser WebCrypto Playground**: Run genuine browser-executed **ECDH P-256 → HKDF-SHA256 → AES-GCM** encryption on your own text, flip 1 bit on the wire to watch AEAD authentication fail in real time, and play with an interactive small-prime Diffie-Hellman math simulator.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```
