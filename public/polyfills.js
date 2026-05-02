(function() {
  // Polyfill Iterator.prototype.toArray for browsers that don't support ES2025 Iterator Helpers
  // Required by React 19.2.0 internals
  if (typeof Iterator !== 'undefined' && Iterator.prototype && !Iterator.prototype.toArray) {
    Iterator.prototype.toArray = function() { return Array.from(this); };
  }

  // Patch Map iterator methods to include toArray
  if (typeof Map !== 'undefined') {
    var origValues = Map.prototype.values;
    var origKeys = Map.prototype.keys;
    var origEntries = Map.prototype.entries;

    function addToArray(iter) {
      if (iter && typeof iter.toArray !== 'function') {
        iter.toArray = function() { return Array.from(this); };
      }
      return iter;
    }

    try {
      var testMap = new Map();
      var testIter = testMap.values();
      if (typeof testIter.toArray !== 'function') {
        Map.prototype.values = function() { return addToArray(origValues.call(this)); };
        Map.prototype.keys = function() { return addToArray(origKeys.call(this)); };
        Map.prototype.entries = function() { return addToArray(origEntries.call(this)); };
      }
    } catch(e) {}
  }

  // Patch Set iterator methods as well
  if (typeof Set !== 'undefined') {
    var origSetValues = Set.prototype.values;
    var origSetKeys = Set.prototype.keys;
    var origSetEntries = Set.prototype.entries;

    function addToArraySet(iter) {
      if (iter && typeof iter.toArray !== 'function') {
        iter.toArray = function() { return Array.from(this); };
      }
      return iter;
    }

    try {
      var testSet = new Set();
      var testSetIter = testSet.values();
      if (typeof testSetIter.toArray !== 'function') {
        Set.prototype.values = function() { return addToArraySet(origSetValues.call(this)); };
        Set.prototype.keys = function() { return addToArraySet(origSetKeys.call(this)); };
        Set.prototype.entries = function() { return addToArraySet(origSetEntries.call(this)); };
      }
    } catch(e) {}
  }
})();
