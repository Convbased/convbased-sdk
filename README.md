# Convbased SDK

Browser SDK for real-time voice conversion, file conversion, and text-to-speech, with a Raspberry Pi Bluetooth integration.

```bash
npm install @convbased/sdk
```

Keep your API key on the backend. In the browser, use `auth.tokenProvider` to request short-lived tokens from your backend. The [SDK guide](packages/sdk-js/README.md) covers permissions, audio playback and task recovery.

| Path | Contents |
| --- | --- |
| [packages/sdk-js](packages/sdk-js/) | Browser SDK published as `@convbased/sdk`. |
| [integrations/raspberry-pi](integrations/raspberry-pi/) | Pi 4 Bluetooth HFP voice-conversion integration. |
| [examples](examples/) | H5 and TypeScript examples. |

## Raspberry Pi

A Pi 4 acts as an HFP headset named **Convbased Mic**. A USB headset provides local capture and playback; the phone call receives the converted voice. Follow the [setup guide](integrations/raspberry-pi/README.md) for Debian 13 arm64, Node.js 20, BlueZ, PipeWire, and WirePlumber.

## Development

```bash
npm ci --no-audit --no-fund
npm test
npm run typecheck
npm run check --workspace convbased-raspberry-pi
git diff --check
```

On Linux, run `./integrations/raspberry-pi/bluetooth-mic/check.sh` for Bash and Python checks.

- [Developer documentation](https://docs.weights.chat/)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)
- [MIT license](LICENSE)
