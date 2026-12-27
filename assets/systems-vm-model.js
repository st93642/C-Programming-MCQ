(function (root) {
  'use strict';
  var pages = {
    0x12: { ppn: 0x05, writable: true },
    0x34: { ppn: 0x1a, writable: false },
    0x78: { ppn: 0x09, writable: true },
    0x9a: { ppn: 0x2a, writable: true }
  };
  var examples = [
    { address: 0x1234, access: 'read' }, { address: 0x12ab, access: 'read' },
    { address: 0x3408, access: 'read' }, { address: 0x3408, access: 'write' },
    { address: 0x5601, access: 'read' }, { address: 0x7802, access: 'read' },
    { address: 0x1234, access: 'read' }
  ];
  function hex(value, width) { return value.toString(16).toUpperCase().padStart(width, '0'); }
  function copy(entries) {
    return entries.map(function (e) { return { vpn: e.vpn, ppn: e.ppn, writable: e.writable }; });
  }
  function translate(address, access, entries, useTlb) {
    if (!Number.isInteger(address) || address < 0 || address > 0xffff || !['read', 'write'].includes(access))
      throw new RangeError('Use a 16-bit address and a read or write access.');
    var vpn = address >>> 8, offset = address & 0xff;
    var tlb = useTlb ? copy(entries) : [], frames = [], mapping = null;
    function record(phase, message, physical) {
      frames.push({ phase: phase, message: message, tlb: copy(tlb),
        physical: physical == null ? null : physical });
    }
    record('split', 'Split the virtual address into an 8-bit VPN and an 8-bit offset.');
    var index = useTlb ? tlb.findIndex(function (e) { return e.vpn === vpn; }) : -1;
    if (useTlb && index >= 0) {
      mapping = tlb[index];
      record('hit', 'TLB hit for VPN 0x' + hex(vpn, 2) + '. The cached mapping contains the permissions.');
    } else {
      record(useTlb ? 'miss' : 'bypass', useTlb ? 'TLB miss. Look up the page table.' : 'TLB disabled. Look up the page table.');
      mapping = pages[vpn] || null;
      record('walk', mapping ? 'The page table maps this VPN to PPN 0x' + hex(mapping.ppn, 2) + '.' :
        'The page table has no valid mapping for this VPN.');
    }
    var status;
    if (!mapping) {
      status = 'unmapped';
      record('fault', 'Page fault for an unmapped page. No physical address is produced.');
    } else if (access === 'write' && !mapping.writable) {
      status = 'protection';
      record('fault', 'Write permission is denied. No physical address is produced.');
    } else {
      status = 'ok';
      record('permission', 'The mapping permits this ' + access + '.');
      if (useTlb) {
        if (index >= 0) {
          var recent = tlb.splice(index, 1)[0];
          tlb.unshift(recent);
          record('update', 'Mark the hit as most recently used.');
        } else {
          var evicted = tlb.length === 2 ? tlb.pop() : null;
          tlb.unshift({ vpn: vpn, ppn: mapping.ppn, writable: mapping.writable });
          record('update', evicted ? 'Fill the TLB and evict least-recent VPN 0x' + hex(evicted.vpn, 2) + '.' :
            'Fill an unused TLB entry.');
        }
      }
      var physical = (mapping.ppn << 8) | offset;
      record('physical', 'Combine PPN 0x' + hex(mapping.ppn, 2) + ' and offset 0x' + hex(offset, 2) +
        ' to obtain physical address 0x' + hex(physical, 4) + '.', physical);
    }
    return { address: address, access: access, vpn: vpn, offset: offset, status: status,
      frames: frames, nextTlb: copy(tlb) };
  }
  root.systemsVm = { pages: pages, examples: examples, hex: hex, translate: translate };
})(globalThis);
