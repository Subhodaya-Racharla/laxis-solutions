"use client";

import Script from "next/script";
import { createElement } from "react";

// Public id of the "Laxis Website Assistant" agent in ElevenLabs.
const AGENT_ID = "agent_9601mb5v8r2beg0rb2sahc38gzmf";

export default function AiAssistant() {
  return (
    <>
      {createElement("elevenlabs-convai", { "agent-id": AGENT_ID })}
      <Script
        src="https://unpkg.com/@elevenlabs/convai-widget-embed"
        strategy="lazyOnload"
      />
    </>
  );
}
