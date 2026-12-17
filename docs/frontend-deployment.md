# Quick.ai frontend releases

Pull requests to main and pushes to main run the client checks. A manual run is also available after the workflow reaches the default branch. Node 22 installs the locked dependencies in client, runs the test script if present, builds the Vite app and checks the output. A missing test script means no automated application tests ran. The final check examines tracked filenames across the commit and blocks environment files, except template names. It does not check secret values or commit history.

## Optional Render static site

1. Use a Render static site linked to this repository and main. Set the root directory to client, build command to npm ci && npm run build and publish directory to dist. Select Node 22. Set an SPA rewrite from /* to /index.html with status 200 for React Router.
2. Set VITE_BASE_URL to the HTTPS origin of your existing backend and VITE_CLERK_PUBLISHABLE_KEY to your public Clerk key on Render. Add both as GitHub Actions repository variables for matching builds. All VITE_ values are public. Configure the frontend domain in Clerk and check that the API allows requests from it.
3. Verify the initial site manually. Disable Render automatic deploys so the hook controls subsequent releases. In the Render service settings copy the deploy hook URL. In GitHub Settings → Secrets and variables → Actions add it as a repository **secret** named RENDER_FRONTEND_DEPLOY_HOOK. Never paste it into code, a PR or a chat.
4. Set the repository **variable** ENABLE_RENDER_DEPLOY to true only when ready. Until then the deployment job is skipped. Merge the workflow and run it on main. For a successful main build the job requests the same commit via the hook. Render rebuilds from the linked repository. A successful request does not confirm that the Render build or site succeeded.
5. Check the Render deployment logs and open the site in a private window. Test sign-in, reload a dashboard route and verify a generation request. To pause releases set ENABLE_RENDER_DEPLOY to false. To revert a release use Render rollback or revert the code through a reviewed pull request.

This workflow does not deploy the server or provision credentials.
