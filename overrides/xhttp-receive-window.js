// Clash Party / FlClash override: set the HTTP/2 per-stream receive window for XHTTP nodes.
// Requires a mihomo core with xhttp-opts.max-receive-buffer-per-stream (Alpha 5807ee0 or later).
const MAX_RECEIVE_BUFFER_PER_STREAM = 32 << 20; // 32 MiB

function patchNode(node) {
  if (!node || node.network !== 'xhttp') return;
  const opts = node['xhttp-opts'] || (node['xhttp-opts'] = {});
  // Keep values written in the subscription, including an explicit 0.
  if (opts['max-receive-buffer-per-stream'] == null) {
    opts['max-receive-buffer-per-stream'] = MAX_RECEIVE_BUFFER_PER_STREAM;
  }
}

function main(config) {
  (config.proxies || []).forEach(patchNode);
  // Remote and file providers are loaded by the core; only inline payloads are visible here.
  for (const provider of Object.values(config['proxy-providers'] || {})) {
    if (provider && provider.type === 'inline') (provider.payload || []).forEach(patchNode);
  }
  return config;
}
