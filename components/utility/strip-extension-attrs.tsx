import Script from "next/script";

const STRIP_EXTENSION_ATTRS_SCRIPT = `
(function () {
  var ATTR = "bis_skin_checked";
  var strip = function (root) {
    try {
      var scope = root && root.querySelectorAll ? root : document;
      if (scope.nodeType === 1 && scope.hasAttribute && scope.hasAttribute(ATTR)) {
        scope.removeAttribute(ATTR);
      }
      var nodes = scope.querySelectorAll("[" + ATTR + "]");
      for (var i = 0; i < nodes.length; i++) nodes[i].removeAttribute(ATTR);
    } catch (e) {}
  };
  strip(document);
  var observer = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      var mutation = mutations[i];
      if (mutation.type === "attributes" && mutation.attributeName === ATTR && mutation.target) {
        mutation.target.removeAttribute(ATTR);
      }
      if (mutation.addedNodes) {
        for (var j = 0; j < mutation.addedNodes.length; j++) strip(mutation.addedNodes[j]);
      }
    }
  });
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [ATTR]
  });
  var ticks = 0;
  var intervalId = setInterval(function () {
    strip(document);
    ticks += 1;
    if (ticks > 40) clearInterval(intervalId);
  }, 50);
  setTimeout(function () {
    observer.disconnect();
    clearInterval(intervalId);
  }, 10000);
})();
`;

export function StripExtensionAttrs() {
  return (
    <Script id="strip-extension-attrs" strategy="beforeInteractive">
      {STRIP_EXTENSION_ATTRS_SCRIPT}
    </Script>
  );
}
