import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const missingUrl = !import.meta.env.VITE_SUPABASE_URL
const missingKey = !import.meta.env.VITE_SUPABASE_ANON_KEY

if (missingUrl || missingKey) {
  document.getElementById('root')!.innerHTML = `
    <div style="font-family:system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;gap:16px;padding:32px;text-align:center;background:#fdf8f0">
      <div style="font-size:48px">⚙️</div>
      <h1 style="font-size:20px;font-weight:700;color:#1a1712;margin:0">Missing Supabase credentials</h1>
      <p style="color:#5c5248;margin:0;max-width:360px;line-height:1.5">
        Create a <code style="background:#f2f0ec;padding:2px 6px;border-radius:4px">.env.local</code> file in the
        <code style="background:#f2f0ec;padding:2px 6px;border-radius:4px">grace-connect/</code> folder with:
      </p>
      <pre style="background:#f2f0ec;padding:16px;border-radius:8px;font-size:13px;text-align:left;color:#3f392f">${[
        missingUrl ? 'VITE_SUPABASE_URL=https://your-project.supabase.co' : '',
        missingKey ? 'VITE_SUPABASE_ANON_KEY=your-anon-key' : '',
      ].filter(Boolean).join('\n')}</pre>
      <p style="color:#a89e8e;font-size:13px;margin:0">Find these in Supabase → Project Settings → API, then restart the dev server.</p>
    </div>
  `
} else {
  import('./App.tsx').then(({ default: App }) => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
}

