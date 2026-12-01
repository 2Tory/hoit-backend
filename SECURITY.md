# Security and portfolio notes

This is a historical team side project, not a currently supported production service.

- Never commit real `.env`, `.env.*`, private keys or credentials. Commit only sanitized `.env.example` templates.
- Generate independent local credentials. Keep shared service authentication keys consistent only within the intended local environment.
- Inject deployment secrets through the runtime environment or a secret manager. Do not copy real environment files into Docker images.
- Credentials previously committed to Git must be treated as exposed. Revoke or rotate them at their issuing service, even if files were later removed.
- Removing files from a branch does not erase Git history, tags, forks or clones. History cleanup and verification of all public refs are separate tasks.
- Do not use historical deployment hosts or credentials from this repository.

No live credentials or deployment endpoints should be included in bug reports or public issues.
