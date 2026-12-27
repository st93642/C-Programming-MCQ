/* --------------------------------------------------------------------------
   4. 3D SOC Network Topology & SIEM Packet Attack Simulator
   -------------------------------------------------------------------------- */
export const SOC_NODES = [
  { id: 'ext', label: 'External Host', ip: '198.51.100.44', role: 'Untrusted WAN', x: -4.4, z: 0.4, kind: 'external' },
  { id: 'fw', label: 'Perimeter Firewall', ip: '10.0.0.1', role: 'WAF / IPS Gateway', x: -1.8, z: 0.4, kind: 'firewall' },
  { id: 'dmz', label: 'DMZ Web Server', ip: '10.0.10.22', role: 'NGINX / SSH', x: 0.8, z: -1.6, kind: 'server' },
  { id: 'ad', label: 'Internal AD / File', ip: '10.0.20.10', role: 'SMB / Kerberos', x: 3.4, z: -0.6, kind: 'server' },
  { id: 'ws', label: 'Workstation 07', ip: '10.0.20.87', role: 'Endpoint EDR', x: 0.9, z: 2.1, kind: 'workstation' },
  { id: 'siem', label: 'SIEM Collector', ip: '10.0.99.5', role: 'Splunk / Sentinel', x: 3.4, z: 2.0, kind: 'siem' }
];

