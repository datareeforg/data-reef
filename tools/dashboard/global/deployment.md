# Deployment Instructions (Firebase + Cloud Functions)

1. Prereqs:
   - Node 18+
   - Firebase CLI
   - GCP project with Billing enabled (for Puppeteer)
   - Service account with Storage and Firestore permissions

2. Environment:
   - Set env vars: API_KEYS, UNSTAT_BASE (server), PAYLOAD_SECRET
   - In Cloud Functions, install puppeteer-core + chrome-aws-lambda if using serverless (adjust pdfGenerator.js accordingly)

3. Steps:
   - firebase init (hosting + functions + firestore)
   - copy cloud-functions/index.js to functions/src and the services folder to functions/src/services
   - npm install dependencies in functions: firebase-admin, express, puppeteer (or puppeteer-core + chrome-aws-lambda), node-fetch
   - deploy: firebase deploy --only functions,hosting

4. Security:
   - Do not expose LLM keys to client; host LLM proxy behind functions.
   - Use API keys for server-to-server ingestion endpoints.