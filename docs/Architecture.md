# Architecture

The browser and extension import the same ES module as the Node CLI. The FastAPI companion calls the CLI with standard input for JSON summaries. This keeps detection behavior in one place. Input is never passed as a shell argument.

```mermaid
flowchart TD
  A[Text PDF] --> B[Local Python extractor]
  B --> C[Browser editor]
  C --> D[JavaScript rules]
  E[CLI or extension] --> D
  D --> F[Evidence report]
  F --> G[Summary without input]
  F --> H[Masked text and labels]
  H --> I[Optional local AI analysis]
```

The PDF endpoint returns extracted text to the local tab. The browser applies the same rules as for pasted text. The static web UI uses PDF.js and Tesseract.js for documents and screenshots. URLs are parsed locally. No remote link content is fetched. Users can inspect the extracted text before relying on any result.

The optional browser LanguageModel API receives a fixed prompt, category labels and up to 2,200 characters of masked input. It runs only on request when a model is already available. Generated suggestions are separate from the status. Clearing or changing input invalidates pending UI updates.

See the [v2 guide](../app/README.md) for browser scanning, context, privacy and integration details.
