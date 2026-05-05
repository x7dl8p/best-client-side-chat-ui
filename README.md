# Routstr Chat

A pure client-side, premium AI chat interface built with Next.js and the Vercel AI SDK.

## Features

- **Bring Your Own Key (BYOK)**: Connect directly to OpenAI, Anthropic, and Google Gemini using your own API keys.
- **Purely Client-Side**: No backend, no proxy, no data collection. Your conversations and keys are stored only in your browser.
- **Multimodal Support**: Upload images and documents to chat with them.
- **Premium UI**: Rich, dark-mode first design with smooth animations and streaming responses.
- **Privacy Focused**: All state is managed locally via `localStorage` and `indexedDB`.

## Getting Started

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:3001](http://localhost:3001) in your browser.
5.  Go to **Settings > API Keys** to add your provider keys.

## Deployment

The app is optimized for static export. To build the static site:

```bash
npm run build
```

The output will be in the `out/` directory, which can be hosted on any static web host.

## License

MIT