export const SOC_SCENARIOS = {
  ssh_brute: {
    id: 'ssh_brute',
    label: 'SSH Brute Force',
    mitre: 'T1110.001 Brute Force',
    path: ['ext', 'fw', 'dmz'],
    telemetryPath: ['dmz', 'siem'],
    queryLang: 'Splunk SPL',
    query: 'index=linux sourcetype=linux_secure "Failed password" | stats count by src_ip, user | where count >= 5 | sort -count',
    summary: 'External host 198.51.100.44 floods TCP/22 on the DMZ web server with rapid invalid SSH logins. Enabling the IPS rate-limit rule drops the attack at the Perimeter Firewall while alerting the SIEM.',
    check: {
      prompt: 'Which Linux log file records SSH authentication failures inspected by the Splunk query above?',
      options: [
        '/var/log/auth.log (or /var/log/secure)',
        '/etc/fstab',
        '/proc/cpuinfo',
        '/var/log/cron.pid'
      ],
      correct: 0,
      explanation: 'Debian/Ubuntu writes sshd auth events to /var/log/auth.log, while RHEL/CentOS writes them to /var/log/secure.'
    },
    buildEvent(defenseEnabled, seq) {
      if (defenseEnabled) {
        return {
          status: 'blocked',
          severity: 'MEDIUM',
          hopLimit: 1,
          log: `[IPS-BLOCK #${seq}] action=DROP src=198.51.100.44 dst=10.0.10.22 dport=22 rule=SSH_RATE_LIMIT_5_PER_60S`
        };
      }
      return {
        status: 'compromised',
        severity: 'HIGH',
        hopLimit: 2,
        log: `[sshd #${seq}] Failed password for invalid user admin from 198.51.100.44 port ${44100 + seq} ssh2 (attempt ${seq})`
      };
    }
  },

  lateral_smb: {
    id: 'lateral_smb',
    label: 'Lateral Movement (SMB)',
    mitre: 'T1021.002 SMB/Admin Shares',
    path: ['ws', 'ad'],
    telemetryPath: ['ad', 'siem'],
    queryLang: 'Sentinel KQL',
    query: 'SecurityEvent | where EventID in (4624, 4625) and LogonType == 3 | summarize Failures=countif(EventID==4625), Hosts=dcount(Computer) by IpAddress | where Failures > 4',
    summary: 'A compromised workstation attempts Type-3 network logons across SMB/445 toward the Internal AD controller. Enabling Endpoint EDR containment isolates lateral SMB traffic before credentials are abused.',
    check: {
      prompt: 'In Windows Security Event 4624/4625, what does LogonType 3 indicate?',
      options: [
        'Interactive local keyboard login',
        'Network logon (such as SMB share or remote service authentication)',
        'Screen unlock from sleep',
        'BIOS firmware boot'
      ],
      correct: 1,
      explanation: 'LogonType 3 represents a Network logon (e.g., accessing SMB/IPC$ shares), which is a primary indicator of lateral movement when paired with rapid 4625 failures.'
    },
    buildEvent(defenseEnabled, seq) {
      if (defenseEnabled) {
        return {
          status: 'blocked',
          severity: 'MEDIUM',
          hopLimit: 0,
          log: `[EDR-CONTAIN #${seq}] Host=WS-07 action=QUARANTINE_SMB dst=10.0.20.10:445 rule=LATERAL_PTH_GUARD`
        };
      }
      return {
        status: 'compromised',
        severity: 'CRITICAL',
        hopLimit: 1,
        log: `[WinEvent 4625 #${seq}] LogonType=3 Account=svc_backup SrcIP=10.0.20.87 Dst=10.0.20.10 Share=\\\\ADMIN$`
      };
    }
  },

  dns_exfil: {
    id: 'dns_exfil',
    label: 'DNS Tunneling Exfil',
    mitre: 'T1048.003 Exfiltration Over DNS',
    path: ['ws', 'fw', 'ext'],
    telemetryPath: ['fw', 'siem'],
    queryLang: 'Elastic KQL',
    query: 'event.category: "network" and dns.question.type: "TXT" and dns.question.name: *.*.*.* and network.bytes > 256',
    summary: 'Malware on Workstation 07 encodes stolen data inside high-entropy subdomains sent via UDP/53 to an external C2 resolver. Enabling DNS Sinkhole inspection blocks anomalous subdomain labels at the firewall.',
    check: {
      prompt: 'What is the strongest log indicator of DNS tunneling exfiltration?',
      options: [
        'Short standard A-record lookups for corporate domains',
        'High-entropy, unusually long subdomain labels with high query volume to a single base domain',
        'A single NTP clock sync packet once per hour',
        'HTTP 304 Not Modified responses'
      ],
      correct: 1,
      explanation: 'DNS tunneling packs hex or base32 encoded chunks into long, random-looking subdomain labels sent repeatedly to an attacker-controlled authoritative domain.'
    },
    buildEvent(defenseEnabled, seq) {
      if (defenseEnabled) {
        return {
          status: 'blocked',
          severity: 'HIGH',
          hopLimit: 1,
          log: `[DNS-SINKHOLE #${seq}] action=NXDOMAIN src=10.0.20.87 qname=7f9a2c8e1b04.exfil.bad.test entropy=4.42`
        };
      }
      return {
        status: 'compromised',
        severity: 'CRITICAL',
        hopLimit: 2,
        log: `[DNS-QUERY #${seq}] src=10.0.20.87 dst=198.51.100.44:53 type=TXT qname=9c4e71a8f02d${seq}.c2.bad.test bytes=412`
      };
    }
  },

  sqli_waf: {
    id: 'sqli_waf',
    label: 'SQL Injection & WAF',
    mitre: 'T1190 Exploit Public-Facing App',
    path: ['ext', 'fw', 'dmz'],
    telemetryPath: ['dmz', 'siem'],
    queryLang: 'Splunk SPL',
    query: 'index=web sourcetype=access_combined (uri_query="*UNION*SELECT*" OR uri_query="*OR*1=1*") | stats count, values(status) by clientip, uri_path',
    summary: 'An attacker sends UNION SELECT payloads against /api/search on the DMZ web server. Toggling the WAF rule intercepts SQLi signatures at the perimeter before queries hit the backend database.',
    check: {
      prompt: 'Aside from a perimeter WAF, what is the primary code-level fix that eliminates SQL injection in C++/backend services?',
      options: [
        'Hiding the form input with CSS',
        'Parameterized queries / prepared statements separating SQL code from user data',
        'Base64-encoding the database password',
        'Increasing TCP keepalive timeouts'
      ],
      correct: 1,
      explanation: 'Prepared statements bind user input strictly as typed parameters so the SQL parser never interprets input characters as SQL syntax.'
    },
    buildEvent(defenseEnabled, seq) {
      if (defenseEnabled) {
        return {
          status: 'blocked',
          severity: 'MEDIUM',
          hopLimit: 1,
          log: `[WAF-403 #${seq}] Blocked SQLi signature src=198.51.100.44 uri="/items?id=1%20UNION%20SELECT" rule=OWASP_942100`
        };
      }
      return {
        status: 'compromised',
        severity: 'CRITICAL',
        hopLimit: 2,
        log: `[NGINX-200 #${seq}] 198.51.100.44 GET /items?id=1%20OR%201=1-- 200 18420 bytes (DATA LEAK!)`
      };
    }
  }
};
