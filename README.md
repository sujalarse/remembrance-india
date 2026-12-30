# Remembrance
War Memorial & Martyr Story Digital Preservation Platform

Open this directory in VS Code. With Node installed, open Terminal → New Terminal and run `node serve.cjs`. Open http://127.0.0.1:4176 and stop with Ctrl+C. There are no npm dependencies.

## Product requirements
Citizens, families and students can search across service profiles, memorials and historical narratives. Researchers can combine origin, conflict, year and unit filters, open details and follow sources. The gallery links images and a service document to their context. Only public historical material belongs here. Never commit personal submissions, credentials, sensitive information or unreviewed drafts. No comments or live operational data.

## Architecture
```mermaid
flowchart LR
Reader --> Pages[GitHub Pages]
Pages --> Browser[Local search and detail views]
Editor --> Review[Admin review form]
Review --> API[GitHub Contents API]
API --> Git[Versioned records.json]
Git --> Pages
```
## Logical data model
```mermaid
erDiagram
  EDITOR ||--o{ REVISION : signs
  REVISION ||--|{ RECORD : snapshots
  MEDIA ||--o{ RECORD : illustrates
  RECORD {
    string id PK
    string type
    string title
    string state
    string year
    string war
    string rank
    string unit
    date born
    date died
    string place
    string body
    string source
    string image FK
    boolean verified
  }
  MEDIA {
    string key PK
    string creator
    string file
    string license
  }
```
## Publication
Serve the main branch root using GitHub Pages. For a fork change repo in editor.js. Only trusted repository writers may edit. Use Admin in the footer on the trusted deployment. Use a temporary fine-grained token scoped to this repository with Contents read/write. Never share it. Review every fact, source and media choice before checking approval. Publish commits immediately. Signing out clears the in-memory session. Revoke the token after use. Keep a separate offline clone for recovery. Restore a known good records.json from history and commit to recover.

Photographs are resized Wikimedia Commons files. See archive.js and each photograph for source, author and licence. Adapted CC BY-SA files retain their respective licences. The collection is selective. Dates and narratives link to public references. The editor and reviewer are the same role.

## Acceptance checks
Search Batra, open his profile, check the source, then filter Profiles by 1999 and Uttar Pradesh for Pandey. Clear filters to recover all entries. Open each directory and check narrow screens. Test publishing on a fork. Target a load under three seconds. Check Pages status and test the public URL after changes. Record counts are available in Admin. Visitor tracking and uptime monitoring are not enabled.
