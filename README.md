# TMAS Scan Action Demo

![TMAS Security Scan](https://github.com/davin2102/tmas-scan-action-demo/actions/workflows/tmas-scan.yml/badge.svg)

A small example repository showing how to use
[`trendmicro/tmas-scan-action`](https://github.com/trendmicro/tmas-scan-action)
to scan source code and container images with
**TrendAI Vision One Artifact Scanner (TMAS)** from GitHub Actions.

The demo app intentionally uses outdated npm packages (and a clearly fake
credential in `app/.env.example`) so the scans have something to report.
**Do not deploy this app.**

## What the workflow does

Workflow: [`.github/workflows/tmas-scan.yml`](.github/workflows/tmas-scan.yml)

| Job | Artifact | Scanners | Purpose |
| --- | --- | --- | --- |
| `preflight` | - | - | Checks whether the `TMAS_API_KEY` secret is configured and skips scans when it is missing |
| `source-scan` | `dir:.` | `-V -S --saveSBOM` | Finds vulnerable dependencies and leaked secrets in the repository |
| `container-scan` | `docker:tmas-demo:<sha>` | `-V -S --saveSBOM` | Builds the Docker image and scans OS packages, app dependencies, and files in image layers |
| `policy-preview` | `dir:.` | `-V -S --evaluatePolicy` | Manual runs only: evaluates findings against your Vision One Code Security policy (non-blocking preview) |

Every scan writes a summary to the workflow **Job Summary**, posts/updates a
summary comment on related pull requests, and stores the full JSON report in
the action logs (`TMAS Scan Report` group). SBOMs (`SBOM_*.json`) are uploaded
as workflow artifacts for the source and container scans.

## Setup

1. Create a TrendAI Vision One account and an API key that is allowed to use
   Artifact Scanner / Code Security. Make a note of the key's **region**.
2. In this repository, go to **Settings > Secrets and variables > Actions** and
   add a repository secret:

   | Name | Value |
   | --- | --- |
   | `TMAS_API_KEY` | Your Vision One API key |

3. Push to `main`, open a pull request, or go to **Actions > TMAS Security Scan
   > Run workflow** and pick the region that matches your API key.

Without the secret, the workflow still runs: `preflight` logs a notice and the
scan jobs are skipped.

The region can be selected on manual runs. Scheduled/push/PR runs use
`ap-southeast-1` by default - change this in the workflow:

```yaml
env:
  TMAS_REGION: ${{ inputs.region || 'ap-southeast-1' }}
```

Supported regions: `us-east-1`, `eu-central-1`, `eu-west-2`, `ca-central-1`,
`ap-southeast-1`, `ap-southeast-2`, `ap-southeast-3`, `ap-northeast-1`,
`ap-south-1`, `me-central-1`, `af-south-1`.

## Repository layout

```
.github/workflows/tmas-scan.yml   # TMAS GitHub Actions workflow
app/package.json                  # intentionally outdated dependencies
app/index.js                      # tiny Express app
app/.env.example                  # clearly fake demo credentials
Dockerfile                        # demo image built and scanned in CI
```

## Customizing

- **Pin the CLI version**: the `version` input is set to `'2'`, which installs
  the latest TMAS CLI 2.x. Set an exact version such as `2.359.0` if you want
  fully reproducible CI.
- **Enable malware scanning**: `-M` only supports container image artifacts
  (`docker:`, `registry:`, `docker-archive:`, `oci-archive:`, `oci-dir:`).
  In `container-scan`, set `malwareScan: 'true'`.
- **Enforce a security gate**: remove `continue-on-error: true` from the
  `policy-preview` step and make the workflow a required status check. TMAS
  exits with code `2` when the Vision One policy is violated.
- **Other artifact types**: `registry:yourrepo/yourimage:tag`,
  `docker-archive:path/to/image.tar`, `oci-archive:...`, `file:path/to/file`,
  `dir:path/to/project`.

## Run locally (optional)

Install the TMAS CLI from the
[Artifact Scanner CLI docs](https://docs.trendmicro.com/en-us/documentation/article/trend-vision-one-artifact-scanner-cli)
and run:

```bash
export TMAS_API_KEY="<your-api-key>"
tmas scan dir:. -V -S --region=ap-southeast-1 --saveSBOM
```

```bash
docker build -t tmas-demo:local .
tmas scan docker:tmas-demo:local -V -S --region=ap-southeast-1
```

## Notes

- `dir:` artifacts support vulnerabilities (`-V`) and secrets (`-S`);
  malware (`-M`) requires a container image artifact.
- Secret values are redacted in CLI output and in reports sent to Vision One;
  the action also passes `--redacted` by default.
- `--evaluatePolicy` needs a Code Security policy in Vision One. A default
  policy is provided for every account and can be customized in the console.
- The outdated dependencies and fake credentials in this repo exist purely to
  make scan findings visible. Remove them before using this as a starter for a
  real project.

## Links

- [trendmicro/tmas-scan-action](https://github.com/trendmicro/tmas-scan-action)
- [Artifact Scanner CLI](https://docs.trendmicro.com/en-us/documentation/article/trend-vision-one-artifact-scanner-cli)
- [TMAS Examples](https://docs.trendmicro.com/en-us/documentation/article/trend-vision-one-tmas-examples)
