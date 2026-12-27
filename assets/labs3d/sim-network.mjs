/* --------------------------------------------------------------------------
   12. TCP/IP Encapsulation, Handshake & TLS 1.3 Network Stack (Lab P)
   -------------------------------------------------------------------------- */
export const NETWORK_SCENARIOS = {
  tcp_handshake: {
    id: 'tcp_handshake',
    label: 'TCP 3-Way Handshake',
    code: [
      '// Client (10.0.1.5:51420)  <--->  Server (93.184.216.34:443)',
      '1. Client -> Server: SYN          seq=100',
      '2. Server -> Client: SYN + ACK    seq=500, ack=101',
      '3. Client -> Server: ACK          seq=101, ack=501  // ESTABLISHED!',
      '4. Client -> Server: PSH + ACK    "GET / HTTP/1.1" (len=64)'
    ],
    lesson: {
      title: 'TCP 3-Way Handshake & Sequence Number Synchronization',
      summary: 'Before exchanging application bytes, TCP establishes full-duplex reliability with a 3-way handshake. Both peers choose random Initial Sequence Numbers (ISN) and acknowledge each other\'s ISN + 1 so lost or reordered segments can be detected.',
      takeaways: [
        'SYN consumes 1 virtual sequence number, which is why SYN-ACK replies with ack = client_seq + 1.',
        'Half-open SYN floods exhaust server SYN_RCVD backlog queues unless SYN cookies are enabled.',
        'ESTABLISHED state opens full-duplex reliable byte streams with sliding-window flow control.'
      ]
    },
    check: {
      prompt: 'If a TCP client sends SYN with seq = 100 and the server chooses ISN = 500, what seq and ack values does the server send in its SYN-ACK?',
      options: [
        'seq = 100, ack = 500',
        'seq = 500, ack = 101',
        'seq = 501, ack = 100',
        'seq = 0, ack = 0'
      ],
      correct: 1,
      explanation: 'The server sends its own ISN (seq = 500) and acknowledges the client\'s SYN (which consumes 1 sequence number) with ack = 100 + 1 = 101.'
    },
    steps: [
      {
        line: 2,
        label: '1. SYN (seq=100)',
        direction: 'c2s',
        clientState: 'SYN_SENT',
        serverState: 'LISTEN',
        packetTitle: 'TCP [SYN]',
        packetSub: 'seq=100 | win=65535',
        packetKind: 'active',
        layers: [
          { title: 'L4 TCP Header', sub: 'Flags=SYN | seq=100', state: 'active' },
          { title: 'L3 IPv4 Header', sub: '10.0.1.5 -> 93.184.216.34', state: 'ok' },
          { title: 'L2 Ethernet Frame', sub: 'MAC aa:01 -> gw:ff', state: 'muted' }
        ],
        desc: 'Client initiates connection with SYN flag and random ISN seq=100, transitioning to SYN_SENT.'
      },
      {
        line: 3,
        label: '2. SYN-ACK (seq=500, ack=101)',
        direction: 's2c',
        clientState: 'SYN_SENT',
        serverState: 'SYN_RCVD',
        packetTitle: 'TCP [SYN, ACK]',
        packetSub: 'seq=500 | ack=101',
        packetKind: 'purple',
        layers: [
          { title: 'L4 TCP Header', sub: 'SYN+ACK | seq=500 ack=101', state: 'purple' },
          { title: 'L3 IPv4 Header', sub: '93.184.216.34 -> 10.0.1.5', state: 'ok' },
          { title: 'L2 Ethernet Frame', sub: 'MAC gw:ff -> aa:01', state: 'muted' }
        ],
        desc: 'Server allocates half-open TCB (SYN_RCVD), selects ISN seq=500, and acknowledges client SYN with ack=101.'
      },
      {
        line: 4,
        label: '3. ACK (seq=101, ack=501)',
        direction: 'c2s',
        clientState: 'ESTABLISHED',
        serverState: 'ESTABLISHED',
        packetTitle: 'TCP [ACK]',
        packetSub: 'seq=101 | ack=501',
        packetKind: 'ok',
        layers: [
          { title: 'L4 TCP Header', sub: 'Flags=ACK | seq=101 ack=501', state: 'ok' },
          { title: 'L3 IPv4 Header', sub: '10.0.1.5 -> 93.184.216.34', state: 'ok' },
          { title: 'L2 Ethernet Frame', sub: 'MAC aa:01 -> gw:ff', state: 'muted' }
        ],
        desc: 'Client acknowledges server ISN (ack=501). Both endpoints enter ESTABLISHED; 3-way handshake complete (1 RTT)!'
      },
      {
        line: 5,
        label: '4. Data Transfer (HTTP GET)',
        direction: 'c2s',
        clientState: 'ESTABLISHED',
        serverState: 'ESTABLISHED',
        packetTitle: 'HTTP + TCP [PSH,ACK]',
        packetSub: 'seq=101 | len=64 B',
        packetKind: 'ok',
        layers: [
          { title: 'L7 HTTP/1.1 Payload', sub: 'GET / HTTP/1.1 (64 B)', state: 'ok' },
          { title: 'L4 TCP Header', sub: 'PSH+ACK | seq=101 ack=501', state: 'active' },
          { title: 'L3 IPv4 Header', sub: '10.0.1.5 -> 93.184.216.34', state: 'ok' },
          { title: 'L2 Ethernet Frame', sub: 'CRC32 FCS Verified', state: 'muted' }
        ],
        desc: 'Application payload streams reliably over the established TCP socket; next sequence number advances to 101 + 64 = 165.'
      }
    ]
  },

  encap: {
    id: 'encap',
    label: 'OSI / TCP-IP Encapsulation',
    code: [
      '// Sender encapsulates down L7 -> L4 -> L3 -> L2:',
      'L7 App:   [ "GET /index.html" ]',
      'L4 TCP:   [ Src:51420 Dst:443 | App ]         (Segment)',
      'L3 IPv4:  [ SrcIP DstIP | TTL=64 | Segment ]  (Packet)',
      'L2 Eth:   [ SrcMAC DstMAC | Packet | FCS ]    (Frame)'
    ],
    lesson: {
      title: 'How Routers Rewrite L2 Frames While Preserving End-to-End L3 IP',
      summary: 'Each network layer wraps the upper PDU with its own header. As the packet traverses an L3 Router, the router strips the incoming Ethernet L2 header, decrements IP TTL by 1, looks up the next hop, and wraps a fresh L2 Ethernet frame with new MAC addresses while keeping Source/Dest IP intact.',
      takeaways: [
        'PDU names by layer: L7 Data -> L4 Segment -> L3 Packet -> L2 Frame -> L1 Bits.',
        'L2 MAC addresses are hop-by-hop (rewritten at every router); L3 IP addresses stay end-to-end (unless NAT applies).',
        'TTL prevents infinite routing loops by dropping the packet and returning ICMP Time Exceeded at TTL == 0.'
      ]
    },
    check: {
      prompt: 'When an IPv4 packet passes through a standard L3 router (without NAT), which header fields are updated?',
      options: [
        'Source and Destination IP addresses are replaced with the router\'s IP',
        'L2 Source/Destination MAC addresses are rewritten for the next hop and IPv4 TTL is decremented by 1',
        'TCP port numbers are randomized',
        'HTTP headers are decrypted'
      ],
      correct: 1,
      explanation: 'A standard router decapsulates L2, decrements TTL (recomputing the IP header checksum), and re-encapsulates with new next-hop L2 MAC addresses while keeping L3 IPs unchanged.'
    },
    steps: [
      {
        line: 2,
        label: '1. Sender Encapsulates L7 -> L2',
        direction: 'c2s',
        clientState: 'ENCAPSULATING',
        serverState: 'WAITING',
        packetTitle: 'Ethernet Frame (154 B)',
        packetSub: 'L2+L3+L4+L7 | TTL=64',
        packetKind: 'active',
        layers: [
          { title: 'L7 App Data', sub: 'GET /index.html (64 B)', state: 'ok' },
          { title: 'L4 TCP Segment', sub: '51420 -> 443 (20 B)', state: 'active' },
          { title: 'L3 IPv4 Packet', sub: '10.0.1.5 -> 93.184.216.34 | TTL=64', state: 'purple' },
          { title: 'L2 Eth Frame', sub: 'MAC aa:01 -> rtr:01 (18 B)', state: 'warn' }
        ],
        desc: 'Client wraps L7 payload in TCP, IPv4 (TTL=64), and Ethernet L2 addressed to its default gateway router (rtr:01).'
      },
      {
        line: 4,
        label: '2. Router Hop: Rewrite L2 MAC, TTL-- ',
        direction: 'c2s',
        clientState: 'SENT',
        serverState: 'INBOUND',
        packetTitle: 'Routed Frame (TTL=63)',
        packetSub: 'New L2 MAC | Same L3 IP',
        packetKind: 'purple',
        layers: [
          { title: 'L7 App Data', sub: 'Unchanged payload', state: 'ok' },
          { title: 'L4 TCP Segment', sub: 'Unchanged 51420 -> 443', state: 'active' },
          { title: 'L3 IPv4 Packet', sub: 'Same IPs | TTL=63 (dec 1)', state: 'purple' },
          { title: 'L2 Eth (Rewritten)', sub: 'MAC rtr:02 -> srv:99', state: 'warn' }
        ],
        desc: 'Router strips old L2 frame, decrements TTL from 64 to 63, and wraps a fresh L2 Ethernet header toward srv:99.'
      },
      {
        line: 5,
        label: '3. Server Decapsulates L2 -> L7',
        direction: 'c2s',
        clientState: 'SENT',
        serverState: 'DELIVERED',
        packetTitle: 'Delivered to App Socket',
        packetSub: 'L2/L3/L4 headers stripped',
        packetKind: 'ok',
        layers: [
          { title: 'L7 App Socket', sub: 'Delivered "GET /index.html"', state: 'ok' },
          { title: 'L4 TCP Demux', sub: 'Matched port 443 socket', state: 'ok' },
          { title: 'L3 IP Verified', sub: 'DstIP == local host', state: 'muted' }
        ],
        desc: 'Server NIC verifies L2 FCS, kernel validates IPv4 & TCP checksums, and delivers clean L7 bytes to the HTTPS daemon.'
      }
    ]
  },

  tls13: {
    id: 'tls13',
    label: 'TLS 1.3 (1-RTT Handshake)',
    code: [
      '// TLS 1.3 (RFC 8446) cuts handshake latency to 1 RTT:',
      '1. Client -> Server: ClientHello + X25519 KeyShare',
      '2. Server -> Client: ServerHello + KeyShare + {Cert, Verify, Fin}',
      '3. Client -> Server: {Finished} + {Encrypted HTTP/2 Request}',
      '// Ephemeral ECDHE guarantees Perfect Forward Secrecy (PFS)!'
    ],
    lesson: {
      title: 'TLS 1.3: 1-RTT Handshake & Perfect Forward Secrecy',
      summary: 'TLS 1.3 removes legacy RSA key transport and sends an ephemeral X25519 Diffie-Hellman KeyShare right inside ClientHello. The server computes shared session keys immediately and encrypts even its X.509 Certificate in flight.',
      takeaways: [
        'TLS 1.3 completes in 1 RTT (down from 2 RTT in TLS 1.2) by guessing X25519 key-exchange parameters up front.',
        'Because session keys come from ephemeral ECDHE keys discarded after the session, stealing the server private key later cannot decrypt recorded traffic (PFS).',
        'AEAD ciphers (AES-256-GCM / ChaCha20-Poly1305) provide confidentiality and tamper-proof integrity together.'
      ]
    },
    check: {
      prompt: 'How does TLS 1.3 achieve Perfect Forward Secrecy (PFS) even if a server\'s long-term private key is compromised later?',
      options: [
        'It disables encryption after the handshake',
        'It derives session keys from ephemeral Diffie-Hellman (ECDHE) key pairs discarded after the session, using the private key only for authentication signatures',
        'It stores the shared key in DNS TXT records',
        'It uses MD5 hashing instead of AES'
      ],
      correct: 1,
      explanation: 'Ephemeral ECDHE keys exist only in volatile RAM for the handshake; the server\'s long-term key only signs CertificateVerify and cannot derive past session keys.'
    },
    steps: [
      {
        line: 2,
        label: '1. ClientHello + X25519 KeyShare',
        direction: 'c2s',
        clientState: 'HELLO_SENT',
        serverState: 'LISTEN',
        packetTitle: 'TLS ClientHello',
        packetSub: 'SNI + AES-GCM + KeyShare',
        packetKind: 'active',
        layers: [
          { title: 'TLS 1.3 ClientHello', sub: 'CipherSuites + X25519 PubKey', state: 'active' },
          { title: 'L4 TCP Port 443', sub: 'Reliable stream', state: 'muted' }
        ],
        desc: 'Client proposes TLS 1.3 AEAD ciphers and sends its ephemeral X25519 public key in the very first flight.'
      },
      {
        line: 3,
        label: '2. ServerHello + Encrypted Cert',
        direction: 's2c',
        clientState: 'VERIFYING_CERT',
        serverState: 'KEYS_DERIVED',
        packetTitle: 'ServerHello + {Cert}',
        packetSub: 'ECDHE Shared Secret Ready!',
        packetKind: 'purple',
        layers: [
          { title: 'Encrypted {Cert + Verify}', sub: 'AES-256-GCM Handshake Key', state: 'ok' },
          { title: 'TLS 1.3 ServerHello', sub: 'Server X25519 KeyShare', state: 'purple' },
          { title: 'L4 TCP Port 443', sub: '1st RTT return flight', state: 'muted' }
        ],
        desc: 'Server derives the ECDHE shared secret immediately, then encrypts its Certificate, Signature, and Finished MAC.'
      },
      {
        line: 4,
        label: '3. Client Finished + Encrypted App Data',
        direction: 'c2s',
        clientState: 'TLS_ESTABLISHED',
        serverState: 'TLS_ESTABLISHED',
        packetTitle: '{HTTP/2 Encrypted}',
        packetSub: 'AES-256-GCM | PFS Active',
        packetKind: 'ok',
        layers: [
          { title: 'AEAD App Record', sub: 'Encrypted HTTP/2 + Auth Tag', state: 'ok' },
          { title: 'Client {Finished}', sub: 'Handshake transcript MAC', state: 'ok' },
          { title: 'L4 TCP Port 443', sub: 'Protected end-to-end', state: 'muted' }
        ],
        desc: 'Client verifies CA certificate chain, sends Finished, and immediately pipelines encrypted HTTP/2 application data!'
      }
    ]
  },

  congestion: {
    id: 'congestion',
    label: 'TCP Congestion Control (AIMD)',
    code: [
      '// Slow Start: cwnd doubles every RTT (1 -> 2 -> 4 -> 8 MSS)',
      '// 3 Duplicate ACKs (Packet Loss detected):',
      'ssthresh = cwnd / 2;  // Halve threshold (8 -> 4 MSS)',
      'cwnd     = ssthresh;  // Fast Recovery + linear AIMD (+1/RTT)'
    ],
    lesson: {
      title: 'TCP Slow Start, Packet Loss & Additive Increase / Multiplicative Decrease',
      summary: 'To avoid collapsing shared internet routers, TCP starts cautiously (Slow Start, doubling cwnd each RTT) until packet loss signals congestion. Upon 3 duplicate ACKs, TCP Fast Retransmit halves cwnd immediately (Multiplicative Decrease) and probes gently by +1 MSS per RTT.',
      takeaways: [
        'Slow Start actually grows exponentially (1, 2, 4, 8 MSS) until hitting ssthresh or packet loss.',
        '3 Duplicate ACKs indicate a single dropped packet while subsequent packets still arrive (milder than a full timeout).',
        'A hard Retransmission Timeout (RTO) drops cwnd all the way back to 1 MSS.'
      ]
    },
    check: {
      prompt: 'During TCP Reno congestion control, what triggers Fast Retransmit and cuts cwnd in half without waiting for a full timeout?',
      options: [
        'Receiving 3 duplicate ACKs for the same sequence number',
        'Receiving a DNS reply',
        'Closing the browser tab',
        'Increasing the Ethernet MTU'
      ],
      correct: 0,
      explanation: 'Three duplicate ACKs signal that later packets are arriving out-of-order around one missing segment, triggering immediate Fast Retransmit and halving cwnd.'
    },
    steps: [
      {
        line: 1,
        label: '1. Slow Start (cwnd = 2 -> 4 MSS)',
        direction: 'c2s',
        clientState: 'SLOW_START',
        serverState: 'ACKING',
        packetTitle: 'Burst: 4 Segments',
        packetSub: 'cwnd=4 MSS | ssthresh=16',
        packetKind: 'active',
        layers: [
          { title: 'Congestion Window', sub: 'cwnd = 4 MSS (2x per RTT)', state: 'active' },
          { title: 'Router Queue', sub: 'Queue depth: 35% (Healthy)', state: 'ok' }
        ],
        desc: 'Slow Start doubles cwnd every RTT as ACKs arrive cleanly: 1 -> 2 -> 4 MSS.'
      },
      {
        line: 2,
        label: '2. Queue Overflow -> Packet #6 Dropped!',
        direction: 'c2s',
        clientState: 'LOSS_DETECT',
        serverState: '3x DUP ACK',
        packetTitle: 'DROP! Seg #6 Lost',
        packetSub: 'cwnd=8 MSS | 3 Dup ACKs!',
        packetKind: 'danger',
        layers: [
          { title: 'Router Buffer Full', sub: 'Dropped Segment #6!', state: 'danger' },
          { title: '3x Duplicate ACK', sub: 'Server repeats ack=#6', state: 'warn' }
        ],
        desc: 'CONGESTION: At cwnd=8 MSS, the bottleneck router overflows and drops Seg #6. Server sends 3 duplicate ACKs!'
      },
      {
        line: 4,
        label: '3. Fast Retransmit & AIMD Recovery',
        direction: 'c2s',
        clientState: 'CONG_AVOID',
        serverState: 'RECOVERED',
        packetTitle: 'Retransmit Seg #6',
        packetSub: 'cwnd=4 -> 5 MSS (+1/RTT)',
        packetKind: 'ok',
        layers: [
          { title: 'Multiplicative Decrease', sub: 'ssthresh = 4 | cwnd = 4', state: 'ok' },
          { title: 'Additive Increase', sub: 'Linear +1 MSS per RTT', state: 'active' }
        ],
        desc: 'Client immediately retransmits Seg #6, cuts cwnd in half to 4 MSS, and grows linearly (+1 MSS/RTT) in Congestion Avoidance.'
      }
    ]
  }
};

export function summarizeNetworkStep(scenarioId, stepIdx) {
  const sc = NETWORK_SCENARIOS[scenarioId] || NETWORK_SCENARIOS.tcp_handshake;
  const clamped = Math.max(0, Math.min(stepIdx, sc.steps.length - 1));
  const st = sc.steps[clamped];
  return {
    scenarioId: sc.id,
    stepIdx: clamped,
    totalSteps: sc.steps.length,
    direction: st.direction,
    clientState: st.clientState,
    serverState: st.serverState,
    layerCount: st.layers.length,
    hasHazard: st.packetKind === 'danger',
    step: st,
    scenario: sc
  };
}
