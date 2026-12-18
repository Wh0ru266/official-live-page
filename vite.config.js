export default {
  base: '/official-live-page/',
  esbuild: { jsx: 'automatic' },
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.test/**'] } },
}
