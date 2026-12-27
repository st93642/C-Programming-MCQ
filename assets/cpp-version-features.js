(function (root) {
  'use strict';
  var features = [
    { name: 'Structured bindings', version: 17, kind: 'Language', detail: 'Introduce names for components of an object.' },
    { name: 'std::optional', version: 17, kind: 'Library', detail: 'Represent a value that may be absent.' },
    { name: 'Concepts', version: 20, kind: 'Language', detail: 'Constrain template arguments.' },
    { name: 'Ranges', version: 20, kind: 'Library', detail: 'Apply algorithms to ranges and compose views.' },
    { name: 'std::span', version: 20, kind: 'Library', detail: 'View contiguous storage without owning it.' },
    { name: 'std::jthread', version: 20, kind: 'Library', detail: 'Join on destruction and support stop requests.' },
    { name: 'Coroutines', version: 20, kind: 'Language', detail: 'Suspend and resume with a promise type.' },
    { name: 'std::expected', version: 23, kind: 'Library', detail: 'Hold either a value or an error.' }
  ];
  root.cppVersionFeatures = {
    forVersion: function (version) {
      return features.map(function (feature) {
        return { name: feature.name, version: feature.version, kind: feature.kind,
          detail: feature.detail, available: feature.version <= Number(version) };
      });
    }
  };
})(globalThis);
