# XXXTA design preview

Use Node 22. Run npm ci, then npm run dev and open the local URL printed by Vite. Run npm run build to generate dist.

Use demo@example.com and Preview123 at /auth. Only use sample data. The local Axios adapter in src/lib/preview.js simulates a session and profile data. Refreshing resets edits. No live accounts, payments, messaging, AI, moderation or database are connected. Replace the adapter and configure the API and WebSocket origins before any production use.

The React screens and compiled stylesheet come from the supplied static preview. Images are local. Google Fonts requires internet access. The Emergent hosting banner is excluded. Discover filter state was repaired. New style rules can be appended to src/index.css. The original Tailwind build configuration was unavailable.

# church
