import LegalPage from "../components/LegalPage";
import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <section>
        <h2 className="mb-2 text-xl font-semibold">App data stays in your browser</h2>
        <p>
          Omni-Tool features that save your work store it in your browser&apos;s local storage
          on your device. This can include items such as notes, flashcards, bookmarks,
          budgets, plans, preferences, and saved projects. The app reads and updates this
          information in your browser so it can be available when you return using that
          browser. The project creator does not receive or maintain this locally stored app
          data on a personal server.
        </p>
        <p className="mt-3">
          Local storage is specific to the browser and device where it was created. Clearing
          browser data, using private browsing, or changing devices or browsers may remove or
          make that information unavailable. Anyone with access to your browser or device may
          also be able to access it. You can remove it through the app&apos;s available controls
          or your browser&apos;s site-data settings.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Information sent to deliver the site</h2>
        <p>
          When your browser requests a web page, the request necessarily includes technical
          information such as your IP address, requested page, browser and device details,
          and request time. The hosting and network providers that deliver the site may
          process or log this information as part of operating, securing, and troubleshooting
          the service. This is separate from the app data saved in local storage and is
          subject to those providers&apos; own practices and retention policies.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Site analytics</h2>
        <p>
          This site uses Vercel Analytics to measure site visits and performance. Vercel may
          process page-view, performance, and related technical information to provide those
          metrics. The app does not intentionally send the contents of your local storage,
          notes, or other saved tool data to Analytics. For details about provider processing,
          see{" "}
          <Link
            href="https://vercel.com/legal/privacy-policy"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            Vercel&apos;s privacy policy
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">No sale or separate user database</h2>
        <p>
          The project creator does not operate a user account system or maintain a separate
          database of your saved app data, and does not sell that locally stored data. If you
          choose to share or submit information using a feature or an external service, that
          information will be handled by the service you use under its own privacy terms.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Changes and contact</h2>
        <p>
          This policy may be updated as the site changes. Updates will be posted on this page
          with a revised date. For privacy questions,{" "}
          <a
            href="mailto:support@theomnitool.app"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            email us at support@theomnitool.app
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
