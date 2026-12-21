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
  F --> H[Category names only]
  H --> I[Optional local AI questions]
```

The PDF endpoint returns extracted text to the local tab. The browser applies the same rules as for pasted text. No OCR, link fetching, signature validation or image analysis occurs. Users can inspect the extracted text before relying on any result.

The optional browser LanguageModel API receives a fixed prompt and predefined category names. It runs only on request when a model is already available. Generated questions are separate from the status. Clearing or changing input invalidates pending UI updates.
