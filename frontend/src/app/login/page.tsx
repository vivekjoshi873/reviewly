import { Nav } from "@/components/ui";
import { signIn } from "@/auth";

export default function LoginPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="mt-2 text-sm text-muted">
          GitHub OAuth is used so ReviewRadar can list installations you already approved.
        </p>
        <form
          className="mt-6"
          action={async () => {
            "use server";
            await signIn("github");
          }}
        >
          <button type="submit" className="w-full rounded-md bg-accent py-2 text-sm text-white">
            Continue with GitHub
          </button>
        </form>
        <p className="mt-4 text-xs text-muted">
          Without GITHUB_OAUTH_ID the button will fail — use View demo on the landing page.
        </p>
      </main>
    </>
  );
}
