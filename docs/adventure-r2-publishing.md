# Adventure media: R2 publication v1

This is a local, explicit publishing operation. No Cloudflare credentials are needed by Vercel. This initial version accepts the existing Klip ski collection and serves its existing H.264 MP4 files without further compression. It does not implement HLS or new UHD renditions.

## One-time owner setup

1. In [Cloudflare R2](https://dash.cloudflare.com/), enable R2 and review usage billing. Create a dedicated Standard bucket named `adventure-media`; keep other buckets empty or account for their usage separately. An 8,000,000,000 byte guard is a local publisher limit, not an account-wide billing cap. Do not enable paid extras.
2. Add a custom domain `media.sidhulyalkar.com` under the bucket settings. The domain must be in an eligible Cloudflare zone on the account. If the domain currently uses another DNS provider, do not change nameservers without first inventorying and preserving all existing website, mail, and verification records. Keep the Vercel site unchanged. Disable the public r2.dev URL when the custom domain is working.
3. Configure bucket CORS in the dashboard:

```json
[
  {
    "AllowedOrigins": ["https://sidhulyalkar.com", "https://www.sidhulyalkar.com", "http://localhost:3000"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["Range"],
    "ExposeHeaders": ["Content-Length", "Content-Range", "Accept-Ranges", "ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

4. Create an R2 S3-compatible Object Read & Write token scoped to that bucket. Store its access key and secret locally, never in Git, Vercel, screenshots or chat. Set R2_ACCOUNT_ID and AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY in your local shell using your secret manager. Install FFmpeg and install a recent boto3 in a dedicated virtual environment (`python -m pip install --upgrade boto3`).
5. Review R2 usage in the dashboard. The publisher checks all currently listed objects in this bucket, but cannot enforce account-wide GB-month, operations, other writers, or concurrent upload limits. Use one publisher at a time.

Official references: [pricing](https://developers.cloudflare.com/r2/pricing/), [public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/), [CORS](https://developers.cloudflare.com/r2/buckets/cors/), [S3 boto3](https://developers.cloudflare.com/r2/examples/aws/boto3/).

## Local workflow

Use the Klip branch supporting ski collection. First resolve owner conflicts, export approved exact trims, then run collection with the desired selection. Check that `keptButNotExported` is zero before proceeding; v1 collection JSON itself does not encode this count. Watch every selected video and poster, including audio and location disclosure. The publisher cannot detect all private content. A public object is accessible directly.

From the website checkout:

```sh
R="$HOME/AdventureAI-clean.QJnopt/reports"
C="$R/highlight-library-v1/site/ski"
P="$R/r2-publishing"
python3 scripts/publish-adventure-r2.py plan --collection "$C" --plan "$P/ski-plan-v1.json"
```

The plan is local, requires no credentials, and prints an approval SHA-256, clip count, unique object count and byte total. Inspect the manifest and all listed media; do not commit the plan. Standalone crashes, memories, reels, and expanded sequences are excluded by default. Add `--include-reel` or `--include-sequences` only after independently checking the whole reel or sequences, which may contain crashes or additional context. Use a new plan path if anything changes.

After reviewing the exact plan and confirming the bucket/domain are ready:

```sh
python3 scripts/publish-adventure-r2.py apply --collection "$C" \
  --plan "$P/ski-plan-v1.json" --approve '<printed SHA-256>' \
  --manifest-out "$P/ski-verified-v1.json"
```

Apply rebuilds the plan and requires exact equality, checks existing bucket occupancy and projected size, deduplicates files by hash and suffix, uses conditional puts, and checks full public response hashes, CORS and MP4 byte ranges. It emits the candidate website manifest only after all objects pass. Uploading to a public bucket is itself publication even before the manifest is deployed. A failed run may leave approved public objects behind; retry the same plan to reuse them. No automatic deletion.

Review the verified candidate, copy it to `src/data/skiCollection.json`, run website tests and build, and test real playback in desktop/mobile Safari and Chrome. Check chapter seeking, muted/autoplay behavior and network usage. Do not merge/deploy until the existing Next.js security gate and the release checks are resolved. Only the generated manifest belongs in Git. Keep old immutable objects for rollback until a separately reviewed cleanup; deleting manifest entries does not revoke previously shared media.

## Qualification

```sh
python3 -m unittest discover -s tests -p test_adventure_r2_publisher.py
```

Current scope: progressive MP4, native existing web export, conservative 512 MB decimal object limit, fixed bucket and origin. Oversized reels must be split or given a separately designed streaming path. Future work: strict completeness receipt in Klip, 4K/60 source-aware renditions, HLS, a shared multi-sport schema, and a global playback coordinator. No account, upload or production deployment was performed in implementing this draft.
